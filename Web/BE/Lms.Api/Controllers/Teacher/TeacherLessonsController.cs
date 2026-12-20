using System;
using System.Linq;
using System.Threading.Tasks;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using Lms.Infrastructure.Data;
using Lms.Domain.Entities;
using Lms.Domain.Enums;
using Lms.Api.Extensions;
using Lms.Application.Interfaces;
using Lms.Application.DTOs;
using Microsoft.AspNetCore.Authorization;

namespace Lms.Api.Controllers;

/// <summary>Giảng viên: quản lý bài học, tài liệu, đề trắc nghiệm và ngân hàng câu hỏi.</summary>
[Authorize(Roles = "TEACHER,ADMIN")]
[ApiController]
[Route("api/teacher")]
public class TeacherLessonsController : TeacherControllerBase
{
    public TeacherLessonsController(
        LmsDbContext db,
        IPasswordHasher passwordHasher,
        IStorageService storageService,
        INotificationService notificationService)
        : base(db, passwordHasher, storageService, notificationService)
    {
    }

    /// <summary>
    /// Lấy danh sách bài học / hoạt động của khóa học
    /// </summary>
    [HttpGet("courses/{courseId}/lessons")]
    public async Task<IActionResult> GetCourseLessons(Guid courseId)
    {
        if (!await CanManageCourseAsync(courseId))
            return StatusCode(403, new { message = "Bạn không có quyền quản lý bài học của khóa học này." });

        var lessons = await _db.Lessons
            .Include(l => l.Section)
            .Include(l => l.Quiz)
            .Where(l => l.CourseId == courseId)
            .OrderBy(l => l.Section != null ? l.Section.OrderIndex : 1)
            .ThenBy(l => l.OrderIndex)
            .ToListAsync();

        var assignments = await _db.Assignments
            .Where(a => a.CourseId == courseId)
            .ToListAsync();

        var sections = await _db.CourseSections
            .Where(s => s.CourseId == courseId)
            .OrderBy(s => s.OrderIndex)
            .ToListAsync();

        var introSection = sections.FirstOrDefault(s =>
            (s.OrderIndex == 1 && (s.Title.Contains("Giới thiệu") || s.Title.Contains("Overview") || s.Title.Contains("Đề cương"))) ||
            s.OrderIndex == 0);

        var result = lessons.Select(l =>
        {
            var assignment = assignments.FirstOrDefault(a => a.LessonId == l.Id);
            bool isIntro = (introSection != null && l.SectionId == introSection.Id) ||
                           (l.Section != null && (l.Section.Title.Contains("Giới thiệu") || l.Section.Title.Contains("Overview"))) ||
                           l.ContentType == LessonContentType.OVERVIEW;

            int computedWeek = 1;
            if (isIntro)
            {
                computedWeek = 0;
            }
            else if (introSection != null)
            {
                var nonIntroSections = sections.Where(s => s.Id != introSection.Id).OrderBy(s => s.OrderIndex).ToList();
                int idx = nonIntroSections.FindIndex(s => s.Id == l.SectionId);
                computedWeek = idx >= 0 ? idx + 1 : (l.Section != null ? Math.Max(1, l.Section.OrderIndex - 1) : 1);
            }
            else
            {
                computedWeek = l.Section?.OrderIndex ?? 1;
            }

            return new
            {
                id = l.Id.ToString(),
                courseId = l.CourseId.ToString(),
                sectionId = l.SectionId?.ToString(),
                sectionTitle = isIntro ? "Giới thiệu môn học" : (l.Section?.Title ?? $"Tuần {computedWeek}"),
                weekNumber = computedWeek,
                isIntro,
                activityType = MapContentTypeToCategory(l.ContentType),
                contentType = l.ContentType.ToString(),
                lessonNumber = l.OrderIndex,
                title = l.Title,
                subtitle = l.Subtitle,
                durationMinutes = l.Quiz?.TimeLimitMinutes ?? 45,
                isUnlocked = !l.IsLocked,
                description = l.BodyMarkdown,
                resourceUrl = l.ContentUrl,
                quizId = l.Quiz?.Id.ToString(),
                password = l.Quiz?.Password,
                dueDate = assignment?.DueDate.ToString("yyyy-MM-dd")
            };
        });

        return Ok(result);
    }

