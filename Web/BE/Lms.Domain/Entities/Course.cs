using System;
using System.Collections.Generic;

namespace Lms.Domain.Entities;

public class Course
{
    public Guid Id { get; set; } = Guid.NewGuid();
    public string CourseCode { get; set; } = string.Empty;
    public string Title { get; set; } = string.Empty;
    public string? Description { get; set; }
    public string? ThumbnailUrl { get; set; }
    public string? Department { get; set; }
    public string? SyllabusUrl { get; set; }
    public string? AccessPassword { get; set; }
    public Guid TeacherId { get; set; }
    public User Teacher { get; set; } = null!;
    public bool IsPublished { get; set; } = false;
    public decimal WeightAttendance { get; set; } = 10.00m;
    public decimal WeightAssignments { get; set; } = 30.00m;
    public decimal WeightFinalExam { get; set; } = 60.00m;
    public string? EnrollmentPassword { get; set; }
    /// <summary>Học kỳ mở lớp học phần (null với dữ liệu cũ chưa gán).</summary>
    public Guid? SemesterId { get; set; }
    public Semester? Semester { get; set; }
    /// <summary>Số tín chỉ của học phần.</summary>
    public int Credits { get; set; } = 3;
    /// <summary>Mã lớp trong cùng học phần và học kỳ, vd "01", "02".</summary>
    public string SectionCode { get; set; } = "01";
    public int? MaxStudents { get; set; }
    public ExamSchedule? ExamSchedule { get; set; }
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
    public DateTime UpdatedAt { get; set; } = DateTime.UtcNow;

    public ICollection<CourseSection> Sections { get; set; } = new List<CourseSection>();
    public ICollection<Enrollment> Enrollments { get; set; } = new List<Enrollment>();
    public ICollection<Lesson> Lessons { get; set; } = new List<Lesson>();
    public ICollection<Assignment> Assignments { get; set; } = new List<Assignment>();
    public ICollection<Announcement> Announcements { get; set; } = new List<Announcement>();
    public ICollection<AttendanceSession> AttendanceSessions { get; set; } = new List<AttendanceSession>();
}
