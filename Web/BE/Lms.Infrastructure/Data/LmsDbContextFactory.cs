using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Design;

namespace Lms.Infrastructure.Data;

/// <summary>
/// Dùng cho công cụ "dotnet ef" lúc thiết kế (tạo migration) mà không cần khởi động toàn bộ API.
/// Chuỗi kết nối lấy từ biến môi trường LMS_DESIGN_CONNECTION nếu có.
/// </summary>
public class LmsDbContextFactory : IDesignTimeDbContextFactory<LmsDbContext>
{
    public LmsDbContext CreateDbContext(string[] args)
    {
        var connection = Environment.GetEnvironmentVariable("LMS_DESIGN_CONNECTION")
            ?? "Server=localhost;Database=lms_db;Trusted_Connection=True;TrustServerCertificate=True;";

        var options = new DbContextOptionsBuilder<LmsDbContext>()
            .UseSqlServer(connection)
            .Options;

        return new LmsDbContext(options);
    }
}
