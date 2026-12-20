using Microsoft.EntityFrameworkCore;
using Lms.Application.Common;
using Lms.Application.Grading;
using Lms.Application.Interfaces;
using Lms.Domain.Entities;
using Lms.Infrastructure.Data;

namespace Lms.Infrastructure.Services;

public class AttendanceService : IAttendanceService
{
    private readonly LmsDbContext _db;

    public AttendanceService(LmsDbContext db)
    {
        _db = db;
    }

    public async Task<ServiceResult<CourseAttendanceDto>> GetCourseAttendanceAsync(Guid courseId)
    {
        if (!await _db.Courses.AnyAsync(c => c.Id == courseId))
            return ServiceResult<CourseAttendanceDto>.NotFound("Khóa học không tồn tại.");

        var sessions = await LoadSessionSummariesAsync(courseId);
        var roster = await LoadRosterAsync(courseId);
        var records = await _db.AttendanceRecords
            .Where(r => r.Session.CourseId == courseId)
            .Select(r => new { r.StudentId, r.SessionId, r.Status })
            .ToListAsync();
        var byStudent = records.ToLookup(r => r.StudentId);

        var students = roster.Select(st =>
        {
            var mine = byStudent[st.StudentId].ToList();
            int Count(string status) => mine.Count(r => r.Status == status);
            var statuses = sessions.ToDictionary(s => s.Id,
                s => mine.FirstOrDefault(r => r.SessionId.ToString() == s.Id)?.Status ?? AttendanceStatuses.Absent);
            var present = Count(AttendanceStatuses.Present);
            var late = Count(AttendanceStatuses.Late);
            var excused = Count(AttendanceStatuses.Excused);
            return new StudentAttendanceSummaryDto
            {
                StudentId = st.StudentId.ToString(),
                StudentCode = st.StudentCode,
                FullName = st.FullName,
                Present = present,
                Late = late,
                Excused = excused,
                Absent = sessions.Count - present - late - excused,
                AttendanceScore = (double)GradeCalculator.AttendanceFromRecords(present, late, excused, sessions.Count),
                Statuses = statuses
            };
        }).ToList();

        return ServiceResult<CourseAttendanceDto>.Ok(new CourseAttendanceDto { Sessions = sessions, Students = students });
    }

    public async Task<ServiceResult<AttendanceSessionDetailDto>> GetSessionAsync(Guid courseId, Guid sessionId)
    {
        var detail = await LoadSessionDetailAsync(courseId, sessionId);
        return detail == null
            ? ServiceResult<AttendanceSessionDetailDto>.NotFound("Buổi điểm danh không tồn tại.")
            : ServiceResult<AttendanceSessionDetailDto>.Ok(detail);
    }

    public async Task<ServiceResult<AttendanceSessionDetailDto>> CreateSessionAsync(Guid courseId, CreateAttendanceSessionRequest request, Guid? createdBy)
    {
        if (!await _db.Courses.AnyAsync(c => c.Id == courseId))
            return ServiceResult<AttendanceSessionDetailDto>.NotFound("Khóa học không tồn tại.");
        if (request.SessionDate == default)
            return ServiceResult<AttendanceSessionDetailDto>.BadRequest("Chọn ngày của buổi học.");

        var count = await _db.AttendanceSessions.CountAsync(s => s.CourseId == courseId);
        var session = new AttendanceSession
        {
            CourseId = courseId,
            SessionDate = request.SessionDate,
            WeekNo = request.WeekNo,
            Title = string.IsNullOrWhiteSpace(request.Title)
                ? (request.WeekNo.HasValue ? $"Buổi học tuần {request.WeekNo}" : $"Buổi học {count + 1}")
                : request.Title.Trim(),
            CreatedBy = createdBy
        };

        // Mặc định cả lớp có mặt; giảng viên chỉ cần đánh những sinh viên vắng hoặc muộn
        foreach (var st in await LoadRosterAsync(courseId))
            session.Records.Add(new AttendanceRecord { StudentId = st.StudentId, Status = AttendanceStatuses.Present });

        _db.AttendanceSessions.Add(session);
        await _db.SaveChangesAsync();
        return ServiceResult<AttendanceSessionDetailDto>.Ok((await LoadSessionDetailAsync(courseId, session.Id))!);
    }

    public async Task<ServiceResult<AttendanceSessionDetailDto>> SaveRecordsAsync(Guid courseId, Guid sessionId, List<SaveAttendanceRecordItem> records)
    {
        var session = await _db.AttendanceSessions
            .Include(s => s.Records)
            .FirstOrDefaultAsync(s => s.Id == sessionId && s.CourseId == courseId);
        if (session == null) return ServiceResult<AttendanceSessionDetailDto>.NotFound("Buổi điểm danh không tồn tại.");

        var enrolled = (await LoadRosterAsync(courseId)).Select(r => r.StudentId).ToHashSet();
        foreach (var item in records ?? new())
        {
            var status = item.Status?.Trim().ToUpperInvariant() ?? "";
            if (!AttendanceStatuses.All.Contains(status))
                return ServiceResult<AttendanceSessionDetailDto>.BadRequest($"Trạng thái điểm danh không hợp lệ: {item.Status}.");
            if (!enrolled.Contains(item.StudentId))
                return ServiceResult<AttendanceSessionDetailDto>.BadRequest("Có sinh viên không thuộc lớp học phần.");

            var record = session.Records.FirstOrDefault(r => r.StudentId == item.StudentId);
            if (record == null)
            {
                record = new AttendanceRecord { SessionId = session.Id, StudentId = item.StudentId };
                session.Records.Add(record);
            }
            record.Status = status;
            record.Note = string.IsNullOrWhiteSpace(item.Note) ? null : item.Note.Trim();
        }

        await _db.SaveChangesAsync();
        return ServiceResult<AttendanceSessionDetailDto>.Ok((await LoadSessionDetailAsync(courseId, sessionId))!);
    }

