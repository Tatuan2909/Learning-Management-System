using Lms.Application.Common;

namespace Lms.Application.Interfaces;

/// <summary>Một dòng trong bảng điểm của lớp học phần.</summary>
public class GradebookEntryDto
{
    public string StudentId { get; set; } = string.Empty;
    public string CourseId { get; set; } = string.Empty;
    public string StudentCode { get; set; } = string.Empty;
    public string FullName { get; set; } = string.Empty;
    public string ClassName { get; set; } = string.Empty;
    public double AttendanceScore { get; set; }
    public double AssignmentScore { get; set; }
    public double ExamScore { get; set; }
    public double TotalScore { get; set; }
    public string LetterGrade { get; set; } = string.Empty;
    public bool IsPassed { get; set; }
    public double ProgressPercentage { get; set; }
    public bool IsFinalized { get; set; }
    public bool IsLocked { get; set; }
    /// <summary>Chuyên cần lấy từ điểm danh (true) hay từ % tiến độ học (false, lớp chưa điểm danh).</summary>
    public bool AttendanceFromRecords { get; set; }
}

public class SavedFinalGradeDto
{
    public string StudentId { get; set; } = string.Empty;
    public string CourseId { get; set; } = string.Empty;
    public double AttendanceScore { get; set; }
    public double AssignmentScore { get; set; }
    public double ExamScore { get; set; }
    public double TotalScore { get; set; }
    public string LetterGrade { get; set; } = string.Empty;
    public bool IsPassed { get; set; }
    public string Message { get; set; } = string.Empty;
}

public class ExamScoreItem
{
    public Guid? StudentId { get; set; }
    /// <summary>Dùng khi nhập từ Excel (không có StudentId).</summary>
    public string? StudentCode { get; set; }
    public decimal ExamScore { get; set; }
    /// <summary>Bỏ trống thì dùng điểm chuyên cần tự tính.</summary>
    public decimal? AttendanceScore { get; set; }
    /// <summary>Bỏ trống thì dùng điểm bài tập tự tính.</summary>
    public decimal? AssignmentScore { get; set; }
}

public class BulkGradeResultDto
{
    public int Saved { get; set; }
    public List<string> Errors { get; set; } = new();
    public List<SavedFinalGradeDto> Grades { get; set; } = new();
}

public class GradeAppealDto
{
    public string Id { get; set; } = string.Empty;
    public string CourseId { get; set; } = string.Empty;
    public string CourseCode { get; set; } = string.Empty;
    public string CourseTitle { get; set; } = string.Empty;
    public string StudentId { get; set; } = string.Empty;
    public string StudentCode { get; set; } = string.Empty;
    public string FullName { get; set; } = string.Empty;
    public string Reason { get; set; } = string.Empty;
    public string Status { get; set; } = string.Empty;
    public double OldExamScore { get; set; }
    public double? NewExamScore { get; set; }
    public string? Response { get; set; }
    public string CreatedAt { get; set; } = string.Empty;
    public string? ResolvedAt { get; set; }
}

public class ResolveAppealRequest
{
    public bool Approve { get; set; }
    public decimal? NewExamScore { get; set; }
    public string? Response { get; set; }
}

/// <summary>Nghiệp vụ bảng điểm tổng kết: nhập điểm, khóa điểm, phúc khảo.</summary>
public interface IGradingService
{
    /// <summary>Bảng điểm của lớp, null nếu khóa học không tồn tại.</summary>
    Task<List<GradebookEntryDto>?> GetCourseGradebookAsync(Guid courseId);

    /// <summary>Lưu điểm tổng kết cho một sinh viên (từ chối khi bảng điểm đã khóa).</summary>
    Task<ServiceResult<SavedFinalGradeDto>> SaveFinalGradeAsync(
        Guid courseId, Guid studentId, decimal attendance, decimal assignments, decimal exam, Guid? gradedBy);

    /// <summary>Nhập điểm thi cả lớp; chuyên cần và bài tập tự tính nếu không ghi đè.</summary>
    Task<ServiceResult<BulkGradeResultDto>> SaveExamScoresAsync(Guid courseId, List<ExamScoreItem> items, Guid? gradedBy);

    /// <summary>Khóa các điểm đã chốt của lớp; trả về số điểm được khóa.</summary>
    Task<ServiceResult<int>> LockGradebookAsync(Guid courseId, Guid? lockedBy);

    /// <summary>Mở khóa bảng điểm (chỉ admin); trả về số điểm được mở.</summary>
    Task<ServiceResult<int>> UnlockGradebookAsync(Guid courseId, Guid? unlockedBy = null, string? reason = null);

    Task<ServiceResult<GradeAppealDto>> CreateAppealAsync(Guid courseId, Guid studentId, string reason);
    Task<List<GradeAppealDto>> GetCourseAppealsAsync(Guid courseId);
    Task<List<GradeAppealDto>> GetStudentAppealsAsync(Guid studentId);
    Task<Guid?> GetAppealCourseIdAsync(Guid appealId);
    Task<ServiceResult<GradeAppealDto>> ResolveAppealAsync(Guid appealId, ResolveAppealRequest request, Guid? resolvedBy);
}
