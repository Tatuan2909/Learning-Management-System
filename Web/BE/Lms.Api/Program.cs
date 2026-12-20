using System.Text;
using Microsoft.AspNetCore.Authentication.JwtBearer;
using Microsoft.EntityFrameworkCore;
using Microsoft.IdentityModel.Tokens;
using Microsoft.OpenApi.Models;
using Lms.Application.Interfaces;
using Lms.Infrastructure.Data;
using Lms.Infrastructure.Services;

var builder = WebApplication.CreateBuilder(args);

// 1. Add DbContext (Microsoft SQL Server)
builder.Services.AddDbContext<LmsDbContext>(options =>
    options.UseSqlServer(builder.Configuration.GetConnectionString("DefaultConnection") 
                         ?? "Server=localhost;Database=lms_db;Trusted_Connection=True;TrustServerCertificate=True;"));

// 2. Register Services & Interfaces
builder.Services.AddScoped<IJwtService, JwtService>();
builder.Services.AddScoped<IDashboardService, DashboardService>();
builder.Services.AddScoped<IQuizService, QuizService>();
builder.Services.AddSingleton<ISystemSettingsService, SystemSettingsService>();
builder.Services.AddSingleton<IPasswordHasher, PasswordHasher>();
builder.Services.AddScoped<LocalStorageService>();
builder.Services.AddScoped<IStorageService, CloudStorageService>();
builder.Services.AddScoped<INotificationService, NotificationService>();
builder.Services.AddScoped<ILessonProgressService, LessonProgressService>();
builder.Services.AddScoped<IGradingService, GradingService>();
builder.Services.AddScoped<IAcademicService, AcademicService>();
builder.Services.AddScoped<IAttendanceService, AttendanceService>();
builder.Services.AddScoped<IExamService, ExamService>();
builder.Services.AddScoped<DatabaseInitializer>();
builder.Services.AddSignalR();

// 3. Configure JWT Authentication
// Secret KHÔNG lưu trong appsettings.json. Nguồn theo thứ tự ưu tiên:
//   - Biến môi trường JwtSettings__Secret (chuẩn ASP.NET Core) hoặc LMS_JWT_SECRET (tương thích cũ)
//   - dotnet user-secrets (môi trường phát triển)
var secretKey = builder.Configuration["JwtSettings:Secret"]
    ?? Environment.GetEnvironmentVariable("LMS_JWT_SECRET");
if (string.IsNullOrWhiteSpace(secretKey) || Encoding.UTF8.GetByteCount(secretKey) < 32)
{
    if (!builder.Environment.IsDevelopment())
    {
        throw new InvalidOperationException(
            "Thiếu JWT secret (tối thiểu 32 byte). Hãy đặt biến môi trường JwtSettings__Secret trước khi chạy ở môi trường Production.");
    }

    // Môi trường phát triển chưa cấu hình: dùng khóa ngẫu nhiên tạm thời (token mất hiệu lực khi khởi động lại)
    secretKey = Convert.ToBase64String(System.Security.Cryptography.RandomNumberGenerator.GetBytes(48));
    Console.WriteLine("[WARN] Chưa cấu hình JwtSettings:Secret - đang dùng khóa ngẫu nhiên tạm thời. " +
                      "Chạy: dotnet user-secrets set \"JwtSettings:Secret\" \"<chuỗi ngẫu nhiên>\" --project Lms.Api");
}
// Đồng bộ để JwtService (ký token) dùng đúng khóa mà middleware dùng để xác thực
builder.Configuration["JwtSettings:Secret"] = secretKey;

builder.Services.AddAuthentication(options =>
{
    options.DefaultAuthenticateScheme = JwtBearerDefaults.AuthenticationScheme;
    options.DefaultChallengeScheme = JwtBearerDefaults.AuthenticationScheme;
})
.AddJwtBearer(options =>
{
    options.TokenValidationParameters = new TokenValidationParameters
    {
        ValidateIssuer = true,
        ValidateAudience = true,
        ValidateLifetime = true,
        ValidateIssuerSigningKey = true,
        ValidIssuer = builder.Configuration["JwtSettings:Issuer"] ?? "LmsServer",
        ValidAudience = builder.Configuration["JwtSettings:Audience"] ?? "LmsClient",
        IssuerSigningKey = new SymmetricSecurityKey(Encoding.UTF8.GetBytes(secretKey))
    };

    options.Events = new JwtBearerEvents
    {
        OnMessageReceived = context =>
        {
            var accessToken = context.Request.Query["access_token"];
            var path = context.HttpContext.Request.Path;
            if (!string.IsNullOrEmpty(accessToken) && path.StartsWithSegments("/hubs"))
            {
                context.Token = accessToken;
            }
            return Task.CompletedTask;
        }
    };
});

