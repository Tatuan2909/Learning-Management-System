namespace Lms.Domain.Entities;

/// <summary>Nhật ký thay đổi điểm tổng kết: ai đổi, lúc nào, giá trị trước và sau. Chỉ ghi thêm, không sửa/xóa.</summary>
public class GradeAuditLog
{
    public Guid Id { get; set; } = Guid.NewGuid();
    public Guid EnrollmentId { get; set; }
    public Enrollment Enrollment { get; set; } = null!;
    public string Action { get; set; } = GradeAuditActions.Update;
    public decimal? OldAttendanceScore { get; set; }
    public decimal? OldAssignmentsScore { get; set; }
    public decimal? OldFinalExamScore { get; set; }
    public decimal? OldTotalScore { get; set; }
    public decimal? NewAttendanceScore { get; set; }
    public decimal? NewAssignmentsScore { get; set; }
    public decimal? NewFinalExamScore { get; set; }
    public decimal? NewTotalScore { get; set; }
    public string? Reason { get; set; }
    public Guid? ChangedBy { get; set; }
    public DateTime ChangedAt { get; set; } = DateTime.UtcNow;
}

public static class GradeAuditActions
{
    public const string Create = "CREATE";
    public const string Update = "UPDATE";
    public const string Appeal = "APPEAL";
    public const string Lock = "LOCK";
    public const string Unlock = "UNLOCK";
}
