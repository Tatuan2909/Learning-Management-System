using Lms.Application.Common;

namespace Lms.Application.Interfaces;

public class SemesterDto
{
    public string Id { get; set; } = string.Empty;
    public string Code { get; set; } = string.Empty;
    public string Name { get; set; } = string.Empty;
    public string AcademicYear { get; set; } = string.Empty;
    public int TermNo { get; set; }
    public string StartDate { get; set; } = string.Empty;
    public string EndDate { get; set; } = string.Empty;
    public bool IsCurrent { get; set; }
    public int CourseCount { get; set; }
}

public class SaveSemesterRequest
{
    public string AcademicYear { get; set; } = string.Empty;   // "2026-2027"
    public int TermNo { get; set; } = 1;                       // 1, 2, 3 (hè)
    public DateTime StartDate { get; set; }
    public DateTime EndDate { get; set; }
    public string? Name { get; set; }                          // bỏ trống thì tự đặt
}

/// <summary>Quản lý học kỳ / năm học.</summary>
public interface IAcademicService
{
    Task<List<SemesterDto>> ListSemestersAsync();
    Task<SemesterDto?> GetCurrentSemesterAsync();
    Task<ServiceResult<SemesterDto>> CreateSemesterAsync(SaveSemesterRequest request);
    Task<ServiceResult<SemesterDto>> UpdateSemesterAsync(Guid id, SaveSemesterRequest request);
    Task<ServiceResult<bool>> DeleteSemesterAsync(Guid id);
    Task<ServiceResult<SemesterDto>> SetCurrentSemesterAsync(Guid id);

    /// <summary>
    /// Kiểm tra sinh viên có được ghi danh lớp học phần không: không trùng học phần trong cùng học kỳ
    /// và lớp chưa đủ sĩ số. Trả về thông báo lỗi, hoặc null nếu hợp lệ.
    /// </summary>
    Task<string?> CheckEnrollmentAsync(Guid courseId, Guid studentId);
}
