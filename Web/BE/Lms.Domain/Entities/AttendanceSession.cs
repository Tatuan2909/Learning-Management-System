namespace Lms.Domain.Entities;

/// <summary>Một buổi học cần điểm danh của lớp học phần.</summary>
public class AttendanceSession
{
    public Guid Id { get; set; } = Guid.NewGuid();
    public Guid CourseId { get; set; }
    public Course Course { get; set; } = null!;
    public DateTime SessionDate { get; set; }
    public int? WeekNo { get; set; }
    public string Title { get; set; } = string.Empty;
    public Guid? CreatedBy { get; set; }
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;

    public ICollection<AttendanceRecord> Records { get; set; } = new List<AttendanceRecord>();
}
