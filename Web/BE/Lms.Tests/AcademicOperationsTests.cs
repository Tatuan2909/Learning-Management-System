using Microsoft.EntityFrameworkCore;
using Lms.Application.Common;
using Lms.Application.Interfaces;
using Lms.Domain.Entities;
using Lms.Domain.Enums;
using Lms.Infrastructure.Services;

namespace Lms.Tests;

public class AcademicOperationsTests
{
    private static Semester AddSemester(TestDb t, string year, int term, bool current)
    {
        var start = new DateTime(int.Parse(year[..4]) + (term == 1 ? 0 : 1), term == 1 ? 8 : 1, 15);
        var s = new Semester
        {
            Code = $"{year}-{term}", Name = AcademicService.DefaultName(term, year), AcademicYear = year, TermNo = term,
            StartDate = start, EndDate = start.AddMonths(5), IsCurrent = current
        };
        t.Db.Semesters.Add(s);
        t.Db.SaveChanges();
        return s;
    }

    [Fact]
    public async Task Bang_diem_da_khoa_thi_khong_sua_duoc()
    {
        using var t = new TestDb();
        var grading = new GradingService(t.Db);
        await grading.SaveFinalGradeAsync(t.Course.Id, t.Student.Id, 8m, 8m, 8m, t.Teacher.Id);

        var locked = await grading.LockGradebookAsync(t.Course.Id, t.Teacher.Id);
        var again = await grading.SaveFinalGradeAsync(t.Course.Id, t.Student.Id, 1m, 1m, 1m, t.Teacher.Id);

        Assert.Equal(1, locked.Value);
        Assert.Equal(ServiceStatus.Conflict, again.Status);
        Assert.Equal(8m, (await t.NewContext().FinalGrades.SingleAsync()).FinalExamScore);

        Assert.Equal(1, (await grading.UnlockGradebookAsync(t.Course.Id)).Value);
        Assert.True((await grading.SaveFinalGradeAsync(t.Course.Id, t.Student.Id, 1m, 1m, 1m, t.Teacher.Id)).IsOk);
    }

    [Fact]
    public async Task Khoa_bang_diem_khi_chua_co_diem_bi_tu_choi()
    {
        using var t = new TestDb();
        var result = await new GradingService(t.Db).LockGradebookAsync(t.Course.Id, t.Teacher.Id);
        Assert.Equal(ServiceStatus.BadRequest, result.Status);
    }

    [Fact]
    public async Task Nhap_diem_thi_ca_lop_dung_chuyen_can_tu_diem_danh()
    {
        using var t = new TestDb();
        t.Student.StudentProfile = new StudentProfile { StudentCode = "SV001" };
        t.Db.SaveChanges();
        var attendance = new AttendanceService(t.Db);

        // 4 buổi: 3 có mặt, 1 vắng -> chuyên cần 7,5
        for (var i = 0; i < 4; i++)
        {
            var session = (await attendance.CreateSessionAsync(t.Course.Id,
                new CreateAttendanceSessionRequest { SessionDate = new DateTime(2026, 9, 1).AddDays(7 * i) }, t.Teacher.Id)).Value!;
            if (i == 3)
                await attendance.SaveRecordsAsync(t.Course.Id, Guid.Parse(session.Id),
                    new() { new SaveAttendanceRecordItem { StudentId = t.Student.Id, Status = "ABSENT" } });
        }

        var grading = new GradingService(t.Db);
        var preview = Assert.Single((await grading.GetCourseGradebookAsync(t.Course.Id))!);
        Assert.True(preview.AttendanceFromRecords);
        Assert.Equal(7.5, preview.AttendanceScore);

        var bulk = await grading.SaveExamScoresAsync(t.Course.Id, new()
        {
            new ExamScoreItem { StudentCode = "sv001", ExamScore = 8m },
            new ExamScoreItem { StudentCode = "SV999", ExamScore = 9m }
        }, t.Teacher.Id);

        Assert.Equal(1, bulk.Value!.Saved);
        Assert.Single(bulk.Value.Errors);   // SV999 không có trong lớp
        var grade = Assert.Single(bulk.Value.Grades);
        Assert.Equal(7.5, grade.AttendanceScore);
        Assert.Equal(8, grade.ExamScore);
        // 7,5*10% + 0*30% + 8*60% = 0,75 + 4,8 = 5,55
        Assert.Equal(5.55, grade.TotalScore);
    }

