using Microsoft.EntityFrameworkCore;
using Lms.Application.Common;
using Lms.Application.Grading;
using Lms.Application.Interfaces;
using Lms.Domain.Entities;
using Lms.Infrastructure.Data;

namespace Lms.Infrastructure.Services;

public class GradingService : IGradingService
{
    private const string LockedMessage = "Bảng điểm của lớp đã khóa. Liên hệ quản trị viên nếu cần mở khóa để sửa điểm.";
    private readonly LmsDbContext _db;

    public GradingService(LmsDbContext db)
    {
        _db = db;
    }

    public async Task<List<GradebookEntryDto>?> GetCourseGradebookAsync(Guid courseId)
    {
        var course = await _db.Courses.FindAsync(courseId);
        if (course == null) return null;

        var enrollments = await _db.Enrollments
            .Include(e => e.Student)
                .ThenInclude(s => s.StudentProfile)
            .Include(e => e.FinalGrade)
            .Where(e => e.CourseId == courseId)
            .OrderBy(e => e.Student.FullName)
            .ToListAsync();

        var assignmentAverages = await LoadAssignmentAveragesAsync(courseId);
        var attendanceScores = await AttendanceCalculator.LoadScoresAsync(_db, courseId);

        return enrollments.Select(e =>
        {
            var fg = e.FinalGrade;
            decimal att, ass, exam, total;
            string letter;
            bool isPassed;

            if (fg != null)
            {
                att = fg.AttendanceScore;
                ass = fg.AssignmentsScore;
                exam = fg.FinalExamScore;
                total = fg.TotalScore;
                // Tính lại theo quy tắc hiện hành (thi kết thúc học phần dưới 5 thì F)
                letter = GradeCalculator.ToLetter(total, exam);
                isPassed = GradeCalculator.IsPassed(total, exam);
            }
            else
            {
                // Tính tạm từ dữ liệu thực tế khi giảng viên chưa chốt điểm
                att = AttendanceCalculator.ScoreFor(attendanceScores, e.StudentId, e.ProgressPercentage);
                ass = assignmentAverages.GetValueOrDefault(e.StudentId, 0.0m);
                exam = 0.0m;
                total = GradeCalculator.WeightedTotal(att, ass, exam,
                    course.WeightAttendance, course.WeightAssignments, course.WeightFinalExam);
                letter = GradeCalculator.ToLetter(total);
                isPassed = GradeCalculator.IsPassed(total);
            }

            return new GradebookEntryDto
            {
                StudentId = e.StudentId.ToString(),
                CourseId = e.CourseId.ToString(),
                StudentCode = e.Student.StudentProfile?.StudentCode ?? "SV2024",
                FullName = e.Student.FullName,
                ClassName = e.Student.StudentProfile?.AdministrativeClass ?? "CNTT-K65",
                AttendanceScore = (double)att,
                AssignmentScore = (double)ass,
                ExamScore = (double)exam,
                TotalScore = (double)total,
                LetterGrade = letter,
                IsPassed = isPassed,
                ProgressPercentage = (double)e.ProgressPercentage,
                IsFinalized = fg != null,
                IsLocked = fg?.IsLocked ?? false,
                AttendanceFromRecords = attendanceScores != null
            };
        }).ToList();
    }

    public async Task<ServiceResult<SavedFinalGradeDto>> SaveFinalGradeAsync(
        Guid courseId, Guid studentId, decimal attendance, decimal assignments, decimal exam, Guid? gradedBy)
    {
        var course = await _db.Courses.FindAsync(courseId);
        if (course == null) return ServiceResult<SavedFinalGradeDto>.NotFound("Khóa học không tồn tại.");

        var enrollment = await _db.Enrollments
            .Include(e => e.FinalGrade)
            .FirstOrDefaultAsync(e => e.CourseId == courseId && e.StudentId == studentId);
        if (enrollment == null) return ServiceResult<SavedFinalGradeDto>.NotFound("Sinh viên chưa ghi danh trong khóa học.");
        if (enrollment.FinalGrade?.IsLocked == true) return ServiceResult<SavedFinalGradeDto>.Conflict(LockedMessage);

        var dto = ApplyFinalGrade(course, enrollment, attendance, assignments, exam, gradedBy);
        await _db.SaveChangesAsync();
        return ServiceResult<SavedFinalGradeDto>.Ok(dto);
    }

