using System;
using System.Collections.Generic;

namespace Lms.Application.DTOs;

public class SubmitQuizRequest
{
    public Guid QuizId { get; set; }
    public Guid StudentId { get; set; }
    /// <summary>Không còn được dùng để tính giờ (server tự ghi thời điểm bắt đầu); giữ lại để tương thích client cũ.</summary>
    public DateTime? StartedAt { get; set; }
    public string? Password { get; set; }
    public List<QuestionAnswerDto> Answers { get; set; } = new();
}