    public async Task<ServiceResult<bool>> DeleteSessionAsync(Guid courseId, Guid sessionId)
    {
        var session = await _db.AttendanceSessions.FirstOrDefaultAsync(s => s.Id == sessionId && s.CourseId == courseId);
        if (session == null) return ServiceResult<bool>.NotFound("Buổi điểm danh không tồn tại.");
        _db.AttendanceSessions.Remove(session);
        await _db.SaveChangesAsync();
        return ServiceResult<bool>.Ok(true);
    }

    public async Task<ServiceResult<StudentCourseAttendanceDto>> GetStudentAttendanceAsync(Guid courseId, Guid studentId)
    {
        if (!await _db.Enrollments.AnyAsync(e => e.CourseId == courseId && e.StudentId == studentId))
            return ServiceResult<StudentCourseAttendanceDto>.NotFound("Bạn không học lớp học phần này.");

        var sessions = await _db.AttendanceSessions
            .Where(s => s.CourseId == courseId)
            .OrderBy(s => s.SessionDate)
            .Select(s => new
            {
                s.SessionDate, s.WeekNo, s.Title,
                Record = s.Records.Where(r => r.StudentId == studentId).Select(r => new { r.Status, r.Note }).FirstOrDefault()
            })
            .ToListAsync();

        var items = sessions.Select(s => new StudentSessionStatusDto
        {
            SessionDate = s.SessionDate.ToString("yyyy-MM-dd"),
            WeekNo = s.WeekNo,
            Title = s.Title,
            Status = s.Record?.Status ?? AttendanceStatuses.Absent,
            Note = s.Record?.Note
        }).ToList();

        int Count(string status) => items.Count(i => i.Status == status);
        var dto = new StudentCourseAttendanceDto
        {
            TotalSessions = items.Count,
            Present = Count(AttendanceStatuses.Present),
            Late = Count(AttendanceStatuses.Late),
            Absent = Count(AttendanceStatuses.Absent),
            Excused = Count(AttendanceStatuses.Excused),
            Sessions = items
        };
        dto.AttendanceScore = (double)GradeCalculator.AttendanceFromRecords(dto.Present, dto.Late, dto.Excused, dto.TotalSessions);
        return ServiceResult<StudentCourseAttendanceDto>.Ok(dto);
    }

    private async Task<List<AttendanceSessionDto>> LoadSessionSummariesAsync(Guid courseId)
    {
        var rows = await _db.AttendanceSessions
            .Where(s => s.CourseId == courseId)
            .OrderBy(s => s.SessionDate)
            .Select(s => new
            {
                s.Id, s.SessionDate, s.WeekNo, s.Title,
                Present = s.Records.Count(r => r.Status == AttendanceStatuses.Present),
                Late = s.Records.Count(r => r.Status == AttendanceStatuses.Late),
                Absent = s.Records.Count(r => r.Status == AttendanceStatuses.Absent),
                Excused = s.Records.Count(r => r.Status == AttendanceStatuses.Excused)
            })
            .ToListAsync();

        return rows.Select(r => new AttendanceSessionDto
        {
            Id = r.Id.ToString(),
            SessionDate = r.SessionDate.ToString("yyyy-MM-dd"),
            WeekNo = r.WeekNo,
            Title = r.Title,
            Present = r.Present,
            Late = r.Late,
            Absent = r.Absent,
            Excused = r.Excused
        }).ToList();
    }

    private async Task<AttendanceSessionDetailDto?> LoadSessionDetailAsync(Guid courseId, Guid sessionId)
    {
        var summary = (await LoadSessionSummariesAsync(courseId)).FirstOrDefault(s => s.Id == sessionId.ToString());
        if (summary == null) return null;

        var records = await _db.AttendanceRecords
            .Where(r => r.SessionId == sessionId)
            .Select(r => new { r.StudentId, r.Status, r.Note })
            .ToListAsync();
        var byStudent = records.ToDictionary(r => r.StudentId);

        return new AttendanceSessionDetailDto
        {
            Id = summary.Id,
            SessionDate = summary.SessionDate,
            WeekNo = summary.WeekNo,
            Title = summary.Title,
            Present = summary.Present,
            Late = summary.Late,
            Absent = summary.Absent,
            Excused = summary.Excused,
            Records = (await LoadRosterAsync(courseId)).Select(st => new AttendanceRecordDto
            {
                StudentId = st.StudentId.ToString(),
                StudentCode = st.StudentCode,
                FullName = st.FullName,
                ClassName = st.ClassName,
                Status = byStudent.TryGetValue(st.StudentId, out var r) ? r.Status : AttendanceStatuses.Absent,
                Note = byStudent.TryGetValue(st.StudentId, out var r2) ? r2.Note : null
            }).ToList()
        };
    }

    /// <summary>Sinh viên đang học lớp (bỏ qua người đã hủy học phần).</summary>
    private async Task<List<RosterRow>> LoadRosterAsync(Guid courseId) =>
        await _db.Enrollments
            .Where(e => e.CourseId == courseId && e.Status != "DROPPED")
            .OrderBy(e => e.Student.FullName)
            .Select(e => new RosterRow(
                e.StudentId,
                e.Student.StudentProfile != null ? e.Student.StudentProfile.StudentCode : "",
                e.Student.FullName,
                e.Student.StudentProfile != null ? (e.Student.StudentProfile.AdministrativeClass ?? "") : ""))
            .ToListAsync();

    private sealed record RosterRow(Guid StudentId, string StudentCode, string FullName, string ClassName);
}
