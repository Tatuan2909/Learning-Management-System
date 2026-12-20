using System;
using System.Linq;
using System.Threading.Tasks;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using Lms.Infrastructure.Data;
using Lms.Domain.Entities;
using Lms.Domain.Enums;
using Lms.Api.Extensions;
using Lms.Application.Interfaces;
using Lms.Application.DTOs;
using Microsoft.AspNetCore.Authorization;

namespace Lms.Api.Controllers;

/// <summary>Giảng viên: quản lý sinh viên trong lớp học phần.</summary>
[Authorize(Roles = "TEACHER,ADMIN")]
[ApiController]
[Route("api/teacher")]
public class TeacherStudentsController : TeacherControllerBase
{
    public TeacherStudentsController(
        LmsDbContext db,
        IPasswordHasher passwordHasher,
        IStorageService storageService,
        INotificationService notificationService)
        : base(db, passwordHasher, storageService, notificationService)
    {
    }

    /// <summary>
    /// Lấy danh sách sinh viên ghi danh trong khóa học (hỗ trợ tìm kiếm và phân trang PagedResult)
    /// </summary>
    [HttpGet("courses/{courseId}/students")]
    public async Task<IActionResult> GetCourseStudents(
        Guid courseId,
        [FromQuery] int? pageNumber = null,
        [FromQuery] int? pageSize = null,
        [FromQuery] string? search = null)
    {
        if (!await CanManageCourseAsync(courseId))
            return StatusCode(403, new { message = "Bạn không có quyền xem danh sách sinh viên của khóa học này." });

        var query = _db.Enrollments
            .Include(e => e.Student)
                .ThenInclude(s => s.StudentProfile)
            .Where(e => e.CourseId == courseId);

        if (!string.IsNullOrWhiteSpace(search))
        {
            var s = search.Trim().ToLower();
            query = query.Where(e => e.Student.FullName.ToLower().Contains(s)
                || e.Student.Email.ToLower().Contains(s)
                || (e.Student.StudentProfile != null && e.Student.StudentProfile.StudentCode.ToLower().Contains(s)));
        }

        query = query.OrderBy(e => e.Student.FullName);

        var totalCount = await query.CountAsync();

        if (pageNumber.HasValue || pageSize.HasValue)
        {
            var pNum = Math.Max(1, pageNumber ?? 1);
            var pSize = Math.Max(1, pageSize ?? 10);
            var enrollments = await query.Skip((pNum - 1) * pSize).Take(pSize).ToListAsync();
            var result = enrollments.Select(ToCourseStudentResponse).ToList();
            return Ok(new PagedResult<object>(result.Cast<object>().ToList(), totalCount, pNum, pSize));
        }
        else
        {
            var enrollments = await query.ToListAsync();
            var result = enrollments.Select(ToCourseStudentResponse);
            return Ok(result);
        }
    }

    /// <summary>
    /// Giảng viên thêm sinh viên vào khóa học
    /// </summary>
    [HttpPost("courses/{courseId}/students")]
    public async Task<IActionResult> AddStudentToCourse(Guid courseId, [FromBody] AddStudentToCourseDto request)
    {
        if (!await CanManageCourseAsync(courseId))
            return StatusCode(403, new { message = "Bạn không có quyền thêm sinh viên vào khóa học này." });

        var course = await _db.Courses.FindAsync(courseId);
        if (course == null) return NotFound("Khóa học không tồn tại.");

        // Tìm user theo email hoặc tạo mới nếu chưa có
        var student = await _db.Users
            .Include(u => u.StudentProfile)
            .FirstOrDefaultAsync(u => u.Email.ToLower() == request.Email.Trim().ToLower());

        if (student == null)
        {
            var studentCode = !string.IsNullOrWhiteSpace(request.StudentCode) ? request.StudentCode.Trim().ToUpperInvariant() : "SV" + new Random().Next(1000000, 9999999);
            student = new User
            {
                Id = Guid.NewGuid(),
                FullName = request.FullName.Trim(),
                Email = request.Email.Trim(),
                PasswordHash = _passwordHasher.HashPassword(studentCode), // Bảo mật: BCrypt hash ngay khi tạo
                Role = UserRole.STUDENT,
                IsActive = true,
                CreatedAt = DateTime.UtcNow
            };

            var studentProfile = new StudentProfile
            {
                UserId = student.Id,
                StudentCode = studentCode,
                AdministrativeClass = !string.IsNullOrWhiteSpace(request.ClassName) ? request.ClassName.Trim() : "CNTT-K65",
                Major = "Công nghệ Thông tin",
                EnrollmentYear = DateTime.UtcNow.Year
            };

            student.StudentProfile = studentProfile;
            _db.Users.Add(student);
        }

        var isAlreadyEnrolled = await _db.Enrollments
            .AnyAsync(e => e.CourseId == courseId && e.StudentId == student.Id);

        if (isAlreadyEnrolled)
        {
            return BadRequest("Sinh viên này đã ghi danh vào khóa học rồi.");
        }

        var enrollment = new Enrollment
        {
            Id = Guid.NewGuid(),
            CourseId = courseId,
            StudentId = student.Id,
            EnrolledAt = DateTime.UtcNow,
            ProgressPercentage = 0,
            Status = "ACTIVE"
        };

        _db.Enrollments.Add(enrollment);
        await _db.SaveChangesAsync();

        return Ok(new
        {
            id = student.Id.ToString(),
            courseId = courseId.ToString(),
            studentCode = student.StudentProfile?.StudentCode ?? request.StudentCode,
            fullName = student.FullName,
            email = student.Email,
            className = student.StudentProfile?.AdministrativeClass ?? request.ClassName,
            enrolledAt = enrollment.EnrolledAt.ToString("yyyy-MM-dd"),
            progressPercentage = 0,
            status = "ACTIVE"
        });
    }

