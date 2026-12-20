using System;

namespace Lms.Domain.Entities;

public class FinalGrade
{
    public Guid Id { get; set; } = Guid.NewGuid();
    public Guid EnrollmentId { get; set; }
    public Enrollment Enrollment { get; set; } = null!;
    public decimal AttendanceScore { get; set; } = 0.00m;
    public decimal AssignmentsScore { get; set; } = 0.00m;
    public decimal FinalExamScore { get; set; } = 0.00m;
    public decimal TotalScore { get; set; } = 0.00m;
    public string? LetterGrade { get; set; } // "A+", "A", "B+", "B", "C+", "C", "D+", "D", "F"
    public bool IsPassed { get; set; } = false;
    public DateTime? FinalizedAt { get; set; }
    public Guid? GradedBy { get; set; }
    public User? GradedByUser { get; set; }
    /// <summary>Bảng điểm đã khóa: giảng viên không sửa được, chỉ admin mở khóa hoặc phúc khảo cập nhật.</summary>
    public bool IsLocked { get; set; }
    public DateTime? LockedAt { get; set; }
    public Guid? LockedBy { get; set; }
}
