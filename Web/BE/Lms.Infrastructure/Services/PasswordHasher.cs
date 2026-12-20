using Lms.Application.Interfaces;

namespace Lms.Infrastructure.Services;

public class PasswordHasher : IPasswordHasher
{
    public string HashPassword(string password)
    {
        if (string.IsNullOrEmpty(password))
            throw new ArgumentNullException(nameof(password), "Password cannot be null or empty.");

        return BCrypt.Net.BCrypt.EnhancedHashPassword(password, workFactor: 11);
    }

    public bool VerifyPassword(string providedPassword, string storedHash)
    {
        if (string.IsNullOrEmpty(providedPassword) || string.IsNullOrEmpty(storedHash))
            return false;

        // Chỉ chấp nhận chuỗi băm BCrypt ($2a$, $2b$, $2y$). Mật khẩu dạng chữ thường trong dữ liệu mẫu
        // đã được DatabaseInitializer băm lại khi khởi động, nên không còn so khớp không băm.
        if (!storedHash.StartsWith("$2")) return false;

        try
        {
            return BCrypt.Net.BCrypt.EnhancedVerify(providedPassword, storedHash);
        }
        catch
        {
            return false;
        }
    }
}
