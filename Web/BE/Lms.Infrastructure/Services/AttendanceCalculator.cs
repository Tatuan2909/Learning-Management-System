using Microsoft.EntityFrameworkCore;
using Lms.Application.Grading;
using Lms.Domain.Entities;
using Lms.Infrastructure.Data;

namespace Lms.Infrastructure.Services;

/// <summary>Tính điểm chuyên cần của cả lớp từ dữ liệu điểm danh.</summary>
public static class AttendanceCalculator
{
    /// <summary>
    /// Điểm chuyên cần theo sinh viên; null nếu lớp chưa có buổi điểm danh nào
    /// (khi đó nơi gọi dùng % tiến độ học như trước).
    /// Sinh viên không có bản ghi ở một buổi được coi là vắng buổi đó.
    /// </summary>
    public static async Task<Dictionary<Guid, decimal>?> LoadScoresAsync(LmsDbContext db, Guid courseId)
    {
        var totalSessions = await db.AttendanceSessions.CountAsync(s => s.CourseId == courseId);
        if (totalSessions == 0) return null;

        var counts = await db.AttendanceRecords
            .Where(r => r.Session.CourseId == courseId)
            .GroupBy(r => r.StudentId)
            .Select(g => new
            {
                StudentId = g.Key,
                Present = g.Count(r => r.Status == AttendanceStatuses.Present),
                Late = g.Count(r => r.Status == AttendanceStatuses.Late),
                Excused = g.Count(r => r.Status == AttendanceStatuses.Excused)
            })
            .ToListAsync();

        return counts.ToDictionary(
            c => c.StudentId,
            c => GradeCalculator.AttendanceFromRecords(c.Present, c.Late, c.Excused, totalSessions));
    }

    /// <summary>Điểm chuyên cần của một sinh viên: từ điểm danh nếu lớp đã điểm danh, ngược lại từ % tiến độ.</summary>
    public static decimal ScoreFor(Dictionary<Guid, decimal>? scores, Guid studentId, decimal progressPercentage) =>
        scores == null
            ? GradeCalculator.AttendanceFromProgress(progressPercentage)
            : scores.GetValueOrDefault(studentId, 0m);
}