    /// <summary>
    /// Giảng viên thêm bài học / hoạt động mới vào khóa học
    /// </summary>
    [HttpPost("courses/{courseId}/lessons")]
    public async Task<IActionResult> AddLesson(Guid courseId, [FromBody] CreateTeacherLessonDto request)
    {
        if (!await CanManageCourseAsync(courseId))
            return StatusCode(403, new { message = "Bạn không có quyền thêm bài học vào khóa học này." });

        var course = await _db.Courses.FindAsync(courseId);
        if (course == null) return NotFound("Khóa học không tồn tại.");

        // Tìm hoặc tạo section cho tuần này
        CourseSection? section = null;
        if (request.WeekNumber == 0)
        {
            section = await _db.CourseSections
                .FirstOrDefaultAsync(s => s.CourseId == courseId && (s.Title.Contains("Giới thiệu") || s.Title.Contains("Overview") || s.OrderIndex == 1));
            if (section == null)
            {
                section = new CourseSection
                {
                    Id = Guid.NewGuid(),
                    CourseId = courseId,
                    Title = "Giới thiệu môn học",
                    OrderIndex = 1,
                    IsExpanded = true,
                    IsLocked = false
                };
                _db.CourseSections.Add(section);
                await _db.SaveChangesAsync();
            }
        }
        else
        {
            var hasIntro = await _db.CourseSections.AnyAsync(s => s.CourseId == courseId && (s.Title.Contains("Giới thiệu") || s.Title.Contains("Overview")));
            int targetOrderIndex = hasIntro ? request.WeekNumber + 1 : request.WeekNumber;

            section = await _db.CourseSections
                .FirstOrDefaultAsync(s => s.CourseId == courseId && s.OrderIndex == targetOrderIndex);

            if (section == null)
            {
                section = new CourseSection
                {
                    Id = Guid.NewGuid(),
                    CourseId = courseId,
                    Title = $"Tuần {request.WeekNumber}: Kế hoạch học tập tuần {request.WeekNumber}",
                    OrderIndex = targetOrderIndex,
                    IsExpanded = true,
                    IsLocked = false
                };
                _db.CourseSections.Add(section);
                await _db.SaveChangesAsync();
            }
        }

        var contentType = ParseActivityTypeToContentType(request.ActivityType, request.ResourceUrl);

        var maxOrder = await _db.Lessons
            .Where(l => l.CourseId == courseId && l.SectionId == section.Id)
            .Select(l => (int?)l.OrderIndex)
            .MaxAsync() ?? 0;

        DateTime? parsedDueDate = null;
        if (!string.IsNullOrWhiteSpace(request.DueDate) && DateTime.TryParse(request.DueDate, out var dDateVal))
        {
            parsedDueDate = dDateVal;
        }

        var lesson = new Lesson
        {
            Id = Guid.NewGuid(),
            CourseId = courseId,
            SectionId = section.Id,
            Title = request.Title,
            Subtitle = request.Subtitle ?? request.FileName,
            OrderIndex = maxOrder + 1,
            ContentType = contentType,
            ContentUrl = request.ResourceUrl,
            BodyMarkdown = request.Description,
            IsLocked = request.IsLocked ?? false,
            CreatedAt = DateTime.UtcNow
        };

        _db.Lessons.Add(lesson);

        // Nếu là kiểu PRACTICE, tạo luôn Assignment liên kết
        if (contentType == LessonContentType.PRACTICE)
        {
            var assignment = new Assignment
            {
                Id = Guid.NewGuid(),
                CourseId = courseId,
                LessonId = lesson.Id,
                Title = request.Title,
                Instructions = request.Description ?? "Vui lòng hoàn thành yêu cầu thực hành và nộp bài đúng hạn.",
                DueDate = parsedDueDate ?? DateTime.UtcNow.AddDays(7),
                MaxScore = 10.00m,
                AllowGitRepo = true
            };
            _db.Assignments.Add(assignment);
        }
        else if (contentType == LessonContentType.QUIZ)
        {
            var quiz = new Quiz
            {
                Id = Guid.NewGuid(),
                LessonId = lesson.Id,
                Title = request.Title,
                Description = request.Description,
                Password = string.IsNullOrWhiteSpace(request.Password) ? (string.IsNullOrWhiteSpace(request.QuizData?.Password) ? null : request.QuizData.Password.Trim()) : request.Password.Trim(),
                PassingScore = request.QuizData?.PassingScore ?? 5.00m,
                MaxScore = request.QuizData?.MaxScore ?? 10.00m,
                TimeLimitMinutes = request.DurationMinutes > 0 ? request.DurationMinutes : (request.QuizData?.TimeLimitMinutes ?? 15),
                ShuffleQuestions = true,
                CreatedAt = DateTime.UtcNow
            };

            // Nếu có hạn nộp cho bài trắc nghiệm, tạo Assignment liên kết để lưu hạn nộp
            if (parsedDueDate.HasValue)
            {
                var assignment = new Assignment
                {
                    Id = Guid.NewGuid(),
                    CourseId = courseId,
                    LessonId = lesson.Id,
                    Title = request.Title,
                    Instructions = "Bài trắc nghiệm đánh giá kiến thức tuần.",
                    DueDate = parsedDueDate.Value,
                    MaxScore = 10.00m,
                    AllowGitRepo = false
                };
                _db.Assignments.Add(assignment);
            }

            if (request.QuizData?.Questions != null && request.QuizData.Questions.Any())
            {
                int qOrder = 1;
                foreach (var qDto in request.QuizData.Questions)
                {
                    if (string.IsNullOrWhiteSpace(qDto.QuestionText)) continue;

                    var question = new QuizQuestion
                    {
                        Id = Guid.NewGuid(),
                        QuizId = quiz.Id,
                        QuestionText = qDto.QuestionText.Trim(),
                        QuestionType = QuestionType.SINGLE_CHOICE,
                        Points = qDto.Points > 0 ? qDto.Points : 1.00m,
                        OrderIndex = qOrder++,
                        Explanation = qDto.Explanation,
                        CreatedAt = DateTime.UtcNow
                    };

                    foreach (var oDto in qDto.Options)
                    {
                        if (string.IsNullOrWhiteSpace(oDto.OptionText)) continue;
                        question.Options.Add(new QuizOption
                        {
                            Id = Guid.NewGuid(),
                            QuestionId = question.Id,
                            OptionText = oDto.OptionText.Trim(),
                            IsCorrect = oDto.IsCorrect,
                            Explanation = oDto.Explanation
                        });
                    }

                    if (question.Options.Any() && !question.Options.Any(o => o.IsCorrect))
                    {
                        question.Options.First().IsCorrect = true;
                    }

                    quiz.Questions.Add(question);
                }
            }
            else
            {
                // Tự động nạp toàn bộ câu hỏi từ ngân hàng đề thi CSDL theo tuần học!
                var bankQuestions = await _db.QuestionBanks
                    .Include(qb => qb.Options)
                    .Where(qb => qb.WeekNumber == request.WeekNumber && (qb.CourseId == courseId || qb.CourseId == null))
                    .OrderBy(qb => qb.CreatedAt)
                    .ToListAsync();

                if (!bankQuestions.Any())
                {
                    bankQuestions = await _db.QuestionBanks
                        .Include(qb => qb.Options)
                        .OrderBy(qb => qb.WeekNumber)
                        .Take(5)
                        .ToListAsync();
                }

                int qOrder = 1;
                foreach (var bq in bankQuestions)
                {
                    var question = new QuizQuestion
                    {
                        Id = Guid.NewGuid(),
                        QuizId = quiz.Id,
                        QuestionText = bq.QuestionText,
                        QuestionType = bq.QuestionType,
                        Points = bq.Points > 0 ? bq.Points : 2.50m,
                        OrderIndex = qOrder++,
                        Explanation = bq.Explanation,
                        CreatedAt = DateTime.UtcNow
                    };

                    foreach (var bo in bq.Options)
                    {
                        question.Options.Add(new QuizOption
                        {
                            Id = Guid.NewGuid(),
                            QuestionId = question.Id,
                            OptionText = bo.OptionText,
                            IsCorrect = bo.IsCorrect,
                            Explanation = bo.Explanation
                        });
                    }

                    quiz.Questions.Add(question);
                }
            }

            _db.Quizzes.Add(quiz);
        }

        await _db.SaveChangesAsync();

        return Ok(new
        {
            id = lesson.Id.ToString(),
            courseId = lesson.CourseId.ToString(),
            weekNumber = request.WeekNumber,
            activityType = MapContentTypeToCategory(lesson.ContentType),
            contentType = lesson.ContentType.ToString(),
            lessonNumber = lesson.OrderIndex,
            title = lesson.Title,
            subtitle = lesson.Subtitle,
            durationMinutes = request.DurationMinutes > 0 ? request.DurationMinutes : 45,
            isUnlocked = !lesson.IsLocked,
            description = lesson.BodyMarkdown,
            resourceUrl = lesson.ContentUrl,
            dueDate = parsedDueDate?.ToString("yyyy-MM-dd"),
            quizId = lesson.Quiz?.Id.ToString(),
            password = request.Password
        });
    }