    [Fact]
    public async Task Phuc_khao_duoc_duyet_tinh_lai_diem_ke_ca_khi_da_khoa()
    {
        using var t = new TestDb();
        var grading = new GradingService(t.Db);
        await grading.SaveFinalGradeAsync(t.Course.Id, t.Student.Id, 10m, 10m, 4m, t.Teacher.Id);   // thi 4 -> F
        await grading.LockGradebookAsync(t.Course.Id, t.Teacher.Id);

        var appeal = await grading.CreateAppealAsync(t.Course.Id, t.Student.Id, "Em nghĩ câu 3 bị chấm thiếu điểm");
        Assert.True(appeal.IsOk);
        Assert.Equal(ServiceStatus.Conflict, (await grading.CreateAppealAsync(t.Course.Id, t.Student.Id, "Gửi lần hai cũng không được")).Status);

        var resolved = await grading.ResolveAppealAsync(Guid.Parse(appeal.Value!.Id),
            new ResolveAppealRequest { Approve = true, NewExamScore = 6m, Response = "Cộng 2 điểm câu 3" }, t.Teacher.Id);

        Assert.Equal("APPROVED", resolved.Value!.Status);
        var fg = await t.NewContext().FinalGrades.SingleAsync();
        Assert.Equal(6m, fg.FinalExamScore);
        Assert.Equal(7.6m, fg.TotalScore);        // 1 + 3 + 3,6
        Assert.Equal("B", fg.LetterGrade);
        Assert.True(fg.IsPassed);
        Assert.True(fg.IsLocked);
    }

    [Fact]
    public async Task Phuc_khao_qua_han_bi_tu_choi()
    {
        using var t = new TestDb();
        var grading = new GradingService(t.Db);
        await grading.SaveFinalGradeAsync(t.Course.Id, t.Student.Id, 8m, 8m, 8m, t.Teacher.Id);
        await grading.LockGradebookAsync(t.Course.Id, t.Teacher.Id);
        var fg = t.Db.FinalGrades.Single();
        fg.LockedAt = DateTime.UtcNow.AddDays(-8);
        fg.FinalizedAt = DateTime.UtcNow;   // sửa điểm gần đây không được làm mới hạn phúc khảo
        t.Db.SaveChanges();

        var result = await grading.CreateAppealAsync(t.Course.Id, t.Student.Id, "Xin phúc khảo điểm thi cuối kỳ");
        Assert.Equal(ServiceStatus.BadRequest, result.Status);
        Assert.Contains("quá hạn", result.Message);
    }

    [Fact]
    public async Task Phuc_khao_truoc_khi_khoa_bang_diem_bi_tu_choi()
    {
        using var t = new TestDb();
        var grading = new GradingService(t.Db);
        await grading.SaveFinalGradeAsync(t.Course.Id, t.Student.Id, 8m, 8m, 8m, t.Teacher.Id);

        var result = await grading.CreateAppealAsync(t.Course.Id, t.Student.Id, "Xin phúc khảo điểm thi cuối kỳ");
        Assert.Equal(ServiceStatus.BadRequest, result.Status);
        Assert.Contains("chưa được công bố", result.Message);
    }

