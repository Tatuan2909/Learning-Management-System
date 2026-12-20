namespace Lms.Application.Grading;

/// <summary>
/// Quy tắc tính điểm dùng chung cho toàn hệ thống (thang 10, quy đổi chữ và thang 4).
/// Là logic thuần (không truy cập CSDL) để dễ kiểm thử.
/// </summary>
public static class GradeCalculator
{
    public const decimal PassingScore = 4.0m;
    /// <summary>Điểm thi kết thúc học phần tối thiểu; thấp hơn mức này thì học phần bị điểm F (trượt) dù điểm tổng kết cao.</summary>
    public const decimal MinFinalExamScore = 5.0m;
    public const decimal DefaultWeightAttendance = 10m;
    public const decimal DefaultWeightAssignments = 30m;
    public const decimal DefaultWeightFinalExam = 60m;

    private static readonly (decimal Min, string Letter, decimal Gpa4)[] Scale =
    {
        (9.0m, "A+", 4.0m),
        (8.5m, "A", 3.8m),
        (8.0m, "B+", 3.5m),
        (7.0m, "B", 3.0m),
        (6.5m, "C+", 2.5m),
        (5.5m, "C", 2.0m),
        (5.0m, "D+", 1.5m),
        (4.0m, "D", 1.0m),
    };

    /// <summary>Quy đổi điểm tổng kết thang 10 sang điểm chữ.</summary>
    public static string ToLetter(decimal totalScore) => Lookup(totalScore).Letter;

    /// <summary>Quy đổi điểm tổng kết thang 10 sang thang 4.</summary>
    public static decimal ToGpa4(decimal totalScore) => Lookup(totalScore).Gpa4;

    public static bool IsPassed(decimal totalScore) => totalScore >= PassingScore;

    /// <summary>Điểm thi kết thúc học phần dưới mức tối thiểu (điểm liệt).</summary>
    public static bool FailsFinalExam(decimal finalExamScore) => finalExamScore < MinFinalExamScore;

    /// <summary>Điểm chữ của học phần đã có điểm thi: thi dưới 5 thì F, ngược lại quy đổi từ điểm tổng kết.</summary>
    public static string ToLetter(decimal totalScore, decimal finalExamScore) =>
        FailsFinalExam(finalExamScore) ? "F" : ToLetter(totalScore);

    /// <summary>Điểm thang 4 của học phần đã có điểm thi: thi dưới 5 thì 0.</summary>
    public static decimal ToGpa4(decimal totalScore, decimal finalExamScore) =>
        FailsFinalExam(finalExamScore) ? 0.0m : ToGpa4(totalScore);

    /// <summary>Đạt học phần khi điểm thi từ 5 trở lên và điểm tổng kết từ 4 trở lên.</summary>
    public static bool IsPassed(decimal totalScore, decimal finalExamScore) =>
        !FailsFinalExam(finalExamScore) && IsPassed(totalScore);

    /// <summary>Giới hạn điểm thành phần trong khoảng 0 - 10.</summary>
    public static decimal ClampScore(decimal score) => Math.Clamp(score, 0.0m, 10.0m);

    /// <summary>Trọng số hợp lệ (dùng mặc định 10/30/60 cho trọng số không dương).</summary>
    public static (decimal Attendance, decimal Assignments, decimal FinalExam) NormalizeWeights(
        decimal weightAttendance, decimal weightAssignments, decimal weightFinalExam)
    {
        return (
            weightAttendance > 0 ? weightAttendance : DefaultWeightAttendance,
            weightAssignments > 0 ? weightAssignments : DefaultWeightAssignments,
            weightFinalExam > 0 ? weightFinalExam : DefaultWeightFinalExam);
    }

    /// <summary>Điểm tổng kết có trọng số từ ba thành phần chuyên cần / bài tập / thi cuối kỳ.</summary>
    public static decimal WeightedTotal(
        decimal attendance, decimal assignments, decimal finalExam,
        decimal weightAttendance, decimal weightAssignments, decimal weightFinalExam)
    {
        var (wAtt, wAss, wExam) = NormalizeWeights(weightAttendance, weightAssignments, weightFinalExam);
        var totalWeight = wAtt + wAss + wExam;
        return Math.Round((attendance * wAtt + assignments * wAss + finalExam * wExam) / totalWeight, 2);
    }