    /// <summary>
    /// Giảng viên cập nhật bài học / hoạt động
    /// </summary>
    [HttpPut("lessons/{lessonId}")]
    public async Task<IActionResult> UpdateLesson(Guid lessonId, [FromBody] UpdateTeacherLessonDto request)
    {
        var lesson = await _db.Lessons
            .Include(l => l.Section)
            .FirstOrDefaultAsync(l => l.Id == lessonId);
        if (lesson == null) return NotFound("Không tìm thấy bài học.");

        if (!await CanManageCourseAsync(lesson.CourseId))
            return StatusCode(403, new { message = "Bạn không có quyền chỉnh sửa bài học của khóa học này." });

        var contentType = ParseActivityTypeToContentType(request.ActivityType, request.ResourceUrl);

        lesson.Title = request.Title;
        if (!string.IsNullOrWhiteSpace(request.Subtitle) || !string.IsNullOrWhiteSpace(request.FileName))
        {
            lesson.Subtitle = request.Subtitle ?? request.FileName;
        }
        lesson.ContentType = contentType;
        lesson.ContentUrl = request.ResourceUrl;
        lesson.BodyMarkdown = request.Description;

        if (request.IsLocked.HasValue)
        {
            lesson.IsLocked = request.IsLocked.Value;
        }

        // Xử lý chuyển tuần nếu weekNumber thay đổi
        if (lesson.Section == null || lesson.Section.OrderIndex != request.WeekNumber)
        {
            var section = await _db.CourseSections
                .FirstOrDefaultAsync(s => s.CourseId == lesson.CourseId && s.OrderIndex == request.WeekNumber);
            if (section == null)
            {
                section = new CourseSection
                {
                    Id = Guid.NewGuid(),
                    CourseId = lesson.CourseId,
                    Title = $"Week {request.WeekNumber}: Kế hoạch học tập tuần {request.WeekNumber}",
                    OrderIndex = request.WeekNumber,
                    IsExpanded = true,
                    IsLocked = false
                };
                _db.CourseSections.Add(section);
                await _db.SaveChangesAsync();
            }
            lesson.SectionId = section.Id;
            lesson.Section = section;
        }

        DateTime? parsedDueDate = null;
        if (!string.IsNullOrWhiteSpace(request.DueDate) && DateTime.TryParse(request.DueDate, out var dDate))
        {
            parsedDueDate = DateTime.SpecifyKind(dDate, DateTimeKind.Utc);
        }

        // Cập nhật Assignment liên kết nếu có
        if (contentType == LessonContentType.PRACTICE)
        {
            var assignment = await _db.Assignments.FirstOrDefaultAsync(a => a.LessonId == lesson.Id);
            if (assignment != null)
            {
                assignment.Title = request.Title;
                if (!string.IsNullOrEmpty(request.Description))
                {
                    assignment.Instructions = request.Description;
                }
                if (parsedDueDate.HasValue)
                {
                    assignment.DueDate = parsedDueDate.Value;
                }
            }
            else
            {
                _db.Assignments.Add(new Assignment
                {
                    Id = Guid.NewGuid(),
                    CourseId = lesson.CourseId,
                    LessonId = lesson.Id,
                    Title = request.Title,
                    Instructions = request.Description ?? "Vui lòng hoàn thành yêu cầu thực hành và nộp bài đúng hạn.",
                    DueDate = parsedDueDate ?? DateTime.UtcNow.AddDays(7),
                    MaxScore = 10.00m,
                    AllowGitRepo = true
                });
            }
        }
        else if (contentType == LessonContentType.QUIZ)
        {
            var assignment = await _db.Assignments.FirstOrDefaultAsync(a => a.LessonId == lesson.Id);
            if (parsedDueDate.HasValue)
            {
                if (assignment != null)
                {
                    assignment.DueDate = parsedDueDate.Value;
                    assignment.Title = request.Title;
                }
                else
                {
                    _db.Assignments.Add(new Assignment
                    {
                        Id = Guid.NewGuid(),
                        CourseId = lesson.CourseId,
                        LessonId = lesson.Id,
                        Title = request.Title,
                        Instructions = "Bài trắc nghiệm đánh giá kiến thức tuần.",
                        DueDate = parsedDueDate.Value,
                        MaxScore = 10.00m,
                        AllowGitRepo = false
                    });
                }
            }

            var quiz = await _db.Quizzes
                .Include(q => q.Questions)
                    .ThenInclude(qq => qq.Options)
                .FirstOrDefaultAsync(q => q.LessonId == lesson.Id);

            if (quiz == null)
            {
                quiz = new Quiz
                {
                    Id = Guid.NewGuid(),
                    LessonId = lesson.Id,
                    Title = request.Title,
                    Description = request.Description,
                    Password = string.IsNullOrWhiteSpace(request.Password) ? (string.IsNullOrWhiteSpace(request.QuizData?.Password) ? null : request.QuizData.Password.Trim()) : request.Password.Trim(),
                    PassingScore = request.QuizData?.PassingScore ?? 5.00m,
                    MaxScore = request.QuizData?.MaxScore ?? 10.00m,
                    TimeLimitMinutes = request.DurationMinutes > 0 ? request.DurationMinutes : (request.QuizData?.TimeLimitMinutes ?? 15),
                    ShuffleQuestions = true,
                    CreatedAt = DateTime.UtcNow
                };
                _db.Quizzes.Add(quiz);
            }
            else
            {
                quiz.Title = request.Title;
                quiz.Description = request.Description;
                quiz.Password = string.IsNullOrWhiteSpace(request.Password) ? (string.IsNullOrWhiteSpace(request.QuizData?.Password) ? null : request.QuizData.Password.Trim()) : request.Password.Trim();
                if (request.DurationMinutes > 0)
                {
                    quiz.TimeLimitMinutes = request.DurationMinutes;
                }
                else if (request.QuizData?.TimeLimitMinutes > 0)
                {
                    quiz.TimeLimitMinutes = request.QuizData.TimeLimitMinutes;
                }

                if (request.QuizData != null)
                {
                    quiz.PassingScore = request.QuizData.PassingScore;
                    quiz.MaxScore = request.QuizData.MaxScore;
                }
            }

            if (request.QuizData?.Questions != null && request.QuizData.Questions.Any())
            {
                // Xóa các câu hỏi & đáp án cũ nếu có
                foreach (var q in quiz.Questions)
                {
                    _db.QuizOptions.RemoveRange(q.Options);
                }
                _db.QuizQuestions.RemoveRange(quiz.Questions);
                quiz.Questions.Clear();

                int qOrder = 1;
                foreach (var qDto in request.QuizData.Questions)
                {
                    if (string.IsNullOrWhiteSpace(qDto.QuestionText)) continue;

                    var question = new QuizQuestion
                    {
                        Id = Guid.NewGuid(),
                        QuizId = quiz.Id,
                        QuestionText = qDto.QuestionText.Trim(),
                        QuestionType = QuestionType.SINGLE_CHOICE,
                        Points = qDto.Points > 0 ? qDto.Points : 1.00m,
                        OrderIndex = qOrder++,
                        Explanation = qDto.Explanation,
                        CreatedAt = DateTime.UtcNow
                    };

                    foreach (var oDto in qDto.Options)
                    {
                        if (string.IsNullOrWhiteSpace(oDto.OptionText)) continue;
                        question.Options.Add(new QuizOption
                        {
                            Id = Guid.NewGuid(),
                            QuestionId = question.Id,
                            OptionText = oDto.OptionText.Trim(),
                            IsCorrect = oDto.IsCorrect,
                            Explanation = oDto.Explanation
                        });
                    }

                    if (question.Options.Any() && !question.Options.Any(o => o.IsCorrect))
                    {
                        question.Options.First().IsCorrect = true;
                    }

                    quiz.Questions.Add(question);
                }
            }
            else if (!quiz.Questions.Any())
            {
                // Tự động nạp câu hỏi từ ngân hàng câu hỏi nếu quiz chưa có câu hỏi
                var targetWeek = lesson.Section?.OrderIndex ?? request.WeekNumber;
                var bankQuestions = await _db.QuestionBanks
                    .Include(qb => qb.Options)
                    .Where(qb => qb.WeekNumber == targetWeek && (qb.CourseId == lesson.CourseId || qb.CourseId == null))
                    .OrderBy(qb => qb.CreatedAt)
                    .ToListAsync();

                if (!bankQuestions.Any())
                {
                    bankQuestions = await _db.QuestionBanks
                        .Include(qb => qb.Options)
                        .OrderBy(qb => qb.WeekNumber)
                        .Take(5)
                        .ToListAsync();
                }

                int qOrder = 1;
                foreach (var bq in bankQuestions)
                {
                    var question = new QuizQuestion
                    {
                        Id = Guid.NewGuid(),
                        QuizId = quiz.Id,
                        QuestionText = bq.QuestionText,
                        QuestionType = bq.QuestionType,
                        Points = bq.Points > 0 ? bq.Points : 2.50m,
                        OrderIndex = qOrder++,
                        Explanation = bq.Explanation,
                        CreatedAt = DateTime.UtcNow
                    };

                    foreach (var bo in bq.Options)
                    {
                        question.Options.Add(new QuizOption
                        {
                            Id = Guid.NewGuid(),
                            QuestionId = question.Id,
                            OptionText = bo.OptionText,
                            IsCorrect = bo.IsCorrect,
                            Explanation = bo.Explanation
                        });
                    }

                    quiz.Questions.Add(question);
                }
            }
        }

        await _db.SaveChangesAsync();

        var finalDueDate = parsedDueDate?.ToString("yyyy-MM-dd") ?? 
            (await _db.Assignments.Where(a => a.LessonId == lesson.Id).Select(a => (DateTime?)a.DueDate).FirstOrDefaultAsync())?.ToString("yyyy-MM-dd");
        var quizInfo = await _db.Quizzes.FirstOrDefaultAsync(q => q.LessonId == lesson.Id);

        return Ok(new
        {
            id = lesson.Id.ToString(),
            courseId = lesson.CourseId.ToString(),
            weekNumber = lesson.Section?.OrderIndex ?? request.WeekNumber,
            activityType = MapContentTypeToCategory(lesson.ContentType),
            contentType = lesson.ContentType.ToString(),
            lessonNumber = lesson.OrderIndex,
            title = lesson.Title,
            subtitle = lesson.Subtitle,
            durationMinutes = quizInfo?.TimeLimitMinutes ?? (request.DurationMinutes > 0 ? request.DurationMinutes : 45),
            isUnlocked = !lesson.IsLocked,
            description = lesson.BodyMarkdown,
            resourceUrl = lesson.ContentUrl,
            dueDate = finalDueDate,
            quizId = quizInfo?.Id.ToString(),
            password = quizInfo?.Password ?? request.Password
        });
    }

