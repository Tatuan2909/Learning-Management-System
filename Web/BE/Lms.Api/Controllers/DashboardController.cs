using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using Lms.Api.Extensions;
using Lms.Application.Grading;
using Lms.Application.Interfaces;
using Lms.Domain.Entities;
using Lms.Infrastructure.Data;
using Lms.Infrastructure.Services;

namespace Lms.Api.Controllers;

[Authorize]
[ApiController]
[Route("api/student")]
public class DashboardController : ControllerBase
{
    private readonly IDashboardService _dashboardService;
    private readonly LmsDbContext _db;
    private readonly IExamService _exams;
    private readonly IAttendanceService _attendance;
    private readonly IGradingService _grading;
    private readonly INotificationService _notifications;

    public DashboardController(IDashboardService dashboardService, LmsDbContext db, IExamService exams,
        IAttendanceService attendance, IGradingService grading, INotificationService notifications)
    {
        _dashboardService = dashboardService;
        _db = db;
        _exams = exams;
        _attendance = attendance;
        _grading = grading;
        _notifications = notifications;
    }

    /// <summary>Lịch thi kết thúc học phần của sinh viên đang đăng nhập.</summary>
    [HttpGet("exams")]
    public async Task<IActionResult> GetMyExams()
    {
        var userId = User.GetUserId();
        if (userId == null) return Unauthorized(new { message = "Chưa đăng nhập." });
        return Ok(await _exams.GetStudentExamsAsync(userId.Value));
    }

    /// <summary>Tình hình điểm danh của sinh viên đang đăng nhập trong một lớp học phần.</summary>
    [HttpGet("courses/{courseId}/attendance")]
    public async Task<IActionResult> GetMyAttendance(Guid courseId)
    {
        var userId = User.GetUserId();
        if (userId == null) return Unauthorized(new { message = "Chưa đăng nhập." });
        return this.ToActionResult(await _attendance.GetStudentAttendanceAsync(courseId, userId.Value));
    }

    /// <summary>Sinh viên gửi đơn phúc khảo điểm thi (trong hạn sau khi công bố điểm).</summary>
    [HttpPost("courses/{courseId}/appeals")]
    public async Task<IActionResult> CreateAppeal(Guid courseId, [FromBody] CreateAppealRequest request)
    {
        var userId = User.GetUserId();
        if (userId == null || !User.IsStudent()) return StatusCode(403, new { message = "Chỉ sinh viên được gửi phúc khảo." });

        var result = await _grading.CreateAppealAsync(courseId, userId.Value, request?.Reason ?? "");
        if (result.IsOk)
        {
            var teacherId = await _db.Courses.Where(c => c.Id == courseId).Select(c => c.TeacherId).FirstAsync();
            var a = result.Value!;
            await _notifications.SendNotificationAsync(teacherId, $"Đơn phúc khảo {a.CourseCode}",
                $"{a.FullName} ({a.StudentCode}) gửi phúc khảo điểm thi {a.OldExamScore:0.##}.", "GRADE", "/teacher");
        }
        return this.ToActionResult(result);
    }

    /// <summary>
    /// Module 8: Widget Đếm ngược Deadline (Upcoming Deadlines Widget)
    /// Lọc các bài tập/bài thi chưa nộp, DueDate > Current_Time, sắp xếp tăng dần theo thời gian còn lại.
    /// </summary>
    [HttpGet("upcoming-deadlines")]
    public async Task<IActionResult> GetUpcomingDeadlines([FromQuery] Guid? studentId)
    {
        var currentUserId = User.GetUserId();
        var targetStudentId = User.IsAdmin() || User.IsTeacher()
            ? (studentId ?? currentUserId ?? Guid.Empty)
            : (currentUserId ?? studentId ?? Guid.Empty);

        if (targetStudentId == Guid.Empty)
            return Unauthorized(new { message = "Chưa đăng nhập hoặc không xác định được danh tính sinh viên." });

        var result = await _dashboardService.GetUpcomingDeadlinesAsync(targetStudentId);
        return Ok(result);
    }

