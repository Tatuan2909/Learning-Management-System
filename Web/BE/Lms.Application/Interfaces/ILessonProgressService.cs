namespace Lms.Application.Interfaces;

public enum LessonCompletionStatus
{
    Success,
    LessonNotFound,
    LessonLocked,
    NotEnrolled
}

public record LessonCompletionResult(LessonCompletionStatus Status, decimal CourseProgress = 0m);

/// <summary>
/// Nghiệp vụ tiến độ học tập: đánh dấu hoàn thành bài học và tính lại % tiến độ khóa học.
/// </summary>
public interface ILessonProgressService
{
    /// <summary>
    /// Đánh dấu sinh viên đã hoàn thành bài học (yêu cầu ghi danh ACTIVE, bài/chương không bị khóa),
    /// sau đó cập nhật % tiến độ của ghi danh. Lưu thay đổi vào CSDL.
    /// </summary>
    Task<LessonCompletionResult> MarkCompletedAsync(Guid lessonId, Guid studentId, bool quizPassed = false);

    /// <summary>
    /// Cập nhật tiến độ trong DbContext hiện tại mà KHÔNG gọi SaveChanges
    /// (dùng khi đã có giao dịch khác đang được lưu, ví dụ nộp bài trắc nghiệm).
    /// </summary>
    Task<decimal> ApplyCompletionAsync(Guid enrollmentId, Guid lessonId, bool quizPassed);
}
