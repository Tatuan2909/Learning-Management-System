using Lms.Application.Common;

namespace Lms.Application.Interfaces;

public class AttendanceSessionDto
{
    public string Id { get; set; } = string.Empty;
    public string SessionDate { get; set; } = string.Empty;
    public int? WeekNo { get; set; }
    public string Title { get; set; } = string.Empty;
    public int Present { get; set; }
    public int Late { get; set; }
    public int Absent { get; set; }
    public int Excused { get; set; }
}

public class AttendanceRecordDto
{
    public string StudentId { get; set; } = string.Empty;
    public string StudentCode { get; set; } = string.Empty;
    public string FullName { get; set; } = string.Empty;
    public string ClassName { get; set; } = string.Empty;
    public string Status { get; set; } = string.Empty;
    public string? Note { get; set; }
}

public class AttendanceSessionDetailDto : AttendanceSessionDto
{
    public List<AttendanceRecordDto> Records { get; set; } = new();
}

public class StudentAttendanceSummaryDto
{
    public string StudentId { get; set; } = string.Empty;
    public string StudentCode { get; set; } = string.Empty;
    public string FullName { get; set; } = string.Empty;
    public int Present { get; set; }
    public int Late { get; set; }
    public int Absent { get; set; }
    public int Excused { get; set; }
    public double AttendanceScore { get; set; }
    /// <summary>Trạng thái theo từng buổi: mã buổi -> PRESENT/LATE/ABSENT/EXCUSED (thiếu bản ghi = vắng).</summary>
    public Dictionary<string, string> Statuses { get; set; } = new();
}

public class CourseAttendanceDto
{
    public List<AttendanceSessionDto> Sessions { get; set; } = new();
    public List<StudentAttendanceSummaryDto> Students { get; set; } = new();
}

public class StudentCourseAttendanceDto
{
    public int TotalSessions { get; set; }
    public int Present { get; set; }
    public int Late { get; set; }
    public int Absent { get; set; }
    public int Excused { get; set; }
    public double AttendanceScore { get; set; }
    public List<StudentSessionStatusDto> Sessions { get; set; } = new();
}

public class StudentSessionStatusDto
{
    public string SessionDate { get; set; } = string.Empty;
    public int? WeekNo { get; set; }
    public string Title { get; set; } = string.Empty;
    public string Status { get; set; } = string.Empty;
    public string? Note { get; set; }
}

public class CreateAttendanceSessionRequest
{
    public DateTime SessionDate { get; set; }
    public int? WeekNo { get; set; }
    public string? Title { get; set; }
}

public class SaveAttendanceRecordItem
{
    public Guid StudentId { get; set; }
    public string Status { get; set; } = string.Empty;
    public string? Note { get; set; }
}

/// <summary>Điểm danh theo buổi học và điểm chuyên cần.</summary>
public interface IAttendanceService
{
    Task<ServiceResult<CourseAttendanceDto>> GetCourseAttendanceAsync(Guid courseId);
    Task<ServiceResult<AttendanceSessionDetailDto>> GetSessionAsync(Guid courseId, Guid sessionId);
    Task<ServiceResult<AttendanceSessionDetailDto>> CreateSessionAsync(Guid courseId, CreateAttendanceSessionRequest request, Guid? createdBy);
    Task<ServiceResult<AttendanceSessionDetailDto>> SaveRecordsAsync(Guid courseId, Guid sessionId, List<SaveAttendanceRecordItem> records);
    Task<ServiceResult<bool>> DeleteSessionAsync(Guid courseId, Guid sessionId);
    Task<ServiceResult<StudentCourseAttendanceDto>> GetStudentAttendanceAsync(Guid courseId, Guid studentId);
}
