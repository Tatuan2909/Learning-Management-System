using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Lms.Application.Interfaces;

namespace Lms.Api.Controllers;

/// <summary>Thông tin học kỳ cho mọi người dùng đã đăng nhập (thay cho chuỗi học kỳ ghi cứng ở giao diện).</summary>
[Authorize]
[ApiController]
[Route("api/semesters")]
public class SemestersController : ControllerBase
{
    private readonly IAcademicService _academic;

    public SemestersController(IAcademicService academic)
    {
        _academic = academic;
    }

    [HttpGet]
    public async Task<IActionResult> List() => Ok(await _academic.ListSemestersAsync());

    [HttpGet("current")]
    public async Task<IActionResult> Current()
    {
        var current = await _academic.GetCurrentSemesterAsync();
        return current == null ? NotFound(new { message = "Chưa thiết lập học kỳ." }) : Ok(current);
    }
}
