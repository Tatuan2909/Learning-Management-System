using Lms.Application.Interfaces;
using Lms.Domain.Entities;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Infrastructure;
using Microsoft.EntityFrameworkCore.Migrations;
using Microsoft.Extensions.Logging;

namespace Lms.Infrastructure.Data;

/// <summary>
/// Khởi tạo CSDL khi ứng dụng khởi động:
/// 1. Nhận diện CSDL cũ được tạo từ schema.sql (chưa có __EFMigrationsHistory), vá các khác biệt
///    rồi đánh dấu migration nền (baseline) là đã áp dụng.
/// 2. Áp dụng các EF Core Migrations còn thiếu.
/// 3. Nạp dữ liệu danh mục Khoa/Ngành nếu trống.
/// 4. Băm BCrypt các mật khẩu dạng chữ thường còn sót từ dữ liệu mẫu.
/// </summary>
public class DatabaseInitializer
{
    /// <summary>Tên migration nền, tương ứng cấu trúc của schema.sql.</summary>
    public const string BaselineMigrationId = "20261211023540_InitialCreate";

    private readonly LmsDbContext _db;
    private readonly IPasswordHasher _passwordHasher;
    private readonly ILogger<DatabaseInitializer> _logger;

    public DatabaseInitializer(LmsDbContext db, IPasswordHasher passwordHasher, ILogger<DatabaseInitializer> logger)
    {
        _db = db;
        _passwordHasher = passwordHasher;
        _logger = logger;
    }

    public async Task InitializeAsync(bool applyMigrations)
    {
        if (applyMigrations)
        {
            await BaselineLegacyDatabaseAsync();
            await _db.Database.MigrateAsync();
        }

        await SeedAcademicStructureAsync();
        await HashLegacyPlainTextPasswordsAsync();
    }

