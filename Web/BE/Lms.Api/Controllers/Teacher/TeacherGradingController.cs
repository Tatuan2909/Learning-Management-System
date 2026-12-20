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

/// <summary>Giảng viên: chấm bài nộp và bảng điểm tổng kết.</summary>
[Authorize(Roles = "TEACHER,ADMIN")]
[ApiController]
[Route("api/teacher")]
public class TeacherGradingController : TeacherControllerBase
{
    private readonly IGradingService _gradingService;

    public TeacherGradingController(
        LmsDbContext db,
        IPasswordHasher passwordHasher,
        IStorageService storageService,
        INotificationService notificationService,
        IGradingService gradingService)
        : base(db, passwordHasher, storageService, notificationService)
    {
        _gradingService = gradingService;
    }

    /// <summary>
    /// Lấy danh sách bài nộp thực hành của sinh viên trong khóa học
    /// </summary>
    [HttpGet("courses/{courseId}/submissions")]
    public async Task<IActionResult> GetCourseSubmissions(Guid courseId)
    {
        if (!await CanManageCourseAsync(courseId))
            return StatusCode(403, new { message = "Bạn không có quyền xem bài nộp của khóa học này." });

        var submissions = await _db.Submissions
            .Include(s => s.Assignment)
                .ThenInclude(a => a.Course)
            .Include(s => s.Student)
                .ThenInclude(st => st.StudentProfile)
            .Include(s => s.Files)
            .Where(s => s.Assignment.CourseId == courseId)
            .OrderByDescending(s => s.SubmittedAt)
            .ToListAsync();

        var result = submissions.Select(s => new
        {
            id = s.Id.ToString(),
            courseId = s.Assignment.CourseId.ToString(),
            courseCode = s.Assignment.Course.CourseCode,
            assignmentTitle = s.Assignment.Title,
            studentName = s.Student.FullName,
            studentCode = s.Student.StudentProfile?.StudentCode ?? "SV2024",
            submittedAt = s.SubmittedAt.ToString("yyyy-MM-dd HH:mm"),
            fileUrl = s.FileUrl ?? "",
            gitRepoUrl = s.GitRepoUrl ?? "",
            submissionText = s.SubmissionText ?? "",
            files = s.Files.Select(f => new
            {
                id = f.Id.ToString(),
                fileName = f.FileName,
                fileUrl = f.FileUrl,
                fileSize = f.FileSize,
                fileType = f.FileType
            }).ToList(),
            grade = s.Grade.HasValue ? (double?)s.Grade.Value : null,
            feedback = s.Feedback,
            status = s.Status.ToString()
        });

        return Ok(result);
    }

    /// <summary>
    /// Tải tệp bài nộp của sinh viên qua IStorageService
    /// </summary>
    [HttpGet("submission-files/{fileId}/download")]
    public async Task<IActionResult> DownloadSubmissionFile(Guid fileId)
    {
        var submissionFile = await _db.SubmissionFiles.FindAsync(fileId);
        if (submissionFile == null)
        {
            return NotFound("Không tìm thấy tệp bài nộp.");
        }

        var fileResult = await _storageService.GetFileAsync(submissionFile.FileUrl);
        if (fileResult == null)
        {
            return NotFound("Tệp bài nộp không còn tồn tại trên hệ thống lưu trữ.");
        }

        var (stream, contentType, _) = fileResult.Value;
        return File(stream, contentType, submissionFile.FileName);
    }

    /// <summary>
    /// Grade a student practice submission and save teacher feedback.
    /// </summary>
    [HttpPost("submissions/{submissionId}/grade")]
    public async Task<IActionResult> GradeSubmission(Guid submissionId, [FromBody] GradeSubmissionRequestDto request, [FromQuery] Guid? teacherId)
    {
        var submission = await _db.Submissions
            .Include(s => s.Assignment)
                .ThenInclude(a => a.Course)
            .FirstOrDefaultAsync(s => s.Id == submissionId);

        if (submission == null) return NotFound("Không tìm thấy bài nộp.");

        var currentUserId = User.GetUserId();
        if (currentUserId == null) return Unauthorized(new { message = "Không xác thực được token." });

        // Giảng viên chỉ được chấm bài của khóa học mình phụ trách (trừ Admin)
        if (!User.IsAdmin() && submission.Assignment.Course.TeacherId != currentUserId.Value)
        {
            return Forbid();
        }

        var maxScore = submission.Assignment.MaxScore;
        if (request.Grade < 0m || request.Grade > maxScore)
        {
            return BadRequest($"Điểm số không hợp lệ. Điểm phải nằm trong thang điểm từ 0 đến {maxScore}.");
        }

        submission.Grade = request.Grade;
        submission.Feedback = request.Feedback;
        submission.Status = SubmissionStatus.GRADED;
        submission.GradedBy = currentUserId.Value;
        submission.GradedAt = DateTime.UtcNow;

        await _db.SaveChangesAsync();

        // Gửi thông báo thời gian thực đến sinh viên
        try
        {
            var assignmentTitle = submission.Assignment?.Title ?? "Bài tập thực hành";
            await _notificationService.SendNotificationAsync(
                submission.StudentId,
                "Bài tập đã được chấm điểm",
                $"Giảng viên đã chấm bài '{assignmentTitle}': {submission.Grade:0.##}/{maxScore:0.##} điểm. {(!string.IsNullOrWhiteSpace(submission.Feedback) ? $"Nhận xét: {submission.Feedback}" : "")}",
                "GRADE",
                $"/course/{submission.Assignment?.CourseId}"
            );
        }
        catch
        {
            // Bỏ qua lỗi gửi thông báo để không ảnh hưởng luồng chấm điểm
        }

        return Ok(new
        {
            id = submission.Id.ToString(),
            grade = submission.Grade,
            feedback = submission.Feedback,
            status = submission.Status.ToString(),
            message = "Chấm điểm bài nộp thành công!"
        });
    }

    /// <summary>
    /// Bảng điểm tổng kết học phần của các sinh viên - 100% dữ liệu thực từ CSDL
    /// </summary>
    [HttpGet("courses/{courseId}/gradebook")]
    public async Task<IActionResult> GetCourseGradebook(Guid courseId)
    {
        if (!await CanManageCourseAsync(courseId))
            return StatusCode(403, new { message = "Bạn không có quyền xem bảng điểm của khóa học này." });

        var result = await _gradingService.GetCourseGradebookAsync(courseId);
        if (result == null) return NotFound(new { message = "Khóa học không tồn tại." });
        return Ok(result);
    }

    /// <summary>
    /// Giảng viên cập nhật điểm tổng kết cho sinh viên trong lớp học phần
    /// </summary>
    [HttpPost("courses/{courseId}/gradebook/{studentId}")]
    public async Task<IActionResult> SaveStudentGrade(Guid courseId, Guid studentId, [FromBody] SaveStudentGradeDto request)
    {
        if (!await CanManageCourseAsync(courseId))
            return StatusCode(403, new { message = "Bạn không có quyền cập nhật bảng điểm của khóa học này." });

        var result = await _gradingService.SaveFinalGradeAsync(
            courseId, studentId, request.AttendanceScore, request.AssignmentScore, request.ExamScore, User.GetUserId());
        return this.ToActionResult(result);
    }
}
