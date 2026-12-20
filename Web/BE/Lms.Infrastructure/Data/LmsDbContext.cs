using System.Text.RegularExpressions;
using Microsoft.EntityFrameworkCore;
using Lms.Domain.Entities;

namespace Lms.Infrastructure.Data;

/// <summary>
/// DbContext chính của hệ thống. Mô hình được cấu hình khớp với schema.sql
/// (tên bảng/cột snake_case, kiểu cột, ràng buộc UNIQUE/CHECK, hành vi xóa) để
/// EF Core Migrations là nguồn chuẩn duy nhất của cấu trúc CSDL.
/// </summary>
public class LmsDbContext : DbContext
{
    public LmsDbContext(DbContextOptions<LmsDbContext> options) : base(options) { }

    public DbSet<User> Users => Set<User>();
    public DbSet<StudentProfile> StudentProfiles => Set<StudentProfile>();
    public DbSet<TeacherProfile> TeacherProfiles => Set<TeacherProfile>();
    public DbSet<Course> Courses => Set<Course>();
    public DbSet<CourseSection> CourseSections => Set<CourseSection>();
    public DbSet<Enrollment> Enrollments => Set<Enrollment>();
    public DbSet<Lesson> Lessons => Set<Lesson>();
    public DbSet<LessonProgress> LessonProgresses => Set<LessonProgress>();
    public DbSet<Quiz> Quizzes => Set<Quiz>();
    public DbSet<QuizQuestion> QuizQuestions => Set<QuizQuestion>();
    public DbSet<QuizOption> QuizOptions => Set<QuizOption>();
    public DbSet<QuizAttempt> QuizAttempts => Set<QuizAttempt>();
    public DbSet<QuizAttemptAnswer> QuizAttemptAnswers => Set<QuizAttemptAnswer>();
    public DbSet<Assignment> Assignments => Set<Assignment>();
    public DbSet<Submission> Submissions => Set<Submission>();
    public DbSet<SubmissionFile> SubmissionFiles => Set<SubmissionFile>();
    public DbSet<Announcement> Announcements => Set<Announcement>();
    public DbSet<AnnouncementComment> AnnouncementComments => Set<AnnouncementComment>();
    public DbSet<FinalGrade> FinalGrades => Set<FinalGrade>();
    public DbSet<Notification> Notifications => Set<Notification>();
    public DbSet<QuestionBank> QuestionBanks => Set<QuestionBank>();
    public DbSet<QuestionBankOption> QuestionBankOptions => Set<QuestionBankOption>();
    public DbSet<Department> Departments => Set<Department>();
    public DbSet<Major> Majors => Set<Major>();
    public DbSet<Semester> Semesters => Set<Semester>();
    public DbSet<AttendanceSession> AttendanceSessions => Set<AttendanceSession>();
    public DbSet<AttendanceRecord> AttendanceRecords => Set<AttendanceRecord>();
    public DbSet<ExamSchedule> ExamSchedules => Set<ExamSchedule>();
    public DbSet<GradeAppeal> GradeAppeals => Set<GradeAppeal>();
    public DbSet<GradeAuditLog> GradeAuditLogs => Set<GradeAuditLog>();

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        base.OnModelCreating(modelBuilder);

        // Quy ước chung: cột snake_case, decimal mặc định (10,2) (ghi đè cụ thể bên dưới)
        foreach (var entity in modelBuilder.Model.GetEntityTypes())
        {
            foreach (var property in entity.GetProperties())
            {
                property.SetColumnName(ToSnakeCase(property.Name));

                if (property.ClrType == typeof(decimal) || property.ClrType == typeof(decimal?))
                {
                    property.SetPrecision(10);
                    property.SetScale(2);
                }
            }
        }