    /// <summary>
    /// Điểm tạm tính khi chưa có điểm tổng kết: chỉ tính trên các thành phần đã có điểm
    /// (chuyên cần luôn có, bài tập chỉ tính khi đã có ít nhất một bài được chấm).
    /// </summary>
    public static decimal ProvisionalTotal(decimal attendance, decimal? assignmentsAverage,
        decimal weightAttendance, decimal weightAssignments)
    {
        var wAtt = weightAttendance > 0 ? weightAttendance : DefaultWeightAttendance;
        var wAss = assignmentsAverage.HasValue ? (weightAssignments > 0 ? weightAssignments : DefaultWeightAssignments) : 0m;
        var completedWeights = wAtt + wAss;
        if (completedWeights <= 0) return 0.0m;
        return Math.Round((attendance * wAtt + (assignmentsAverage ?? 0m) * wAss) / completedWeights, 2);
    }

    /// <summary>Điểm chuyên cần tạm tính từ % tiến độ học (100% = 10 điểm).</summary>
    public static decimal AttendanceFromProgress(decimal progressPercentage) =>
        Math.Round(Math.Clamp(progressPercentage, 0m, 100m) / 10m, 2);

    /// <summary>Trung bình điểm các bài tập đã chấm, null nếu chưa có bài nào.</summary>
    public static decimal? AverageOrNull(IEnumerable<decimal> scores)
    {
        var list = scores.ToList();
        return list.Count == 0 ? null : Math.Round(list.Average(), 2);
    }

    /// <summary>Điểm bài trắc nghiệm quy về thang MaxScore của đề.</summary>
    public static decimal QuizScore(decimal earnedPoints, decimal totalPoints, decimal maxScore)
    {
        if (totalPoints <= 0) totalPoints = 10.00m;
        return Math.Round(earnedPoints / totalPoints * maxScore, 2);
    }

    /// <summary>Tỉ lệ % hoàn thành khóa học.</summary>
    public static decimal ProgressPercentage(int completedLessons, int totalLessons)
    {
        if (totalLessons <= 0) return 0m;
        var pct = (decimal)Math.Min(completedLessons, totalLessons) / totalLessons * 100m;
        return Math.Round(pct, 2);
    }

    /// <summary>Số ngày sinh viên được gửi phúc khảo kể từ khi điểm được chốt.</summary>
    public const int AppealWindowDays = 7;

    /// <summary>
    /// Điểm chuyên cần từ điểm danh: (có mặt + muộn × 0,5 + vắng có phép) / số buổi × 10.
    /// </summary>
    public static decimal AttendanceFromRecords(int present, int late, int excused, int totalSessions)
    {
        if (totalSessions <= 0) return 0m;
        var credit = present + late * 0.5m + excused;
        return Math.Round(Math.Clamp(credit / totalSessions * 10m, 0m, 10m), 2);
    }

    /// <summary>
    /// Chọn lần học được tính cho mỗi học phần (cùng CourseCode) trong các lần đã có điểm tổng kết:
    /// ưu tiên lần đạt, rồi điểm thang 4 cao hơn, rồi điểm tổng kết cao hơn, rồi lần học sau.
    /// Trả về tập EnrollmentId được tính vào GPA và tín chỉ tích lũy.
    /// </summary>
    public static HashSet<Guid> PickCountedAttempts(IEnumerable<CourseAttempt> attempts) =>
        attempts
            .Where(a => a.IsFinalized)
            .GroupBy(a => a.CourseCode.Trim().ToUpperInvariant())
            .Select(g => g
                .OrderByDescending(a => a.IsPassed)
                .ThenByDescending(a => a.Gpa4)
                .ThenByDescending(a => a.TotalScore)
                .ThenByDescending(a => a.SemesterStart ?? DateTime.MinValue)
                .First().EnrollmentId)
            .ToHashSet();

    /// <summary>GPA thang 10 và thang 4 có trọng số tín chỉ.</summary>
    public static (decimal Gpa10, decimal Gpa4, int Credits) WeightedGpa(IEnumerable<CourseAttempt> counted)
    {
        var list = counted.ToList();
        var credits = list.Sum(a => a.Credits);
        if (credits <= 0) return (0m, 0m, 0);
        return (Math.Round(list.Sum(a => a.TotalScore * a.Credits) / credits, 2),
                Math.Round(list.Sum(a => a.Gpa4 * a.Credits) / credits, 2),
                credits);
    }

    private static (string Letter, decimal Gpa4) Lookup(decimal totalScore)
    {
        foreach (var (min, letter, gpa4) in Scale)
        {
            if (totalScore >= min) return (letter, gpa4);
        }
        return ("F", 0.0m);
    }
}

/// <summary>Một lần học một học phần, dùng để chọn lần được tính và tính GPA.</summary>
public sealed record CourseAttempt(
    Guid EnrollmentId,
    string CourseCode,
    int Credits,
    decimal TotalScore,
    decimal Gpa4,
    bool IsPassed,
    bool IsFinalized,
    DateTime? SemesterStart);
