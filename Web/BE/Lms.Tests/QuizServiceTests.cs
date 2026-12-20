using Microsoft.EntityFrameworkCore;
using Lms.Application.DTOs;
using Lms.Infrastructure.Services;

namespace Lms.Tests;

public class QuizServiceTests
{
    private static QuizService CreateService(TestDb t) => new(t.Db, new LessonProgressService(t.Db));

    private static SubmitQuizRequest AllCorrect(Domain.Entities.Quiz quiz, Guid studentId) => new()
    {
        QuizId = quiz.Id,
        StudentId = studentId,
        Answers = quiz.Questions.Select(q => new QuestionAnswerDto
        {
            QuestionId = q.Id,
            SelectedOptionIds = q.Options.Where(o => o.IsCorrect).Select(o => o.Id).ToList()
        }).ToList()
    };

    [Fact]
    public async Task Dung_het_dat_10_diem_va_hoan_thanh_bai_hoc_cap_nhat_tien_do()
    {
        using var t = new TestDb(lessonCount: 4);
        var quiz = t.AddQuiz(t.Lessons[0]);
        var service = CreateService(t);

        await service.StartOrResumeAttemptAsync(quiz.Id, t.Student.Id);
        var result = await service.SubmitQuizAsync(AllCorrect(quiz, t.Student.Id));

        Assert.Equal(10.0, result.Score);
        Assert.True(result.IsPassed);
        Assert.True(result.LessonProgressUpdated);

        using var db = t.NewContext();
        var progress = await db.LessonProgresses.SingleAsync();
        Assert.True(progress.IsCompleted);
        Assert.True(progress.QuizPassed);
        // 1/4 bài => 25% (trước đây nộp quiz đạt không cập nhật % tiến độ)
        Assert.Equal(25m, (await db.Enrollments.SingleAsync()).ProgressPercentage);
    }

    [Fact]
    public async Task Cau_nhieu_dap_an_phai_chon_du_moi_duoc_diem()
    {
        using var t = new TestDb();
        var quiz = t.AddQuiz(t.Lessons[0]);
        var service = CreateService(t);
        var request = AllCorrect(quiz, t.Student.Id);
        var multi = quiz.Questions.Single(q => q.QuestionText == "Câu 2");
        request.Answers.Single(a => a.QuestionId == multi.Id).SelectedOptionIds =
            new List<Guid> { multi.Options.First(o => o.IsCorrect).Id }; // chỉ chọn 1/2 đáp án đúng

        var result = await service.SubmitQuizAsync(request);

        Assert.Equal(5.0, result.Score);
        Assert.True(result.IsPassed); // passing score = 5
    }

    [Fact]
    public async Task Gioi_han_thoi_gian_dua_tren_gio_bat_dau_cua_server_khong_tin_client()
    {
        using var t = new TestDb();
        var quiz = t.AddQuiz(t.Lessons[0], timeLimitMinutes: 10);
        var service = CreateService(t);

        await service.StartOrResumeAttemptAsync(quiz.Id, t.Student.Id);
        // Giả lập sinh viên nhận đề từ 30 phút trước
        var attempt = await t.Db.QuizAttempts.SingleAsync();
        attempt.StartedAt = DateTime.UtcNow.AddMinutes(-30);
        await t.Db.SaveChangesAsync();

        var request = AllCorrect(quiz, t.Student.Id);
        request.StartedAt = DateTime.UtcNow; // client cố tình gửi giờ bắt đầu giả

        var ex = await Assert.ThrowsAsync<InvalidOperationException>(() => service.SubmitQuizAsync(request));
        Assert.Contains("vượt quá giới hạn", ex.Message);
    }

    [Fact]
    public async Task Bai_co_gioi_han_thoi_gian_bat_buoc_phai_nhan_de_truoc()
    {
        using var t = new TestDb();
        var quiz = t.AddQuiz(t.Lessons[0], timeLimitMinutes: 10);

        var ex = await Assert.ThrowsAsync<InvalidOperationException>(
            () => CreateService(t).SubmitQuizAsync(AllCorrect(quiz, t.Student.Id)));
        Assert.Contains("phiên làm bài", ex.Message);
    }

    [Fact]
    public async Task Tai_lai_de_giu_nguyen_gio_bat_dau_va_tra_ve_thoi_gian_con_lai()
    {
        using var t = new TestDb();
        var quiz = t.AddQuiz(t.Lessons[0], timeLimitMinutes: 10);
        var service = CreateService(t);

        var first = await service.StartOrResumeAttemptAsync(quiz.Id, t.Student.Id);
        var attempt = await t.Db.QuizAttempts.SingleAsync();
        attempt.StartedAt = DateTime.UtcNow.AddMinutes(-4);
        await t.Db.SaveChangesAsync();
        var second = await service.StartOrResumeAttemptAsync(quiz.Id, t.Student.Id);

        Assert.Equal(600, first);
        Assert.InRange(second!.Value, 355, 361);
        Assert.Equal(1, await t.Db.QuizAttempts.CountAsync()); // không mở thêm lượt mới
    }