    /// <summary>
    /// Khóa / Mở khóa một bài học
    /// </summary>
    [HttpPost("lessons/{lessonId}/toggle-lock")]
    public async Task<IActionResult> ToggleLessonLock(Guid lessonId)
    {
        var lesson = await _db.Lessons.FindAsync(lessonId);
        if (lesson == null) return NotFound("Không tìm thấy bài học.");

        if (!await CanManageCourseAsync(lesson.CourseId))
            return StatusCode(403, new { message = "Bạn không có quyền khóa/mở khóa bài học này." });

        lesson.IsLocked = !lesson.IsLocked;
        await _db.SaveChangesAsync();

        return Ok(new { lessonId = lesson.Id, isLocked = lesson.IsLocked });
    }

    /// <summary>
    /// Xóa một bài học
    /// </summary>
    [HttpDelete("lessons/{lessonId}")]
    public async Task<IActionResult> DeleteLesson(Guid lessonId)
    {
        var lesson = await _db.Lessons
            .Include(l => l.Progresses)
            .Include(l => l.Quiz)
            .FirstOrDefaultAsync(l => l.Id == lessonId);
        if (lesson == null) return NotFound("Không tìm thấy bài học.");

        if (!await CanManageCourseAsync(lesson.CourseId))
            return StatusCode(403, new { message = "Bạn không có quyền xóa bài học này." });

        if (lesson.Progresses.Any())
        {
            _db.LessonProgresses.RemoveRange(lesson.Progresses);
        }

        if (lesson.Quiz != null)
        {
            var quiz = await _db.Quizzes
                .Include(q => q.Attempts)
                    .ThenInclude(qa => qa.Answers)
                .Include(q => q.Questions)
                    .ThenInclude(qq => qq.Options)
                .FirstOrDefaultAsync(q => q.Id == lesson.Quiz.Id);

            if (quiz != null)
            {
                foreach (var att in quiz.Attempts)
                {
                    _db.QuizAttemptAnswers.RemoveRange(att.Answers);
                }
                _db.QuizAttempts.RemoveRange(quiz.Attempts);
                foreach (var q in quiz.Questions)
                {
                    _db.QuizOptions.RemoveRange(q.Options);
                }
                _db.QuizQuestions.RemoveRange(quiz.Questions);
                _db.Quizzes.Remove(quiz);
            }
        }

        // Xóa hoàn toàn các bài tập (Assignment) liên kết với bài học này, cùng bài nộp của sinh viên
        var assignments = await _db.Assignments
            .Include(a => a.Submissions)
                .ThenInclude(s => s.Files)
            .Where(a => a.LessonId == lessonId || (a.CourseId == lesson.CourseId && a.Title == lesson.Title))
            .ToListAsync();

        foreach (var a in assignments)
        {
            if (a.Submissions != null)
            {
                foreach (var s in a.Submissions)
                {
                    if (s.Files != null && s.Files.Any())
                    {
                        _db.SubmissionFiles.RemoveRange(s.Files);
                    }
                }
                if (a.Submissions.Any())
                {
                    _db.Submissions.RemoveRange(a.Submissions);
                }
            }
            _db.Assignments.Remove(a);
        }

        _db.Lessons.Remove(lesson);
        await _db.SaveChangesAsync();

        return Ok(new { message = "Đã xóa bài học thành công." });
    }

