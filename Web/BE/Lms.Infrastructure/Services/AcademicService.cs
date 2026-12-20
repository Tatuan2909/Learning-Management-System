using System.Text.RegularExpressions;
using Microsoft.EntityFrameworkCore;
using Lms.Application.Common;
using Lms.Application.Interfaces;
using Lms.Domain.Entities;
using Lms.Infrastructure.Data;

namespace Lms.Infrastructure.Services;

public class AcademicService : IAcademicService
{
    private static readonly Regex AcademicYearPattern = new(@"^(\d{4})-(\d{4})$");
    private readonly LmsDbContext _db;

    public AcademicService(LmsDbContext db)
    {
        _db = db;
    }

    public async Task<List<SemesterDto>> ListSemestersAsync()
    {
        var rows = await _db.Semesters
            .OrderByDescending(s => s.StartDate)
            .Select(s => new { Semester = s, CourseCount = s.Courses.Count })
            .ToListAsync();
        return rows.Select(r => ToDto(r.Semester, r.CourseCount)).ToList();
    }

    public async Task<SemesterDto?> GetCurrentSemesterAsync()
    {
        var current = await _db.Semesters
            .OrderByDescending(s => s.IsCurrent).ThenByDescending(s => s.StartDate)
            .Select(s => new { Semester = s, CourseCount = s.Courses.Count })
            .FirstOrDefaultAsync();
        return current == null ? null : ToDto(current.Semester, current.CourseCount);
    }

    public async Task<ServiceResult<SemesterDto>> CreateSemesterAsync(SaveSemesterRequest request)
    {
        var error = Validate(request);
        if (error != null) return ServiceResult<SemesterDto>.BadRequest(error);

        var code = BuildCode(request);
        if (await _db.Semesters.AnyAsync(s => s.Code == code))
            return ServiceResult<SemesterDto>.Conflict($"Học kỳ {code} đã tồn tại.");

        var semester = new Semester { Code = code };
        Apply(semester, request);
        semester.IsCurrent = !await _db.Semesters.AnyAsync();   // học kỳ đầu tiên tự thành hiện hành
        _db.Semesters.Add(semester);
        await _db.SaveChangesAsync();
        return ServiceResult<SemesterDto>.Ok(ToDto(semester, 0));
    }

    public async Task<ServiceResult<SemesterDto>> UpdateSemesterAsync(Guid id, SaveSemesterRequest request)
    {
        var semester = await _db.Semesters.FindAsync(id);
        if (semester == null) return ServiceResult<SemesterDto>.NotFound("Học kỳ không tồn tại.");

        var error = Validate(request);
        if (error != null) return ServiceResult<SemesterDto>.BadRequest(error);

        var code = BuildCode(request);
        if (await _db.Semesters.AnyAsync(s => s.Code == code && s.Id != id))
            return ServiceResult<SemesterDto>.Conflict($"Học kỳ {code} đã tồn tại.");

        semester.Code = code;
        Apply(semester, request);
        await _db.SaveChangesAsync();
        var count = await _db.Courses.CountAsync(c => c.SemesterId == id);
        return ServiceResult<SemesterDto>.Ok(ToDto(semester, count));
    }

    public async Task<ServiceResult<bool>> DeleteSemesterAsync(Guid id)
    {
        var semester = await _db.Semesters.FindAsync(id);
        if (semester == null) return ServiceResult<bool>.NotFound("Học kỳ không tồn tại.");
        if (await _db.Courses.AnyAsync(c => c.SemesterId == id))
            return ServiceResult<bool>.Conflict("Học kỳ đã có lớp học phần, không thể xóa.");
        if (semester.IsCurrent)
            return ServiceResult<bool>.Conflict("Không thể xóa học kỳ hiện hành. Hãy đặt học kỳ khác làm hiện hành trước.");

        _db.Semesters.Remove(semester);
        await _db.SaveChangesAsync();
        return ServiceResult<bool>.Ok(true);
    }

    public async Task<ServiceResult<SemesterDto>> SetCurrentSemesterAsync(Guid id)
    {
        var semester = await _db.Semesters.FindAsync(id);
        if (semester == null) return ServiceResult<SemesterDto>.NotFound("Học kỳ không tồn tại.");

        foreach (var other in await _db.Semesters.Where(s => s.IsCurrent && s.Id != id).ToListAsync())
            other.IsCurrent = false;
        semester.IsCurrent = true;
        await _db.SaveChangesAsync();
        var count = await _db.Courses.CountAsync(c => c.SemesterId == id);
        return ServiceResult<SemesterDto>.Ok(ToDto(semester, count));
    }

    public async Task<string?> CheckEnrollmentAsync(Guid courseId, Guid studentId)
    {
        var course = await _db.Courses
            .Where(c => c.Id == courseId)
            .Select(c => new { c.CourseCode, c.SemesterId, c.MaxStudents, Count = c.Enrollments.Count(e => e.Status != "DROPPED") })
            .FirstOrDefaultAsync();
        if (course == null) return "Khóa học không tồn tại.";

        if (course.SemesterId.HasValue)
        {
            var other = await _db.Enrollments
                .Where(e => e.StudentId == studentId && e.CourseId != courseId && e.Status != "DROPPED"
                    && e.Course.SemesterId == course.SemesterId && e.Course.CourseCode == course.CourseCode)
                .Select(e => e.Course.SectionCode)
                .FirstOrDefaultAsync();
            if (other != null)
                return $"Bạn đã ghi danh lớp {course.CourseCode}-{other} trong học kỳ này.";
        }

        if (course.MaxStudents is > 0 && course.Count >= course.MaxStudents)
            return "Lớp học phần đã đủ sĩ số.";
        return null;
    }

    private static string? Validate(SaveSemesterRequest r)
    {
        var m = AcademicYearPattern.Match(r.AcademicYear?.Trim() ?? "");
        if (!m.Success || int.Parse(m.Groups[2].Value) != int.Parse(m.Groups[1].Value) + 1)
            return "Năm học phải có dạng 2026-2027.";
        if (r.TermNo is < 1 or > 3) return "Học kỳ phải là 1, 2 hoặc 3 (học kỳ hè).";
        if (r.EndDate <= r.StartDate) return "Ngày kết thúc phải sau ngày bắt đầu.";
        return null;
    }

    private static string BuildCode(SaveSemesterRequest r) => $"{r.AcademicYear.Trim()}-{r.TermNo}";

    public static string DefaultName(int termNo, string academicYear) =>
        $"Học kỳ {(termNo switch { 1 => "I", 2 => "II", _ => "hè" })} năm học {academicYear.Replace("-", "–")}";

    private static void Apply(Semester s, SaveSemesterRequest r)
    {
        s.AcademicYear = r.AcademicYear.Trim();
        s.TermNo = r.TermNo;
        s.StartDate = r.StartDate.Date;
        s.EndDate = r.EndDate.Date;
        s.Name = string.IsNullOrWhiteSpace(r.Name) ? DefaultName(r.TermNo, s.AcademicYear) : r.Name.Trim();
    }

    internal static SemesterDto ToDto(Semester s, int courseCount) => new()
    {
        Id = s.Id.ToString(),
        Code = s.Code,
        Name = s.Name,
        AcademicYear = s.AcademicYear,
        TermNo = s.TermNo,
        StartDate = s.StartDate.ToString("yyyy-MM-dd"),
        EndDate = s.EndDate.ToString("yyyy-MM-dd"),
        IsCurrent = s.IsCurrent,
        CourseCount = courseCount
    };
}