    [Fact]
    public async Task So_lan_lam_toi_da_chi_tinh_luot_da_nop()
    {
        using var t = new TestDb();
        var quiz = t.AddQuiz(t.Lessons[0], maxAttempts: 2);
        var service = CreateService(t);

        // Xem đề nhiều lần không bị tính là một lượt làm bài
        await service.StartOrResumeAttemptAsync(quiz.Id, t.Student.Id);
        await service.StartOrResumeAttemptAsync(quiz.Id, t.Student.Id);
        await service.SubmitQuizAsync(AllCorrect(quiz, t.Student.Id));

        await service.StartOrResumeAttemptAsync(quiz.Id, t.Student.Id);
        await service.SubmitQuizAsync(AllCorrect(quiz, t.Student.Id));

        await service.StartOrResumeAttemptAsync(quiz.Id, t.Student.Id);
        await Assert.ThrowsAsync<InvalidOperationException>(() => service.SubmitQuizAsync(AllCorrect(quiz, t.Student.Id)));

        var submitted = await t.Db.QuizAttempts.Where(a => a.SubmittedAt != null).OrderBy(a => a.AttemptNumber).ToListAsync();
        Assert.Equal(new[] { 1, 2 }, submitted.Select(a => a.AttemptNumber));
    }

    [Fact]
    public async Task Luot_gan_nhat_bo_qua_luot_dang_mo()
    {
        using var t = new TestDb();
        var quiz = t.AddQuiz(t.Lessons[0]);
        var service = CreateService(t);

        await service.StartOrResumeAttemptAsync(quiz.Id, t.Student.Id);
        await service.SubmitQuizAsync(AllCorrect(quiz, t.Student.Id));
        await service.StartOrResumeAttemptAsync(quiz.Id, t.Student.Id); // lượt mới đang mở, chưa nộp

        var latest = await service.GetLatestAttemptAsync(quiz.Id, t.Student.Id);

        Assert.NotNull(latest);
        Assert.Equal(1, latest!.AttemptNumber);
        Assert.Equal(10.0, latest.ScoreAchieved);
    }

    [Fact]
    public async Task Sinh_vien_bi_tam_ngung_khong_duoc_nop_bai()
    {
        using var t = new TestDb();
        var quiz = t.AddQuiz(t.Lessons[0]);
        t.Enrollment.Status = "SUSPENDED";
        await t.Db.SaveChangesAsync();

        await Assert.ThrowsAsync<InvalidOperationException>(
            () => CreateService(t).SubmitQuizAsync(AllCorrect(quiz, t.Student.Id)));
    }

    [Fact]
    public async Task Tai_lai_de_sau_khi_het_gio_khong_duoc_them_thoi_gian()
    {
        using var t = new TestDb();
        var quiz = t.AddQuiz(t.Lessons[0], timeLimitMinutes: 10, maxAttempts: 2);
        var service = CreateService(t);

        await service.StartOrResumeAttemptAsync(quiz.Id, t.Student.Id);
        var open = t.Db.QuizAttempts.Single();
        open.StartedAt = DateTime.UtcNow.AddMinutes(-30);   // bỏ đi quá giờ mà không nộp
        t.Db.SaveChanges();

        // Tải lại đề: lượt cũ bị đóng 0 điểm và tính là đã dùng, lượt mới bắt đầu
        var remaining = await service.StartOrResumeAttemptAsync(quiz.Id, t.Student.Id);
        Assert.InRange(remaining!.Value, 590, 600);
        var attempts = await t.NewContext().QuizAttempts.OrderBy(a => a.AttemptNumber).ToListAsync();
        Assert.Equal(2, attempts.Count);
        Assert.NotNull(attempts[0].SubmittedAt);
        Assert.Equal(0m, attempts[0].ScoreAchieved);
        Assert.Null(attempts[1].SubmittedAt);

        // Lượt thứ hai cũng bỏ quá giờ: hết lượt, không mở thêm
        var second = t.Db.QuizAttempts.Single(a => a.SubmittedAt == null);
        second.StartedAt = DateTime.UtcNow.AddMinutes(-30);
        t.Db.SaveChanges();
        Assert.Equal(0, await service.StartOrResumeAttemptAsync(quiz.Id, t.Student.Id));
        Assert.Equal(2, await t.NewContext().QuizAttempts.CountAsync(a => a.SubmittedAt != null));
        await Assert.ThrowsAsync<InvalidOperationException>(() => service.SubmitQuizAsync(AllCorrect(quiz, t.Student.Id)));
    }

    [Fact]
    public async Task Nop_bai_qua_gio_dong_luot_lam_bai()
    {
        using var t = new TestDb();
        var quiz = t.AddQuiz(t.Lessons[0], timeLimitMinutes: 10, maxAttempts: 3);
        var service = CreateService(t);

        await service.StartOrResumeAttemptAsync(quiz.Id, t.Student.Id);
        var open = t.Db.QuizAttempts.Single();
        open.StartedAt = DateTime.UtcNow.AddMinutes(-30);
        t.Db.SaveChanges();

        await Assert.ThrowsAsync<InvalidOperationException>(() => service.SubmitQuizAsync(AllCorrect(quiz, t.Student.Id)));
        var closed = await t.NewContext().QuizAttempts.SingleAsync();
        Assert.NotNull(closed.SubmittedAt);
        Assert.Equal(0m, closed.ScoreAchieved);
        Assert.False(closed.IsPassed);
    }
}