    /// <summary>
    /// Giảng viên tải lên tệp tài liệu bài học qua IStorageService
    /// </summary>
    [HttpPost("upload-document")]
    public async Task<IActionResult> UploadDocument([FromForm] IFormFile? file)
    {
        if (file == null || file.Length == 0)
        {
            return BadRequest(new { message = "Vui lòng chọn tệp tài liệu để tải lên." });
        }

        var relativeUrl = await _storageService.SaveFileAsync(file, "documents");
        var originalFileName = Path.GetFileName(file.FileName);
        var extension = Path.GetExtension(originalFileName);
        var extLower = extension.ToLowerInvariant();
        var contentType = extLower switch
        {
            ".pdf" => "PDF",
            ".docx" or ".doc" => "DOCX",
            ".txt" => "TEXT",
            _ => "PDF"
        };

        return Ok(new
        {
            fileUrl = relativeUrl,
            fileName = originalFileName,
            fileSize = file.Length,
            contentType = contentType
        });
    }

    /// <summary>
    /// Giảng viên lấy chi tiết đề thi trắc nghiệm (bao gồm cả đáp án đúng) để xem hoặc chỉnh sửa
    /// </summary>
    [HttpGet("lessons/{lessonId}/quiz")]
    public async Task<IActionResult> GetTeacherLessonQuiz(Guid lessonId)
    {
        var lesson = await _db.Lessons.FindAsync(lessonId);
        if (lesson == null) return NotFound("Không tìm thấy bài học.");

        if (!await CanManageCourseAsync(lesson.CourseId))
            return StatusCode(403, new { message = "Bạn không có quyền xem đề thi trắc nghiệm của khóa học này." });

        var quiz = await _db.Quizzes
            .Include(q => q.Questions)
                .ThenInclude(qq => qq.Options)
            .FirstOrDefaultAsync(q => q.LessonId == lessonId);

        if (quiz == null)
        {
            return Ok(new
            {
                quizId = (string?)null,
                lessonId = lessonId.ToString(),
                title = "",
                passingScore = 5.00m,
                maxScore = 10.00m,
                timeLimitMinutes = 15,
                password = "",
                questions = new List<object>()
            });
        }

        return Ok(new
        {
            quizId = quiz.Id.ToString(),
            lessonId = quiz.LessonId.ToString(),
            title = quiz.Title,
            passingScore = quiz.PassingScore,
            maxScore = quiz.MaxScore,
            timeLimitMinutes = quiz.TimeLimitMinutes ?? 15,
            password = quiz.Password ?? "",
            questions = quiz.Questions.OrderBy(q => q.OrderIndex).Select(q => new
            {
                id = q.Id.ToString(),
                questionText = q.QuestionText,
                points = q.Points,
                explanation = q.Explanation,
                options = q.Options.Select(o => new
                {
                    id = o.Id.ToString(),
                    optionText = o.OptionText,
                    isCorrect = o.IsCorrect,
                    explanation = o.Explanation
                }).ToList()
            }).ToList()
        });
    }