    /// <summary>
    /// Giảng viên import danh sách nhiều sinh viên vào lớp học phần (từ tệp CSV/Excel)
    /// </summary>
    [HttpPost("courses/{courseId}/students/import")]
    public async Task<IActionResult> ImportCourseStudents(Guid courseId, [FromBody] ImportStudentsRequestDto request)
    {
        if (!await CanManageCourseAsync(courseId))
            return StatusCode(403, new { message = "Bạn không có quyền nhập sinh viên vào khóa học này." });

        var course = await _db.Courses.FindAsync(courseId);
        if (course == null) return NotFound(new { message = "Khóa học không tồn tại." });

        if (request.Students == null || !request.Students.Any())
        {
            return BadRequest(new { message = "Danh sách sinh viên rỗng." });
        }

        var importedStudents = new List<object>();
        var skippedCount = 0;

        foreach (var item in request.Students)
        {
            if (string.IsNullOrWhiteSpace(item.Email))
            {
                skippedCount++;
                continue;
            }

            var cleanEmail = item.Email.Trim().ToLower();
            var cleanCode = !string.IsNullOrWhiteSpace(item.StudentCode) ? item.StudentCode.Trim().ToUpperInvariant() : "SV" + new Random().Next(1000000, 9999999);
            var cleanName = !string.IsNullOrWhiteSpace(item.FullName) ? item.FullName.Trim() : "Sinh viên " + cleanCode;
            var cleanClass = !string.IsNullOrWhiteSpace(item.ClassName) ? item.ClassName.Trim() : "CNTT-K65";

            var student = await _db.Users
                .Include(u => u.StudentProfile)
                .FirstOrDefaultAsync(u => u.Email.ToLower() == cleanEmail);

            if (student == null)
            {
                student = new User
                {
                    Id = Guid.NewGuid(),
                    FullName = cleanName,
                    Email = cleanEmail,
                    PasswordHash = _passwordHasher.HashPassword(cleanCode), // Bảo mật: BCrypt hash ngay khi tạo tài khoản
                    Role = UserRole.STUDENT,
                    IsActive = true,
                    CreatedAt = DateTime.UtcNow
                };

                var studentProfile = new StudentProfile
                {
                    UserId = student.Id,
                    StudentCode = cleanCode,
                    AdministrativeClass = cleanClass,
                    Major = "Công nghệ Thông tin",
                    EnrollmentYear = DateTime.UtcNow.Year
                };

                student.StudentProfile = studentProfile;
                _db.Users.Add(student);
            }

            var isAlreadyEnrolled = await _db.Enrollments
                .AnyAsync(e => e.CourseId == courseId && e.StudentId == student.Id);

            if (isAlreadyEnrolled)
            {
                skippedCount++;
                continue;
            }

            var enrollment = new Enrollment
            {
                Id = Guid.NewGuid(),
                CourseId = courseId,
                StudentId = student.Id,
                EnrolledAt = DateTime.UtcNow,
                ProgressPercentage = 0,
                Status = "ACTIVE"
            };

            _db.Enrollments.Add(enrollment);
            importedStudents.Add(new
            {
                id = student.Id.ToString(),
                courseId = courseId.ToString(),
                studentCode = student.StudentProfile?.StudentCode ?? cleanCode,
                fullName = student.FullName,
                email = student.Email,
                className = student.StudentProfile?.AdministrativeClass ?? cleanClass,
                enrolledAt = enrollment.EnrolledAt.ToString("yyyy-MM-dd"),
                progressPercentage = 0,
                status = "ACTIVE"
            });
        }

        await _db.SaveChangesAsync();

        return Ok(new
        {
            importedCount = importedStudents.Count,
            skippedCount = skippedCount,
            students = importedStudents,
            message = $"Đã ghi danh thành công {importedStudents.Count} sinh viên vào lớp học phần!"
        });
    }

