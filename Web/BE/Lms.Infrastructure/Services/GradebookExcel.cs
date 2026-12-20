using ClosedXML.Excel;
using Lms.Application.Interfaces;

namespace Lms.Infrastructure.Services;

/// <summary>Xuất / nhập bảng điểm lớp học phần dạng Excel (.xlsx).</summary>
public static class GradebookExcel
{
    private static readonly string[] Headers =
        { "STT", "Mã SV", "Họ và tên", "Lớp", "Chuyên cần", "Bài tập", "Thi cuối kỳ", "Tổng kết", "Điểm chữ", "Kết quả" };

    public static byte[] Export(string courseCode, string courseTitle, string? semesterName, string sectionCode,
        (decimal Attendance, decimal Assignments, decimal FinalExam) weights, IReadOnlyList<GradebookEntryDto> rows)
    {
        using var wb = new XLWorkbook();
        var ws = wb.Worksheets.Add("Bảng điểm");

        ws.Cell(1, 1).Value = $"BẢNG ĐIỂM HỌC PHẦN {courseCode} - {courseTitle}";
        ws.Range(1, 1, 1, Headers.Length).Merge().Style.Font.SetBold().Font.SetFontSize(13);
        ws.Cell(2, 1).Value = $"{semesterName ?? "Chưa gán học kỳ"} · Lớp {sectionCode} · Trọng số chuyên cần {weights.Attendance:0}% / bài tập {weights.Assignments:0}% / thi {weights.FinalExam:0}%";
        ws.Range(2, 1, 2, Headers.Length).Merge().Style.Font.SetItalic();

        const int headerRow = 4;
        for (var i = 0; i < Headers.Length; i++) ws.Cell(headerRow, i + 1).Value = Headers[i];
        var header = ws.Range(headerRow, 1, headerRow, Headers.Length);
        header.Style.Font.SetBold().Fill.SetBackgroundColor(XLColor.FromHtml("#F1F4FA"));

        for (var i = 0; i < rows.Count; i++)
        {
            var r = rows[i];
            var row = headerRow + 1 + i;
            ws.Cell(row, 1).Value = i + 1;
            ws.Cell(row, 2).Value = r.StudentCode;
            ws.Cell(row, 3).Value = r.FullName;
            ws.Cell(row, 4).Value = r.ClassName;
            ws.Cell(row, 5).Value = r.AttendanceScore;
            ws.Cell(row, 6).Value = r.AssignmentScore;
            if (r.IsFinalized) ws.Cell(row, 7).Value = r.ExamScore;
            ws.Cell(row, 8).Value = r.TotalScore;
            ws.Cell(row, 9).Value = r.IsFinalized ? r.LetterGrade : "";
            ws.Cell(row, 10).Value = !r.IsFinalized ? "Chưa có điểm thi" : r.IsPassed ? "Đạt" : "Không đạt";
        }

        var last = headerRow + Math.Max(rows.Count, 1);
        ws.Range(headerRow + 1, 5, last, 8).Style.NumberFormat.Format = "0.00";
        ws.Range(headerRow, 1, last, Headers.Length).Style.Border.SetOutsideBorder(XLBorderStyleValues.Thin)
            .Border.SetInsideBorder(XLBorderStyleValues.Thin);
        ws.Columns().AdjustToContents();

        using var ms = new MemoryStream();
        wb.SaveAs(ms);
        return ms.ToArray();
    }

    /// <summary>
    /// Đọc điểm thi từ tệp Excel: tìm dòng tiêu đề có cột "Mã SV" và cột "Thi cuối kỳ" (hoặc "Điểm thi").
    /// Bỏ qua dòng không có mã SV hoặc ô điểm trống. Lỗi định dạng ô được trả về trong <paramref name="errors"/>.
    /// </summary>
    public static List<ExamScoreItem> ParseExamScores(Stream stream, List<string> errors)
    {
        using var wb = new XLWorkbook(stream);
        var ws = wb.Worksheets.First();
        var used = ws.RangeUsed();
        if (used == null) { errors.Add("Tệp Excel trống."); return new(); }

        int headerRow = -1, codeCol = -1, examCol = -1;
        foreach (var row in used.Rows())
        {
            foreach (var cell in row.Cells())
            {
                var text = Normalize(cell.GetString());
                if (text is "ma sv" or "ma sinh vien" or "mssv") codeCol = cell.Address.ColumnNumber;
                if (text is "thi cuoi ky" or "diem thi" or "thi ket thuc hoc phan") examCol = cell.Address.ColumnNumber;
            }
            if (codeCol > 0 && examCol > 0) { headerRow = row.RowNumber(); break; }
            codeCol = examCol = -1;
        }
        if (headerRow < 0)
        {
            errors.Add("Không tìm thấy dòng tiêu đề có cột \"Mã SV\" và \"Thi cuối kỳ\".");
            return new();
        }

        var items = new List<ExamScoreItem>();
        for (var r = headerRow + 1; r <= used.LastRow().RowNumber(); r++)
        {
            var code = ws.Cell(r, codeCol).GetString().Trim();
            var examCell = ws.Cell(r, examCol);
            if (string.IsNullOrEmpty(code) || examCell.IsEmpty()) continue;

            decimal score;
            if (examCell.DataType == XLDataType.Number) score = (decimal)examCell.GetDouble();
            else if (!decimal.TryParse(examCell.GetString().Replace(',', '.'), System.Globalization.NumberStyles.Number,
                         System.Globalization.CultureInfo.InvariantCulture, out score))
            {
                errors.Add($"Dòng {r} ({code}): điểm thi \"{examCell.GetString()}\" không phải số.");
                continue;
            }
            items.Add(new ExamScoreItem { StudentCode = code, ExamScore = Math.Round(score, 2) });
        }
        return items;
    }

    private static string Normalize(string s)
    {
        var formD = s.Trim().ToLowerInvariant().Normalize(System.Text.NormalizationForm.FormD);
        var chars = formD.Where(c => System.Globalization.CharUnicodeInfo.GetUnicodeCategory(c) != System.Globalization.UnicodeCategory.NonSpacingMark);
        return new string(chars.ToArray()).Replace('đ', 'd').Normalize(System.Text.NormalizationForm.FormC);
    }
}
