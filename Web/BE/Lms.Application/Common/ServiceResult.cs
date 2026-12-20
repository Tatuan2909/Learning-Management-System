namespace Lms.Application.Common;

public enum ServiceStatus { Ok, NotFound, BadRequest, Conflict }

/// <summary>Kết quả nghiệp vụ: giá trị khi thành công, hoặc trạng thái lỗi kèm thông báo cho người dùng.</summary>
public sealed class ServiceResult<T>
{
    public ServiceStatus Status { get; private init; }
    public T? Value { get; private init; }
    public string? Message { get; private init; }
    public bool IsOk => Status == ServiceStatus.Ok;

    public static ServiceResult<T> Ok(T value) => new() { Status = ServiceStatus.Ok, Value = value };
    public static ServiceResult<T> NotFound(string message) => new() { Status = ServiceStatus.NotFound, Message = message };
    public static ServiceResult<T> BadRequest(string message) => new() { Status = ServiceStatus.BadRequest, Message = message };
    public static ServiceResult<T> Conflict(string message) => new() { Status = ServiceStatus.Conflict, Message = message };
}