    /// <summary>
    /// Thay đổi trạng thái học tập của sinh viên trong lớp (ACTIVE / SUSPENDED)
    /// </summary>
    [HttpPut("courses/{courseId}/students/{studentId}")]
    public async Task<IActionResult> UpdateCourseStudent(Guid courseId, Guid studentId, [FromBody] UpdateCourseStudentDto request)
    {
        if (!await CanManageCourseAsync(courseId))
            return StatusCode(403, new { message = "Bạn không có quyền cập nhật thông tin sinh viên của khóa học này." });

        var enrollment = await _db.Enrollments
            .Include(e => e.Student)
                .ThenInclude(s => s.StudentProfile)
            .FirstOrDefaultAsync(e => e.CourseId == courseId && e.StudentId == studentId);

        if (enrollment == null)
            return NotFound(new { message = "Khong tim thay sinh vien trong lop hoc phan." });

        var student = enrollment.Student;
        if (student.Role != UserRole.STUDENT)
            return BadRequest(new { message = "Tai khoan nay khong phai sinh vien." });

        var nextStudentCode = string.IsNullOrWhiteSpace(request.StudentCode)
            ? student.StudentProfile?.StudentCode
            : request.StudentCode.Trim().ToUpperInvariant();

        if (!string.IsNullOrWhiteSpace(nextStudentCode))
        {
            var duplicateCode = await _db.StudentProfiles
                .AnyAsync(sp => sp.UserId != studentId && sp.StudentCode.ToUpper() == nextStudentCode);

            if (duplicateCode)
                return BadRequest(new { message = "MSSV da duoc su dung boi sinh vien khac." });
        }

        if (!string.IsNullOrWhiteSpace(request.Email))
        {
            var nextEmail = request.Email.Trim();
            var duplicateEmail = await _db.Users
                .AnyAsync(u => u.Id != studentId && u.Email.ToLower() == nextEmail.ToLower());

            if (duplicateEmail)
                return BadRequest(new { message = "Email da duoc su dung boi tai khoan khac." });

            student.Email = nextEmail;
        }

        if (!string.IsNullOrWhiteSpace(request.FullName))
            student.FullName = request.FullName.Trim();

        if (student.StudentProfile == null)
        {
            student.StudentProfile = new StudentProfile
            {
                UserId = student.Id,
                StudentCode = nextStudentCode ?? "SV" + DateTime.UtcNow.Ticks.ToString()[^6..],
                AdministrativeClass = string.IsNullOrWhiteSpace(request.ClassName) ? "CNTT-K65" : request.ClassName.Trim(),
                Major = "Cong nghe Thong tin",
                EnrollmentYear = DateTime.UtcNow.Year
            };
        }
        else
        {
            if (!string.IsNullOrWhiteSpace(nextStudentCode))
                student.StudentProfile.StudentCode = nextStudentCode;

            if (!string.IsNullOrWhiteSpace(request.ClassName))
                student.StudentProfile.AdministrativeClass = request.ClassName.Trim();
        }

        if (!string.IsNullOrWhiteSpace(request.Status))
        {
            var nextStatus = request.Status.Trim().ToUpperInvariant();
            if (nextStatus is not ("ACTIVE" or "SUSPENDED"))
                return BadRequest(new { message = "Trang thai sinh vien khong hop le." });

            enrollment.Status = nextStatus;
        }

        student.UpdatedAt = DateTime.UtcNow;
        await _db.SaveChangesAsync();

        return Ok(ToCourseStudentResponse(enrollment));
    }

    [HttpDelete("courses/{courseId}/students/{studentId}")]
    public async Task<IActionResult> RemoveStudentFromCourse(Guid courseId, Guid studentId)
    {
        if (!await CanManageCourseAsync(courseId))
            return StatusCode(403, new { message = "Bạn không có quyền xóa sinh viên khỏi khóa học này." });

        var enrollment = await _db.Enrollments
            .Include(e => e.Student)
                .ThenInclude(s => s.StudentProfile)
            .Include(e => e.LessonProgresses)
            .Include(e => e.FinalGrade)
            .FirstOrDefaultAsync(e => e.CourseId == courseId && e.StudentId == studentId);

        if (enrollment == null)
            return NotFound(new { message = "Khong tim thay sinh vien trong lop hoc phan." });

        var removedStudent = ToCourseStudentResponse(enrollment);

        if (enrollment.LessonProgresses.Any())
            _db.LessonProgresses.RemoveRange(enrollment.LessonProgresses);

        if (enrollment.FinalGrade != null)
            _db.FinalGrades.Remove(enrollment.FinalGrade);

        _db.Enrollments.Remove(enrollment);
        await _db.SaveChangesAsync();

        return Ok(new
        {
            message = "Da xoa sinh vien khoi lop hoc phan.",
            student = removedStudent
        });
    }

    [HttpPost("courses/{courseId}/students/{studentId}/toggle-status")]
    public async Task<IActionResult> ToggleStudentStatus(Guid courseId, Guid studentId)
    {
        if (!await CanManageCourseAsync(courseId))
            return StatusCode(403, new { message = "Bạn không có quyền thay đổi trạng thái sinh viên của khóa học này." });

        var enrollment = await _db.Enrollments
            .FirstOrDefaultAsync(e => e.CourseId == courseId && e.StudentId == studentId);

        if (enrollment == null) return NotFound("Không tìm thấy ghi danh của sinh viên này.");

        enrollment.Status = enrollment.Status == "ACTIVE" ? "SUSPENDED" : "ACTIVE";
        await _db.SaveChangesAsync();

        return Ok(new { status = enrollment.Status });
    }
}
