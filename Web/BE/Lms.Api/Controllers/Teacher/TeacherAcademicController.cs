using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using Lms.Api.Extensions;
using Lms.Application.Interfaces;
using Lms.Infrastructure.Data;
using Lms.Infrastructure.Services;

namespace Lms.Api.Controllers;

/// <summary>
/// Nghiệp vụ đào tạo của giảng viên trên lớp học phần: điểm danh, lịch thi,
/// nhập điểm thi cả lớp, khóa bảng điểm, xuất/nhập Excel và phúc khảo.
/// </summary>
[Route("api/teacher")]
public class TeacherAcademicController : TeacherControllerBase
{
    private const long MaxExcelBytes = 5 * 1024 * 1024;
    private readonly IAttendanceService _attendance;
    private readonly IExamService _exams;
    private readonly IGradingService _grading;

    public TeacherAcademicController(
        LmsDbContext db,
        IPasswordHasher passwordHasher,
        IStorageService storageService,
        INotificationService notificationService,
        IAttendanceService attendance,
        IExamService exams,
        IGradingService grading)
        : base(db, passwordHasher, storageService, notificationService)
    {
        _attendance = attendance;
        _exams = exams;
        _grading = grading;
    }

    private IActionResult NoAccess() => StatusCode(403, new { message = "Bạn không phụ trách lớp học phần này." });

    // ---------------- Điểm danh ----------------

    [HttpGet("courses/{courseId}/attendance")]
    public async Task<IActionResult> GetAttendance(Guid courseId) =>
        await CanManageCourseAsync(courseId) ? this.ToActionResult(await _attendance.GetCourseAttendanceAsync(courseId)) : NoAccess();

    [HttpPost("courses/{courseId}/attendance/sessions")]
    public async Task<IActionResult> CreateSession(Guid courseId, [FromBody] CreateAttendanceSessionRequest request) =>
        await CanManageCourseAsync(courseId)
            ? this.ToActionResult(await _attendance.CreateSessionAsync(courseId, request, User.GetUserId()))
            : NoAccess();

    [HttpGet("courses/{courseId}/attendance/sessions/{sessionId}")]
    public async Task<IActionResult> GetSession(Guid courseId, Guid sessionId) =>
        await CanManageCourseAsync(courseId) ? this.ToActionResult(await _attendance.GetSessionAsync(courseId, sessionId)) : NoAccess();

    [HttpPut("courses/{courseId}/attendance/sessions/{sessionId}")]
    public async Task<IActionResult> SaveSession(Guid courseId, Guid sessionId, [FromBody] List<SaveAttendanceRecordItem> records) =>
        await CanManageCourseAsync(courseId)
            ? this.ToActionResult(await _attendance.SaveRecordsAsync(courseId, sessionId, records))
            : NoAccess();

    [HttpDelete("courses/{courseId}/attendance/sessions/{sessionId}")]
    public async Task<IActionResult> DeleteSession(Guid courseId, Guid sessionId) =>
        await CanManageCourseAsync(courseId) ? this.ToActionResult(await _attendance.DeleteSessionAsync(courseId, sessionId)) : NoAccess();

    // ---------------- Lịch thi ----------------

    [HttpGet("courses/{courseId}/exam")]
    public async Task<IActionResult> GetExam(Guid courseId) =>
        await CanManageCourseAsync(courseId) ? this.ToActionResult(await _exams.GetExamAsync(courseId)) : NoAccess();

    [HttpPut("courses/{courseId}/exam")]
    public async Task<IActionResult> SaveExam(Guid courseId, [FromBody] SaveExamScheduleRequest request)
    {
        if (!await CanManageCourseAsync(courseId)) return NoAccess();
        var result = await _exams.SaveExamAsync(courseId, request);
        if (result.IsOk)
        {
            var e = result.Value!;
            await _notificationService.SendNotificationToCourseStudentsAsync(courseId,
                $"Lịch thi {e.CourseCode}",
                $"Thi kết thúc học phần {e.CourseTitle}: {request.ExamDate:dd/MM/yyyy HH:mm}{(string.IsNullOrEmpty(e.Room) ? "" : $", phòng {e.Room}")}.",
                "DEADLINE", "/");
        }
        return this.ToActionResult(result);
    }

    // ---------------- Bảng điểm ----------------

    /// <summary>Nhập điểm thi cả lớp (chuyên cần và bài tập tự tính nếu không ghi đè).</summary>
    [HttpPost("courses/{courseId}/gradebook/bulk")]
    public async Task<IActionResult> SaveExamScores(Guid courseId, [FromBody] List<ExamScoreItem> items) =>
        await CanManageCourseAsync(courseId)
            ? this.ToActionResult(await _grading.SaveExamScoresAsync(courseId, items, User.GetUserId()))
            : NoAccess();

