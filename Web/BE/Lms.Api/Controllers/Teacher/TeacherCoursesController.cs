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

/// <summary>Giảng viên: danh sách/tạo khóa học, tổng quan, mật khẩu ghi danh.</summary>
[Authorize(Roles = "TEACHER,ADMIN")]
[ApiController]
[Route("api/teacher")]
public class TeacherCoursesController : TeacherControllerBase
{
    public TeacherCoursesController(
        LmsDbContext db,
        IPasswordHasher passwordHasher,
        IStorageService storageService,
        INotificationService notificationService)
        : base(db, passwordHasher, storageService, notificationService)
    {
    }

    /// <summary>
    /// Lấy danh sách khóa học mà giảng viên đang phụ trách
    /// </summary>
    [HttpGet("courses")]
    public async Task<IActionResult> GetTeacherCourses([FromQuery] Guid? teacherId)
    {
        var currentUserId = User.GetUserId();
        if (currentUserId == null) return Unauthorized(new { message = "Không xác thực được token." });

        var targetTeacherId = User.IsAdmin() && teacherId.HasValue 
            ? teacherId.Value 
            : currentUserId.Value;

        var courses = await _db.Courses
            .Include(c => c.Enrollments)
            .Include(c => c.Lessons)
            .Include(c => c.Semester)
            .Where(c => c.TeacherId == targetTeacherId)
            .OrderByDescending(c => c.Semester != null && c.Semester.IsCurrent)
            .ThenByDescending(c => c.Semester != null ? c.Semester.StartDate : DateTime.MinValue)
            .ThenBy(c => c.CourseCode)
            .ToListAsync();

        var result = courses.Select(c => new
        {
            id = c.Id.ToString(),
            courseCode = c.CourseCode,
            title = c.Title,
            department = c.Department ?? "",
            enrolledStudents = c.Enrollments.Count,
            lessonsCount = c.Lessons.Count,
            accessPassword = c.EnrollmentPassword,
            weightAttendance = c.WeightAttendance,
            weightAssignments = c.WeightAssignments,
            weightFinalExam = c.WeightFinalExam,
            credits = c.Credits,
            sectionCode = c.SectionCode,
            semesterName = c.Semester?.Name,
            isCurrentSemester = c.Semester?.IsCurrent ?? false
        });

        return Ok(result);
    }

    /// <summary>
    /// Tạo mới một khóa học do giảng viên phụ trách
    /// </summary>
    [HttpPost("courses")]
    public async Task<IActionResult> CreateCourse([FromBody] CreateTeacherCourseDto request, [FromQuery] Guid? teacherId)
    {
        var currentUserId = User.GetUserId();
        if (currentUserId == null) return Unauthorized(new { message = "Không xác thực được token." });

        var targetTeacherId = User.IsAdmin() && teacherId.HasValue 
            ? teacherId.Value 
            : currentUserId.Value;

        // Lớp do giảng viên tự mở thuộc học kỳ hiện hành, mã lớp kế tiếp của học phần trong học kỳ
        var code = request.CourseCode.Trim().ToUpperInvariant();
        var semester = await _db.Semesters.OrderByDescending(s => s.IsCurrent).ThenByDescending(s => s.StartDate).FirstOrDefaultAsync();
        var semesterId = semester?.Id;
        var usedSections = await _db.Courses.Where(c => c.CourseCode == code && c.SemesterId == semesterId)
            .Select(c => c.SectionCode).ToListAsync();
        var n = 1;
        while (usedSections.Contains(n.ToString("00"))) n++;
        var credits = request.Credits ?? 3;
        if (credits is < 1 or > 10) return BadRequest(new { message = "Số tín chỉ từ 1 đến 10." });

        var course = new Course
        {
            Id = Guid.NewGuid(),
            CourseCode = code,
            Title = request.Title.Trim(),
            TeacherId = targetTeacherId,
            SemesterId = semester?.Id,
            Credits = credits,
            SectionCode = n.ToString("00"),
            Description = request.Description ?? "Học phần LMS trực tuyến",
            IsPublished = true,
            WeightAttendance = request.WeightAttendance > 0 ? request.WeightAttendance : 10,
            WeightAssignments = request.WeightAssignments > 0 ? request.WeightAssignments : 30,
            WeightFinalExam = request.WeightFinalExam > 0 ? request.WeightFinalExam : 60,
            CreatedAt = DateTime.UtcNow,
            UpdatedAt = DateTime.UtcNow
        };

        // Tạo sẵn section tuần 1 mặc định
        var defaultSection = new CourseSection
        {
            Id = Guid.NewGuid(),
            CourseId = course.Id,
            Title = "Week 1: Bắt đầu học phần",
            OrderIndex = 1,
            IsExpanded = true,
            IsLocked = false
        };

        _db.Courses.Add(course);
        _db.CourseSections.Add(defaultSection);
        await _db.SaveChangesAsync();

        return Ok(new
        {
            id = course.Id.ToString(),
            courseCode = course.CourseCode,
            title = course.Title,
            department = course.Department ?? "",
            enrolledStudents = 0,
            lessonsCount = 0,
            weightAttendance = course.WeightAttendance,
            weightAssignments = course.WeightAssignments,
            weightFinalExam = course.WeightFinalExam,
            credits = course.Credits,
            sectionCode = course.SectionCode,
            semesterName = semester?.Name,
            isCurrentSemester = semester?.IsCurrent ?? false
        });
    }

