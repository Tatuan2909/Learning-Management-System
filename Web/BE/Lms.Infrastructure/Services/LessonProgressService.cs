using Microsoft.EntityFrameworkCore;
using Lms.Application.Grading;
using Lms.Application.Interfaces;
using Lms.Domain.Entities;
using Lms.Infrastructure.Data;

namespace Lms.Infrastructure.Services;

public class LessonProgressService : ILessonProgressService
{
    private readonly LmsDbContext _db;

    public LessonProgressService(LmsDbContext db)
    {
        _db = db;
    }

    public async Task<LessonCompletionResult> MarkCompletedAsync(Guid lessonId, Guid studentId, bool quizPassed = false)
    {
        var lesson = await _db.Lessons
            .Include(l => l.Section)
            .FirstOrDefaultAsync(l => l.Id == lessonId);
        if (lesson == null) return new(LessonCompletionStatus.LessonNotFound);

        if (lesson.IsLocked || (lesson.Section != null && lesson.Section.IsLocked))
            return new(LessonCompletionStatus.LessonLocked);

        var enrollment = await _db.Enrollments
            .FirstOrDefaultAsync(e => e.CourseId == lesson.CourseId && e.StudentId == studentId);
        if (enrollment == null || enrollment.Status != "ACTIVE")
            return new(LessonCompletionStatus.NotEnrolled);

        var progress = await ApplyCompletionAsync(enrollment.Id, lessonId, quizPassed);
        await _db.SaveChangesAsync();
        return new(LessonCompletionStatus.Success, progress);
    }

    public async Task<decimal> ApplyCompletionAsync(Guid enrollmentId, Guid lessonId, bool quizPassed)
    {
        var enrollment = await _db.Enrollments.FirstAsync(e => e.Id == enrollmentId);
        var now = DateTime.UtcNow;

        var progress = await _db.LessonProgresses
            .FirstOrDefaultAsync(lp => lp.EnrollmentId == enrollmentId && lp.LessonId == lessonId);

        if (progress == null)
        {
            progress = new LessonProgress
            {
                EnrollmentId = enrollmentId,
                LessonId = lessonId,
                IsCompleted = true,
                QuizPassed = quizPassed,
                CompletedAt = now,
                LastAccessedAt = now
            };
            _db.LessonProgresses.Add(progress);
        }
        else
        {
            progress.IsCompleted = true;
            progress.QuizPassed = progress.QuizPassed || quizPassed;
            progress.CompletedAt ??= now;
            progress.LastAccessedAt = now;
        }

        // Đếm số bài đã hoàn thành (gồm cả bài vừa đánh dấu nhưng chưa lưu)
        var completedIds = await _db.LessonProgresses
            .Where(lp => lp.EnrollmentId == enrollmentId && lp.IsCompleted)
            .Select(lp => lp.LessonId)
            .ToListAsync();
        var completedSet = completedIds.ToHashSet();
        completedSet.Add(lessonId);

        var courseLessonIds = await _db.Lessons
            .Where(l => l.CourseId == enrollment.CourseId)
            .Select(l => l.Id)
            .ToListAsync();

        var completedInCourse = courseLessonIds.Count(id => completedSet.Contains(id));
        var percentage = GradeCalculator.ProgressPercentage(completedInCourse, courseLessonIds.Count);

        enrollment.ProgressPercentage = percentage;
        if (percentage >= 100m && !enrollment.IsCompleted)
        {
            enrollment.IsCompleted = true;
            enrollment.CompletedAt = now;
        }

        return percentage;
    }
}