    /// <summary>
    /// Bảng điểm chi tiết toàn bộ học phần của sinh viên (Student Academic Transcript) - 100% CSDL
    /// </summary>
    [HttpGet("transcript")]
    public async Task<IActionResult> GetStudentTranscript([FromQuery] Guid? studentId)
    {
        var currentUserId = User.GetUserId();
        if (currentUserId == null)
            return Unauthorized(new { message = "Chưa đăng nhập hoặc không xác định được danh tính người dùng." });

        Guid targetStudentId;
        if (User.IsAdmin())
        {
            targetStudentId = studentId ?? currentUserId.Value;
        }
        else if (User.IsTeacher())
        {
            targetStudentId = studentId ?? currentUserId.Value;
        }
        else
        {
            // Sinh viên chỉ được xem bảng điểm của chính mình
            targetStudentId = currentUserId.Value;
        }

        var student = await _db.Users
            .Include(u => u.StudentProfile)
            .FirstOrDefaultAsync(u => u.Id == targetStudentId);

        if (student == null)
            return NotFound(new { message = "Không tìm thấy sinh viên." });

        var enrollmentsQuery = _db.Enrollments
            .Include(e => e.Course)
                .ThenInclude(c => c.Semester)
            .Include(e => e.Appeals)
            .Include(e => e.Course)
                .ThenInclude(c => c.Teacher)
            .Include(e => e.Course)
                .ThenInclude(c => c.Assignments)
            .Include(e => e.FinalGrade)
            .Where(e => e.StudentId == targetStudentId)
            .AsQueryable();

        // Nếu giảng viên xem transcript của sinh viên, chỉ hiển thị các khóa do giảng viên này phụ trách
        if (User.IsTeacher() && !User.IsAdmin() && targetStudentId != currentUserId.Value)
        {
            enrollmentsQuery = enrollmentsQuery.Where(e => e.Course.TeacherId == currentUserId.Value);
        }

        var enrollments = await enrollmentsQuery
            .OrderByDescending(e => e.EnrolledAt)
            .ToListAsync();

        var allSubmissions = await _db.Submissions
            .Include(s => s.Files)
            .Where(s => s.StudentId == targetStudentId)
            .ToListAsync();

        var courseItems = new List<TranscriptCourse>();

        foreach (var e in enrollments)
        {
            var course = e.Course;
            var fg = e.FinalGrade;

            var wAtt = course.WeightAttendance > 0 ? course.WeightAttendance : 10m;
            var wAss = course.WeightAssignments > 0 ? course.WeightAssignments : 30m;
            var wExam = course.WeightFinalExam > 0 ? course.WeightFinalExam : 60m;

            var courseAssignments = course.Assignments.OrderBy(a => a.DueDate).ToList();
            var assignmentDetails = new List<object>();
            var gradedAssignmentScores = new List<decimal>();

            foreach (var a in courseAssignments)
            {
                var sub = allSubmissions.FirstOrDefault(s => s.AssignmentId == a.Id);
                if (sub != null && sub.Grade.HasValue)
                {
                    gradedAssignmentScores.Add(sub.Grade.Value);
                }

                assignmentDetails.Add(new
                {
                    id = a.Id.ToString(),
                    title = a.Title,
                    dueDate = a.DueDate.ToString("yyyy-MM-dd HH:mm"),
                    maxScore = (double)a.MaxScore,
                    isSubmitted = sub != null,
                    submittedAt = sub?.SubmittedAt.ToString("yyyy-MM-dd HH:mm"),
                    grade = sub?.Grade.HasValue == true ? (double?)sub.Grade.Value : null,
                    feedback = sub?.Feedback,
                    status = sub != null ? sub.Status.ToString() : (a.DueDate < DateTime.UtcNow ? "OVERDUE" : "NOT_SUBMITTED"),
                    submissionText = sub?.SubmissionText,
                    gitRepoUrl = sub?.GitRepoUrl,
                    files = sub != null ? sub.Files.Select(f => new
                    {
                        id = f.Id.ToString(),
                        fileName = f.FileName,
                        fileUrl = f.FileUrl,
                        fileSize = f.FileSize,
                        fileType = f.FileType
                    }).ToList() : new()
                });
            }

            decimal att, ass, exam, total, gpa4;
            string letter;
            bool isPassed;
            var attendanceScores = fg == null ? await AttendanceCalculator.LoadScoresAsync(_db, course.Id) : null;

            if (fg != null)
            {
                att = fg.AttendanceScore;
                ass = fg.AssignmentsScore;
                exam = fg.FinalExamScore;
                total = fg.TotalScore;
                // Tính lại theo quy tắc hiện hành (thi kết thúc học phần dưới 5 thì F)
                letter = GradeCalculator.ToLetter(total, exam);
                gpa4 = GradeCalculator.ToGpa4(total, exam);
                isPassed = GradeCalculator.IsPassed(total, exam);
            }
            else
            {
                att = AttendanceCalculator.ScoreFor(attendanceScores, e.StudentId, e.ProgressPercentage);
                ass = gradedAssignmentScores.Any() ? Math.Round(gradedAssignmentScores.Average(), 2) : 0.0m;
                exam = 0.0m;
                total = GradeCalculator.ProvisionalTotal(att, gradedAssignmentScores.Any() ? ass : null, wAtt, wAss);
                letter = "Đang học";
                gpa4 = GradeCalculator.ToGpa4(total);
                isPassed = false;
            }

            var appeal = e.Appeals.OrderByDescending(a => a.CreatedAt).FirstOrDefault();
            var appealDeadline = fg is { IsLocked: true } ? fg.LockedAt?.AddDays(GradeCalculator.AppealWindowDays) : null;

            courseItems.Add(new TranscriptCourse
            {
                EnrollmentId = e.Id,
                CourseId = course.Id.ToString(),
                CourseCode = course.CourseCode,
                CourseTitle = course.Title,
                SectionCode = course.SectionCode,
                TeacherName = course.Teacher?.FullName ?? "Giảng viên",
                Credits = course.Credits,
                SemesterId = course.SemesterId?.ToString(),
                SemesterName = course.Semester?.Name ?? "Chưa xếp học kỳ",
                SemesterStart = course.Semester?.StartDate,
                WeightAttendance = (double)wAtt,
                WeightAssignments = (double)wAss,
                WeightFinalExam = (double)wExam,
                AttendanceScore = (double)att,
                AttendanceFromRecords = fg == null && attendanceScores != null,
                AssignmentScore = (double)ass,
                ExamScore = (double)exam,
                TotalScore = (double)total,
                LetterGrade = letter,
                Gpa4 = (double)gpa4,
                IsPassed = isPassed,
                ProgressPercentage = (double)e.ProgressPercentage,
                IsFinalized = fg != null,
                IsLocked = fg?.IsLocked ?? false,
                FinalizedAt = fg?.FinalizedAt?.ToString("yyyy-MM-dd HH:mm"),
                Status = fg != null ? (isPassed ? "PASSED" : "FAILED") : "IN_PROGRESS",
                EnrollmentStatus = e.Status,
                AppealStatus = appeal?.Status,
                AppealResponse = appeal?.Response,
                CanAppeal = fg != null && appeal == null && appealDeadline > DateTime.UtcNow,
                AppealDeadline = appealDeadline?.ToString("yyyy-MM-dd HH:mm"),
                Assignments = assignmentDetails
            });
        }

        // Học lại / cải thiện: mỗi học phần (CourseCode) chỉ tính lần có kết quả tốt nhất
        var attempts = courseItems.Select(c => new CourseAttempt(c.EnrollmentId, c.CourseCode, c.Credits,
            (decimal)c.TotalScore, (decimal)c.Gpa4, c.IsPassed, c.IsFinalized, c.SemesterStart)).ToList();
        var counted = GradeCalculator.PickCountedAttempts(attempts);
        var attemptsPerCode = courseItems.GroupBy(c => c.CourseCode.ToUpperInvariant()).ToDictionary(g => g.Key, g => g.Count());
        foreach (var c in courseItems)
        {
            c.IsCounted = counted.Contains(c.EnrollmentId);
            c.IsRetake = attemptsPerCode[c.CourseCode.ToUpperInvariant()] > 1
                && courseItems.Any(o => o.CourseCode.Equals(c.CourseCode, StringComparison.OrdinalIgnoreCase)
                    && (o.SemesterStart ?? DateTime.MinValue) < (c.SemesterStart ?? DateTime.MinValue));
        }

        var countedAttempts = attempts.Where(a => counted.Contains(a.EnrollmentId)).ToList();
        var (gpa10, gpa4Total, _) = GradeCalculator.WeightedGpa(countedAttempts);
        var finalizedItems = courseItems.Where(c => c.IsFinalized).ToList();
        var latestPerCode = courseItems
            .GroupBy(c => c.CourseCode.ToUpperInvariant())
            .Select(g => g.OrderByDescending(c => c.SemesterStart ?? DateTime.MinValue).First())
            .ToList();

        var semesters = courseItems
            .GroupBy(c => new { c.SemesterId, c.SemesterName, c.SemesterStart })
            .OrderByDescending(g => g.Key.SemesterStart ?? DateTime.MinValue)
            .Select(g =>
            {
                var finalized = attempts.Where(a => a.IsFinalized && g.Any(c => c.EnrollmentId == a.EnrollmentId)).ToList();
                var (sGpa10, sGpa4, sCredits) = GradeCalculator.WeightedGpa(finalized);
                return new
                {
                    semesterId = g.Key.SemesterId,
                    semesterName = g.Key.SemesterName,
                    startDate = g.Key.SemesterStart?.ToString("yyyy-MM-dd"),
                    registeredCredits = g.Sum(c => c.Credits),
                    gradedCredits = sCredits,
                    earnedCredits = finalized.Where(a => a.IsPassed).Sum(a => a.Credits),
                    gpa10 = (double)sGpa10,
                    gpa4 = (double)sGpa4,
                    courseIds = g.Select(c => c.CourseId).ToList()
                };
            })
            .ToList();

        return Ok(new
        {
            student = new
            {
                id = student.Id.ToString(),
                fullName = student.FullName,
                email = student.Email,
                studentCode = student.StudentProfile?.StudentCode ?? "SV2024",
                className = student.StudentProfile?.AdministrativeClass ?? "CNTT-K65",
                major = student.StudentProfile?.Major ?? "Công nghệ Thông tin"
            },
            summary = new
            {
                totalCourses = latestPerCode.Count,
                passedCourses = latestPerCode.Count(c => courseItems.Any(o => o.CourseCode == c.CourseCode && o.IsCounted && o.IsPassed)),
                inProgressCourses = courseItems.Count(c => !c.IsFinalized),
                failedCourses = latestPerCode.Count(c => c.IsFinalized && !courseItems.Any(o => o.CourseCode == c.CourseCode && o.IsCounted && o.IsPassed)),
                totalCredits = latestPerCode.Sum(c => c.Credits),
                earnedCredits = countedAttempts.Where(a => a.IsPassed).Sum(a => a.Credits),
                averageGpa10 = (double)gpa10,
                averageGpa4 = (double)gpa4Total,
                overallGrade = finalizedItems.Any() ? GradeCalculator.ToLetter(gpa10) : "Đang tích lũy"
            },
            semesters,
            courses = courseItems
        });
    }

