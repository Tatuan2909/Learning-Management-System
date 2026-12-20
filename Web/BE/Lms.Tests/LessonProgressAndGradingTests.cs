using Microsoft.EntityFrameworkCore;
using Lms.Application.Interfaces;
using Lms.Domain.Entities;
using Lms.Infrastructure.Services;

namespace Lms.Tests;

public class LessonProgressServiceTests
{
    [Fact]
    public async Task Hoan_thanh_bai_hoc_cap_nhat_phan_tram_va_khong_dem_trung()
    {
        using var t = new TestDb(lessonCount: 4);
        var service = new LessonProgressService(t.Db);

        var r1 = await service.MarkCompletedAsync(t.Lessons[0].Id, t.Student.Id);
        var r2 = await service.MarkCompletedAsync(t.Lessons[0].Id, t.Student.Id); // đánh dấu lại cùng bài
        var r3 = await service.MarkCompletedAsync(t.Lessons[1].Id, t.Student.Id);

        Assert.Equal(LessonCompletionStatus.Success, r1.Status);
        Assert.Equal(25m, r1.CourseProgress);
        Assert.Equal(25m, r2.CourseProgress);
        Assert.Equal(50m, r3.CourseProgress);
    }

    [Fact]
    public async Task Hoan_thanh_toan_bo_danh_dau_khoa_hoc_da_xong()
    {
        using var t = new TestDb(lessonCount: 2);
        var service = new LessonProgressService(t.Db);

        await service.MarkCompletedAsync(t.Lessons[0].Id, t.Student.Id);
        await service.MarkCompletedAsync(t.Lessons[1].Id, t.Student.Id);

        using var db = t.NewContext();
        var enrollment = await db.Enrollments.SingleAsync();
        Assert.Equal(100m, enrollment.ProgressPercentage);
        Assert.True(enrollment.IsCompleted);
        Assert.NotNull(enrollment.CompletedAt);
    }

    [Fact]
    public async Task Bai_hoc_bi_khoa_hoac_chua_ghi_danh_bi_tu_choi()
    {
        using var t = new TestDb();
        var service = new LessonProgressService(t.Db);

        t.Lessons[0].IsLocked = true;
        var outsider = new User { Email = "x@test.vn", PasswordHash = "$2x", FullName = "Người ngoài" };
        t.Db.Users.Add(outsider);
        await t.Db.SaveChangesAsync();

        Assert.Equal(LessonCompletionStatus.LessonLocked, (await service.MarkCompletedAsync(t.Lessons[0].Id, t.Student.Id)).Status);
        Assert.Equal(LessonCompletionStatus.NotEnrolled, (await service.MarkCompletedAsync(t.Lessons[1].Id, outsider.Id)).Status);
        Assert.Equal(LessonCompletionStatus.LessonNotFound, (await service.MarkCompletedAsync(Guid.NewGuid(), t.Student.Id)).Status);
    }

    [Fact]
    public async Task Ghi_danh_bi_tam_ngung_khong_cap_nhat_tien_do()
    {
        using var t = new TestDb();
        t.Enrollment.Status = "SUSPENDED";
        await t.Db.SaveChangesAsync();

        var result = await new LessonProgressService(t.Db).MarkCompletedAsync(t.Lessons[0].Id, t.Student.Id);

        Assert.Equal(LessonCompletionStatus.NotEnrolled, result.Status);
    }
}

public class GradingServiceTests
{
    [Fact]
    public async Task Luu_diem_tong_ket_tinh_theo_trong_so_va_ghi_nguoi_cham()
    {
        using var t = new TestDb();
        var service = new GradingService(t.Db);

        var saved = await service.SaveFinalGradeAsync(t.Course.Id, t.Student.Id, 9m, 8m, 7m, t.Teacher.Id);

        Assert.True(saved.IsOk);
        var result = saved.Value!;
        Assert.Equal(7.5, result.TotalScore);
        Assert.Equal("B", result.LetterGrade);
        Assert.True(result.IsPassed);

        using var db = t.NewContext();
        var fg = await db.FinalGrades.SingleAsync();
        Assert.Equal(t.Teacher.Id, fg.GradedBy);
        Assert.Equal(7.5m, fg.TotalScore);
    }

    [Fact]
    public async Task Thi_duoi_5_bi_F_du_tong_ket_tren_4()
    {
        using var t = new TestDb();
        var service = new GradingService(t.Db);

        // 10*10% + 10*30% + 4*60% = 1 + 3 + 2.4 = 6.4 nhưng điểm thi 4 < 5
        var result = (await service.SaveFinalGradeAsync(t.Course.Id, t.Student.Id, 10m, 10m, 4m, t.Teacher.Id)).Value;

        Assert.Equal(6.4, result!.TotalScore);
        Assert.Equal("F", result.LetterGrade);
        Assert.False(result.IsPassed);

        var row = Assert.Single((await service.GetCourseGradebookAsync(t.Course.Id))!);
        Assert.Equal("F", row.LetterGrade);
        Assert.False(row.IsPassed);
    }

    [Fact]
    public async Task Diem_ngoai_khoang_bi_gioi_han_0_den_10_va_cap_nhat_lai()
    {
        using var t = new TestDb();
        var service = new GradingService(t.Db);

        await service.SaveFinalGradeAsync(t.Course.Id, t.Student.Id, 15m, -2m, 10m, t.Teacher.Id);
        var result = (await service.SaveFinalGradeAsync(t.Course.Id, t.Student.Id, 2m, 2m, 2m, t.Teacher.Id)).Value;

        Assert.Equal(2.0, result!.TotalScore);
        Assert.False(result.IsPassed);
        using var db = t.NewContext();
        Assert.Equal(1, await db.FinalGrades.CountAsync());
    }

    [Fact]
    public async Task Bang_diem_tam_tinh_khi_chua_chot()
    {
        using var t = new TestDb();
        t.Enrollment.ProgressPercentage = 80m;
        var assignment = new Assignment { Course = t.Course, Title = "BT1", Instructions = "x", DueDate = DateTime.UtcNow };
        t.Db.Assignments.Add(assignment);
        t.Db.Submissions.Add(new Submission { Assignment = assignment, StudentId = t.Student.Id, Grade = 6m });
        await t.Db.SaveChangesAsync();

        var rows = await new GradingService(t.Db).GetCourseGradebookAsync(t.Course.Id);

        var row = Assert.Single(rows!);
        Assert.False(row.IsFinalized);
        Assert.Equal(8.0, row.AttendanceScore);
        Assert.Equal(6.0, row.AssignmentScore);
        // (8*10 + 6*30 + 0*60) / 100 = 2.6
        Assert.Equal(2.6, row.TotalScore);
    }

    [Fact]
    public async Task Khoa_hoc_hoac_ghi_danh_khong_ton_tai()
    {
        using var t = new TestDb();
        var service = new GradingService(t.Db);

        Assert.Null(await service.GetCourseGradebookAsync(Guid.NewGuid()));
        var result = await service.SaveFinalGradeAsync(t.Course.Id, Guid.NewGuid(), 5, 5, 5, null);
        Assert.Equal(Lms.Application.Common.ServiceStatus.NotFound, result.Status);
        Assert.NotNull(result.Message);
    }
}
