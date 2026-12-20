# LMS Backend (ASP.NET Core 8)

## Cấu trúc

| Project | Vai trò |
|---|---|
| `Lms.Domain` | Entity, enum |
| `Lms.Application` | DTO, interface dịch vụ, quy tắc tính điểm thuần (`Grading/GradeCalculator`) |
| `Lms.Infrastructure` | `LmsDbContext`, EF Core Migrations, các service (Quiz, LessonProgress, Grading, Storage, JWT...) |
| `Lms.Api` | Controller, cấu hình (`Program.cs`); API giảng viên nằm trong `Controllers/Teacher/` |
| `Lms.Tests` | Unit test xUnit (SQLite in-memory) |

## Cấu hình bí mật

Không lưu bí mật trong `appsettings.json`.

**JWT secret** (tối thiểu 32 ký tự):

```powershell
# Máy phát triển
dotnet user-secrets set "JwtSettings:Secret" "<chuỗi ngẫu nhiên dài>" --project Lms.Api
# Máy chủ: biến môi trường
$env:JwtSettings__Secret = "<chuỗi ngẫu nhiên dài>"
```

Ở môi trường Development nếu chưa cấu hình, API dùng khóa ngẫu nhiên tạm thời (đăng nhập lại sau mỗi lần khởi động).
Ở Production, API dừng ngay nếu thiếu secret.

**CORS:** Production chỉ cho phép các origin trong `Cors:AllowedOrigins` (vd `Cors__AllowedOrigins__0=https://lms.truong.edu.vn`).
Development cho phép mọi origin (Vite, Expo, thiết bị LAN).

## Cơ sở dữ liệu (EF Core Migrations)

Khi khởi động, API tự:
1. Nhận diện CSDL cũ tạo bằng `schema.sql` (chưa có `__EFMigrationsHistory`), vá các khác biệt và ghi nhận migration nền `InitialCreate`.
2. Áp dụng các migration còn thiếu (tắt bằng `Database:ApplyMigrationsOnStartup = false`).
3. Seed danh mục Khoa/Ngành nếu trống; băm BCrypt các mật khẩu dạng chữ thường còn sót.

Thay đổi cấu trúc CSDL từ nay: sửa entity / `LmsDbContext`, rồi tạo migration:

```powershell
dotnet tool restore
dotnet ef migrations add <TenThayDoi> --project Lms.Infrastructure --startup-project Lms.Api --output-dir Data/Migrations
```

`schema.sql` vẫn dùng để nạp dữ liệu mẫu; cấu trúc chuẩn là các migration.

## Lưu trữ tệp tin

Mặc định lưu trong `wwwroot/uploads` (không đưa vào git). Dùng Object Storage tương thích S3 (AWS S3, MinIO, Cloudflare R2):

```powershell
$env:Storage__Provider   = "S3"
$env:Storage__BucketName = "lms-files"
$env:Storage__AccessKey  = "..."
$env:Storage__SecretKey  = "..."
$env:Storage__Region     = "ap-southeast-1"          # AWS
# hoặc $env:Storage__ServiceUrl = "http://localhost:9000"  # MinIO / R2
```

Đường dẫn trong CSDL giữ dạng `/uploads/...`; API tự đọc từ cloud khi tệp không có trên đĩa.
Bài nộp (`/uploads/submissions`) chỉ tải được qua API có xác thực.

## Chạy test

```powershell
dotnet test Lms.Tests
```
