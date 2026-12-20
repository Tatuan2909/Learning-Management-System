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

/// <summary>Giảng viên: thông báo của khóa học.</summary>
[Authorize(Roles = "TEACHER,ADMIN")]
[ApiController]
[Route("api/teacher")]
public class TeacherAnnouncementsController : TeacherControllerBase
{
    public TeacherAnnouncementsController(
        LmsDbContext db,
        IPasswordHasher passwordHasher,
        IStorageService storageService,
        INotificationService notificationService)
        : base(db, passwordHasher, storageService, notificationService)
    {
    }

    /// <summary>
    /// Lấy danh sách thông báo của khóa học
    /// </summary>
    [HttpGet("courses/{courseId}/announcements")]
    public async Task<IActionResult> GetAnnouncements(Guid courseId)
    {
        if (!await CanManageCourseAsync(courseId))
            return StatusCode(403, new { message = "Bạn không có quyền xem thông báo của khóa học này." });

        var announcements = await _db.Announcements
            .Include(a => a.Course)
            .Where(a => a.CourseId == courseId)
            .OrderByDescending(a => a.IsPinned)
            .ThenByDescending(a => a.CreatedAt)
            .ToListAsync();

        var result = announcements.Select(a => new
        {
            id = a.Id.ToString(),
            courseId = a.CourseId.ToString(),
            courseCode = a.Course.CourseCode,
            title = a.Title,
            content = a.Content,
            isPinned = a.IsPinned,
            createdAt = a.CreatedAt.ToString("yyyy-MM-dd HH:mm")
        });

        return Ok(result);
    }

    /// <summary>
    /// Giảng viên đăng thông báo mới trong khóa học
    /// </summary>
    [HttpPost("courses/{courseId}/announcements")]
    public async Task<IActionResult> CreateAnnouncement(Guid courseId, [FromBody] CreateAnnouncementDto request, [FromQuery] Guid? teacherId)
    {
        if (!await CanManageCourseAsync(courseId))
            return StatusCode(403, new { message = "Bạn không có quyền đăng thông báo trong khóa học này." });

        var currentUserId = User.GetUserId();
        if (currentUserId == null) return Unauthorized(new { message = "Không xác thực được token." });

        var targetTeacherId = User.IsAdmin() && teacherId.HasValue ? teacherId.Value : currentUserId.Value;
        var course = await _db.Courses.FindAsync(courseId);
        if (course == null) return NotFound("Khóa học không tồn tại.");

        var announcement = new Announcement
        {
            Id = Guid.NewGuid(),
            CourseId = courseId,
            TeacherId = targetTeacherId,
            Title = request.Title,
            Content = request.Content,
            IsPinned = request.IsPinned,
            CreatedAt = DateTime.UtcNow,
            UpdatedAt = DateTime.UtcNow
        };

        _db.Announcements.Add(announcement);
        await _db.SaveChangesAsync();

        // Gửi thông báo thời gian thực đến toàn bộ sinh viên trong môn học
        try
        {
            var summary = (announcement.Content ?? "").Length > 120
                ? (announcement.Content ?? "").Substring(0, 117) + "..."
                : (announcement.Content ?? "");

            await _notificationService.SendNotificationToCourseStudentsAsync(
                courseId,
                $"[Thông báo môn {course.CourseCode}] {announcement.Title}",
                summary,
                "ANNOUNCEMENT",
                $"/course/{courseId}"
            );
        }
        catch
        {
            // Bỏ qua lỗi gửi thông báo để không ảnh hưởng luồng tạo thông báo
        }

        return Ok(new
        {
            id = announcement.Id.ToString(),
            courseId = announcement.CourseId.ToString(),
            courseCode = course.CourseCode,
            title = announcement.Title,
            content = announcement.Content,
            isPinned = announcement.IsPinned,
            createdAt = announcement.CreatedAt.ToString("yyyy-MM-dd HH:mm")
        });
    }
}
