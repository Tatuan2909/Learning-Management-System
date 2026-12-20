using System;
using System.Collections.Generic;

namespace Lms.Application.DTOs;

public class QuizDetailDto
{
    public Guid QuizId { get; set; }
    public Guid LessonId { get; set; }
    public string Title { get; set; } = string.Empty;
    public double PassingScore { get; set; }
    public int TimeLimitMinutes { get; set; }
    /// <summary>Số giây còn lại của lượt làm bài đang mở (tính từ thời điểm bắt đầu ghi ở server)</summary>
    public int? RemainingSeconds { get; set; }
    public List<QuizQuestionDto> Questions { get; set; } = new();
}
