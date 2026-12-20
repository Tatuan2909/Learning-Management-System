using Lms.Application.Interfaces;
using System;
using System.Linq;
using System.Threading.Tasks;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using Microsoft.AspNetCore.Authorization;
using Lms.Domain.Entities;
using Lms.Infrastructure.Data;
using Lms.Api.Extensions;

namespace Lms.Api.Controllers;

[Authorize]
[ApiController]
[Route("api/[controller]")]
public class LessonsController : ControllerBase
{
    private readonly LmsDbContext _db;
    private readonly ILessonProgressService _progressService;

    public LessonsController(LmsDbContext db, ILessonProgressService progressService)
    {
        _db = db;
        _progressService = progressService;
    }

    /// <summary>
    /// Lấy chi tiết hoạt động/bài học theo ID (Yêu cầu xác thực và ghi danh hợp lệ)
    /// </summary>
    [HttpGet("{id}")]
    public async Task<IActionResult> GetLessonDetail(Guid id, [FromQuery] Guid? studentId)
    {
        var lesson = await _db.Lessons
            .Include(l => l.Course)
            .Include(l => l.Section)
            .Include(l => l.Quiz)
            .FirstOrDefaultAsync(l => l.Id == id);

        if (lesson == null)
            return NotFound(new { message = "Không tìm thấy bài học." });

        var currentUserId = User.GetUserId();
        bool isPrivileged = User.IsAdmin() || (currentUserId.HasValue && lesson.Course.TeacherId == currentUserId.Value);

        var targetStudentId = currentUserId;
        if (User.IsAdmin() && studentId.HasValue)
        {
            targetStudentId = studentId.Value;
        }

        Enrollment? enrollment = null;
        bool isCompleted = false;
        bool quizPassed = false;

        if (targetStudentId.HasValue)
        {
            enrollment = await _db.Enrollments
                .FirstOrDefaultAsync(e => e.CourseId == lesson.CourseId && e.StudentId == targetStudentId.Value);

            if (enrollment != null)
            {
                var progress = await _db.LessonProgresses
                    .FirstOrDefaultAsync(lp => lp.EnrollmentId == enrollment.Id && lp.LessonId == id);

                if (progress != null)
                {
                    isCompleted = progress.IsCompleted;
                    quizPassed = progress.QuizPassed;
                }
            }
        }

        // Kiểm tra quyền hạn của sinh viên: Phải có ghi danh ACTIVE
        if (!isPrivileged)
        {
            if (enrollment == null || enrollment.Status != "ACTIVE")
            {
                return StatusCode(403, new { message = "Bạn cần có ghi danh ACTIVE trong khóa học này để truy cập nội dung bài học." });
            }

            if (lesson.IsLocked || (lesson.Section != null && lesson.Section.IsLocked))
            {
                return StatusCode(403, new { message = "Bài học hoặc chương mục này đang bị khóa bởi Giảng viên." });
            }
        }

        // Check if there is an assignment linked to this lesson
        var assignment = await _db.Assignments
            .FirstOrDefaultAsync(a => a.LessonId == id);

        return Ok(new
        {
            id = lesson.Id,
            courseId = lesson.CourseId,
            courseTitle = lesson.Course.Title,
            courseCode = lesson.Course.CourseCode,
            sectionId = lesson.SectionId,
            sectionTitle = lesson.Section?.Title,
            title = lesson.Title,
            orderIndex = lesson.OrderIndex,
            contentType = lesson.ContentType.ToString(),
            subtitle = lesson.Subtitle,
            contentUrl = lesson.ContentUrl,
            bodyMarkdown = lesson.BodyMarkdown,
            isLocked = lesson.IsLocked,
            isCompleted = isCompleted,
            quizPassed = quizPassed,
            quizId = lesson.Quiz?.Id,
            assignmentId = assignment?.Id
        });
    }

    /// <summary>
    /// Đánh dấu đã hoàn thành bài học và cập nhật % tiến độ khóa học (Chỉ áp dụng khi sinh viên đã ghi danh ACTIVE)
    /// </summary>
    [HttpPost("{id}/complete")]
    public async Task<IActionResult> MarkCompleted(Guid id, [FromBody] StudentIdRequest request)
    {
        var currentUserId = User.GetUserId();
        if (currentUserId == null)
        {
            return Unauthorized(new { message = "Không xác thực được danh tính người dùng." });
        }

        // Chỉ Admin được đánh dấu thay cho sinh viên khác; người dùng thường chỉ cho chính mình
        var targetStudentId = User.IsAdmin() && request.StudentId != Guid.Empty
            ? request.StudentId
            : currentUserId.Value;

        var result = await _progressService.MarkCompletedAsync(id, targetStudentId);
        return result.Status switch
        {
            LessonCompletionStatus.LessonNotFound => NotFound(new { message = "Không tìm thấy bài học." }),
            LessonCompletionStatus.LessonLocked => BadRequest(new { message = "Không thể đánh dấu hoàn thành bài học khi bài học hoặc chương mục đang bị khóa." }),
            LessonCompletionStatus.NotEnrolled => StatusCode(403, new { message = "Bạn cần có ghi danh ACTIVE trong khóa học này để đánh dấu hoàn thành bài học." }),
            _ => Ok(new
            {
                message = "Đã cập nhật tiến độ học tập thành công!",
                isCompleted = true,
                courseProgress = result.CourseProgress
            })
        };
    }
}