    public async Task<ServiceResult<BulkGradeResultDto>> SaveExamScoresAsync(Guid courseId, List<ExamScoreItem> items, Guid? gradedBy)
    {
        var course = await _db.Courses.FindAsync(courseId);
        if (course == null) return ServiceResult<BulkGradeResultDto>.NotFound("Khóa học không tồn tại.");
        if (items == null || items.Count == 0) return ServiceResult<BulkGradeResultDto>.BadRequest("Danh sách điểm rỗng.");

        var enrollments = await _db.Enrollments
            .Include(e => e.FinalGrade)
            .Include(e => e.Student).ThenInclude(s => s.StudentProfile)
            .Where(e => e.CourseId == courseId)
            .ToListAsync();
        // Cả lớp đã khóa bảng điểm thì từ chối luôn, không trả về từng dòng lỗi
        if (enrollments.Any(e => e.FinalGrade?.IsLocked == true) && enrollments.All(e => e.FinalGrade == null || e.FinalGrade.IsLocked))
            return ServiceResult<BulkGradeResultDto>.Conflict(LockedMessage);

        var byId = enrollments.ToDictionary(e => e.StudentId);
        var byCode = enrollments
            .Where(e => e.Student.StudentProfile?.StudentCode != null)
            .ToDictionary(e => e.Student.StudentProfile!.StudentCode.Trim().ToUpperInvariant());

        var assignmentAverages = await LoadAssignmentAveragesAsync(courseId);
        var attendanceScores = await AttendanceCalculator.LoadScoresAsync(_db, courseId);
        var result = new BulkGradeResultDto();

        foreach (var item in items)
        {
            Enrollment? enrollment = null;
            if (item.StudentId.HasValue) byId.TryGetValue(item.StudentId.Value, out enrollment);
            else if (!string.IsNullOrWhiteSpace(item.StudentCode)) byCode.TryGetValue(item.StudentCode.Trim().ToUpperInvariant(), out enrollment);

            var label = item.StudentCode ?? item.StudentId?.ToString() ?? "(trống)";
            if (enrollment == null) { result.Errors.Add($"{label}: không có trong lớp."); continue; }
            if (enrollment.FinalGrade?.IsLocked == true) { result.Errors.Add($"{label}: điểm đã khóa."); continue; }
            if (item.ExamScore < 0 || item.ExamScore > 10) { result.Errors.Add($"{label}: điểm thi phải từ 0 đến 10."); continue; }

            var att = item.AttendanceScore ?? AttendanceCalculator.ScoreFor(attendanceScores, enrollment.StudentId, enrollment.ProgressPercentage);
            var ass = item.AssignmentScore ?? assignmentAverages.GetValueOrDefault(enrollment.StudentId, 0.0m);
            result.Grades.Add(ApplyFinalGrade(course, enrollment, att, ass, item.ExamScore, gradedBy));
            result.Saved++;
        }

        await _db.SaveChangesAsync();
        return ServiceResult<BulkGradeResultDto>.Ok(result);
    }

