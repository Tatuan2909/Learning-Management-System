using Microsoft.AspNetCore.Mvc;
using Lms.Application.Common;

namespace Lms.Api.Extensions;

public static class ServiceResultExtensions
{
    /// <summary>Chuyển kết quả nghiệp vụ thành phản hồi HTTP (200 / 404 / 400 / 409, lỗi kèm { message }).</summary>
    public static IActionResult ToActionResult<T>(this ControllerBase controller, ServiceResult<T> result) =>
        result.Status switch
        {
            ServiceStatus.Ok => controller.Ok(result.Value),
            ServiceStatus.NotFound => controller.NotFound(new { message = result.Message }),
            ServiceStatus.Conflict => controller.Conflict(new { message = result.Message }),
            _ => controller.BadRequest(new { message = result.Message })
        };
}
