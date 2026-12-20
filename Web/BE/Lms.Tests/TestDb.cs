using Microsoft.Data.Sqlite;
using Microsoft.EntityFrameworkCore;
using Lms.Domain.Entities;
using Lms.Domain.Enums;
using Lms.Infrastructure.Data;

namespace Lms.Tests;

/// <summary>
/// CSDL SQLite trong bộ nhớ cho mỗi test (quan hệ, ràng buộc khóa ngoại thật) và dữ liệu mẫu tối thiểu.
/// </summary>
public sealed class TestDb : IDisposable
{
    private readonly SqliteConnection _connection;
    public LmsDbContext Db { get; }

    public User Teacher { get; }
    public User Student { get; }
    public Course Course { get; }
    public CourseSection Section { get; }
    public List<Lesson> Lessons { get; } = new();
    public Enrollment Enrollment { get; }

    public TestDb(int lessonCount = 4)
    {
        _connection = new SqliteConnection("DataSource=:memory:");
        _connection.Open();
        Db = new SqliteLmsDbContext(new DbContextOptionsBuilder<LmsDbContext>().UseSqlite(_connection).Options);
        Db.Database.EnsureCreated();

        Teacher = new User { Email = "gv@test.vn", PasswordHash = "$2x", FullName = "Giảng viên", Role = UserRole.TEACHER };
        Student = new User { Email = "sv@test.vn", PasswordHash = "$2x", FullName = "Sinh viên", Role = UserRole.STUDENT };
        Course = new Course { CourseCode = "INT0001", Title = "Khóa học thử", Teacher = Teacher, IsPublished = true };
        Section = new CourseSection { Course = Course, Title = "Tuần 1" };
        for (var i = 1; i <= lessonCount; i++)
        {
            Lessons.Add(new Lesson { Course = Course, Section = Section, Title = $"Bài {i}", OrderIndex = i, ContentType = LessonContentType.TEXT });
        }
        Enrollment = new Enrollment { Course = Course, Student = Student, Status = "ACTIVE" };

        Db.AddRange(Teacher, Student, Course, Section, Enrollment);
        Db.Lessons.AddRange(Lessons);
        Db.SaveChanges();
    }

    /// <summary>Tạo bài trắc nghiệm 2 câu (mỗi câu 1 điểm) gắn với bài học chỉ định.</summary>
    public Quiz AddQuiz(Lesson lesson, int? timeLimitMinutes = null, int? maxAttempts = 3, decimal passingScore = 5m)
    {
        var quiz = new Quiz
        {
            Lesson = lesson,
            Title = "Kiểm tra",
            TimeLimitMinutes = timeLimitMinutes,
            MaxAttempts = maxAttempts,
            PassingScore = passingScore,
            MaxScore = 10m,
            ShuffleQuestions = false
        };
        var q1 = new QuizQuestion { Quiz = quiz, QuestionText = "Câu 1", Points = 1m, OrderIndex = 1, QuestionType = QuestionType.SINGLE_CHOICE };
        q1.Options.Add(new QuizOption { OptionText = "Đúng", IsCorrect = true });
        q1.Options.Add(new QuizOption { OptionText = "Sai", IsCorrect = false });
        var q2 = new QuizQuestion { Quiz = quiz, QuestionText = "Câu 2", Points = 1m, OrderIndex = 2, QuestionType = QuestionType.MULTIPLE_CHOICE };
        q2.Options.Add(new QuizOption { OptionText = "A", IsCorrect = true });
        q2.Options.Add(new QuizOption { OptionText = "B", IsCorrect = true });
        q2.Options.Add(new QuizOption { OptionText = "C", IsCorrect = false });
        quiz.Questions.Add(q1);
        quiz.Questions.Add(q2);
        Db.Quizzes.Add(quiz);
        Db.SaveChanges();
        return quiz;
    }

    /// <summary>DbContext mới trên cùng CSDL (tránh kết quả lấy từ bộ nhớ đệm change tracker).</summary>
    public LmsDbContext NewContext() =>
        new SqliteLmsDbContext(new DbContextOptionsBuilder<LmsDbContext>().UseSqlite(_connection).Options);

    public void Dispose()
    {
        Db.Dispose();
        _connection.Dispose();
    }
}

/// <summary>
/// SQLite lưu decimal dạng TEXT khiến các CHECK so sánh số (BETWEEN 0 AND 10) luôn sai.
/// Trong test, lưu decimal dạng số thực để ràng buộc hoạt động giống SQL Server.
/// </summary>
internal sealed class SqliteLmsDbContext : LmsDbContext
{
    public SqliteLmsDbContext(DbContextOptions<LmsDbContext> options) : base(options) { }

    protected override void ConfigureConventions(ModelConfigurationBuilder configurationBuilder)
    {
        configurationBuilder.Properties<decimal>().HaveConversion<double>();
    }
}