    public async Task<ServiceResult<int>> LockGradebookAsync(Guid courseId, Guid? lockedBy)
    {
        if (!await _db.Courses.AnyAsync(c => c.Id == courseId)) return ServiceResult<int>.NotFound("Khóa học không tồn tại.");

        var grades = await _db.FinalGrades
            .Where(f => f.Enrollment.CourseId == courseId && !f.IsLocked)
            .ToListAsync();
        if (grades.Count == 0)
            return ServiceResult<int>.BadRequest("Chưa có điểm tổng kết nào để khóa. Hãy nhập điểm thi trước.");

        var now = DateTime.UtcNow;
        foreach (var g in grades)
        {
            g.IsLocked = true;
            g.LockedAt = now;
            g.LockedBy = lockedBy;
            _db.GradeAuditLogs.Add(new GradeAuditLog { EnrollmentId = g.EnrollmentId, Action = GradeAuditActions.Lock, ChangedBy = lockedBy, ChangedAt = now });
        }
        await _db.SaveChangesAsync();
        return ServiceResult<int>.Ok(grades.Count);
    }

    public async Task<ServiceResult<int>> UnlockGradebookAsync(Guid courseId, Guid? unlockedBy = null, string? reason = null)
    {
        if (!await _db.Courses.AnyAsync(c => c.Id == courseId)) return ServiceResult<int>.NotFound("Khóa học không tồn tại.");

        var grades = await _db.FinalGrades.Where(f => f.Enrollment.CourseId == courseId && f.IsLocked).ToListAsync();
        foreach (var g in grades)
        {
            g.IsLocked = false;
            g.LockedAt = null;
            g.LockedBy = null;
            _db.GradeAuditLogs.Add(new GradeAuditLog
            {
                EnrollmentId = g.EnrollmentId, Action = GradeAuditActions.Unlock, ChangedBy = unlockedBy,
                Reason = string.IsNullOrWhiteSpace(reason) ? null : reason.Trim()
            });
        }
        await _db.SaveChangesAsync();
        return ServiceResult<int>.Ok(grades.Count);
    }

    public async Task<ServiceResult<GradeAppealDto>> CreateAppealAsync(Guid courseId, Guid studentId, string reason)
    {
        if (string.IsNullOrWhiteSpace(reason) || reason.Trim().Length < 10)
            return ServiceResult<GradeAppealDto>.BadRequest("Lý do phúc khảo cần ít nhất 10 ký tự.");

        var enrollment = await _db.Enrollments
            .Include(e => e.FinalGrade)
            .Include(e => e.Appeals)
            .FirstOrDefaultAsync(e => e.CourseId == courseId && e.StudentId == studentId);
        if (enrollment == null) return ServiceResult<GradeAppealDto>.NotFound("Bạn không học lớp học phần này.");

        var fg = enrollment.FinalGrade;
        if (fg == null) return ServiceResult<GradeAppealDto>.BadRequest("Học phần chưa có điểm tổng kết nên chưa thể phúc khảo.");
        if (enrollment.Appeals.Any())
            return ServiceResult<GradeAppealDto>.Conflict("Mỗi học phần chỉ được gửi một đơn phúc khảo.");
        // Điểm chỉ được coi là công bố khi bảng điểm đã khóa. Hạn phúc khảo tính từ lúc khóa,
        // không tính từ lần lưu điểm gần nhất (FinalizedAt đổi mỗi lần sửa điểm).
        if (!fg.IsLocked || fg.LockedAt == null)
            return ServiceResult<GradeAppealDto>.BadRequest("Điểm học phần chưa được công bố (bảng điểm chưa khóa) nên chưa thể phúc khảo.");
        if (DateTime.UtcNow > fg.LockedAt.Value.AddDays(GradeCalculator.AppealWindowDays))
            return ServiceResult<GradeAppealDto>.BadRequest(
                $"Đã quá hạn phúc khảo ({GradeCalculator.AppealWindowDays} ngày kể từ khi công bố điểm).");

        var appeal = new GradeAppeal
        {
            EnrollmentId = enrollment.Id,
            Reason = reason.Trim(),
            OldExamScore = fg.FinalExamScore,
            Status = AppealStatuses.Pending
        };
        _db.GradeAppeals.Add(appeal);
        await _db.SaveChangesAsync();

        return ServiceResult<GradeAppealDto>.Ok((await LoadAppealsAsync(a => a.Id == appeal.Id)).Single());
    }

