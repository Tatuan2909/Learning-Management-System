namespace Lms.Domain.Entities;

/// <summary>Trạng thái điểm danh của một sinh viên trong một buổi học.</summary>
public class AttendanceRecord
{
    public Guid Id { get; set; } = Guid.NewGuid();
    public Guid SessionId { get; set; }
    public AttendanceSession Session { get; set; } = null!;
    public Guid StudentId { get; set; }
    public User Student { get; set; } = null!;
    public string Status { get; set; } = AttendanceStatuses.Present;
    public string? Note { get; set; }
}

public static class AttendanceStatuses
{
    public const string Present = "PRESENT";
    public const string Late = "LATE";
    public const string Absent = "ABSENT";
    public const string Excused = "EXCUSED";
    public static readonly string[] All = { Present, Late, Absent, Excused };
}
