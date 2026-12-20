using Microsoft.EntityFrameworkCore;
using Lms.Application.Common;
using Lms.Application.Interfaces;
using Lms.Domain.Entities;
using Lms.Infrastructure.Data;

namespace Lms.Infrastructure.Services;

public class ExamService : IExamService
{
    private readonly LmsDbContext _db;

    public ExamService(LmsDbContext db)
    {
        _db = db;
    }

    public async Task<ServiceResult<ExamScheduleDto?>> GetExamAsync(Guid courseId)
    {
        var course = await _db.Courses.Include(c => c.ExamSchedule).FirstOrDefaultAsync(c => c.Id == courseId);
        if (course == null) return ServiceResult<ExamScheduleDto?>.NotFound("Khóa học không tồn tại.");
        return ServiceResult<ExamScheduleDto?>.Ok(course.ExamSchedule == null ? null : ToDto(course, course.ExamSchedule));
    }

    public async Task<ServiceResult<ExamScheduleDto>> SaveExamAsync(Guid courseId, SaveExamScheduleRequest request)
    {
        var course = await _db.Courses.Include(c => c.ExamSchedule).FirstOrDefaultAsync(c => c.Id == courseId);
        if (course == null) return ServiceResult<ExamScheduleDto>.NotFound("Khóa học không tồn tại.");

        var format = request.Format?.Trim().ToUpperInvariant() ?? "";
        if (!ExamFormats.All.Contains(format)) return ServiceResult<ExamScheduleDto>.BadRequest("Hình thức thi không hợp lệ.");
        if (request.ExamDate == default) return ServiceResult<ExamScheduleDto>.BadRequest("Chọn ngày giờ thi.");
        if (request.DurationMinutes is < 15 or > 300) return ServiceResult<ExamScheduleDto>.BadRequest("Thời gian thi từ 15 đến 300 phút.");

        var exam = course.ExamSchedule;
        if (exam == null)
        {
            exam = new ExamSchedule { CourseId = courseId };
            course.ExamSchedule = exam;
            _db.ExamSchedules.Add(exam);
        }
        exam.ExamDate = request.ExamDate;
        exam.DurationMinutes = request.DurationMinutes;
        exam.Room = string.IsNullOrWhiteSpace(request.Room) ? null : request.Room.Trim();
        exam.Format = format;
        exam.Note = string.IsNullOrWhiteSpace(request.Note) ? null : request.Note.Trim();
        exam.UpdatedAt = DateTime.UtcNow;

        await _db.SaveChangesAsync();
        return ServiceResult<ExamScheduleDto>.Ok(ToDto(course, exam));
    }

    public async Task<List<ExamScheduleDto>> GetStudentExamsAsync(Guid studentId)
    {
        var rows = await _db.ExamSchedules
            .Where(x => x.Course.Enrollments.Any(e => e.StudentId == studentId && e.Status != "DROPPED"))
            .OrderBy(x => x.ExamDate)
            .Select(x => new { Exam = x, x.Course })
            .ToListAsync();
        return rows.Select(r => ToDto(r.Course, r.Exam)).ToList();
    }

    private static ExamScheduleDto ToDto(Course course, ExamSchedule exam) => new()
    {
        CourseId = course.Id.ToString(),
        CourseCode = course.CourseCode,
        CourseTitle = course.Title,
        SectionCode = course.SectionCode,
        ExamDate = DateTime.SpecifyKind(exam.ExamDate, DateTimeKind.Utc).ToString("yyyy-MM-ddTHH:mm:ssZ"),
        DurationMinutes = exam.DurationMinutes,
        Room = exam.Room,
        Format = exam.Format,
        Note = exam.Note
    };
}
