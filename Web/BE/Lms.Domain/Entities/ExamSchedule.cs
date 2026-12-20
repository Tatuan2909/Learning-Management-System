namespace Lms.Domain.Entities;

/// <summary>Lịch thi kết thúc học phần của một lớp học phần.</summary>
public class ExamSchedule
{
    public Guid Id { get; set; } = Guid.NewGuid();
    public Guid CourseId { get; set; }
    public Course Course { get; set; } = null!;
    public DateTime ExamDate { get; set; }
    public int DurationMinutes { get; set; } = 90;
    public string? Room { get; set; }
    public string Format { get; set; } = ExamFormats.Written;
    public string? Note { get; set; }
    public DateTime UpdatedAt { get; set; } = DateTime.UtcNow;
}

public static class ExamFormats
{
    public const string Written = "WRITTEN";
    public const string Mcq = "MCQ";
    public const string Oral = "ORAL";
    public const string Project = "PROJECT";
    public static readonly string[] All = { Written, Mcq, Oral, Project };
}