builder.Services.AddAuthorization(options =>
{
    options.AddPolicy("AdminOnly", policy => policy.RequireRole("ADMIN"));
    options.AddPolicy("TeacherOnly", policy => policy.RequireRole("TEACHER"));
    options.AddPolicy("StudentOnly", policy => policy.RequireRole("STUDENT"));
});

// 4. Configure CORS
// Production: chỉ cho phép các origin khai báo trong Cors:AllowedOrigins.
// Development: cho phép thêm mọi origin (Vite, Expo, thiết bị trong mạng LAN).
var allowedOrigins = builder.Configuration.GetSection("Cors:AllowedOrigins").Get<string[]>() ?? Array.Empty<string>();
builder.Services.AddCors(options =>
{
    options.AddPolicy("AllowFrontend", policy =>
    {
        if (builder.Environment.IsDevelopment())
        {
            policy.SetIsOriginAllowed(_ => true);
        }
        else
        {
            policy.WithOrigins(allowedOrigins);
        }

        policy.AllowAnyHeader()
              .AllowAnyMethod()
              .AllowCredentials();
    });
});

builder.Services.AddControllers();
builder.Services.AddEndpointsApiExplorer();

// 5. Swagger Configuration with Bearer Security Scheme
builder.Services.AddSwaggerGen(c =>
{
    c.SwaggerDoc("v1", new OpenApiInfo { Title = "LMS Web API", Version = "v1" });
    c.AddSecurityDefinition("Bearer", new OpenApiSecurityScheme
    {
        Description = "JWT Authorization header using the Bearer scheme. Example: \"Bearer {token}\"",
        Name = "Authorization",
        In = ParameterLocation.Header,
        Type = SecuritySchemeType.ApiKey,
        Scheme = "Bearer"
    });
    c.AddSecurityRequirement(new OpenApiSecurityRequirement
    {
        {
            new OpenApiSecurityScheme
            {
                Reference = new OpenApiReference
                {
                    Type = ReferenceType.SecurityScheme,
                    Id = "Bearer"
                }
            },
            Array.Empty<string>()
        }
    });
});

var app = builder.Build();

app.UseCors("AllowFrontend");

// 6. Configure HTTP Pipeline
app.UseStaticFiles(new StaticFileOptions
{
    OnPrepareResponse = ctx =>
    {
        // Cho phép truy cập file tĩnh (PDF, tài liệu, video) từ mọi Client / WebView trên Mobile
        ctx.Context.Response.Headers.Append("Access-Control-Allow-Origin", "*");
        ctx.Context.Response.Headers.Append("Access-Control-Allow-Headers", "*");
        ctx.Context.Response.Headers.Append("Access-Control-Allow-Methods", "GET, OPTIONS");

        // Bảo mật: Chặn tải trực tiếp file bài nộp sinh viên qua URL tĩnh công khai (phải qua API xác thực)
        if (ctx.Context.Request.Path.StartsWithSegments("/uploads/submissions"))
        {
            ctx.Context.Response.StatusCode = StatusCodes.Status403Forbidden;
            ctx.Context.Response.Body = Stream.Null;
        }
    }
});
if (app.Environment.IsDevelopment())
{
    app.UseSwagger();
    app.UseSwaggerUI(c => c.SwaggerEndpoint("/swagger/v1/swagger.json", "LMS Web API v1"));
}
app.UseAuthentication();
app.UseAuthorization();
app.MapControllers();
app.MapHub<Lms.Infrastructure.Hubs.NotificationHub>("/hubs/notifications");

// Tài liệu công khai (/uploads/...) không có trên ổ đĩa => đọc từ Cloud Storage (khi Storage:Provider = S3).
// Bài nộp của sinh viên vẫn chỉ tải được qua API có xác thực.
app.MapGet("/uploads/{**path}", async (string path, IStorageService storage, HttpContext http) =>
{
    if (path.StartsWith("submissions", StringComparison.OrdinalIgnoreCase))
        return Results.StatusCode(StatusCodes.Status403Forbidden);

    var file = await storage.GetFileAsync("/uploads/" + path);
    if (file == null) return Results.NotFound();

    http.Response.Headers.Append("Access-Control-Allow-Origin", "*");
    return Results.Stream(file.Value.Stream, file.Value.ContentType, enableRangeProcessing: false);
});

// Khởi tạo CSDL: baseline CSDL cũ, áp dụng EF Core Migrations, seed danh mục, băm mật khẩu cũ
using (var scope = app.Services.CreateScope())
{
    var initializer = scope.ServiceProvider.GetRequiredService<DatabaseInitializer>();
    var applyMigrations = app.Configuration.GetValue("Database:ApplyMigrationsOnStartup", true);
    await initializer.InitializeAsync(applyMigrations);
}

app.Run();

// Cho phép WebApplicationFactory trong project test truy cập
public partial class Program { }
