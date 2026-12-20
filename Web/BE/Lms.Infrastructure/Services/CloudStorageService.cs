using Amazon;
using Amazon.Runtime;
using Amazon.S3;
using Amazon.S3.Model;
using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.StaticFiles;
using Microsoft.Extensions.Configuration;
using Lms.Application.Interfaces;

namespace Lms.Infrastructure.Services;

/// <summary>
/// Lưu trữ tệp tin trên Object Storage tương thích S3 (AWS S3, MinIO, Cloudflare R2, Wasabi...).
/// Cấu hình trong mục "Storage":
///   Provider = "S3" để bật; "Local" (mặc định) để lưu trong wwwroot/uploads.
///   BucketName, AccessKey, SecretKey (bắt buộc khi dùng S3),
///   Region (vd "ap-southeast-1") hoặc ServiceUrl (endpoint MinIO/R2),
///   PublicBaseUrl (tùy chọn: CDN/bucket công khai để trả URL trực tiếp).
/// Đường dẫn lưu trong CSDL giữ dạng "/uploads/{thư mục}/{tên tệp}" cho cả hai chế độ,
/// nên dữ liệu cũ và client không phải thay đổi.
/// </summary>
public sealed class CloudStorageService : IStorageService, IDisposable
{
    private readonly LocalStorageService _local;
    private readonly AmazonS3Client? _s3;
    private readonly string _bucket = string.Empty;
    private readonly string? _publicBaseUrl;
    private static readonly FileExtensionContentTypeProvider ContentTypes = new();

    public CloudStorageService(IConfiguration config, LocalStorageService local)
    {
        _local = local;

        var provider = config["Storage:Provider"] ?? "Local";
        if (!provider.Equals("S3", StringComparison.OrdinalIgnoreCase)) return;

        _bucket = config["Storage:BucketName"] ?? string.Empty;
        var accessKey = config["Storage:AccessKey"];
        var secretKey = config["Storage:SecretKey"];
        if (string.IsNullOrWhiteSpace(_bucket) || string.IsNullOrWhiteSpace(accessKey) || string.IsNullOrWhiteSpace(secretKey))
        {
            throw new InvalidOperationException(
                "Storage:Provider = S3 nhưng thiếu BucketName / AccessKey / SecretKey. Hãy cấu hình qua biến môi trường Storage__*.");
        }

        var s3Config = new AmazonS3Config
        {
            // Một số dịch vụ tương thích S3 chưa hỗ trợ checksum mặc định của SDK v4
            RequestChecksumCalculation = RequestChecksumCalculation.WHEN_REQUIRED,
            ResponseChecksumValidation = ResponseChecksumValidation.WHEN_REQUIRED
        };
        var serviceUrl = config["Storage:ServiceUrl"];
        if (!string.IsNullOrWhiteSpace(serviceUrl))
        {
            s3Config.ServiceURL = serviceUrl;
            s3Config.ForcePathStyle = true; // MinIO / R2
        }
        else
        {
            s3Config.RegionEndpoint = RegionEndpoint.GetBySystemName(config["Storage:Region"] ?? "ap-southeast-1");
        }

        _s3 = new AmazonS3Client(new BasicAWSCredentials(accessKey, secretKey), s3Config);
        _publicBaseUrl = config["Storage:PublicBaseUrl"];
    }

    public bool IsCloudEnabled => _s3 != null;

    public async Task<string> SaveFileAsync(IFormFile file, string subFolder)
    {
        if (_s3 == null) return await _local.SaveFileAsync(file, subFolder);
        if (file == null || file.Length == 0)
            throw new ArgumentException("Tệp tin tải lên rỗng hoặc không hợp lệ.", nameof(file));

        await using var stream = file.OpenReadStream();
        return await PutAsync(stream, file.FileName, file.ContentType, subFolder);
    }

    public async Task<string> SaveFileAsync(Stream stream, string fileName, string contentType, string subFolder)
    {
        if (_s3 == null) return await _local.SaveFileAsync(stream, fileName, contentType, subFolder);
        if (stream == null || stream.Length == 0)
            throw new ArgumentException("Luồng dữ liệu tệp tin rỗng.", nameof(stream));

        return await PutAsync(stream, fileName, contentType, subFolder);
    }

    public async Task<(Stream Stream, string ContentType, string FileName)?> GetFileAsync(string relativePath)
    {
        if (_s3 == null || string.IsNullOrWhiteSpace(relativePath)) return await _local.GetFileAsync(relativePath);

        var key = ToKey(relativePath);
        try
        {
            var response = await _s3.GetObjectAsync(_bucket, key);
            var contentType = string.IsNullOrWhiteSpace(response.Headers.ContentType)
                ? GuessContentType(key)
                : response.Headers.ContentType;
            return (response.ResponseStream, contentType, Path.GetFileName(key));
        }
        catch (AmazonS3Exception ex) when (ex.StatusCode == System.Net.HttpStatusCode.NotFound)
        {
            // Tệp tải lên trước khi chuyển sang Cloud vẫn nằm ở ổ đĩa cục bộ
            return await _local.GetFileAsync(relativePath);
        }
    }

    public async Task<bool> DeleteFileAsync(string relativePath)
    {
        if (_s3 == null || string.IsNullOrWhiteSpace(relativePath)) return await _local.DeleteFileAsync(relativePath);

        try
        {
            await _s3.DeleteObjectAsync(_bucket, ToKey(relativePath));
            await _local.DeleteFileAsync(relativePath); // dọn bản cục bộ cũ nếu có
            return true;
        }
        catch (AmazonS3Exception)
        {
            return false;
        }
    }

    public string GetPublicUrl(string relativePath)
    {
        if (_s3 != null && !string.IsNullOrWhiteSpace(_publicBaseUrl) && !string.IsNullOrWhiteSpace(relativePath))
        {
            return $"{_publicBaseUrl.TrimEnd('/')}/{ToKey(relativePath)}";
        }
        return _local.GetPublicUrl(relativePath);
    }

    private async Task<string> PutAsync(Stream stream, string fileName, string? contentType, string subFolder)
    {
        var ext = Path.GetExtension(fileName);
        var folder = subFolder.Trim('/', '\\');
        var key = $"uploads/{folder}/{Guid.NewGuid():N}{ext}";

        await _s3!.PutObjectAsync(new PutObjectRequest
        {
            BucketName = _bucket,
            Key = key,
            InputStream = stream,
            AutoCloseStream = false,
            ContentType = string.IsNullOrWhiteSpace(contentType) ? GuessContentType(fileName) : contentType
        });

        return "/" + key;
    }

    /// <summary>"/uploads/documents/a.pdf" hoặc "uploads\documents\a.pdf" => "uploads/documents/a.pdf"</summary>
    private static string ToKey(string relativePath)
    {
        var clean = relativePath.Replace('\\', '/').TrimStart('/');
        return clean.StartsWith("uploads/", StringComparison.OrdinalIgnoreCase) ? clean : "uploads/" + clean;
    }

    private static string GuessContentType(string fileName) =>
        ContentTypes.TryGetContentType(fileName, out var type) ? type : "application/octet-stream";

    public void Dispose() => _s3?.Dispose();
}
