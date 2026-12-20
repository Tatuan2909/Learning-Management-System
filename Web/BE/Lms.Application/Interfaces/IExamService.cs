using Lms.Application.Common;

namespace Lms.Application.Interfaces;

public class ExamScheduleDto
{
    public string CourseId { get; set; } = string.Empty;
    public string CourseCode { get; set; } = string.Empty;
    public string CourseTitle { get; set; } = string.Empty;
    public string SectionCode { get; set; } = string.Empty;
    public string ExamDate { get; set; } = string.Empty;      // yyyy-MM-ddTHH:mm (giờ UTC)
    public int DurationMinutes { get; set; }
    public string? Room { get; set; }
    public string Format { get; set; } = string.Empty;
    public string? Note { get; set; }
}

public class SaveExamScheduleRequest
{
    public DateTime ExamDate { get; set; }
    public int DurationMinutes { get; set; } = 90;
    public string? Room { get; set; }
    public string Format { get; set; } = "WRITTEN";
    public string? Note { get; set; }
}

/// <summary>Lịch thi kết thúc học phần.</summary>
public interface IExamService
{
    Task<ServiceResult<ExamScheduleDto?>> GetExamAsync(Guid courseId);
    Task<ServiceResult<ExamScheduleDto>> SaveExamAsync(Guid courseId, SaveExamScheduleRequest request);
    Task<List<ExamScheduleDto>> GetStudentExamsAsync(Guid studentId);
}
