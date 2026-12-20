namespace Lms.Domain.Entities;

/// <summary>Đơn phúc khảo điểm thi kết thúc học phần.</summary>
public class GradeAppeal
{
    public Guid Id { get; set; } = Guid.NewGuid();
    public Guid EnrollmentId { get; set; }
    public Enrollment Enrollment { get; set; } = null!;
    public string Reason { get; set; } = string.Empty;
    public string Status { get; set; } = AppealStatuses.Pending;
    public decimal OldExamScore { get; set; }
    public decimal? NewExamScore { get; set; }
    public string? Response { get; set; }
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
    public DateTime? ResolvedAt { get; set; }
    public Guid? ResolvedBy { get; set; }
}

public static class AppealStatuses
{
    public const string Pending = "PENDING";
    public const string Approved = "APPROVED";
    public const string Rejected = "REJECTED";
}