    /// <summary>
    /// CSDL cũ (tạo bằng schema.sql) đã có bảng nhưng chưa có lịch sử migration:
    /// vá các khác biệt so với mô hình hiện tại rồi ghi nhận migration nền là đã chạy.
    /// </summary>
    private async Task BaselineLegacyDatabaseAsync()
    {
        if (!await _db.Database.CanConnectAsync()) return;

        var isLegacy = await ScalarAsync(@"
            SELECT CASE WHEN OBJECT_ID(N'dbo.users', N'U') IS NOT NULL
                         AND OBJECT_ID(N'dbo.__EFMigrationsHistory', N'U') IS NULL
                   THEN 1 ELSE 0 END") == 1;
        if (!isLegacy) return;

        _logger.LogInformation("Phát hiện CSDL tạo từ schema.sql: tiến hành vá schema và ghi nhận migration nền {Migration}.", BaselineMigrationId);

        foreach (var sql in LegacySchemaPatches)
        {
            await _db.Database.ExecuteSqlRawAsync(sql);
        }

        var productVersion = typeof(DbContext).Assembly
            .GetCustomAttributes(typeof(System.Reflection.AssemblyInformationalVersionAttribute), false)
            .OfType<System.Reflection.AssemblyInformationalVersionAttribute>()
            .FirstOrDefault()?.InformationalVersion.Split('+')[0] ?? "8.0.10";

        await _db.Database.ExecuteSqlRawAsync(@"
            CREATE TABLE dbo.__EFMigrationsHistory (
                MigrationId nvarchar(150) NOT NULL CONSTRAINT PK___EFMigrationsHistory PRIMARY KEY,
                ProductVersion nvarchar(32) NOT NULL
            );");
        await _db.Database.ExecuteSqlRawAsync(
            "INSERT INTO dbo.__EFMigrationsHistory (MigrationId, ProductVersion) VALUES ({0}, {1})",
            BaselineMigrationId, productVersion);
    }

    /// <summary>Các thay đổi đã có trong mô hình nhưng CSDL tạo từ schema.sql bản cũ có thể chưa có.</summary>
    private static readonly string[] LegacySchemaPatches =
    {
        // Bảng Khoa / Ngành (trước đây được tạo lúc khởi động)
        @"IF OBJECT_ID(N'dbo.departments', N'U') IS NULL
          CREATE TABLE dbo.departments (
              id UNIQUEIDENTIFIER PRIMARY KEY DEFAULT NEWID(),
              code VARCHAR(50) NOT NULL UNIQUE,
              name NVARCHAR(400) NOT NULL,
              dean_name NVARCHAR(300) NULL,
              email VARCHAR(150) NULL,
              phone VARCHAR(50) NULL,
              office_location NVARCHAR(400) NULL,
              description NVARCHAR(MAX) NULL,
              created_at DATETIME2 NOT NULL DEFAULT GETDATE()
          );",
        @"IF OBJECT_ID(N'dbo.majors', N'U') IS NULL
          CREATE TABLE dbo.majors (
              id UNIQUEIDENTIFIER PRIMARY KEY DEFAULT NEWID(),
              department_id UNIQUEIDENTIFIER NOT NULL,
              code VARCHAR(50) NOT NULL UNIQUE,
              name NVARCHAR(400) NOT NULL,
              degree_level NVARCHAR(200) NOT NULL DEFAULT N'Đại học Chính quy',
              total_credits INT NOT NULL DEFAULT 135,
              duration_years FLOAT NOT NULL DEFAULT 4.0,
              description NVARCHAR(MAX) NULL,
              created_at DATETIME2 NOT NULL DEFAULT GETDATE(),
              CONSTRAINT fk_major_department FOREIGN KEY (department_id) REFERENCES dbo.departments(id) ON DELETE CASCADE
          );",
        // Trạng thái ghi danh phải chấp nhận 'SUSPENDED'
        @"IF NOT EXISTS (SELECT 1 FROM sys.check_constraints
                         WHERE parent_object_id = OBJECT_ID(N'dbo.enrollments') AND definition LIKE '%SUSPENDED%')
          BEGIN
              DECLARE @sql NVARCHAR(MAX) = N'';
              SELECT @sql = @sql + N'ALTER TABLE dbo.enrollments DROP CONSTRAINT ' + QUOTENAME(cc.name) + N';'
              FROM sys.check_constraints cc
              WHERE cc.parent_object_id = OBJECT_ID(N'dbo.enrollments') AND cc.definition LIKE '%status%';
              EXEC sp_executesql @sql;
              ALTER TABLE dbo.enrollments ADD CONSTRAINT chk_enrollment_status
                  CHECK (status IN ('ACTIVE', 'COMPLETED', 'DROPPED', 'SUSPENDED'));
          END;",
        // Các cột trước đây chưa được ánh xạ
        @"IF COL_LENGTH('dbo.courses', 'department') IS NULL ALTER TABLE dbo.courses ADD department NVARCHAR(150) NULL;
          IF COL_LENGTH('dbo.courses', 'syllabus_url') IS NULL ALTER TABLE dbo.courses ADD syllabus_url VARCHAR(500) NULL;
          IF COL_LENGTH('dbo.courses', 'access_password') IS NULL ALTER TABLE dbo.courses ADD access_password VARCHAR(100) NULL;
          IF COL_LENGTH('dbo.final_grades', 'graded_by') IS NULL ALTER TABLE dbo.final_grades ADD graded_by UNIQUEIDENTIFIER NULL;",
        @"IF OBJECT_ID(N'dbo.fk_final_grade_grader', N'F') IS NULL
              ALTER TABLE dbo.final_grades ADD CONSTRAINT fk_final_grade_grader
                  FOREIGN KEY (graded_by) REFERENCES dbo.users(id) ON DELETE NO ACTION;"
    };

    private async Task<int> ScalarAsync(string sql)
    {
        var conn = _db.Database.GetDbConnection();
        var shouldClose = conn.State != System.Data.ConnectionState.Open;
        if (shouldClose) await conn.OpenAsync();
        try
        {
            await using var cmd = conn.CreateCommand();
            cmd.CommandText = sql;
            var result = await cmd.ExecuteScalarAsync();
            return Convert.ToInt32(result);
        }
        finally
        {
            if (shouldClose) await conn.CloseAsync();
        }
    }

    /// <summary>
    /// Dữ liệu mẫu có mật khẩu dạng chữ thường: băm toàn bộ một lần để bỏ hẳn cơ chế
    /// so khớp mật khẩu không băm khi đăng nhập.
    /// </summary>
    private async Task HashLegacyPlainTextPasswordsAsync()
    {
        var users = await _db.Users.Where(u => !u.PasswordHash.StartsWith("$2")).ToListAsync();
        if (users.Count == 0) return;

        foreach (var user in users)
        {
            user.PasswordHash = _passwordHasher.HashPassword(user.PasswordHash);
        }
        await _db.SaveChangesAsync();
        _logger.LogInformation("Đã băm BCrypt {Count} mật khẩu dạng chữ thường còn sót lại.", users.Count);
    }

    private async Task SeedAcademicStructureAsync()
    {
        if (await _db.Departments.AnyAsync()) return;
        {
            var dFit = new Department
            {
                Id = Guid.Parse("11110000-0000-0000-0000-000000000001"),
                Code = "FIT",
                Name = "Khoa Công nghệ Thông tin",
                DeanName = "PGS. TS. Nguyễn Văn A",
                Email = "fit@lms.edu.vn",
                Phone = "024.3754.7890",
                OfficeLocation = "Nhà A2 - Tầng 3, Khu Hiệu bộ",
                Description = "Đào tạo kỹ sư, cử nhân Công nghệ Thông tin, Kỹ thuật Phần mềm và Trí tuệ Nhân tạo chất lượng cao."
            };

            var dFee = new Department
            {
                Id = Guid.Parse("11110000-0000-0000-0000-000000000002"),
                Code = "FEE",
                Name = "Khoa Điện - Điện tử & Viễn thông",
                DeanName = "TS. Lê Quang Huy",
                Email = "fee@lms.edu.vn",
                Phone = "024.3754.7891",
                OfficeLocation = "Nhà C1 - Tầng 2",
                Description = "Đào tạo các lĩnh vực Viễn thông, Tự động hóa, Vi mạch bán dẫn và Robot thông minh."
            };

            var dFba = new Department
            {
                Id = Guid.Parse("11110000-0000-0000-0000-000000000003"),
                Code = "FBA",
                Name = "Khoa Kinh tế & Quản trị Kinh doanh",
                DeanName = "PGS. TS. Phạm Thu Trang",
                Email = "fba@lms.edu.vn",
                Phone = "024.3754.7892",
                OfficeLocation = "Nhà B1 - Tầng 4",
                Description = "Đào tạo cử nhân Quản trị Kinh doanh số, Thương mại Điện tử và Tài chính Công nghệ (Fintech)."
            };

            var dFlc = new Department
            {
                Id = Guid.Parse("11110000-0000-0000-0000-000000000004"),
                Code = "FLC",
                Name = "Khoa Ngoại ngữ & Hợp tác Quốc tế",
                DeanName = "TS. Đỗ Hoàng Nam",
                Email = "flc@lms.edu.vn",
                Phone = "024.3754.7893",
                OfficeLocation = "Nhà D2 - Tầng 1",
                Description = "Đào tạo cử nhân Ngôn ngữ Anh khoa học kỹ thuật, Ngôn ngữ Nhật thương mại & CNTT."
            };

            _db.Departments.AddRange(dFit, dFee, dFba, dFlc);
            await _db.SaveChangesAsync();

            // Seed Majors
            var majors = new List<Major>
            {
                new() { Id = Guid.NewGuid(), DepartmentId = dFit.Id, Code = "7480201", Name = "Kỹ thuật Phần mềm", DegreeLevel = "Đại học Chính quy", TotalCredits = 135, DurationYears = 4.0, Description = "Chương trình đào tạo chuyên sâu về kiến trúc phần mềm, web, mobile và DevOps." },
                new() { Id = Guid.NewGuid(), DepartmentId = dFit.Id, Code = "7480101", Name = "Khoa học Máy tính", DegreeLevel = "Đại học Chính quy", TotalCredits = 135, DurationYears = 4.0, Description = "Nghiên cứu cấu trúc dữ liệu thuật toán, xử lý dữ liệu lớn và thuật toán học máy." },
                new() { Id = Guid.NewGuid(), DepartmentId = dFit.Id, Code = "7480108", Name = "Trí tuệ Nhân tạo & Khoa học Dữ liệu", DegreeLevel = "Chất lượng cao", TotalCredits = 140, DurationYears = 4.0, Description = "Đào tạo chuyên gia Deep Learning, Computer Vision, NLP và AI Engineering." },
                new() { Id = Guid.NewGuid(), DepartmentId = dFit.Id, Code = "7480202", Name = "An toàn Thông tin", DegreeLevel = "Đại học Chính quy", TotalCredits = 135, DurationYears = 4.0, Description = "An ninh mạng, bảo mật hệ thống, mật mã học và kiểm thử xâm nhập (PenTest)." },
                new() { Id = Guid.NewGuid(), DepartmentId = dFit.Id, Code = "7480205", Name = "Hệ thống Thông tin Quản lý", DegreeLevel = "Đại học Chính quy", TotalCredits = 130, DurationYears = 4.0, Description = "Phân tích nghiệp vụ (BA), quản trị cơ sở dữ liệu và triển khai ERP." },

                new() { Id = Guid.NewGuid(), DepartmentId = dFee.Id, Code = "7520207", Name = "Kỹ thuật Điện tử - Viễn thông", DegreeLevel = "Kỹ sư", TotalCredits = 145, DurationYears = 4.5, Description = "Mạng 5G/6G, xử lý tín hiệu số và truyền thông quang." },
                new() { Id = Guid.NewGuid(), DepartmentId = dFee.Id, Code = "7520216", Name = "Kỹ thuật Điều khiển & Tự động hóa", DegreeLevel = "Kỹ sư", TotalCredits = 145, DurationYears = 4.5, Description = "Hệ thống điều khiển SCADA, PLC, IoT công nghiệp và tự động hóa nhà máy." },
                new() { Id = Guid.NewGuid(), DepartmentId = dFee.Id, Code = "7520220", Name = "Kỹ thuật Robot & Hệ thống thông minh", DegreeLevel = "Chất lượng cao", TotalCredits = 145, DurationYears = 4.5, Description = "Cơ điện tử, cánh tay robot công nghiệp và phương tiện tự hành (AGV)." },

                new() { Id = Guid.NewGuid(), DepartmentId = dFba.Id, Code = "7340101", Name = "Quản trị Kinh doanh số", DegreeLevel = "Cử nhân", TotalCredits = 128, DurationYears = 4.0, Description = "Khởi nghiệp kinh doanh số, quản trị chuyển đổi số trong doanh nghiệp." },
                new() { Id = Guid.NewGuid(), DepartmentId = dFba.Id, Code = "7340122", Name = "Thương mại Điện tử", DegreeLevel = "Cử nhân", TotalCredits = 130, DurationYears = 4.0, Description = "Kinh doanh đa kênh, digital marketing và phân tích hành vi người tiêu dùng." },
                new() { Id = Guid.NewGuid(), DepartmentId = dFba.Id, Code = "7340205", Name = "Công nghệ Tài chính (Fintech)", DegreeLevel = "Chất lượng cao", TotalCredits = 130, DurationYears = 4.0, Description = "Thanh toán điện tử, công nghệ Blockchain và ngân hàng số." },

                new() { Id = Guid.NewGuid(), DepartmentId = dFlc.Id, Code = "7220201", Name = "Tiếng Anh Khoa học & Công nghệ", DegreeLevel = "Cử nhân", TotalCredits = 125, DurationYears = 4.0, Description = "Biên phiên dịch kỹ thuật công nghệ, tiếng Anh học thuật quốc tế." },
                new() { Id = Guid.NewGuid(), DepartmentId = dFlc.Id, Code = "7220209", Name = "Tiếng Nhật Thương mại & CNTT", DegreeLevel = "Cử nhân", TotalCredits = 128, DurationYears = 4.0, Description = "Tiếng Nhật chuyên ngành phần mềm, chuẩn bị làm việc tại các tập đoàn Nhật Bản (JLPT N2)." }
            };

            _db.Majors.AddRange(majors);
            await _db.SaveChangesAsync();
        }
    }
}
