using Lms.Application.Grading;

namespace Lms.Tests;

public class GradeCalculatorTests
{
    [Theory]
    [InlineData(10.0, "A+", 4.0)]
    [InlineData(9.0, "A+", 4.0)]
    [InlineData(8.99, "A", 3.8)]
    [InlineData(8.5, "A", 3.8)]
    [InlineData(8.0, "B+", 3.5)]
    [InlineData(7.0, "B", 3.0)]
    [InlineData(6.5, "C+", 2.5)]
    [InlineData(5.5, "C", 2.0)]
    [InlineData(5.0, "D+", 1.5)]
    [InlineData(4.0, "D", 1.0)]
    [InlineData(3.99, "F", 0.0)]
    [InlineData(0.0, "F", 0.0)]
    public void Quy_doi_diem_chu_va_thang_4(double total, string letter, double gpa4)
    {
        Assert.Equal(letter, GradeCalculator.ToLetter((decimal)total));
        Assert.Equal((decimal)gpa4, GradeCalculator.ToGpa4((decimal)total));
    }

    [Theory]
    [InlineData(4.0, true)]
    [InlineData(3.99, false)]
    public void Nguong_dat_la_4(double total, bool passed) =>
        Assert.Equal(passed, GradeCalculator.IsPassed((decimal)total));

    [Theory]
    [InlineData(9.0, 4.99, "F", 0.0, false)]   // tổng cao nhưng thi dưới 5 vẫn F
    [InlineData(8.0, 0.0, "F", 0.0, false)]
    [InlineData(7.0, 5.0, "B", 3.0, true)]     // thi đúng 5 thì quy đổi bình thường
    [InlineData(3.5, 6.0, "F", 0.0, false)]    // thi qua nhưng tổng dưới 4 vẫn F
    public void Thi_ket_thuc_hoc_phan_duoi_5_bi_F(double total, double exam, string letter, double gpa4, bool passed)
    {
        Assert.Equal(letter, GradeCalculator.ToLetter((decimal)total, (decimal)exam));
        Assert.Equal((decimal)gpa4, GradeCalculator.ToGpa4((decimal)total, (decimal)exam));
        Assert.Equal(passed, GradeCalculator.IsPassed((decimal)total, (decimal)exam));
    }

    [Fact]
    public void Diem_tong_ket_theo_trong_so()
    {
        // 9*10% + 8*30% + 7*60% = 0.9 + 2.4 + 4.2 = 7.5
        Assert.Equal(7.5m, GradeCalculator.WeightedTotal(9m, 8m, 7m, 10m, 30m, 60m));
    }

    [Fact]
    public void Trong_so_khong_hop_le_dung_mac_dinh_10_30_60()
    {
        Assert.Equal(7.5m, GradeCalculator.WeightedTotal(9m, 8m, 7m, 0m, 0m, 0m));
    }

    [Fact]
    public void Diem_tam_tinh_bo_qua_bai_tap_khi_chua_cham()
    {
        Assert.Equal(8m, GradeCalculator.ProvisionalTotal(8m, null, 10m, 30m));
        // (8*10 + 6*30) / 40 = 6.5
        Assert.Equal(6.5m, GradeCalculator.ProvisionalTotal(8m, 6m, 10m, 30m));
    }

    [Theory]
    [InlineData(1, 2, 10, 5.0)]
    [InlineData(2, 2, 10, 10.0)]
    [InlineData(1, 3, 10, 3.33)]
    [InlineData(0, 0, 10, 0.0)]
    public void Diem_trac_nghiem_quy_ve_thang_max(double earned, double total, double max, double expected) =>
        Assert.Equal((decimal)expected, GradeCalculator.QuizScore((decimal)earned, (decimal)total, (decimal)max));

    [Theory]
    [InlineData(1, 4, 25.0)]
    [InlineData(4, 4, 100.0)]
    [InlineData(5, 4, 100.0)]
    [InlineData(1, 3, 33.33)]
    [InlineData(0, 0, 0.0)]
    public void Phan_tram_tien_do(int done, int total, double expected) =>
        Assert.Equal((decimal)expected, GradeCalculator.ProgressPercentage(done, total));

    [Fact]
    public void Chuyen_can_tu_tien_do_va_gioi_han_diem()
    {
        Assert.Equal(7.5m, GradeCalculator.AttendanceFromProgress(75m));
        Assert.Equal(10m, GradeCalculator.ClampScore(12m));
        Assert.Equal(0m, GradeCalculator.ClampScore(-1m));
        Assert.Null(GradeCalculator.AverageOrNull(Array.Empty<decimal>()));
        Assert.Equal(7.5m, GradeCalculator.AverageOrNull(new[] { 7m, 8m }));
    }

    [Theory]
    [InlineData(8, 0, 0, 8, 10.0)]
    [InlineData(6, 2, 0, 8, 8.75)]   // (6 + 1) / 8 * 10
    [InlineData(5, 0, 1, 8, 7.5)]    // vắng có phép vẫn tính
    [InlineData(0, 0, 0, 8, 0.0)]
    [InlineData(0, 0, 0, 0, 0.0)]
    public void Chuyen_can_tu_diem_danh(int present, int late, int excused, int total, double expected) =>
        Assert.Equal((decimal)expected, GradeCalculator.AttendanceFromRecords(present, late, excused, total));

    [Fact]
    public void Hoc_lai_lay_lan_tot_nhat_va_bo_lan_chua_chot()
    {
        var failed = new CourseAttempt(Guid.NewGuid(), "INT2210", 3, 6.4m, 0m, false, true, new DateTime(2026, 1, 15));
        var retake = new CourseAttempt(Guid.NewGuid(), "int2210", 3, 5.8m, 2.0m, true, true, new DateTime(2026, 8, 15));
        var other = new CourseAttempt(Guid.NewGuid(), "ENG2001", 2, 8.0m, 3.5m, true, true, null);
        var inProgress = new CourseAttempt(Guid.NewGuid(), "INT2211", 3, 0m, 0m, false, false, null);

        var counted = GradeCalculator.PickCountedAttempts(new[] { failed, retake, other, inProgress });

        Assert.Equal(new HashSet<Guid> { retake.EnrollmentId, other.EnrollmentId }, counted);
    }

    [Fact]
    public void Gpa_co_trong_so_tin_chi()
    {
        var a = new CourseAttempt(Guid.NewGuid(), "A", 4, 9.0m, 4.0m, true, true, null);
        var b = new CourseAttempt(Guid.NewGuid(), "B", 2, 6.0m, 2.0m, true, true, null);

        var (gpa10, gpa4, credits) = GradeCalculator.WeightedGpa(new[] { a, b });

        Assert.Equal(8.0m, gpa10);   // (36 + 12) / 6
        Assert.Equal(3.33m, gpa4);   // (16 + 4) / 6
        Assert.Equal(6, credits);
    }
}
