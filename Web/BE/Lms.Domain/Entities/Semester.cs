namespace Lms.Domain.Entities;

/// <summary>Học kỳ của một năm học (TermNo 1, 2; 3 = học kỳ hè).</summary>
public class Semester
{
    public Guid Id { get; set; } = Guid.NewGuid();
    public string Code { get; set; } = string.Empty;          // vd "2026-2027-1"
    public string Name { get; set; } = string.Empty;          // vd "Học kỳ I năm học 2026–2027"
    public string AcademicYear { get; set; } = string.Empty;  // vd "2026-2027"
    public int TermNo { get; set; } = 1;
    public DateTime StartDate { get; set; }
    public DateTime EndDate { get; set; }
    public bool IsCurrent { get; set; }
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;

    public ICollection<Course> Courses { get; set; } = new List<Course>();
}