    [Fact]
    public async Task Moi_thay_doi_diem_deu_ghi_nhat_ky()
    {
        using var t = new TestDb();
        var grading = new GradingService(t.Db);
        await grading.SaveFinalGradeAsync(t.Course.Id, t.Student.Id, 8m, 8m, 4m, t.Teacher.Id);
        await grading.SaveFinalGradeAsync(t.Course.Id, t.Student.Id, 8m, 8m, 5m, t.Teacher.Id);
        await grading.LockGradebookAsync(t.Course.Id, t.Teacher.Id);
        var appeal = await grading.CreateAppealAsync(t.Course.Id, t.Student.Id, "Em nghĩ câu 3 bị chấm thiếu điểm");
        await grading.ResolveAppealAsync(Guid.Parse(appeal.Value!.Id),
            new ResolveAppealRequest { Approve = true, NewExamScore = 7m }, t.Teacher.Id);
        await grading.UnlockGradebookAsync(t.Course.Id, t.Teacher.Id, "Sai sót nhập liệu");

        var logs = await t.NewContext().GradeAuditLogs.OrderBy(l => l.ChangedAt).ToListAsync();
        Assert.Equal(new[] { "CREATE", "UPDATE", "LOCK", "APPEAL", "UNLOCK" }, logs.Select(l => l.Action));
        var update = logs[1];
        Assert.Equal(4m, update.OldFinalExamScore);
        Assert.Equal(5m, update.NewFinalExamScore);
        Assert.Equal(t.Teacher.Id, update.ChangedBy);
        Assert.Equal(7m, logs[3].NewFinalExamScore);
        Assert.Equal("Sai sót nhập liệu", logs[4].Reason);
    }

    [Fact]
    public async Task Khong_ghi_danh_hai_lop_cung_hoc_phan_trong_mot_hoc_ky()
    {
        using var t = new TestDb();
        var current = AddSemester(t, "2026-2027", 1, true);
        var next = AddSemester(t, "2026-2027", 2, false);
        t.Course.SemesterId = current.Id;
        var section2 = new Course { CourseCode = t.Course.CourseCode, Title = "Lớp 02", TeacherId = t.Teacher.Id, SemesterId = current.Id, SectionCode = "02" };
        var nextTerm = new Course { CourseCode = t.Course.CourseCode, Title = "Học lại", TeacherId = t.Teacher.Id, SemesterId = next.Id, SectionCode = "01", MaxStudents = 1 };
        t.Db.Courses.AddRange(section2, nextTerm);
        t.Db.SaveChanges();
        var academic = new AcademicService(t.Db);

        Assert.Contains("đã ghi danh", await academic.CheckEnrollmentAsync(section2.Id, t.Student.Id));
        Assert.Null(await academic.CheckEnrollmentAsync(nextTerm.Id, t.Student.Id));   // học lại kỳ sau được

        var other = new User { Email = "sv2@test.vn", PasswordHash = "$2x", FullName = "SV 2", Role = UserRole.STUDENT };
        t.Db.Users.Add(other);
        t.Db.Enrollments.Add(new Enrollment { CourseId = nextTerm.Id, StudentId = other.Id });
        t.Db.SaveChanges();
        Assert.Equal("Lớp học phần đã đủ sĩ số.", await academic.CheckEnrollmentAsync(nextTerm.Id, t.Student.Id));
    }

    [Fact]
    public async Task Hoc_ky_hien_hanh_chi_co_mot()
    {
        using var t = new TestDb();
        var academic = new AcademicService(t.Db);
        var first = await academic.CreateSemesterAsync(new SaveSemesterRequest
            { AcademicYear = "2025-2026", TermNo = 2, StartDate = new(2026, 1, 15), EndDate = new(2026, 6, 14) });
        var second = await academic.CreateSemesterAsync(new SaveSemesterRequest
            { AcademicYear = "2026-2027", TermNo = 1, StartDate = new(2026, 8, 15), EndDate = new(2027, 1, 14) });

        Assert.True(first.Value!.IsCurrent);     // học kỳ đầu tiên tự thành hiện hành
        Assert.False(second.Value!.IsCurrent);
        Assert.Equal("Học kỳ I năm học 2026–2027", second.Value.Name);
        Assert.Equal(ServiceStatus.BadRequest, (await academic.CreateSemesterAsync(new SaveSemesterRequest
            { AcademicYear = "2026-2028", TermNo = 1, StartDate = new(2026, 8, 15), EndDate = new(2027, 1, 14) })).Status);

        await academic.SetCurrentSemesterAsync(Guid.Parse(second.Value.Id));
        var current = await academic.GetCurrentSemesterAsync();
        Assert.Equal("2026-2027-1", current!.Code);
        Assert.Equal(1, await t.NewContext().Semesters.CountAsync(s => s.IsCurrent));
        Assert.Equal(ServiceStatus.Conflict, (await academic.DeleteSemesterAsync(Guid.Parse(second.Value.Id))).Status);
    }
}