    /// <summary>
    /// Lấy tổng quan số liệu giảng dạy của giảng viên
    /// </summary>
    [HttpGet("overview")]
    public async Task<IActionResult> GetTeacherOverview([FromQuery] Guid? teacherId)
    {
        var currentUserId = User.GetUserId();
        if (currentUserId == null) return Unauthorized(new { message = "Không xác thực được token." });

        var targetTeacherId = User.IsAdmin() && teacherId.HasValue ? teacherId.Value : currentUserId.Value;

        var courses = await _db.Courses
            .Include(c => c.Enrollments)
            .Include(c => c.Assignments)
                .ThenInclude(a => a.Submissions)
            .Where(c => c.TeacherId == targetTeacherId)
            .ToListAsync();

        int totalCourses = courses.Count;
        int totalStudents = courses.Sum(c => c.Enrollments.Count);
        int pendingSubmissions = courses.Sum(c => c.Assignments.Sum(a => a.Submissions.Count(s => s.Status == SubmissionStatus.SUBMITTED)));

        var allEnrollments = courses.SelectMany(c => c.Enrollments).ToList();
        double averageProgress = allEnrollments.Any()
            ? Math.Round((double)allEnrollments.Average(e => (double)e.ProgressPercentage), 0)
            : 0;

        var courseIds = courses.Select(c => c.Id).ToList();
        var recentSubmissions = await _db.Submissions
            .Include(s => s.Assignment)
                .ThenInclude(a => a.Course)
            .Include(s => s.Student)
                .ThenInclude(st => st.StudentProfile)
            .Include(s => s.Files)
            .Where(s => courseIds.Contains(s.Assignment.CourseId))
            .OrderByDescending(s => s.SubmittedAt)
            .Take(10)
            .Select(s => new
            {
                id = s.Id.ToString(),
                courseId = s.Assignment.CourseId.ToString(),
                courseCode = s.Assignment.Course.CourseCode,
                assignmentTitle = s.Assignment.Title,
                studentName = s.Student.FullName,
                studentCode = s.Student.StudentProfile != null ? s.Student.StudentProfile.StudentCode : "SV2024",
                submittedAt = s.SubmittedAt.ToString("yyyy-MM-dd HH:mm"),
                fileUrl = s.FileUrl ?? "",
                gitRepoUrl = s.GitRepoUrl ?? "",
                submissionText = s.SubmissionText ?? "",
                grade = s.Grade.HasValue ? (double?)s.Grade.Value : null,
                feedback = s.Feedback,
                status = s.Status.ToString()
            })
            .ToListAsync();

        return Ok(new
        {
            totalCourses,
            assignedCoursesCount = totalCourses,
            totalStudents,
            totalStudentsCount = totalStudents,
            pendingSubmissions,
            pendingSubmissionsCount = pendingSubmissions,
            averageProgress,
            averagePassRate = averageProgress,
            recentSubmissions
        });
    }

    /// <summary>
    /// Giảng viên cập nhật hoặc gỡ bỏ mật khẩu ghi danh của khóa học
    /// </summary>
    [HttpPost("courses/{courseId}/password")]
    public async Task<IActionResult> UpdateCoursePassword(Guid courseId, [FromBody] UpdateCoursePasswordDto request)
    {
        if (!await CanManageCourseAsync(courseId))
            return StatusCode(403, new { message = "Bạn không có quyền cập nhật mật khẩu của khóa học này." });

        var course = await _db.Courses.FindAsync(courseId);
        if (course == null) return NotFound(new { message = "Không tìm thấy khóa học." });

        course.EnrollmentPassword = string.IsNullOrWhiteSpace(request.Password) ? null : request.Password.Trim();
        course.UpdatedAt = DateTime.UtcNow;
        await _db.SaveChangesAsync();

        return Ok(new
        {
            courseId = course.Id.ToString(),
            hasPassword = !string.IsNullOrEmpty(course.EnrollmentPassword),
            accessPassword = course.EnrollmentPassword,
            message = string.IsNullOrEmpty(course.EnrollmentPassword)
                ? "Đã gỡ bỏ mật khẩu ghi danh khóa học."
                : "Đã cập nhật mật khẩu ghi danh khóa học thành công trong CSDL!"
        });
    }
}
