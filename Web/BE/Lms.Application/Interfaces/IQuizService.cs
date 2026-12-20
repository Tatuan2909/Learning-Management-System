using System;
using System.Threading.Tasks;
using Lms.Application.DTOs;

namespace Lms.Application.Interfaces;

public interface IQuizService
{
    Task<QuizDetailDto?> GetQuizDetailAsync(Guid quizId);
    Task<SubmitQuizResponse> SubmitQuizAsync(SubmitQuizRequest request);
    Task<QuizReviewDto?> GetQuizReviewAsync(Guid attemptId);
    Task<QuizAttemptSummaryDto?> GetLatestAttemptAsync(Guid quizId, Guid studentId);
    Task<bool> VerifyQuizPasswordAsync(Guid quizId, string? password);

    /// <summary>
    /// Ghi nhận (hoặc tiếp tục) lượt làm bài đang mở của sinh viên, thời điểm bắt đầu do server quyết định.
    /// Trả về số giây còn lại nếu bài có giới hạn thời gian, ngược lại trả về null.
    /// </summary>
    Task<int?> StartOrResumeAttemptAsync(Guid quizId, Guid studentId);
}