    public Task<List<GradeAppealDto>> GetCourseAppealsAsync(Guid courseId) =>
        LoadAppealsAsync(a => a.Enrollment.CourseId == courseId);

    public Task<List<GradeAppealDto>> GetStudentAppealsAsync(Guid studentId) =>
        LoadAppealsAsync(a => a.Enrollment.StudentId == studentId);

    public Task<Guid?> GetAppealCourseIdAsync(Guid appealId) =>
        _db.GradeAppeals.Where(a => a.Id == appealId).Select(a => (Guid?)a.Enrollment.CourseId).FirstOrDefaultAsync();

    public async Task<ServiceResult<GradeAppealDto>> ResolveAppealAsync(Guid appealId, ResolveAppealRequest request, Guid? resolvedBy)
    {
        var appeal = await _db.GradeAppeals
            .Include(a => a.Enrollment).ThenInclude(e => e.FinalGrade)
            .Include(a => a.Enrollment).ThenInclude(e => e.Course)
            .FirstOrDefaultAsync(a => a.Id == appealId);
        if (appeal == null) return ServiceResult<GradeAppealDto>.NotFound("Đơn phúc khảo không tồn tại.");
        if (appeal.Status != AppealStatuses.Pending) return ServiceResult<GradeAppealDto>.Conflict("Đơn phúc khảo đã được xử lý.");

        var fg = appeal.Enrollment.FinalGrade;
        if (request.Approve)
        {
            if (fg == null) return ServiceResult<GradeAppealDto>.BadRequest("Sinh viên chưa có điểm tổng kết.");
            if (request.NewExamScore is not { } newExam || newExam < 0 || newExam > 10)
                return ServiceResult<GradeAppealDto>.BadRequest("Nhập điểm thi sau phúc khảo từ 0 đến 10.");

            // Phúc khảo được cập nhật cả khi bảng điểm đã khóa; giữ nguyên trạng thái khóa
            var wasLocked = fg.IsLocked;
            ApplyFinalGrade(appeal.Enrollment.Course, appeal.Enrollment, fg.AttendanceScore, fg.AssignmentsScore, newExam, resolvedBy,
                GradeAuditActions.Appeal, $"Phúc khảo {appeal.Id}: {request.Response}".Trim().TrimEnd(':'));
            fg.IsLocked = wasLocked;
            appeal.NewExamScore = GradeCalculator.ClampScore(newExam);
            appeal.Status = AppealStatuses.Approved;
        }
        else
        {
            appeal.Status = AppealStatuses.Rejected;
        }

        appeal.Response = string.IsNullOrWhiteSpace(request.Response) ? null : request.Response.Trim();
        appeal.ResolvedAt = DateTime.UtcNow;
        appeal.ResolvedBy = resolvedBy;
        await _db.SaveChangesAsync();

        return ServiceResult<GradeAppealDto>.Ok((await LoadAppealsAsync(a => a.Id == appeal.Id)).Single());
    }