    /// <summary>
    /// Xem bảng điểm chi tiết của sinh viên cho 1 học phần cụ thể
    /// </summary>
    [HttpGet("courses/{courseId}/grades")]
    public async Task<IActionResult> GetCourseStudentGrades(Guid courseId, [FromQuery] Guid? studentId)
    {
        var currentUserId = User.GetUserId();
        if (currentUserId == null)
            return Unauthorized(new { message = "Chưa đăng nhập hoặc không xác định được danh tính người dùng." });

        var course = await _db.Courses.FindAsync(courseId);
        if (course == null) return NotFound(new { message = "Khóa học không tồn tại." });

        Guid targetStudentId;
        if (User.IsAdmin())
        {
            targetStudentId = studentId ?? currentUserId.Value;
        }
        else if (User.IsTeacher())
        {
            if (course.TeacherId != currentUserId.Value)
            {
                return StatusCode(403, new { message = "Bạn không có quyền xem điểm của khóa học do giảng viên khác phụ trách." });
            }
            targetStudentId = studentId ?? currentUserId.Value;
        }
        else
        {
            // Sinh viên chỉ được xem điểm của chính mình
            targetStudentId = currentUserId.Value;
        }

        var enrollment = await _db.Enrollments
            .Include(e => e.Course)
                .ThenInclude(c => c.Teacher)
            .Include(e => e.Course)
                .ThenInclude(c => c.Assignments)
            .Include(e => e.FinalGrade)
            .FirstOrDefaultAsync(e => e.CourseId == courseId && e.StudentId == targetStudentId);

        if (enrollment == null)
            return NotFound(new { message = "Không tìm thấy ghi danh của sinh viên cho khóa học này." });

        course = enrollment.Course;
        var fg = enrollment.FinalGrade;

        var submissions = await _db.Submissions
            .Include(s => s.Files)
            .Where(s => s.StudentId == targetStudentId && s.Assignment.CourseId == courseId)
            .ToListAsync();

        var wAtt = course.WeightAttendance > 0 ? course.WeightAttendance : 10m;
        var wAss = course.WeightAssignments > 0 ? course.WeightAssignments : 30m;
        var wExam = course.WeightFinalExam > 0 ? course.WeightFinalExam : 60m;
        var totalWeight = wAtt + wAss + wExam;
        if (totalWeight <= 0) totalWeight = 100m;

        var assignmentDetails = new List<object>();
        var gradedScores = new List<decimal>();

        foreach (var a in course.Assignments.OrderBy(a => a.DueDate))
        {
            var sub = submissions.FirstOrDefault(s => s.AssignmentId == a.Id);
            if (sub?.Grade.HasValue == true)
            {
                gradedScores.Add(sub.Grade.Value);
            }

            assignmentDetails.Add(new
            {
                id = a.Id.ToString(),
                title = a.Title,
                dueDate = a.DueDate.ToString("yyyy-MM-dd HH:mm"),
                maxScore = (double)a.MaxScore,
                isSubmitted = sub != null,
                submittedAt = sub?.SubmittedAt.ToString("yyyy-MM-dd HH:mm"),
                grade = sub?.Grade.HasValue == true ? (double?)sub.Grade.Value : null,
                feedback = sub?.Feedback,
                status = sub != null ? sub.Status.ToString() : (a.DueDate < DateTime.UtcNow ? "OVERDUE" : "NOT_SUBMITTED"),
                files = sub != null ? sub.Files.Select(f => new
                {
                    id = f.Id.ToString(),
                    fileName = f.FileName,
                    fileUrl = f.FileUrl,
                    fileSize = f.FileSize,
                    fileType = f.FileType
                }).ToList() : new()
            });
        }

        decimal att;
        decimal ass;
        decimal exam;
        decimal total;
        string letter;
        decimal gpa4;
        bool isPassed;

        if (fg != null)
        {
            att = fg.AttendanceScore;
            ass = fg.AssignmentsScore;
            exam = fg.FinalExamScore;
            total = fg.TotalScore;
            // Tính lại theo quy tắc hiện hành (thi kết thúc học phần dưới 5 thì F)
            letter = GradeCalculator.ToLetter(total, exam);
            gpa4 = GradeCalculator.ToGpa4(total, exam);
            isPassed = GradeCalculator.IsPassed(total, exam);
        }
        else
        {
            att = AttendanceCalculator.ScoreFor(await AttendanceCalculator.LoadScoresAsync(_db, courseId), targetStudentId, enrollment.ProgressPercentage);
            ass = gradedScores.Any() ? Math.Round(gradedScores.Average(), 2) : 0.0m;
            exam = 0.0m;
            total = GradeCalculator.ProvisionalTotal(att, gradedScores.Any() ? ass : null, wAtt, wAss);
            var gradeCalc = CalculateGradeLetterAndGpa4(total);
            letter = "Đang học";
            gpa4 = gradeCalc.gpa4;
            isPassed = false;
        }

        return Ok(new
        {
            courseId = course.Id.ToString(),
            courseCode = course.CourseCode,
            courseTitle = course.Title,
            teacherName = course.Teacher?.FullName ?? "Giảng viên",
            credits = course.Credits,
            weightAttendance = (double)wAtt,
            weightAssignments = (double)wAss,
            weightFinalExam = (double)wExam,
            attendanceScore = (double)att,
            assignmentScore = (double)ass,
            examScore = (double)exam,
            totalScore = (double)total,
            letterGrade = letter,
            gpa4 = (double)gpa4,
            isPassed = isPassed,
            progressPercentage = (double)enrollment.ProgressPercentage,
            isFinalized = fg != null,
            status = fg != null ? (isPassed ? "PASSED" : "FAILED") : "IN_PROGRESS",
            assignments = assignmentDetails
        });
    }