        ConfigureAcademicStructure(modelBuilder);
        ConfigureUsers(modelBuilder);
        ConfigureCourses(modelBuilder);
        ConfigureQuizzes(modelBuilder);
        ConfigureAssignments(modelBuilder);
        ConfigureCommunication(modelBuilder);
        ConfigureQuestionBank(modelBuilder);
        ConfigureAcademicOperations(modelBuilder);
    }

    private static void ConfigureAcademicStructure(ModelBuilder mb)
    {
        mb.Entity<Department>(e =>
        {
            e.ToTable("departments");
            e.Property(x => x.Code).HasColumnType("varchar(50)").IsRequired();
            e.Property(x => x.Name).HasMaxLength(400).IsRequired();
            e.Property(x => x.DeanName).HasMaxLength(300);
            e.Property(x => x.Email).HasColumnType("varchar(150)");
            e.Property(x => x.Phone).HasColumnType("varchar(50)");
            e.Property(x => x.OfficeLocation).HasMaxLength(400);
            e.HasIndex(x => x.Code).IsUnique();
        });

        mb.Entity<Major>(e =>
        {
            e.ToTable("majors");
            e.Property(x => x.Code).HasColumnType("varchar(50)").IsRequired();
            e.Property(x => x.Name).HasMaxLength(400).IsRequired();
            e.Property(x => x.DegreeLevel).HasMaxLength(200).IsRequired();
            e.HasIndex(x => x.Code).IsUnique();
            e.HasOne(x => x.Department).WithMany(d => d.Majors)
                .HasForeignKey(x => x.DepartmentId).OnDelete(DeleteBehavior.Cascade);
        });
    }

    private static void ConfigureUsers(ModelBuilder mb)
    {
        mb.Entity<User>(e =>
        {
            e.ToTable("users", t => t.HasCheckConstraint("chk_users_role", "role IN ('ADMIN', 'TEACHER', 'STUDENT')"));
            e.Property(x => x.Email).HasColumnType("varchar(255)").IsRequired();
            e.Property(x => x.PasswordHash).HasColumnType("varchar(500)").IsRequired();
            e.Property(x => x.FullName).HasMaxLength(150).IsRequired();
            e.Property(x => x.Phone).HasColumnType("varchar(20)");
            e.Property(x => x.AvatarUrl).HasColumnType("varchar(500)");
            e.Property(x => x.Role).HasConversion<string>().HasColumnType("varchar(20)");
            e.HasIndex(x => x.Email).IsUnique();
            e.HasIndex(x => x.Role);
        });

        mb.Entity<StudentProfile>(e =>
        {
            e.ToTable("student_profiles");
            e.HasKey(x => x.UserId);
            e.Property(x => x.StudentCode).HasColumnType("varchar(50)").IsRequired();
            e.Property(x => x.AdministrativeClass).HasMaxLength(100);
            e.Property(x => x.Major).HasMaxLength(150);
            e.HasIndex(x => x.StudentCode).IsUnique();
            e.HasOne(x => x.User).WithOne(u => u.StudentProfile)
                .HasForeignKey<StudentProfile>(x => x.UserId).OnDelete(DeleteBehavior.Cascade);
        });

        mb.Entity<TeacherProfile>(e =>
        {
            e.ToTable("teacher_profiles");
            e.HasKey(x => x.UserId);
            e.Property(x => x.TeacherCode).HasColumnType("varchar(50)").IsRequired();
            e.Property(x => x.Department).HasMaxLength(150);
            e.Property(x => x.AcademicTitle).HasMaxLength(100);
            e.HasIndex(x => x.TeacherCode).IsUnique();
            e.HasOne(x => x.User).WithOne(u => u.TeacherProfile)
                .HasForeignKey<TeacherProfile>(x => x.UserId).OnDelete(DeleteBehavior.Cascade);
        });
    }

    private static void ConfigureCourses(ModelBuilder mb)
    {
        mb.Entity<Course>(e =>
        {
            e.ToTable("courses", t => t.HasCheckConstraint("chk_course_weights",
                "weight_attendance + weight_assignments + weight_final_exam = 100.00"));
            e.Property(x => x.CourseCode).HasColumnType("varchar(50)").IsRequired();
            e.Property(x => x.Title).HasMaxLength(255).IsRequired();
            e.Property(x => x.ThumbnailUrl).HasColumnType("varchar(500)");
            e.Property(x => x.Department).HasMaxLength(150);
            e.Property(x => x.SyllabusUrl).HasColumnType("varchar(500)");
            e.Property(x => x.EnrollmentPassword).HasColumnType("varchar(100)");
            e.Property(x => x.AccessPassword).HasColumnType("varchar(100)");
            e.Property(x => x.WeightAttendance).HasPrecision(5, 2);
            e.Property(x => x.WeightAssignments).HasPrecision(5, 2);
            e.Property(x => x.WeightFinalExam).HasPrecision(5, 2);
            e.Property(x => x.SectionCode).HasColumnType("varchar(10)").HasDefaultValue("01").IsRequired();
            e.Property(x => x.Credits).HasDefaultValue(3);
            e.HasIndex(x => x.TeacherId);
            e.HasIndex(x => x.CourseCode);
            // Mỗi học phần trong một học kỳ chỉ có một lớp mang một mã lớp
            e.HasIndex(x => new { x.CourseCode, x.SemesterId, x.SectionCode }).IsUnique()
                .HasFilter("[semester_id] IS NOT NULL");
            e.HasOne(x => x.Teacher).WithMany()
                .HasForeignKey(x => x.TeacherId).OnDelete(DeleteBehavior.Restrict);
            e.HasOne(x => x.Semester).WithMany(s => s.Courses)
                .HasForeignKey(x => x.SemesterId).OnDelete(DeleteBehavior.SetNull);
        });

        mb.Entity<CourseSection>(e =>
        {
            e.ToTable("course_sections");
            e.Property(x => x.Title).HasMaxLength(200).IsRequired();
            e.HasIndex(x => new { x.CourseId, x.OrderIndex });
            e.HasOne(x => x.Course).WithMany(c => c.Sections)
                .HasForeignKey(x => x.CourseId).OnDelete(DeleteBehavior.Cascade);
        });

        mb.Entity<Lesson>(e =>
        {
            e.ToTable("lessons", t => t.HasCheckConstraint("chk_lessons_content_type",
                "content_type IN ('OVERVIEW', 'SCORM', 'PDF', 'DOCX', 'LINK', 'ANNOUNCEMENT', 'PRACTICE', 'QUIZ', 'VIDEO', 'TEXT')"));
            e.Property(x => x.Title).HasMaxLength(255).IsRequired();
            e.Property(x => x.ContentType).HasConversion<string>().HasColumnType("varchar(30)");
            e.Property(x => x.Subtitle).HasMaxLength(50);
            e.Property(x => x.ContentUrl).HasColumnType("varchar(1000)");
            e.HasIndex(x => new { x.CourseId, x.OrderIndex });
            e.HasIndex(x => x.SectionId);
            e.HasOne(x => x.Course).WithMany(c => c.Lessons)
                .HasForeignKey(x => x.CourseId).OnDelete(DeleteBehavior.Cascade);
            // DB: NO ACTION (tránh nhiều đường cascade trên SQL Server); EF tự gán NULL cho bài học đang track
            e.HasOne(x => x.Section).WithMany(s => s.Lessons)
                .HasForeignKey(x => x.SectionId).OnDelete(DeleteBehavior.ClientSetNull);
        });

        mb.Entity<Enrollment>(e =>
        {
            e.ToTable("enrollments", t => t.HasCheckConstraint("chk_enrollment_status",
                "status IN ('ACTIVE', 'COMPLETED', 'DROPPED', 'SUSPENDED')"));
            e.Property(x => x.Status).HasColumnType("varchar(20)");
            e.Property(x => x.ProgressPercentage).HasPrecision(5, 2);
            e.HasIndex(x => new { x.CourseId, x.StudentId }).IsUnique();
            e.HasIndex(x => x.StudentId);
            e.HasOne(x => x.Course).WithMany(c => c.Enrollments)
                .HasForeignKey(x => x.CourseId).OnDelete(DeleteBehavior.Cascade);
            e.HasOne(x => x.Student).WithMany(u => u.Enrollments)
                .HasForeignKey(x => x.StudentId).OnDelete(DeleteBehavior.NoAction);
        });

        mb.Entity<LessonProgress>(e =>
        {
            e.ToTable("lesson_progress");
            e.HasIndex(x => new { x.EnrollmentId, x.LessonId }).IsUnique();
            e.HasOne(x => x.Enrollment).WithMany(en => en.LessonProgresses)
                .HasForeignKey(x => x.EnrollmentId).OnDelete(DeleteBehavior.Cascade);
            e.HasOne(x => x.Lesson).WithMany(l => l.Progresses)
                .HasForeignKey(x => x.LessonId).OnDelete(DeleteBehavior.ClientCascade);
        });

        mb.Entity<FinalGrade>(e =>
        {
            e.ToTable("final_grades", t =>
            {
                t.HasCheckConstraint("chk_final_attendance", "attendance_score BETWEEN 0 AND 10");
                t.HasCheckConstraint("chk_final_assignments", "assignments_score BETWEEN 0 AND 10");
                t.HasCheckConstraint("chk_final_exam", "final_exam_score BETWEEN 0 AND 10");
                t.HasCheckConstraint("chk_final_total", "total_score BETWEEN 0 AND 10");
                t.HasCheckConstraint("chk_final_letter", "letter_grade IN ('A+', 'A', 'B+', 'B', 'C+', 'C', 'D+', 'D', 'F')");
            });
            e.Property(x => x.IsLocked).HasDefaultValue(false);
            e.Property(x => x.AttendanceScore).HasPrecision(4, 2);
            e.Property(x => x.AssignmentsScore).HasPrecision(4, 2);
            e.Property(x => x.FinalExamScore).HasPrecision(4, 2);
            e.Property(x => x.TotalScore).HasPrecision(4, 2);
            e.Property(x => x.LetterGrade).HasColumnType("varchar(5)");
            e.HasOne(x => x.Enrollment).WithOne(en => en.FinalGrade)
                .HasForeignKey<FinalGrade>(x => x.EnrollmentId).OnDelete(DeleteBehavior.Cascade);
            e.HasOne(x => x.GradedByUser).WithMany()
                .HasForeignKey(x => x.GradedBy).OnDelete(DeleteBehavior.NoAction);
        });
    }

    private static void ConfigureQuizzes(ModelBuilder mb)
    {
        mb.Entity<Quiz>(e =>
        {
            e.ToTable("quizzes");
            e.Property(x => x.Title).HasMaxLength(255).IsRequired();
            e.Property(x => x.Password).HasColumnType("varchar(100)");
            e.Property(x => x.PassingScore).HasPrecision(4, 2);
            e.Property(x => x.MaxScore).HasPrecision(4, 2);
            e.HasOne(x => x.Lesson).WithOne(l => l.Quiz)
                .HasForeignKey<Quiz>(x => x.LessonId).OnDelete(DeleteBehavior.Cascade);
        });

        mb.Entity<QuizQuestion>(e =>
        {
            e.ToTable("quiz_questions", t => t.HasCheckConstraint("chk_quiz_questions_type",
                "question_type IN ('SINGLE_CHOICE', 'MULTIPLE_CHOICE', 'TRUE_FALSE')"));
            e.Property(x => x.QuestionText).IsRequired();
            e.Property(x => x.QuestionType).HasConversion<string>().HasColumnType("varchar(30)");
            e.Property(x => x.Points).HasPrecision(4, 2);
            e.HasOne(x => x.Quiz).WithMany(q => q.Questions)
                .HasForeignKey(x => x.QuizId).OnDelete(DeleteBehavior.Cascade);
        });

        mb.Entity<QuizOption>(e =>
        {
            e.ToTable("quiz_options");
            e.Property(x => x.OptionText).IsRequired();
            e.HasOne(x => x.Question).WithMany(q => q.Options)
                .HasForeignKey(x => x.QuestionId).OnDelete(DeleteBehavior.Cascade);
        });

        mb.Entity<QuizAttempt>(e =>
        {
            e.ToTable("quiz_attempts");
            e.Property(x => x.ScoreAchieved).HasPrecision(4, 2);
            e.HasIndex(x => new { x.QuizId, x.StudentId });
            e.HasOne(x => x.Quiz).WithMany(q => q.Attempts)
                .HasForeignKey(x => x.QuizId).OnDelete(DeleteBehavior.Cascade);
            e.HasOne(x => x.Student).WithMany(u => u.QuizAttempts)
                .HasForeignKey(x => x.StudentId).OnDelete(DeleteBehavior.NoAction);
        });

        mb.Entity<QuizAttemptAnswer>(e =>
        {
            e.ToTable("quiz_attempt_answers");
            e.Property(x => x.PointsEarned).HasPrecision(4, 2);
            e.HasOne(x => x.Attempt).WithMany(a => a.Answers)
                .HasForeignKey(x => x.AttemptId).OnDelete(DeleteBehavior.Cascade);
            e.HasOne(x => x.Question).WithMany()
                .HasForeignKey(x => x.QuestionId).OnDelete(DeleteBehavior.ClientCascade);
            e.HasOne(x => x.SelectedOption).WithMany()
                .HasForeignKey(x => x.SelectedOptionId).OnDelete(DeleteBehavior.ClientSetNull);
        });
    }

    private static void ConfigureAssignments(ModelBuilder mb)
    {
        mb.Entity<Assignment>(e =>
        {
            e.ToTable("assignments");
            e.Property(x => x.Title).HasMaxLength(255).IsRequired();
            e.Property(x => x.Instructions).IsRequired();
            e.Property(x => x.AttachmentUrl).HasColumnType("varchar(500)");
            e.Property(x => x.MaxScore).HasPrecision(4, 2);
            e.Property(x => x.AllowedExtensions).HasColumnType("varchar(150)");
            e.HasIndex(x => x.CourseId);
            e.HasIndex(x => x.DueDate);
            e.HasOne(x => x.Course).WithMany(c => c.Assignments)
                .HasForeignKey(x => x.CourseId).OnDelete(DeleteBehavior.Cascade);
            e.HasOne(x => x.Lesson).WithMany()
                .HasForeignKey(x => x.LessonId).OnDelete(DeleteBehavior.ClientSetNull);
        });

        mb.Entity<Submission>(e =>
        {
            e.ToTable("submissions", t =>
            {
                t.HasCheckConstraint("chk_submissions_status", "status IN ('DRAFT', 'SUBMITTED', 'LATE', 'GRADED')");
                t.HasCheckConstraint("chk_submissions_grade", "grade BETWEEN 0 AND 10");
            });
            e.Property(x => x.FileUrl).HasColumnType("varchar(1000)");
            e.Property(x => x.GitRepoUrl).HasColumnType("varchar(500)");
            e.Property(x => x.Status).HasConversion<string>().HasColumnType("varchar(20)");
            e.Property(x => x.Grade).HasPrecision(4, 2);
            e.HasIndex(x => new { x.AssignmentId, x.StudentId }).IsUnique();
            e.HasIndex(x => x.StudentId);
            e.HasOne(x => x.Assignment).WithMany(a => a.Submissions)
                .HasForeignKey(x => x.AssignmentId).OnDelete(DeleteBehavior.Cascade);
            e.HasOne(x => x.Student).WithMany(u => u.Submissions)
                .HasForeignKey(x => x.StudentId).OnDelete(DeleteBehavior.NoAction);
            e.HasOne(x => x.GradedByUser).WithMany()
                .HasForeignKey(x => x.GradedBy).OnDelete(DeleteBehavior.ClientSetNull);
        });

        mb.Entity<SubmissionFile>(e =>
        {
            e.ToTable("submission_files");
            e.Property(x => x.FileName).HasMaxLength(255).IsRequired();
            e.Property(x => x.FileUrl).HasColumnType("varchar(1000)").IsRequired();
            e.Property(x => x.FileType).HasColumnType("varchar(100)");
            e.HasOne(x => x.Submission).WithMany(s => s.Files)
                .HasForeignKey(x => x.SubmissionId).OnDelete(DeleteBehavior.Cascade);
        });
    }

    private static void ConfigureCommunication(ModelBuilder mb)
    {
        mb.Entity<Announcement>(e =>
        {
            e.ToTable("announcements");
            e.Property(x => x.Title).HasMaxLength(255).IsRequired();
            e.Property(x => x.Content).IsRequired();
            e.Property(x => x.AttachmentUrl).HasColumnType("varchar(500)");
            e.HasIndex(x => x.CourseId);
            e.HasOne(x => x.Course).WithMany(c => c.Announcements)
                .HasForeignKey(x => x.CourseId).OnDelete(DeleteBehavior.Cascade);
            e.HasOne(x => x.Teacher).WithMany()
                .HasForeignKey(x => x.TeacherId).OnDelete(DeleteBehavior.NoAction);
        });

        mb.Entity<AnnouncementComment>(e =>
        {
            e.ToTable("announcement_comments");
            e.Property(x => x.Content).IsRequired();
            e.HasOne(x => x.Announcement).WithMany(a => a.Comments)
                .HasForeignKey(x => x.AnnouncementId).OnDelete(DeleteBehavior.Cascade);
            e.HasOne(x => x.User).WithMany()
                .HasForeignKey(x => x.UserId).OnDelete(DeleteBehavior.ClientCascade);
        });

        mb.Entity<Notification>(e =>
        {
            e.ToTable("notifications", t => t.HasCheckConstraint("chk_notifications_type",
                "type IN ('SYSTEM', 'DEADLINE', 'GRADE', 'ANNOUNCEMENT', 'COURSE')"));
            e.Property(x => x.Title).HasMaxLength(255).IsRequired();
            e.Property(x => x.Message).IsRequired();
            e.Property(x => x.Type).HasColumnType("varchar(30)");
            e.Property(x => x.LinkUrl).HasColumnType("varchar(500)");
            e.HasIndex(x => new { x.UserId, x.IsRead });
            e.HasOne(x => x.User).WithMany(u => u.Notifications)
                .HasForeignKey(x => x.UserId).OnDelete(DeleteBehavior.Cascade);
        });
    }

    private static void ConfigureQuestionBank(ModelBuilder mb)
    {
        mb.Entity<QuestionBank>(e =>
        {
            e.ToTable("question_banks");
            e.Property(x => x.CourseCode).HasColumnType("varchar(50)");
            e.Property(x => x.Topic).HasMaxLength(255);
            e.Property(x => x.QuestionText).IsRequired();
            e.Property(x => x.QuestionType).HasConversion<string>().HasColumnType("varchar(30)");
            e.Property(x => x.Points).HasPrecision(5, 2);
            e.HasIndex(x => x.WeekNumber);
            e.HasOne(x => x.Course).WithMany()
                .HasForeignKey(x => x.CourseId).OnDelete(DeleteBehavior.SetNull);
        });

        mb.Entity<QuestionBankOption>(e =>
        {
            e.ToTable("question_bank_options");
            e.Property(x => x.OptionText).IsRequired();
            e.HasOne(x => x.Question).WithMany(q => q.Options)
                .HasForeignKey(x => x.QuestionId).OnDelete(DeleteBehavior.Cascade);
        });
    }

    private static void ConfigureAcademicOperations(ModelBuilder mb)
    {
        mb.Entity<Semester>(e =>
        {
            e.ToTable("semesters", t => t.HasCheckConstraint("chk_semester_term", "term_no BETWEEN 1 AND 3"));
            e.Property(x => x.Code).HasColumnType("varchar(20)").IsRequired();
            e.Property(x => x.Name).HasMaxLength(150).IsRequired();
            e.Property(x => x.AcademicYear).HasColumnType("varchar(20)").IsRequired();
            e.HasIndex(x => x.Code).IsUnique();
        });

        mb.Entity<AttendanceSession>(e =>
        {
            e.ToTable("attendance_sessions");
            e.Property(x => x.Title).HasMaxLength(200).IsRequired();
            e.HasIndex(x => new { x.CourseId, x.SessionDate });
            e.HasOne(x => x.Course).WithMany(c => c.AttendanceSessions)
                .HasForeignKey(x => x.CourseId).OnDelete(DeleteBehavior.Cascade);
        });

        mb.Entity<AttendanceRecord>(e =>
        {
            e.ToTable("attendance_records", t => t.HasCheckConstraint("chk_attendance_status",
                "status IN ('PRESENT', 'LATE', 'ABSENT', 'EXCUSED')"));
            e.Property(x => x.Status).HasColumnType("varchar(20)").IsRequired();
            e.Property(x => x.Note).HasMaxLength(255);
            e.HasIndex(x => new { x.SessionId, x.StudentId }).IsUnique();
            e.HasIndex(x => x.StudentId);
            e.HasOne(x => x.Session).WithMany(s => s.Records)
                .HasForeignKey(x => x.SessionId).OnDelete(DeleteBehavior.Cascade);
            e.HasOne(x => x.Student).WithMany()
                .HasForeignKey(x => x.StudentId).OnDelete(DeleteBehavior.NoAction);
        });

        mb.Entity<ExamSchedule>(e =>
        {
            e.ToTable("exam_schedules", t => t.HasCheckConstraint("chk_exam_format",
                "format IN ('WRITTEN', 'MCQ', 'ORAL', 'PROJECT')"));
            e.Property(x => x.Format).HasColumnType("varchar(20)").IsRequired();
            e.Property(x => x.Room).HasMaxLength(100);
            e.Property(x => x.Note).HasMaxLength(500);
            e.HasIndex(x => x.CourseId).IsUnique();
            e.HasOne(x => x.Course).WithOne(c => c.ExamSchedule)
                .HasForeignKey<ExamSchedule>(x => x.CourseId).OnDelete(DeleteBehavior.Cascade);
        });

        mb.Entity<GradeAppeal>(e =>
        {
            e.ToTable("grade_appeals", t =>
            {
                t.HasCheckConstraint("chk_appeal_status", "status IN ('PENDING', 'APPROVED', 'REJECTED')");
                t.HasCheckConstraint("chk_appeal_scores", "old_exam_score BETWEEN 0 AND 10 AND (new_exam_score IS NULL OR new_exam_score BETWEEN 0 AND 10)");
            });
            e.Property(x => x.Status).HasColumnType("varchar(20)").IsRequired();
            e.Property(x => x.Reason).HasMaxLength(1000).IsRequired();
            e.Property(x => x.Response).HasMaxLength(1000);
            e.Property(x => x.OldExamScore).HasPrecision(4, 2);
            e.Property(x => x.NewExamScore).HasPrecision(4, 2);
            e.HasIndex(x => x.EnrollmentId);
            e.HasOne(x => x.Enrollment).WithMany(en => en.Appeals)
                .HasForeignKey(x => x.EnrollmentId).OnDelete(DeleteBehavior.Cascade);
        });

        mb.Entity<GradeAuditLog>(e =>
        {
            e.ToTable("grade_audit_logs");
            e.Property(x => x.Action).HasColumnType("varchar(20)").IsRequired();
            e.Property(x => x.Reason).HasMaxLength(1000);
            foreach (var p in new[] { nameof(GradeAuditLog.OldAttendanceScore), nameof(GradeAuditLog.OldAssignmentsScore),
                         nameof(GradeAuditLog.OldFinalExamScore), nameof(GradeAuditLog.OldTotalScore),
                         nameof(GradeAuditLog.NewAttendanceScore), nameof(GradeAuditLog.NewAssignmentsScore),
                         nameof(GradeAuditLog.NewFinalExamScore), nameof(GradeAuditLog.NewTotalScore) })
                e.Property<decimal?>(p).HasPrecision(4, 2);
            e.HasIndex(x => new { x.EnrollmentId, x.ChangedAt });
            e.HasOne(x => x.Enrollment).WithMany()
                .HasForeignKey(x => x.EnrollmentId).OnDelete(DeleteBehavior.Cascade);
        });
    }

    private static string ToSnakeCase(string input)
    {
        if (string.IsNullOrEmpty(input)) return input;
        return Regex.Replace(input, @"([a-z0-9])([A-Z])", "$1_$2").ToLowerInvariant();
    }
}