    /// <summary>Ghi điểm tổng kết (chưa SaveChanges) theo quy tắc chung và trả về kết quả.</summary>
    private SavedFinalGradeDto ApplyFinalGrade(Course course, Enrollment enrollment,
        decimal attendance, decimal assignments, decimal exam, Guid? gradedBy, string? auditAction = null, string? reason = null)
    {
        var att = GradeCalculator.ClampScore(attendance);
        var ass = GradeCalculator.ClampScore(assignments);
        var ex = GradeCalculator.ClampScore(exam);
        var total = GradeCalculator.WeightedTotal(att, ass, ex,
            course.WeightAttendance, course.WeightAssignments, course.WeightFinalExam);
        var letter = GradeCalculator.ToLetter(total, ex);
        var isPassed = GradeCalculator.IsPassed(total, ex);

        var fg = enrollment.FinalGrade;
        var log = new GradeAuditLog
        {
            EnrollmentId = enrollment.Id,
            Action = auditAction ?? (fg == null ? GradeAuditActions.Create : GradeAuditActions.Update),
            OldAttendanceScore = fg?.AttendanceScore,
            OldAssignmentsScore = fg?.AssignmentsScore,
            OldFinalExamScore = fg?.FinalExamScore,
            OldTotalScore = fg?.TotalScore,
            NewAttendanceScore = att,
            NewAssignmentsScore = ass,
            NewFinalExamScore = ex,
            NewTotalScore = total,
            Reason = reason,
            ChangedBy = gradedBy
        };
        _db.GradeAuditLogs.Add(log);
        if (fg == null)
        {
            fg = new FinalGrade { Id = Guid.NewGuid(), EnrollmentId = enrollment.Id };
            enrollment.FinalGrade = fg;
            _db.FinalGrades.Add(fg);
        }

        fg.AttendanceScore = att;
        fg.AssignmentsScore = ass;
        fg.FinalExamScore = ex;
        fg.TotalScore = total;
        fg.LetterGrade = letter;
        fg.IsPassed = isPassed;
        fg.FinalizedAt = DateTime.UtcNow;
        fg.GradedBy = gradedBy;

        return new SavedFinalGradeDto
        {
            StudentId = enrollment.StudentId.ToString(),
            CourseId = course.Id.ToString(),
            AttendanceScore = (double)att,
            AssignmentScore = (double)ass,
            ExamScore = (double)ex,
            TotalScore = (double)total,
            LetterGrade = letter,
            IsPassed = isPassed,
            Message = "Đã lưu bảng điểm sinh viên thành công vào CSDL!"
        };
    }

    private async Task<Dictionary<Guid, decimal>> LoadAssignmentAveragesAsync(Guid courseId)
    {
        var graded = await _db.Submissions
            .Where(s => s.Assignment.CourseId == courseId && s.Grade.HasValue)
            .Select(s => new { s.StudentId, Grade = s.Grade!.Value })
            .ToListAsync();
        return graded
            .GroupBy(s => s.StudentId)
            .ToDictionary(g => g.Key, g => GradeCalculator.AverageOrNull(g.Select(x => x.Grade)) ?? 0m);
    }

    private async Task<List<GradeAppealDto>> LoadAppealsAsync(System.Linq.Expressions.Expression<Func<GradeAppeal, bool>> filter)
    {
        var rows = await _db.GradeAppeals
            .Where(filter)
            .OrderByDescending(a => a.CreatedAt)
            .Select(a => new
            {
                a.Id, a.Reason, a.Status, a.OldExamScore, a.NewExamScore, a.Response, a.CreatedAt, a.ResolvedAt,
                a.Enrollment.CourseId, a.Enrollment.Course.CourseCode, CourseTitle = a.Enrollment.Course.Title,
                a.Enrollment.StudentId, StudentCode = a.Enrollment.Student.StudentProfile != null ? a.Enrollment.Student.StudentProfile.StudentCode : "",
                a.Enrollment.Student.FullName
            })
            .ToListAsync();

        return rows.Select(r => new GradeAppealDto
        {
            Id = r.Id.ToString(),
            CourseId = r.CourseId.ToString(),
            CourseCode = r.CourseCode,
            CourseTitle = r.CourseTitle,
            StudentId = r.StudentId.ToString(),
            StudentCode = r.StudentCode,
            FullName = r.FullName,
            Reason = r.Reason,
            Status = r.Status,
            OldExamScore = (double)r.OldExamScore,
            NewExamScore = r.NewExamScore.HasValue ? (double)r.NewExamScore.Value : null,
            Response = r.Response,
            CreatedAt = r.CreatedAt.ToString("yyyy-MM-dd HH:mm"),
            ResolvedAt = r.ResolvedAt?.ToString("yyyy-MM-dd HH:mm")
        }).ToList();
    }
}
