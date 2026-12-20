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

/// <summary>
/// Lớp nền cho các API của giảng viên (route gốc /api/teacher): dùng chung phụ thuộc,
/// kiểm tra quyền quản lý khóa học và các hàm chuyển đổi.
/// </summary>
[Authorize(Roles = "TEACHER,ADMIN")]
[ApiController]
public abstract class TeacherControllerBase : ControllerBase
{
    protected readonly LmsDbContext _db;
    protected readonly IPasswordHasher _passwordHasher;
    protected readonly IStorageService _storageService;
    protected readonly INotificationService _notificationService;

    protected TeacherControllerBase(
        LmsDbContext db,
        IPasswordHasher passwordHasher,
        IStorageService storageService,
        INotificationService notificationService)
    {
        _db = db;
        _passwordHasher = passwordHasher;
        _storageService = storageService;
        _notificationService = notificationService;
    }

    /// <summary>Admin quản lý mọi khóa học; giảng viên chỉ quản lý khóa học mình phụ trách.</summary>
    protected async Task<bool> CanManageCourseAsync(Guid courseId)
    {
        if (User.IsAdmin()) return true;
        var currentTeacherId = User.GetUserId();
        if (currentTeacherId == null) return false;
        return await _db.Courses.AnyAsync(c => c.Id == courseId && c.TeacherId == currentTeacherId.Value);
    }

    protected static string MapContentTypeToCategory(LessonContentType contentType)
    {
        return contentType switch
        {
            LessonContentType.VIDEO => "LECTURE",
            LessonContentType.SCORM => "LECTURE",
            LessonContentType.OVERVIEW => "LECTURE",
            LessonContentType.PDF => "DOCUMENT",
            LessonContentType.DOCX => "DOCUMENT",
            LessonContentType.LINK => "DOCUMENT",
            LessonContentType.PRACTICE => "PRACTICE",
            LessonContentType.QUIZ => "QUIZ",
            LessonContentType.ANNOUNCEMENT => "FORUM",
            _ => "LECTURE"
        };
    }

    protected static LessonContentType ParseActivityTypeToContentType(string? activityType, string? resourceUrl = null)
    {
        var raw = activityType?.Trim().ToUpper() ?? "";
        if (raw == "DOCUMENT")
        {
            if (!string.IsNullOrWhiteSpace(resourceUrl))
            {
                var lower = resourceUrl.ToLowerInvariant();
                if (lower.EndsWith(".docx") || lower.EndsWith(".doc")) return LessonContentType.DOCX;
                if (lower.EndsWith(".pdf")) return LessonContentType.PDF;
                if (lower.EndsWith(".txt")) return LessonContentType.TEXT;
            }
            return LessonContentType.PDF;
        }

        return raw switch
        {
            "LECTURE" => LessonContentType.VIDEO,
            "DOCUMENT" => LessonContentType.PDF,
            "PRACTICE" => LessonContentType.PRACTICE,
            "QUIZ" => LessonContentType.QUIZ,
            "FORUM" => LessonContentType.ANNOUNCEMENT,
            "VIDEO" => LessonContentType.VIDEO,
            "SCORM" => LessonContentType.SCORM,
            "OVERVIEW" => LessonContentType.OVERVIEW,
            "PDF" => LessonContentType.PDF,
            "DOCX" => LessonContentType.DOCX,
            "LINK" => LessonContentType.LINK,
            "TEXT" => LessonContentType.TEXT,
            _ => LessonContentType.VIDEO
        };
    }

    protected static object ToCourseStudentResponse(Enrollment enrollment)
    {
        var student = enrollment.Student;
        var profile = student.StudentProfile;

        return new
        {
            id = enrollment.StudentId.ToString(),
            courseId = enrollment.CourseId.ToString(),
            studentCode = profile?.StudentCode ?? "SV2024" + enrollment.StudentId.ToString()[..4],
            fullName = student.FullName,
            email = student.Email,
            className = profile?.AdministrativeClass ?? "CNTT-K65",
            enrolledAt = enrollment.EnrolledAt.ToString("yyyy-MM-dd"),
            progressPercentage = (double)enrollment.ProgressPercentage,
            status = enrollment.Status
        };
    }
}
