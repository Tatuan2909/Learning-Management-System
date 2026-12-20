using System;
using System.Collections.Generic;

namespace Lms.Api.Controllers;

public record UpdateCoursePasswordDto(string? Password);
public record CreateTeacherCourseDto(string CourseCode, string Title, string? Description, decimal WeightAttendance = 10, decimal WeightAssignments = 30, decimal WeightFinalExam = 60, string? Password = null, int? Credits = null);

public class CreateTeacherLessonDto
{
    public int WeekNumber { get; set; } = 1;
    public string ActivityType { get; set; } = string.Empty;
    public string Title { get; set; } = string.Empty;
    public int DurationMinutes { get; set; } = 45;
    public string? ResourceUrl { get; set; }
    public string? Subtitle { get; set; }
    public string? FileName { get; set; }
    public string? Description { get; set; }
    public string? Password { get; set; }
    public string? DueDate { get; set; }
    public bool? IsLocked { get; set; }
    public TeacherQuizDataDto? QuizData { get; set; }
}

public class UpdateTeacherLessonDto
{
    public int WeekNumber { get; set; } = 1;
    public string ActivityType { get; set; } = string.Empty;
    public string Title { get; set; } = string.Empty;
    public int DurationMinutes { get; set; } = 45;
    public string? ResourceUrl { get; set; }
    public string? Subtitle { get; set; }
    public string? FileName { get; set; }
    public string? Description { get; set; }
    public string? Password { get; set; }
    public string? DueDate { get; set; }
    public bool? IsLocked { get; set; }
    public TeacherQuizDataDto? QuizData { get; set; }
}

public class TeacherQuizDataDto
{
    public decimal PassingScore { get; set; } = 5.00m;
    public decimal MaxScore { get; set; } = 10.00m;
    public int TimeLimitMinutes { get; set; } = 15;
    public string? Password { get; set; }
    public List<TeacherQuizQuestionDto> Questions { get; set; } = new();
}

public class TeacherQuizQuestionDto
{
    public Guid? Id { get; set; }
    public string QuestionText { get; set; } = string.Empty;
    public decimal Points { get; set; } = 1.00m;
    public string? Explanation { get; set; }
    public List<TeacherQuizOptionDto> Options { get; set; } = new();
}

public class TeacherQuizOptionDto
{
    public Guid? Id { get; set; }
    public string OptionText { get; set; } = string.Empty;
    public bool IsCorrect { get; set; } = false;
    public string? Explanation { get; set; }
}

public record AddStudentToCourseDto(string StudentCode, string FullName, string Email, string ClassName);

public class UpdateCourseStudentDto
{
    public string? StudentCode { get; set; }
    public string? FullName { get; set; }
    public string? Email { get; set; }
    public string? ClassName { get; set; }
    public string? Status { get; set; }
}

public record GradeSubmissionRequestDto(decimal Grade, string? Feedback);
public record CreateAnnouncementDto(string Title, string Content, bool IsPinned = false);
public record SaveStudentGradeDto(decimal AttendanceScore, decimal AssignmentScore, decimal ExamScore);
public record ImportStudentsRequestDto(List<AddStudentToCourseDto> Students);