    /// <summary>
    /// Giảng viên lọc câu hỏi từ Ngân hàng đề thi trong CSDL theo tuần học, hỗ trợ tự động trộn ngẫu nhiên đáp án
    /// </summary>
    [HttpGet("question-bank")]
    public async Task<IActionResult> GetQuestionBank(
        [FromQuery] int weekNumber = 1,
        [FromQuery] Guid? courseId = null,
        [FromQuery] bool shuffleOptions = true,
        [FromQuery] bool shuffleQuestions = false)
    {
        var query = _db.QuestionBanks
            .Include(qb => qb.Options)
            .Where(qb => qb.WeekNumber == weekNumber);

        if (courseId.HasValue && courseId.Value != Guid.Empty)
        {
            query = query.Where(qb => qb.CourseId == courseId.Value || qb.CourseId == null);
        }

        var list = await query.OrderBy(qb => qb.CreatedAt).ToListAsync();

        if (!list.Any())
        {
            list = await _db.QuestionBanks
                .Include(qb => qb.Options)
                .OrderBy(qb => qb.WeekNumber)
                .Take(5)
                .ToListAsync();
        }

        var result = list.Select(q =>
        {
            var optionsList = q.Options.AsEnumerable();
            if (shuffleOptions)
            {
                optionsList = optionsList.OrderBy(_ => Guid.NewGuid());
            }
            else
            {
                optionsList = optionsList.OrderBy(o => o.OrderIndex);
            }

            return new
            {
                id = q.Id.ToString(),
                weekNumber = q.WeekNumber,
                topic = q.Topic,
                questionText = q.QuestionText,
                points = q.Points,
                explanation = q.Explanation,
                options = optionsList.Select(o => new
                {
                    id = o.Id.ToString(),
                    optionText = o.OptionText,
                    isCorrect = o.IsCorrect,
                    explanation = o.Explanation
                }).ToList()
            };
        });

        if (shuffleQuestions)
        {
            result = result.OrderBy(_ => Guid.NewGuid());
        }

        return Ok(result.ToList());
    }
}