    [HttpPost("courses/{courseId}/gradebook/lock")]
    public async Task<IActionResult> LockGradebook(Guid courseId)
    {
        if (!await CanManageCourseAsync(courseId)) return NoAccess();
        var result = await _grading.LockGradebookAsync(courseId, User.GetUserId());
        if (!result.IsOk) return this.ToActionResult(result);

        var course = await _db.Courses.FindAsync(courseId);
        await _notificationService.SendNotificationToCourseStudentsAsync(courseId,
            $"Đã công bố điểm {course!.CourseCode}",
            $"Điểm tổng kết học phần {course.Title} đã được công bố. Bạn có 7 ngày để gửi phúc khảo nếu cần.",
            "GRADE", "/grades");
        return Ok(new { locked = result.Value, message = $"Đã khóa {result.Value} điểm tổng kết." });
    }

    [HttpGet("courses/{courseId}/gradebook/export")]
    public async Task<IActionResult> ExportGradebook(Guid courseId)
    {
        if (!await CanManageCourseAsync(courseId)) return NoAccess();
        var course = await _db.Courses.Include(c => c.Semester).FirstOrDefaultAsync(c => c.Id == courseId);
        if (course == null) return NotFound(new { message = "Khóa học không tồn tại." });

        var rows = await _grading.GetCourseGradebookAsync(courseId) ?? new();
        var bytes = GradebookExcel.Export(course.CourseCode, course.Title, course.Semester?.Name, course.SectionCode,
            (course.WeightAttendance, course.WeightAssignments, course.WeightFinalExam), rows);
        return File(bytes, "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
            $"BangDiem_{course.CourseCode}-{course.SectionCode}.xlsx");
    }

    /// <summary>Nhập điểm thi từ tệp Excel (cột "Mã SV" và "Thi cuối kỳ", có thể dùng chính tệp đã xuất).</summary>
    [HttpPost("courses/{courseId}/gradebook/import")]
    [RequestSizeLimit(MaxExcelBytes)]
    public async Task<IActionResult> ImportGradebook(Guid courseId, IFormFile file)
    {
        if (!await CanManageCourseAsync(courseId)) return NoAccess();
        if (file == null || file.Length == 0) return BadRequest(new { message = "Chọn tệp Excel (.xlsx)." });
        if (!file.FileName.EndsWith(".xlsx", StringComparison.OrdinalIgnoreCase))
            return BadRequest(new { message = "Chỉ nhận tệp .xlsx." });

        var parseErrors = new List<string>();
        List<ExamScoreItem> items;
        try
        {
            await using var stream = file.OpenReadStream();
            items = GradebookExcel.ParseExamScores(stream, parseErrors);
        }
        catch (Exception)
        {
            return BadRequest(new { message = "Không đọc được tệp Excel. Kiểm tra lại định dạng .xlsx." });
        }
        if (items.Count == 0)
            return BadRequest(new { message = parseErrors.FirstOrDefault() ?? "Tệp không có dòng điểm thi nào.", errors = parseErrors });

        var result = await _grading.SaveExamScoresAsync(courseId, items, User.GetUserId());
        if (!result.IsOk) return this.ToActionResult(result);
        result.Value!.Errors.InsertRange(0, parseErrors);
        return Ok(result.Value);
    }

    // ---------------- Phúc khảo ----------------

    [HttpGet("courses/{courseId}/appeals")]
    public async Task<IActionResult> GetAppeals(Guid courseId) =>
        await CanManageCourseAsync(courseId) ? Ok(await _grading.GetCourseAppealsAsync(courseId)) : NoAccess();

    [HttpPost("appeals/{appealId}/resolve")]
    public async Task<IActionResult> ResolveAppeal(Guid appealId, [FromBody] ResolveAppealRequest request)
    {
        var courseId = await _grading.GetAppealCourseIdAsync(appealId);
        if (courseId == null) return NotFound(new { message = "Đơn phúc khảo không tồn tại." });
        if (!await CanManageCourseAsync(courseId.Value)) return NoAccess();

        var result = await _grading.ResolveAppealAsync(appealId, request, User.GetUserId());
        if (result.IsOk)
        {
            var a = result.Value!;
            var outcome = a.Status == "APPROVED"
                ? $"được chấp nhận, điểm thi mới {a.NewExamScore:0.##}"
                : "không thay đổi điểm";
            await _notificationService.SendNotificationAsync(Guid.Parse(a.StudentId),
                $"Kết quả phúc khảo {a.CourseCode}",
                $"Đơn phúc khảo học phần {a.CourseTitle} {outcome}.{(string.IsNullOrEmpty(a.Response) ? "" : " " + a.Response)}",
                "GRADE", "/grades");
        }
        return this.ToActionResult(result);
    }
}
