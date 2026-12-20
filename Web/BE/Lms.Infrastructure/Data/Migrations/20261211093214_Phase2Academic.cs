using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace Lms.Infrastructure.Data.Migrations
{
    /// <inheritdoc />
    public partial class Phase2Academic : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.AddColumn<bool>(
                name: "is_locked",
                table: "final_grades",
                type: "bit",
                nullable: false,
                defaultValue: false);

            migrationBuilder.AddColumn<DateTime>(
                name: "locked_at",
                table: "final_grades",
                type: "datetime2",
                nullable: true);

            migrationBuilder.AddColumn<Guid>(
                name: "locked_by",
                table: "final_grades",
                type: "uniqueidentifier",
                nullable: true);

            migrationBuilder.AddColumn<int>(
                name: "credits",
                table: "courses",
                type: "int",
                nullable: false,
                defaultValue: 3);

            migrationBuilder.AddColumn<int>(
                name: "max_students",
                table: "courses",
                type: "int",
                nullable: true);

            migrationBuilder.AddColumn<string>(
                name: "section_code",
                table: "courses",
                type: "varchar(10)",
                nullable: false,
                defaultValue: "01");

            migrationBuilder.AddColumn<Guid>(
                name: "semester_id",
                table: "courses",
                type: "uniqueidentifier",
                nullable: true);

            migrationBuilder.CreateTable(
                name: "attendance_sessions",
                columns: table => new
                {
                    id = table.Column<Guid>(type: "uniqueidentifier", nullable: false),
                    course_id = table.Column<Guid>(type: "uniqueidentifier", nullable: false),
                    session_date = table.Column<DateTime>(type: "datetime2", nullable: false),
                    week_no = table.Column<int>(type: "int", nullable: true),
                    title = table.Column<string>(type: "nvarchar(200)", maxLength: 200, nullable: false),
                    created_by = table.Column<Guid>(type: "uniqueidentifier", nullable: true),
                    created_at = table.Column<DateTime>(type: "datetime2", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_attendance_sessions", x => x.id);
                    table.ForeignKey(
                        name: "FK_attendance_sessions_courses_course_id",
                        column: x => x.course_id,
                        principalTable: "courses",
                        principalColumn: "id",
                        onDelete: ReferentialAction.Cascade);
                });

            migrationBuilder.CreateTable(
                name: "exam_schedules",
                columns: table => new
                {
                    id = table.Column<Guid>(type: "uniqueidentifier", nullable: false),
                    course_id = table.Column<Guid>(type: "uniqueidentifier", nullable: false),
                    exam_date = table.Column<DateTime>(type: "datetime2", nullable: false),
                    duration_minutes = table.Column<int>(type: "int", nullable: false),
                    room = table.Column<string>(type: "nvarchar(100)", maxLength: 100, nullable: true),
                    format = table.Column<string>(type: "varchar(20)", nullable: false),
                    note = table.Column<string>(type: "nvarchar(500)", maxLength: 500, nullable: true),
                    updated_at = table.Column<DateTime>(type: "datetime2", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_exam_schedules", x => x.id);
                    table.CheckConstraint("chk_exam_format", "format IN ('WRITTEN', 'MCQ', 'ORAL', 'PROJECT')");
                    table.ForeignKey(
                        name: "FK_exam_schedules_courses_course_id",
                        column: x => x.course_id,
                        principalTable: "courses",
                        principalColumn: "id",
                        onDelete: ReferentialAction.Cascade);
                });

            migrationBuilder.CreateTable(
                name: "grade_appeals",
                columns: table => new
                {
                    id = table.Column<Guid>(type: "uniqueidentifier", nullable: false),
                    enrollment_id = table.Column<Guid>(type: "uniqueidentifier", nullable: false),
                    reason = table.Column<string>(type: "nvarchar(1000)", maxLength: 1000, nullable: false),
                    status = table.Column<string>(type: "varchar(20)", nullable: false),
                    old_exam_score = table.Column<decimal>(type: "decimal(4,2)", precision: 4, scale: 2, nullable: false),
                    new_exam_score = table.Column<decimal>(type: "decimal(4,2)", precision: 4, scale: 2, nullable: true),
                    response = table.Column<string>(type: "nvarchar(1000)", maxLength: 1000, nullable: true),
                    created_at = table.Column<DateTime>(type: "datetime2", nullable: false),
                    resolved_at = table.Column<DateTime>(type: "datetime2", nullable: true),
                    resolved_by = table.Column<Guid>(type: "uniqueidentifier", nullable: true)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_grade_appeals", x => x.id);
                    table.CheckConstraint("chk_appeal_scores", "old_exam_score BETWEEN 0 AND 10 AND (new_exam_score IS NULL OR new_exam_score BETWEEN 0 AND 10)");
                    table.CheckConstraint("chk_appeal_status", "status IN ('PENDING', 'APPROVED', 'REJECTED')");
                    table.ForeignKey(
                        name: "FK_grade_appeals_enrollments_enrollment_id",
                        column: x => x.enrollment_id,
                        principalTable: "enrollments",
                        principalColumn: "id",
                        onDelete: ReferentialAction.Cascade);
                });

            migrationBuilder.CreateTable(
                name: "semesters",
                columns: table => new
                {
                    id = table.Column<Guid>(type: "uniqueidentifier", nullable: false),
                    code = table.Column<string>(type: "varchar(20)", nullable: false),
                    name = table.Column<string>(type: "nvarchar(150)", maxLength: 150, nullable: false),
                    academic_year = table.Column<string>(type: "varchar(20)", nullable: false),
                    term_no = table.Column<int>(type: "int", nullable: false),
                    start_date = table.Column<DateTime>(type: "datetime2", nullable: false),
                    end_date = table.Column<DateTime>(type: "datetime2", nullable: false),
                    is_current = table.Column<bool>(type: "bit", nullable: false),
                    created_at = table.Column<DateTime>(type: "datetime2", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_semesters", x => x.id);
                    table.CheckConstraint("chk_semester_term", "term_no BETWEEN 1 AND 3");
                });

            migrationBuilder.CreateTable(
                name: "attendance_records",
                columns: table => new
                {
                    id = table.Column<Guid>(type: "uniqueidentifier", nullable: false),
                    session_id = table.Column<Guid>(type: "uniqueidentifier", nullable: false),
                    student_id = table.Column<Guid>(type: "uniqueidentifier", nullable: false),
                    status = table.Column<string>(type: "varchar(20)", nullable: false),
                    note = table.Column<string>(type: "nvarchar(255)", maxLength: 255, nullable: true)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_attendance_records", x => x.id);
                    table.CheckConstraint("chk_attendance_status", "status IN ('PRESENT', 'LATE', 'ABSENT', 'EXCUSED')");
                    table.ForeignKey(
                        name: "FK_attendance_records_attendance_sessions_session_id",
                        column: x => x.session_id,
                        principalTable: "attendance_sessions",
                        principalColumn: "id",
                        onDelete: ReferentialAction.Cascade);
                    table.ForeignKey(
                        name: "FK_attendance_records_users_student_id",
                        column: x => x.student_id,
                        principalTable: "users",
                        principalColumn: "id");
                });

            migrationBuilder.CreateIndex(
                name: "IX_courses_course_code_semester_id_section_code",
                table: "courses",
                columns: new[] { "course_code", "semester_id", "section_code" },
                unique: true,
                filter: "[semester_id] IS NOT NULL");

            migrationBuilder.CreateIndex(
                name: "IX_courses_semester_id",
                table: "courses",
                column: "semester_id");

            migrationBuilder.CreateIndex(
                name: "IX_attendance_records_session_id_student_id",
                table: "attendance_records",
                columns: new[] { "session_id", "student_id" },
                unique: true);

            migrationBuilder.CreateIndex(
                name: "IX_attendance_records_student_id",
                table: "attendance_records",
                column: "student_id");

            migrationBuilder.CreateIndex(
                name: "IX_attendance_sessions_course_id_session_date",
                table: "attendance_sessions",
                columns: new[] { "course_id", "session_date" });

            migrationBuilder.CreateIndex(
                name: "IX_exam_schedules_course_id",
                table: "exam_schedules",
                column: "course_id",
                unique: true);

            migrationBuilder.CreateIndex(
                name: "IX_grade_appeals_enrollment_id",
                table: "grade_appeals",
                column: "enrollment_id");

            migrationBuilder.CreateIndex(
                name: "IX_semesters_code",
                table: "semesters",
                column: "code",
                unique: true);

            // Dữ liệu cũ: tạo học kỳ hiện hành theo ngày hiện tại (năm học bắt đầu tháng 8) và gán cho mọi lớp
            migrationBuilder.Sql(@"
IF EXISTS (SELECT 1 FROM courses) AND NOT EXISTS (SELECT 1 FROM semesters)
BEGIN
    DECLARE @today date = CAST(SYSUTCDATETIME() AS date);
    DECLARE @m int = MONTH(@today);
    DECLARE @y int = CASE WHEN @m >= 8 THEN YEAR(@today) ELSE YEAR(@today) - 1 END;
    DECLARE @term int = CASE WHEN @m >= 8 OR @m = 1 THEN 1 WHEN @m BETWEEN 2 AND 5 THEN 2 ELSE 3 END;
    DECLARE @ay varchar(20) = CONCAT(@y, '-', @y + 1);
    DECLARE @id uniqueidentifier = NEWID();
    INSERT INTO semesters (id, code, name, academic_year, term_no, start_date, end_date, is_current, created_at)
    VALUES (@id, CONCAT(@ay, '-', @term),
            CONCAT(N'Học kỳ ', CASE @term WHEN 1 THEN N'I' WHEN 2 THEN N'II' ELSE N'hè' END, N' năm học ', @y, N'–', @y + 1),
            @ay, @term,
            CASE @term WHEN 1 THEN DATEFROMPARTS(@y, 8, 15) WHEN 2 THEN DATEFROMPARTS(@y + 1, 1, 15) ELSE DATEFROMPARTS(@y + 1, 6, 15) END,
            CASE @term WHEN 1 THEN DATEFROMPARTS(@y + 1, 1, 14) WHEN 2 THEN DATEFROMPARTS(@y + 1, 6, 14) ELSE DATEFROMPARTS(@y + 1, 8, 14) END,
            1, SYSUTCDATETIME());
    WITH numbered AS (
        SELECT id, ROW_NUMBER() OVER (PARTITION BY course_code ORDER BY created_at, id) AS n FROM courses)
    UPDATE c SET semester_id = @id, section_code = RIGHT(CONCAT('0', numbered.n), 2)
    FROM courses c JOIN numbered ON numbered.id = c.id;
END");

            migrationBuilder.AddForeignKey(
                name: "FK_courses_semesters_semester_id",
                table: "courses",
                column: "semester_id",
                principalTable: "semesters",
                principalColumn: "id",
                onDelete: ReferentialAction.SetNull);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropForeignKey(
                name: "FK_courses_semesters_semester_id",
                table: "courses");

            migrationBuilder.DropTable(
                name: "attendance_records");

            migrationBuilder.DropTable(
                name: "exam_schedules");

            migrationBuilder.DropTable(
                name: "grade_appeals");

            migrationBuilder.DropTable(
                name: "semesters");

            migrationBuilder.DropTable(
                name: "attendance_sessions");

            migrationBuilder.DropIndex(
                name: "IX_courses_course_code_semester_id_section_code",
                table: "courses");

            migrationBuilder.DropIndex(
                name: "IX_courses_semester_id",
                table: "courses");

            migrationBuilder.DropColumn(
                name: "is_locked",
                table: "final_grades");

            migrationBuilder.DropColumn(
                name: "locked_at",
                table: "final_grades");

            migrationBuilder.DropColumn(
                name: "locked_by",
                table: "final_grades");

            migrationBuilder.DropColumn(
                name: "credits",
                table: "courses");

            migrationBuilder.DropColumn(
                name: "max_students",
                table: "courses");

            migrationBuilder.DropColumn(
                name: "section_code",
                table: "courses");

            migrationBuilder.DropColumn(
                name: "semester_id",
                table: "courses");
        }
    }
}