    private static (string letter, decimal gpa4) CalculateGradeLetterAndGpa4(decimal totalScore) =>
        (GradeCalculator.ToLetter(totalScore), GradeCalculator.ToGpa4(totalScore));
}

/// <summary>Một dòng học phần trong bảng điểm sinh viên (JSON camelCase).</summary>
internal sealed class TranscriptCourse
{
    [System.Text.Json.Serialization.JsonIgnore] public Guid EnrollmentId { get; set; }
    [System.Text.Json.Serialization.JsonIgnore] public DateTime? SemesterStart { get; set; }
    public string CourseId { get; set; } = "";
    public string CourseCode { get; set; } = "";
    public string CourseTitle { get; set; } = "";
    public string SectionCode { get; set; } = "";
    public string TeacherName { get; set; } = "";
    public int Credits { get; set; }
    public string? SemesterId { get; set; }
    public string SemesterName { get; set; } = "";
    public double WeightAttendance { get; set; }
    public double WeightAssignments { get; set; }
    public double WeightFinalExam { get; set; }
    public double AttendanceScore { get; set; }
    public bool AttendanceFromRecords { get; set; }
    public double AssignmentScore { get; set; }
    public double ExamScore { get; set; }
    public double TotalScore { get; set; }
    public string LetterGrade { get; set; } = "";
    public double Gpa4 { get; set; }
    public bool IsPassed { get; set; }
    public double ProgressPercentage { get; set; }
    public bool IsFinalized { get; set; }
    public bool IsLocked { get; set; }
    public string? FinalizedAt { get; set; }
    public string Status { get; set; } = "";
    public string EnrollmentStatus { get; set; } = "";
    /// <summary>Lần học này được tính vào GPA / tín chỉ tích lũy.</summary>
    public bool IsCounted { get; set; }
    /// <summary>Đây là lần học lại / cải thiện (đã học học phần này ở học kỳ trước).</summary>
    public bool IsRetake { get; set; }
    public string? AppealStatus { get; set; }
    public string? AppealResponse { get; set; }
    public bool CanAppeal { get; set; }
    public string? AppealDeadline { get; set; }
    public List<object> Assignments { get; set; } = new();
}

public sealed record CreateAppealRequest(string Reason);
