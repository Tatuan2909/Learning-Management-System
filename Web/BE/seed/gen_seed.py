# Sinh script seed dữ liệu tầm trung cho lms_db (cần đã chạy migration Phase2Academic).
# python gen_seed.py hashes.json output.sql
# hashes.json: BCrypt của mật khẩu thử nghiệm (mật khẩu = tên đăng nhập); questions/<MÃ HP>.json: ngân hàng câu hỏi 8 tuần.
import json, random, sys, uuid

random.seed(20261211)
NS = uuid.UUID("6f1c2b1e-9a55-4c1e-8f7e-1d3c0b2a4e10")
def gid(*parts): return str(uuid.uuid5(NS, "/".join(str(p) for p in parts)))
def q(s): return "NULL" if s is None else "N'" + str(s).replace("'", "''") + "'"
def a(s): return "NULL" if s is None else "'" + str(s).replace("'", "''") + "'"
def b(v): return "1" if v else "0"
def d(days, hours=0): return f"DATEADD(hour, {int(days*24+hours)}, @now)"
def dt(days, hh=0, mm=0):  # mốc theo ngày, giờ UTC cố định (giờ Việt Nam = UTC + 7)
    return f"DATEADD(minute, {int(days)*1440 + hh*60 + mm}, CAST(CAST(@now AS DATE) AS DATETIME2))"

hashes = json.load(open(sys.argv[1], encoding="utf-8-sig"))
import os
QDIR = os.path.join(os.path.dirname(os.path.abspath(sys.argv[1])), "questions")
out = []
def emit(table, cols, rows):
    for i in range(0, len(rows), 200):
        chunk = rows[i:i+200]
        out.append(f"INSERT INTO dbo.{table} ({', '.join(cols)}) VALUES\n" + ",\n".join("(" + ", ".join(r) + ")" for r in chunk) + ";")

# ---------------------------------------------------------------- Khoa, ngành
DEPTS = [
    ("CNTT", "Khoa Công nghệ Thông tin", "PGS.TS. Trần Văn Hùng", "cntt@lms.edu.vn", "Nhà A1, tầng 3", "Đào tạo kỹ sư và cử nhân các ngành máy tính, phần mềm và an toàn thông tin."),
    ("KT", "Khoa Kinh tế", "TS. Lê Minh Quân", "kinhte@lms.edu.vn", "Nhà B2, tầng 2", "Đào tạo cử nhân quản trị, kế toán, tài chính ngân hàng."),
    ("DTVT", "Khoa Điện tử - Viễn thông", "TS. Vũ Thanh Bình", "dtvt@lms.edu.vn", "Nhà C1, tầng 4", "Đào tạo kỹ sư điện tử, viễn thông, điều khiển và tự động hóa."),
    ("NN", "Khoa Ngoại ngữ", "TS. Đặng Thị Mai", "ngoaingu@lms.edu.vn", "Nhà D1, tầng 2", "Đào tạo cử nhân ngôn ngữ và giảng dạy tiếng Anh cho toàn trường."),
]
MAJORS = [  # code, name, dept, credits, years
    ("KTPM", "Kỹ thuật phần mềm", "CNTT", 150, 4.5),
    ("HTTT", "Hệ thống thông tin", "CNTT", 145, 4.0),
    ("KHMT", "Khoa học máy tính", "CNTT", 150, 4.5),
    ("ATTT", "An toàn thông tin", "CNTT", 150, 4.5),
    ("QTKD", "Quản trị kinh doanh", "KT", 130, 4.0),
    ("KTOAN", "Kế toán", "KT", 130, 4.0),
    ("TCNH", "Tài chính - Ngân hàng", "KT", 130, 4.0),
    ("DTVT", "Kỹ thuật điện tử - viễn thông", "DTVT", 150, 4.5),
    ("TDH", "Kỹ thuật điều khiển và tự động hóa", "DTVT", 150, 4.5),
    ("NNA", "Ngôn ngữ Anh", "NN", 130, 4.0),
]
DEPT_NAME = {c: n for c, n, *_ in DEPTS}
CREDITS = {"INT2210": 4, "INT3306": 4, "INT2211": 3, "INT3401": 3, "BSA2001": 3, "FIN2004": 3,
           "ELT2035": 3, "ELT3144": 3, "ENG2001": 2, "ENG3005": 2}
COHORT_YEAR = 2024
def class_name(major_code, stt=1):  # lớp hành chính: <mã ngành>-K<khóa>-<stt>, thêm lớp sau chỉ cần tăng stt
    return f"{major_code}-K{COHORT_YEAR % 100}-{stt:02d}"

# ---------------------------------------------------------------- Người dùng
TEACHERS = [  # code, name, title, dept, phone, bio
    ("GV001", "Trần Văn Hùng", "PGS.TS.", "CNTT", "0912 401 001", "Giảng dạy cấu trúc dữ liệu, giải thuật và phát triển ứng dụng Web."),
    ("GV002", "Nguyễn Thị Lan", "TS.", "CNTT", "0912 401 002", "Nghiên cứu cơ sở dữ liệu, học máy và hệ thống thông tin."),
    ("GV003", "Lê Minh Quân", "TS.", "KT", "0912 401 003", "Giảng dạy quản trị học và tài chính doanh nghiệp."),
    ("GV004", "Phạm Đức Anh", "ThS.", "DTVT", "0912 401 004", "Giảng dạy xử lý tín hiệu và hệ thống nhúng."),
    ("GV005", "Hoàng Thu Trang", "ThS.", "NN", "0912 401 005", "Giảng dạy tiếng Anh học thuật và kỹ năng thuyết trình."),
]
FAMILY = ["Nguyễn", "Trần", "Lê", "Phạm", "Hoàng", "Vũ", "Đặng", "Bùi", "Đỗ", "Ngô", "Dương", "Lý"]
MIDDLE_M = ["Văn", "Đức", "Minh", "Quang", "Hữu", "Thành", "Công", "Gia"]
MIDDLE_F = ["Thị", "Ngọc", "Thu", "Thanh", "Phương", "Khánh", "Bảo", "Mai"]
GIVEN_M = ["An", "Bình", "Cường", "Dũng", "Hải", "Hiếu", "Huy", "Khang", "Khôi", "Long", "Nam", "Phúc", "Quân", "Sơn", "Thắng", "Tuấn", "Việt", "Vinh"]
GIVEN_F = ["Anh", "Chi", "Dung", "Giang", "Hà", "Hạnh", "Hương", "Lan", "Linh", "Ly", "My", "Ngân", "Nhung", "Oanh", "Quỳnh", "Trang", "Uyên", "Yến"]
used = set()
def make_name(i):
    while True:
        fem = random.random() < 0.5
        n = f"{random.choice(FAMILY)} {random.choice(MIDDLE_F if fem else MIDDLE_M)} {random.choice(GIVEN_F if fem else GIVEN_M)}"
        if n not in used: used.add(n); return n

users, tprof, sprof = [], [], []
ADMIN_ID = gid("user", "admin")
users.append([a(ADMIN_ID), a("admin"), a(hashes["admin"]), q("Quản trị hệ thống"), a("0912 400 000"), "NULL", a("ADMIN"), "1", d(-400), d(-400)])
teacher_id = {}
for code, name, title, dept, phone, bio in TEACHERS:
    uid = gid("user", code); teacher_id[code] = uid
    users.append([a(uid), a(f"{code.lower()}@lms.edu.vn"), a(hashes[code]), q(f"{title} {name}"), a(phone), "NULL", a("TEACHER"), "1", d(-400), d(-400)])
    tprof.append([a(uid), a(code), q(DEPT_NAME[dept]), q(title), q(bio), d(-400)])

students = []  # dict(id, code, name, major, dept)
n = 0
for mcode, mname, dept, *_ in MAJORS:
    for _ in range(4):
        n += 1
        code = f"SV{COHORT_YEAR}{n:03d}"
        uid = gid("user", code)
        name = make_name(n)
        students.append(dict(id=uid, code=code, name=name, major=mcode, dept=dept))
        users.append([a(uid), a(f"{code.lower()}@lms.edu.vn"), a(hashes[code]), q(name), a(f"09{random.randint(10,99)} {random.randint(100,999)} {random.randint(100,999)}"), "NULL", a("STUDENT"), "1", d(-420), d(-420)])
        sprof.append([a(uid), a(code), q(class_name(mcode)), str(COHORT_YEAR), q(mname), d(-420)])

# ---------------------------------------------------------------- Học phần
# Mỗi học phần: 4 tuần (chủ đề) và 8 câu hỏi (4 câu cho quiz tuần 1, 4 câu cho quiz tuần 3).
# Câu hỏi: (nội dung, [đáp án đúng, sai, sai, sai], giải thích)
COURSES = [
 dict(code="INT2210", title="Cấu trúc dữ liệu và giải thuật", teacher="GV001", dept="CNTT", finished=True, weights=(10,30,60),
  desc="Các cấu trúc dữ liệu cơ bản, đánh giá độ phức tạp và các giải thuật sắp xếp, tìm kiếm, đồ thị.",
  weeks=["Độ phức tạp thuật toán", "Danh sách liên kết, ngăn xếp, hàng đợi", "Cây nhị phân tìm kiếm", "Đồ thị và tìm đường đi"],
  qs=[("Độ phức tạp của tìm kiếm nhị phân trên mảng đã sắp xếp là gì?", ["O(log n)", "O(n)", "O(n log n)", "O(1)"], "Mỗi bước loại bỏ một nửa số phần tử."),
      ("Cấu trúc nào hoạt động theo nguyên tắc LIFO?", ["Ngăn xếp (stack)", "Hàng đợi (queue)", "Danh sách liên kết đôi", "Bảng băm"], "Phần tử vào sau cùng được lấy ra trước."),
      ("Thêm một phần tử vào đầu danh sách liên kết đơn tốn bao nhiêu thời gian?", ["O(1)", "O(n)", "O(log n)", "O(n²)"], "Chỉ cần đổi con trỏ head."),
      ("Sắp xếp nhanh (quicksort) có độ phức tạp trường hợp xấu nhất là?", ["O(n²)", "O(n log n)", "O(n)", "O(log n)"], "Khi chốt luôn là phần tử lớn nhất hoặc nhỏ nhất."),
      ("Duyệt cây nhị phân tìm kiếm theo thứ tự giữa (in-order) cho kết quả thế nào?", ["Các khóa tăng dần", "Các khóa giảm dần", "Theo từng mức", "Ngẫu nhiên"], "Trái - gốc - phải cho dãy tăng dần."),
      ("Giải thuật Dijkstra không áp dụng đúng khi đồ thị có đặc điểm nào?", ["Có cạnh trọng số âm", "Có chu trình", "Là đồ thị vô hướng", "Có nhiều thành phần liên thông"], "Dijkstra giả định trọng số không âm."),
      ("BFS trên đồ thị dùng cấu trúc dữ liệu phụ trợ nào?", ["Hàng đợi", "Ngăn xếp", "Cây heap", "Bảng băm"], "BFS duyệt theo từng lớp nên dùng hàng đợi."),
      ("Chiều cao của cây nhị phân cân bằng có n nút xấp xỉ bằng?", ["log₂ n", "n", "n/2", "√n"], "Cây cân bằng có chiều cao logarit.")]),
 dict(code="INT3306", title="Phát triển ứng dụng Web", teacher="GV001", dept="CNTT", finished=False, weights=(10,30,60),
  desc="Xây dựng ứng dụng Web nhiều tầng với React ở phía giao diện và ASP.NET Core Web API ở phía máy chủ.",
  weeks=["HTTP và kiến trúc RESTful", "React: component và state", "ASP.NET Core Web API", "Xác thực JWT và triển khai"],
  qs=[("Phương thức HTTP nào dùng để tạo mới tài nguyên theo chuẩn REST?", ["POST", "GET", "DELETE", "HEAD"], "POST tạo mới, PUT/PATCH cập nhật."),
      ("Mã trạng thái nào báo tài nguyên vừa được tạo thành công?", ["201 Created", "200 OK", "204 No Content", "302 Found"], "201 kèm header Location của tài nguyên mới."),
      ("Hook nào dùng để khai báo state trong function component của React?", ["useState", "useEffect", "useRef", "useMemo"], "useState trả về giá trị và hàm cập nhật."),
      ("Thuộc tính key trong danh sách React dùng để làm gì?", ["Giúp React nhận biết phần tử nào thay đổi", "Đặt id cho thẻ HTML", "Sắp xếp danh sách", "Bắt sự kiện click"], "Key giúp quá trình so khớp Virtual DOM."),
      ("Trong ASP.NET Core, đăng ký dịch vụ vào DI container thực hiện ở đâu?", ["builder.Services trong Program.cs", "appsettings.json", "Controller", "wwwroot"], "Các dịch vụ được thêm qua builder.Services."),
      ("JWT gồm mấy phần phân cách bằng dấu chấm?", ["3", "2", "4", "5"], "Header.Payload.Signature."),
      ("Mã 403 Forbidden nghĩa là gì?", ["Đã xác thực nhưng không đủ quyền", "Chưa đăng nhập", "Không tìm thấy tài nguyên", "Lỗi máy chủ"], "401 là chưa xác thực, 403 là thiếu quyền."),
      ("CORS do thành phần nào kiểm tra?", ["Trình duyệt", "Cơ sở dữ liệu", "Hệ điều hành máy chủ", "Router mạng"], "Trình duyệt chặn phản hồi khác nguồn nếu thiếu header CORS.")]),
 dict(code="INT2211", title="Cơ sở dữ liệu", teacher="GV002", dept="CNTT", finished=False, weights=(10,30,60),
  desc="Mô hình quan hệ, thiết kế lược đồ, chuẩn hóa và truy vấn SQL trên hệ quản trị SQL Server.",
  weeks=["Mô hình thực thể - liên kết", "Đại số quan hệ và SQL cơ bản", "Chuẩn hóa dữ liệu", "Chỉ mục và giao tác"],
  qs=[("Khóa ngoại đảm bảo tính chất nào của dữ liệu?", ["Toàn vẹn tham chiếu", "Tính duy nhất của bản ghi", "Tốc độ truy vấn", "Mã hóa dữ liệu"], "Giá trị khóa ngoại phải tồn tại ở bảng được tham chiếu."),
      ("Quan hệ nhiều - nhiều được cài đặt bằng cách nào?", ["Thêm bảng trung gian", "Thêm cột mảng", "Gộp hai bảng", "Dùng khóa chính kép trên một bảng"], "Bảng trung gian chứa hai khóa ngoại."),
      ("Câu lệnh nào lọc nhóm sau khi GROUP BY?", ["HAVING", "WHERE", "ORDER BY", "DISTINCT"], "WHERE lọc dòng, HAVING lọc nhóm."),
      ("Phép JOIN nào giữ lại mọi dòng của bảng bên trái?", ["LEFT JOIN", "INNER JOIN", "CROSS JOIN", "SELF JOIN"], "Dòng không khớp nhận NULL ở bảng phải."),
      ("Lược đồ ở dạng chuẩn 3 (3NF) loại bỏ loại phụ thuộc nào?", ["Phụ thuộc bắc cầu vào khóa", "Mọi phụ thuộc hàm", "Thuộc tính đa trị", "Khóa ngoại"], "3NF yêu cầu không có phụ thuộc bắc cầu."),
      ("Chỉ mục (index) chủ yếu giúp tăng tốc thao tác nào?", ["Tìm kiếm và lọc dữ liệu", "Chèn dữ liệu", "Sao lưu", "Phân quyền"], "Index dùng cây B-Tree để tìm nhanh."),
      ("Chữ I trong ACID là gì?", ["Isolation - tính cô lập", "Integrity - toàn vẹn", "Index - chỉ mục", "Identity - định danh"], "Các giao tác đồng thời không ảnh hưởng lẫn nhau."),
      ("Lệnh nào hủy toàn bộ thay đổi của giao tác đang mở?", ["ROLLBACK", "COMMIT", "SAVE", "TRUNCATE"], "ROLLBACK đưa dữ liệu về trước giao tác.")]),
 dict(code="INT3401", title="Trí tuệ nhân tạo", teacher="GV002", dept="CNTT", finished=False, weights=(10,40,50), enroll_pw="AI2026",
  desc="Tìm kiếm trong không gian trạng thái, biểu diễn tri thức và nhập môn học máy có giám sát.",
  weeks=["Tác tử và tìm kiếm mù", "Tìm kiếm heuristic A*", "Hồi quy tuyến tính", "Phân lớp và đánh giá mô hình"],
  qs=[("Tìm kiếm theo chiều rộng (BFS) có tính chất nào khi mọi bước có chi phí bằng nhau?", ["Tìm được lời giải ngắn nhất", "Luôn dùng ít bộ nhớ nhất", "Không bao giờ dừng", "Chỉ dùng cho cây nhị phân"], "BFS mở rộng theo từng mức độ sâu."),
      ("Hàm heuristic của A* cần tính chất gì để đảm bảo tối ưu?", ["Chấp nhận được (không đánh giá quá cao)", "Luôn bằng 0", "Đánh giá quá cao chi phí", "Ngẫu nhiên"], "Heuristic chấp nhận được thì A* tìm lời giải tối ưu."),
      ("Trong A*, f(n) được tính thế nào?", ["g(n) + h(n)", "g(n) × h(n)", "h(n) − g(n)", "chỉ h(n)"], "Chi phí đã đi cộng ước lượng còn lại."),
      ("Tác tử hợp lý (rational agent) chọn hành động dựa trên tiêu chí nào?", ["Tối đa hóa độ đo hiệu năng kỳ vọng", "Hành động nhanh nhất", "Hành động ngẫu nhiên", "Hành động lặp lại gần nhất"], "Theo định nghĩa của Russell và Norvig."),
      ("Hồi quy tuyến tính thường tối thiểu hóa hàm mất mát nào?", ["Tổng bình phương sai số", "Entropy chéo", "Hinge loss", "Độ chính xác"], "Phương pháp bình phương tối thiểu."),
      ("Overfitting là hiện tượng gì?", ["Mô hình khớp tốt dữ liệu huấn luyện nhưng kém trên dữ liệu mới", "Mô hình quá đơn giản", "Dữ liệu bị thiếu nhãn", "Tốc độ học quá nhỏ"], "Mô hình học cả nhiễu của tập huấn luyện."),
      ("Độ đo nào phù hợp khi dữ liệu mất cân bằng lớp?", ["F1-score", "Accuracy", "Số epoch", "Learning rate"], "F1 cân bằng precision và recall."),
      ("Tập kiểm định (validation) dùng để làm gì?", ["Chọn siêu tham số", "Huấn luyện trọng số", "Báo cáo kết quả cuối", "Gán nhãn dữ liệu"], "Tập kiểm thử chỉ dùng một lần ở cuối.")]),
 dict(code="BSA2001", title="Quản trị học", teacher="GV003", dept="KT", finished=True, weights=(10,30,60),
  desc="Các chức năng hoạch định, tổ chức, lãnh đạo và kiểm soát trong doanh nghiệp.",
  weeks=["Tổng quan về quản trị", "Hoạch định và ra quyết định", "Cơ cấu tổ chức", "Lãnh đạo và kiểm soát"],
  qs=[("Bốn chức năng cơ bản của quản trị là gì?", ["Hoạch định, tổ chức, lãnh đạo, kiểm soát", "Sản xuất, bán hàng, tài chính, nhân sự", "Lập kế hoạch, kế toán, kiểm toán, báo cáo", "Tuyển dụng, đào tạo, đánh giá, sa thải"], "Theo cách tiếp cận chức năng của Fayol."),
      ("Mục tiêu SMART yêu cầu mục tiêu phải thế nào?", ["Cụ thể, đo lường được, khả thi, liên quan, có thời hạn", "Đơn giản, mới lạ, thú vị", "Ngắn hạn và dễ đạt", "Do cấp dưới tự đặt"], "SMART là năm tiêu chí của một mục tiêu tốt."),
      ("Phân tích SWOT gồm những yếu tố nào?", ["Điểm mạnh, điểm yếu, cơ hội, thách thức", "Doanh thu, chi phí, lợi nhuận, thuế", "Sản phẩm, giá, phân phối, xúc tiến", "Con người, quy trình, công nghệ, dữ liệu"], "S và W bên trong, O và T bên ngoài."),
      ("Kỹ năng nào quan trọng nhất với nhà quản trị cấp cao theo Katz?", ["Kỹ năng tư duy", "Kỹ năng kỹ thuật", "Kỹ năng đánh máy", "Kỹ năng bán hàng"], "Cấp càng cao càng cần tư duy chiến lược."),
      ("Cơ cấu tổ chức ma trận có đặc điểm gì?", ["Nhân viên báo cáo cho hai cấp quản lý", "Chỉ có một cấp quản lý", "Không có phân công công việc", "Chỉ dùng cho doanh nghiệp nhỏ"], "Kết hợp theo chức năng và theo dự án."),
      ("Tầm hạn quản trị là gì?", ["Số nhân viên một nhà quản trị trực tiếp quản lý", "Thời gian làm việc của nhà quản trị", "Ngân sách được giao", "Số cấp trong tổ chức"], "Còn gọi là tầm kiểm soát."),
      ("Theo Maslow, nhu cầu ở bậc cao nhất là gì?", ["Tự thể hiện bản thân", "Sinh lý", "An toàn", "Được tôn trọng"], "Tháp nhu cầu có năm bậc."),
      ("Kiểm soát lường trước (feedforward) diễn ra khi nào?", ["Trước khi hoạt động bắt đầu", "Trong khi hoạt động diễn ra", "Sau khi hoạt động kết thúc", "Chỉ khi có sự cố"], "Nhằm ngăn sai lệch từ đầu vào.")]),
 dict(code="FIN2004", title="Tài chính doanh nghiệp", teacher="GV003", dept="KT", finished=False, weights=(10,30,60),
  desc="Giá trị thời gian của tiền, thẩm định dự án đầu tư, chi phí vốn và cấu trúc vốn.",
  weeks=["Giá trị thời gian của tiền", "Phân tích báo cáo tài chính", "Thẩm định dự án NPV, IRR", "Chi phí vốn và cấu trúc vốn"],
  qs=[("Giá trị hiện tại của 110 triệu nhận sau 1 năm với lãi suất 10% là bao nhiêu?", ["100 triệu", "99 triệu", "110 triệu", "121 triệu"], "PV = 110 / 1,1 = 100."),
      ("Lãi kép khác lãi đơn ở điểm nào?", ["Tiền lãi được nhập vào gốc để tính kỳ sau", "Lãi suất cao hơn", "Chỉ áp dụng cho khoản vay", "Không phụ thuộc thời gian"], "Lãi sinh lãi."),
      ("Hệ số thanh toán hiện hành được tính thế nào?", ["Tài sản ngắn hạn / Nợ ngắn hạn", "Tổng nợ / Vốn chủ", "Lợi nhuận / Doanh thu", "Doanh thu / Tổng tài sản"], "Đo khả năng trả nợ ngắn hạn."),
      ("ROE đo lường điều gì?", ["Lợi nhuận trên vốn chủ sở hữu", "Lợi nhuận trên tổng tài sản", "Vòng quay hàng tồn kho", "Tỷ lệ nợ"], "Return on Equity."),
      ("Dự án nên được chấp nhận khi NPV thế nào?", ["Lớn hơn 0", "Nhỏ hơn 0", "Bằng lãi suất", "Lớn hơn IRR"], "NPV dương nghĩa là tạo thêm giá trị."),
      ("IRR là gì?", ["Lãi suất làm NPV bằng 0", "Lãi suất ngân hàng", "Tỷ lệ lạm phát", "Thời gian hoàn vốn"], "Internal Rate of Return."),
      ("WACC là chi phí gì?", ["Chi phí vốn bình quân gia quyền", "Chi phí nhân công", "Chi phí cố định", "Chi phí cơ hội của tiền mặt"], "Bình quân chi phí nợ và vốn chủ theo tỷ trọng."),
      ("Lá chắn thuế từ nợ vay làm thay đổi chi phí nợ sau thuế thế nào?", ["Giảm xuống", "Tăng lên", "Không đổi", "Bằng không"], "Chi phí nợ sau thuế = rd × (1 − t).")]),
 dict(code="ELT2035", title="Tín hiệu và hệ thống", teacher="GV004", dept="DTVT", finished=True, weights=(10,30,60),
  desc="Biểu diễn tín hiệu liên tục và rời rạc, hệ tuyến tính bất biến, biến đổi Fourier và Laplace.",
  weeks=["Phân loại tín hiệu", "Hệ tuyến tính bất biến và tích chập", "Chuỗi và biến đổi Fourier", "Biến đổi Laplace và Z"],
  qs=[("Hệ tuyến tính bất biến (LTI) được đặc trưng hoàn toàn bởi gì?", ["Đáp ứng xung", "Biên độ đầu vào", "Tần số lấy mẫu", "Công suất tín hiệu"], "Đầu ra là tích chập đầu vào với đáp ứng xung."),
      ("Tín hiệu tuần hoàn là tín hiệu thế nào?", ["Lặp lại sau một chu kỳ T", "Có năng lượng hữu hạn", "Chỉ tồn tại khi t > 0", "Luôn dương"], "x(t) = x(t + T) với mọi t."),
      ("Tích chập trong miền thời gian tương ứng phép toán nào trong miền tần số?", ["Phép nhân", "Phép cộng", "Phép đạo hàm", "Phép chia"], "Tính chất tích chập của biến đổi Fourier."),
      ("Hệ nhân quả là hệ có đặc điểm gì?", ["Đầu ra chỉ phụ thuộc đầu vào hiện tại và quá khứ", "Đầu ra phụ thuộc đầu vào tương lai", "Không có bộ nhớ", "Luôn ổn định"], "Hệ vật lý thực đều nhân quả."),
      ("Theo định lý lấy mẫu Nyquist, tần số lấy mẫu tối thiểu là bao nhiêu?", ["Gấp đôi tần số lớn nhất của tín hiệu", "Bằng tần số lớn nhất", "Một nửa tần số lớn nhất", "Gấp mười tần số lớn nhất"], "fs ≥ 2·fmax để tránh chồng phổ."),
      ("Phổ của tín hiệu sin tần số f0 gồm gì?", ["Hai vạch tại ±f0", "Một dải liên tục", "Vạch tại tần số 0", "Vô số vạch hài"], "Sin là tổng hai hàm mũ phức."),
      ("Hệ LTI ổn định BIBO khi nào?", ["Đáp ứng xung khả tích tuyệt đối", "Đáp ứng xung tuần hoàn", "Đầu vào bằng 0", "Hệ có hồi tiếp"], "Tổng/tích phân |h| hữu hạn."),
      ("Biến đổi Z được dùng chủ yếu cho loại tín hiệu nào?", ["Tín hiệu rời rạc", "Tín hiệu liên tục", "Tín hiệu ngẫu nhiên liên tục", "Tín hiệu quang"], "Biến đổi Z là bản rời rạc của Laplace.")]),
 dict(code="ELT3144", title="Vi xử lý và vi điều khiển", teacher="GV004", dept="DTVT", finished=False, weights=(10,40,50),
  desc="Kiến trúc vi xử lý, lập trình vi điều khiển ARM Cortex-M, ngắt, bộ định thời và giao tiếp ngoại vi.",
  weeks=["Kiến trúc vi xử lý", "GPIO và lập trình nhúng C", "Ngắt và bộ định thời", "Giao tiếp UART, SPI, I2C"],
  qs=[("Thanh ghi PC (Program Counter) chứa gì?", ["Địa chỉ lệnh tiếp theo", "Kết quả phép tính", "Địa chỉ ngăn xếp", "Cờ trạng thái"], "PC trỏ tới lệnh kế tiếp cần nạp."),
      ("Kiến trúc Harvard khác Von Neumann ở điểm nào?", ["Bộ nhớ lệnh và dữ liệu tách riêng", "Không có ALU", "Chỉ dùng 8 bit", "Không có bộ nhớ đệm"], "Hai bus riêng cho lệnh và dữ liệu."),
      ("Từ khóa volatile trong C nhúng dùng khi nào?", ["Biến có thể bị thay đổi ngoài luồng chương trình", "Biến hằng số", "Biến cục bộ", "Biến chỉ đọc trong ROM"], "Ngăn trình biên dịch tối ưu bỏ việc đọc lại."),
      ("Điện trở kéo lên (pull-up) có tác dụng gì với chân GPIO đầu vào?", ["Giữ mức logic 1 khi không có tín hiệu", "Tăng dòng ra", "Giảm điện áp nguồn", "Chống nhiễu tần số cao"], "Tránh trạng thái thả nổi."),
      ("Trình phục vụ ngắt (ISR) nên được viết thế nào?", ["Ngắn gọn, xử lý nhanh", "Có vòng lặp chờ dài", "Gọi printf nhiều lần", "Tắt mọi ngắt vĩnh viễn"], "ISR dài làm trễ các ngắt khác."),
      ("Bộ định thời ở chế độ PWM thường dùng để làm gì?", ["Điều khiển tốc độ động cơ, độ sáng LED", "Lưu dữ liệu", "Giải mã lệnh", "Kết nối mạng"], "Thay đổi độ rộng xung để điều chỉnh công suất."),
      ("Giao tiếp I2C dùng mấy dây tín hiệu?", ["2 (SDA và SCL)", "1", "4", "8"], "Dữ liệu và xung nhịp dùng chung bus."),
      ("UART truyền dữ liệu theo kiểu nào?", ["Nối tiếp không đồng bộ", "Song song đồng bộ", "Nối tiếp đồng bộ có xung nhịp", "Không dây"], "Hai bên thống nhất tốc độ baud.")]),
 dict(code="ENG2001", title="Tiếng Anh học thuật 1", teacher="GV005", dept="NN", finished=True, weights=(20,30,50),
  desc="Kỹ năng đọc hiểu, viết đoạn văn và nghe giảng bằng tiếng Anh trong môi trường đại học.",
  weeks=["Academic vocabulary", "Paragraph structure", "Reading for main ideas", "Note-taking in lectures"],
  qs=[("Which sentence usually states the main idea of an academic paragraph?", ["The topic sentence", "The concluding sentence", "The first example", "The citation"], "Topic sentences open the paragraph."),
      ("Choose the most formal word: \"get\" ->", ["obtain", "grab", "pick up", "snag"], "Academic writing prefers formal verbs."),
      ("Skimming a text means…", ["Reading quickly for the general idea", "Reading every word carefully", "Looking for a specific number", "Translating each sentence"], "Scanning is for specific details."),
      ("Which connector shows contrast?", ["However", "Furthermore", "Therefore", "For example"], "However introduces an opposite idea."),
      ("A supporting sentence should…", ["Give evidence or examples for the main idea", "Introduce a new topic", "Repeat the title", "Ask a question to the reader"], "Support develops the topic sentence."),
      ("The abbreviation \"e.g.\" means…", ["for example", "that is", "and so on", "compare"], "From Latin exempli gratia."),
      ("When taking lecture notes you should mainly write…", ["Key words and main points", "Every word the lecturer says", "Only the date", "Questions for friends"], "Notes capture structure, not transcripts."),
      ("Which is an example of plagiarism?", ["Copying a paragraph without citing the source", "Quoting with a reference", "Summarising with a citation", "Using your own data"], "Always credit the original author.")]),
 dict(code="ENG3005", title="Kỹ năng thuyết trình tiếng Anh", teacher="GV005", dept="NN", finished=False, weights=(20,30,50),
  desc="Chuẩn bị, cấu trúc và trình bày bài thuyết trình tiếng Anh, sử dụng slide và trả lời câu hỏi.",
  weeks=["Planning a presentation", "Signposting language", "Visual aids and slides", "Handling Q&A"],
  qs=[("What should the introduction of a presentation include?", ["The topic and an outline of the talk", "All detailed data", "Only a joke", "The final conclusion"], "Tell the audience where you are going."),
      ("\"Let's move on to the next point\" is an example of…", ["Signposting", "Summarising", "Hedging", "Questioning"], "Signposts guide the audience."),
      ("How many key messages should a short talk usually focus on?", ["About three", "Fifteen", "One hundred", "None"], "The rule of three keeps talks memorable."),
      ("Good slides usually contain…", ["Short phrases and clear visuals", "Full paragraphs of text", "Many animations on every line", "Small 8pt fonts"], "Slides support, they do not replace the speaker."),
      ("If you do not know the answer to a question, you should…", ["Admit it and offer to follow up", "Ignore the question", "Change the topic", "End the talk"], "Honesty keeps credibility."),
      ("Maintaining eye contact helps to…", ["Engage the audience", "Read the slides", "Speak faster", "Avoid questions"], "Eye contact builds connection."),
      ("A strong conclusion should…", ["Summarise the main points and give a final message", "Introduce new data", "Apologise for the talk", "Repeat the title only"], "End with a clear takeaway."),
      ("Which phrase is best for inviting questions?", ["I'd be happy to take any questions", "That's all, bye", "No questions please", "Are we finished?"], "Polite and open.")]),
]

# Ghi danh: ngành -> học phần
ENROLL = {
    "KTPM": ["INT2210", "INT3306", "INT2211"], "HTTT": ["INT2210", "INT3306", "INT2211"],
    "KHMT": ["INT2210", "INT2211", "INT3401"], "ATTT": ["INT2210", "INT3306", "INT3401"],
    "QTKD": ["BSA2001", "FIN2004"], "KTOAN": ["BSA2001", "FIN2004"], "TCNH": ["BSA2001", "FIN2004"],
    "DTVT": ["ELT2035", "ELT3144"], "TDH": ["ELT2035", "ELT3144"],
    "NNA": ["ENG3005"],
}
for k in ENROLL: ENROLL[k].append("ENG2001")

# Mốc thời gian (so với hiện tại, đơn vị ngày): học kỳ trước đã kết thúc, học kỳ này đang ở tuần thứ 10
PREV_START, CUR_START = -250, -70

# Học kỳ: HK II 2025-2026 chứa các lớp đã kết thúc, HK I 2026-2027 là học kỳ hiện hành
SEMESTERS = [
    dict(key="prev", code="2025-2026-2", name="Học kỳ II năm học 2025–2026", year="2025-2026", term=2, start=PREV_START - 14, end=PREV_START + 125, current=False),
    dict(key="cur", code="2026-2027-1", name="Học kỳ I năm học 2026–2027", year="2026-2027", term=1, start=CUR_START - 14, end=CUR_START + 125, current=True),
]
for sem in SEMESTERS: sem["id"] = gid("semester", sem["code"])
SEM = {sem["key"]: sem for sem in SEMESTERS}

for c in COURSES: c["key"] = c["code"]
# Lớp học lại INT2210 ở học kỳ hiện hành, cho sinh viên bị F (và sinh viên muốn cải thiện điểm)
RETAKE = dict(COURSES[0], key="INT2210-HL", finished=False, retake=True, max_students=30,
              desc="Lớp học lại / cải thiện điểm học phần Cấu trúc dữ liệu và giải thuật, học kỳ I năm học 2026–2027.")
COURSES.append(RETAKE)

rows = dict((t, []) for t in ["semesters", "attendance_sessions", "attendance_records", "exam_schedules", "grade_appeals",
                              "departments", "majors", "courses", "course_sections", "lessons", "assignments", "quizzes", "quiz_questions", "quiz_options",
                              "question_banks", "question_bank_options", "enrollments", "lesson_progress", "submissions", "quiz_attempts", "quiz_attempt_answers",
                              "final_grades", "announcements", "announcement_comments", "notifications"])

for code, name, dean, email, office, desc in DEPTS:
    rows["departments"].append([a(gid("dept", code)), a(code), q(name), q(dean), a(email), a(f"024 3754 {random.randint(1000,9999)}"), q(office), q(desc), d(-900)])
for code, name, dept, credits, years in MAJORS:
    rows["majors"].append([a(gid("major", code)), a(gid("dept", dept)), a(code), q(name), q("Đại học chính quy"), str(credits), str(years), q(f"Chương trình {name.lower()} thuộc {DEPT_NAME[dept].lower()}."), d(-900)])

for sem in SEMESTERS:
    rows["semesters"].append([a(sem["id"]), a(sem["code"]), q(sem["name"]), a(sem["year"]), str(sem["term"]), dt(sem["start"]), dt(sem["end"], 16, 59), b(sem["current"]), d(sem["start"] - 30)])

course_by_code = {}
for c in COURSES:
    cid = gid("course", c["key"]); c["id"] = cid
    if not c.get("retake"): course_by_code[c["code"]] = c
    start = PREV_START if c["finished"] else CUR_START
    c["start"] = start
    wa, ws, we = c["weights"]
    rows["courses"].append([a(cid), a(c["code"]), q(c["title"]), q(c["desc"]), "NULL", q(DEPT_NAME[c["dept"]]), a(teacher_id[c["teacher"]]), a("/uploads/documents/de-cuong.pdf"),
                            a(c.get("enroll_pw")), "NULL", "1", f"{wa}.00", f"{ws}.00", f"{we}.00", d(start - 20), d(start - 20),
                            a(SEM["prev" if c["finished"] else "cur"]["id"]), str(CREDITS[c["code"]]), a("01"), str(c["max_students"]) if c.get("max_students") else "NULL"])
    # 8 buổi điểm danh, mỗi tuần một buổi, 07:30 giờ Việt Nam
    c["sessions"] = []
    for w in range(1, 9):
        ssid = gid("att-session", c["key"], w)
        rows["attendance_sessions"].append([a(ssid), a(cid), dt(start + (w - 1) * 7 + 1, 0, 30), str(w), q(f"Buổi {w}"), a(teacher_id[c["teacher"]]), d(start + (w - 1) * 7 + 1, 2)])
        c["sessions"].append(ssid)
    lessons = []  # (id, kind, week)
    order = 0
    def add_section(key, title, idx):
        sid = gid("section", c["key"], key)
        rows["course_sections"].append([a(sid), a(cid), q(title), str(idx), "0", "1", d(start - 15)])
        return sid
    def add_lesson(sid, key, title, ctype, subtitle, url, body, week):
        nonlocal_order[0] += 1
        lid = gid("lesson", c["key"], key)
        rows["lessons"].append([a(lid), a(cid), a(sid), q(title), str(nonlocal_order[0]), a(ctype), q(subtitle), a(url), q(body), "0", d(start - 14 + week * 7)])
        lessons.append(dict(id=lid, kind=ctype, week=week, title=title))
        return lid
    nonlocal_order = [0]
    s0 = add_section("intro", "Giới thiệu môn học", 1)
    add_lesson(s0, "overview", f"Tổng quan học phần {c['title']}", "OVERVIEW", "TỔNG QUAN", None,
               f"# {c['title']}\n\n{c['desc']}\n\n**Đánh giá:** chuyên cần {wa}%, bài tập {ws}%, thi cuối kỳ {we}%.", 0)
    add_lesson(s0, "syllabus", "Đề cương chi tiết học phần", "PDF", "PDF", "/uploads/documents/de-cuong.pdf", None, 0)
    c["quizzes"], c["assignments"] = [], []
    bank = json.load(open(f"{QDIR}/{c['code']}.json", encoding="utf-8"))["weeks"]
    c["weeks"] = [w["topic"] for w in bank]
    for w, topic in enumerate(c["weeks"], start=1):
        wq = bank[w - 1]["questions"]
        sid = add_section(f"w{w}", f"Tuần {w}: {topic}", w + 1)
        add_lesson(sid, f"w{w}-lecture", f"Bài giảng tuần {w}: {topic}", "TEXT", "BÀI GIẢNG", None,
                   f"## {topic}\n\nNội dung trọng tâm của tuần {w}. Sinh viên đọc tài liệu đi kèm trước buổi học và ghi lại các câu hỏi để trao đổi trên lớp.", w)
        add_lesson(sid, f"w{w}-doc", f"Tài liệu tuần {w}: {topic}", "PDF", "PDF", "/uploads/documents/week1.pdf", None, w)
        # ngân hàng câu hỏi của tuần (giảng viên dùng để ra đề)
        for qi, item in enumerate(wq, start=1):
            bid = gid("qb", c["key"], w, qi)
            rows["question_banks"].append([a(bid), a(cid), a(c["code"]), str(w), q(topic), q(item["text"]), a(item["type"]), "1.00", q(item["explanation"]), d(start - 20)])
            for oi, otext in enumerate(item["options"]):
                ok = oi in item["correct"]
                rows["question_bank_options"].append([a(gid("qbo", c["key"], w, qi, oi)), a(bid), q(otext), b(ok), q(item["explanation"] if ok else None), str(oi + 1)])
        # bài trắc nghiệm tuần: 15-20 câu rút từ ngân hàng tuần đó, mỗi câu 1 điểm, quy về thang 10
        n = random.randint(15, min(20, len(wq)))
        picked = sorted(random.sample(range(len(wq)), n))
        lid = add_lesson(sid, f"w{w}-quiz", f"Trắc nghiệm tuần {w}: {topic}", "QUIZ", "TRẮC NGHIỆM", None, None, w)
        qid = gid("quiz", c["key"], w)
        limit = n + 5
        rows["quizzes"].append([a(qid), a(lid), q(f"Trắc nghiệm tuần {w}: {topic}"), q(f"{n} câu, làm trong {limit} phút. Cần đạt từ 5/10 điểm để hoàn thành bài học."),
                                "NULL", "5.00", "10.00", str(limit), "3", "1", d(start - 14 + w * 7)])
        qlist = []
        for order_i, src in enumerate(picked, start=1):
            item = wq[src]
            qqid = gid("qq", c["key"], w, src)
            rows["quiz_questions"].append([a(qqid), a(qid), q(item["text"]), a(item["type"]), "1.00", str(order_i), q(item["explanation"]), d(start - 14 + w * 7)])
            idxs = list(range(len(item["options"])))
            if item["type"] != "TRUE_FALSE": random.shuffle(idxs)
            optids = []
            for orig in idxs:
                ok = orig in item["correct"]
                oid = gid("qo", c["key"], w, src, orig)
                rows["quiz_options"].append([a(oid), a(qqid), q(item["options"][orig]), b(ok), q(item["explanation"] if ok else None)])
                optids.append((oid, ok))
            qlist.append((qqid, optids))
        c["quizzes"].append(dict(id=qid, lesson=lid, questions=qlist, week=w))
        if w in (2, 4, 6, 8):
            lid = add_lesson(sid, f"w{w}-practice", f"Bài tập tuần {w}: {topic}", "PRACTICE", "THỰC HÀNH", None,
                             f"Hoàn thành bài tập về {topic.lower()} và nộp file báo cáo (PDF hoặc ZIP) hoặc đường dẫn Git.", w)
            aid = gid("assignment", c["key"], w)
            due = start + w * 7 + 6 if c["finished"] or w < 8 else 10   # bài tuần 8 học kỳ này: còn 10 ngày
            rows["assignments"].append([a(aid), a(cid), a(lid), q(f"Bài tập tuần {w}: {topic}"),
                                        q(f"Thực hiện các yêu cầu trong tài liệu tuần {w} về {topic.lower()}. Nộp báo cáo kèm mã nguồn hoặc minh chứng."),
                                        "NULL", d(due, 16), "10.00", "1", a(".zip,.rar,.7z,.pdf,.docx"), d(start - 14 + w * 7)])
            c["assignments"].append(dict(id=aid, lesson=lid, week=w, due=due))
    c["lessons"] = lessons

# ---------------------------------------------------------------- Ghi danh, tiến độ, bài nộp, trắc nghiệm, điểm
FEEDBACK_GOOD = ["Bài làm đầy đủ, trình bày rõ ràng.", "Đúng yêu cầu, cần chú thích mã nguồn kỹ hơn.", "Lập luận tốt, báo cáo gọn.", "Hoàn thành tốt, chú ý đặt tên biến nhất quán."]
FEEDBACK_MID = ["Còn thiếu phần kiểm thử.", "Cần giải thích rõ hơn các bước làm.", "Một số kết quả chưa chính xác, xem lại phần 2."]

def letter(total):
    for mn, l in [(9.0, "A+"), (8.5, "A"), (8.0, "B+"), (7.0, "B"), (6.5, "C+"), (5.5, "C"), (5.0, "D+"), (4.0, "D")]:
        if total >= mn: return l
    return "F"

def take_quiz(c, quiz, stu, ability, when_day, attempt_no, must_pass):
    aid = gid("attempt", quiz["id"], stu["id"], attempt_no)
    total = len(quiz["questions"])
    while True:
        earned, answers = 0, []
        for qqid, optids in quiz["questions"]:
            correct = random.random() < ability
            if correct:
                chosen = [o for o in optids if o[1]]
            else:
                chosen = [random.choice([o for o in optids if not o[1]])]
            earned += 1 if correct else 0
            for o in chosen:
                answers.append([a(gid("ans", aid, qqid, o[0])), a(aid), a(qqid), a(o[0]), b(correct), "1.00" if correct else "0.00"])
        score = round(earned / total * 10, 2)
        if not must_pass or score >= 5: break
    passed = score >= 5
    rows["quiz_attempts"].append([a(aid), a(quiz["id"]), a(stu["id"]), str(attempt_no), f"{score:.2f}", b(passed), d(when_day, -0.3), d(when_day)])
    rows["quiz_attempt_answers"].extend(answers)
    return passed

pending_grading = 0
final_grades = []   # điểm tổng kết, xuất sau khi xử lý phúc khảo

def take_attendance(c, stu, eid, ability, status):
    """Điểm danh 8 buổi; trả về điểm chuyên cần như GradeCalculator.AttendanceFromRecords."""
    present = late = excused = 0
    p_absent = 0.02 + 0.18 * (1 - ability) + (0.35 if status == "SUSPENDED" else 0)
    for ssid in c["sessions"]:
        r = random.random()
        st = "ABSENT" if r < p_absent else "LATE" if r < p_absent + 0.06 else "EXCUSED" if r < p_absent + 0.09 else "PRESENT"
        note = {"LATE": "Vào lớp muộn 15 phút", "EXCUSED": "Có giấy xin phép"}.get(st)
        rows["attendance_records"].append([a(gid("att", ssid, stu["id"])), a(ssid), a(stu["id"]), a(st), q(note)])
        present += st == "PRESENT"; late += st == "LATE"; excused += st == "EXCUSED"
    return round(min(10, (present + late * 0.5 + excused) / len(c["sessions"]) * 10), 2)

def enroll(stu, c):
    global pending_grading
    ability = stu["ability"]
    ccode = c["code"]
    eid = gid("enroll", c["id"], stu["id"])
    lessons = c["lessons"]
    status = "ACTIVE"
    if c["finished"]:
        done = len(lessons)
    else:
        # học kỳ này: phần lớn đã học tới tuần 6-8
        done = len(lessons) - random.choice([0, 0, 2, 4, 6, 8, 11])
        if stu["code"] == "SV2024012" and c["key"] == "INT3306": status, done = "SUSPENDED", 4
        if stu["code"] == "SV2024023" and c["key"] == "FIN2004": status, done = "DROPPED", 2
    # bài quiz chưa qua thì dừng ở đó (học tuần tự)
    completed = []
    for i, les in enumerate(lessons[:done]):
        day = c["start"] + max(les["week"], 0) * 7 + random.randint(0, 5)
        if les["kind"] == "QUIZ":
            quiz = next(z for z in c["quizzes"] if z["lesson"] == les["id"])
            attempt = 1
            if random.random() < 0.2:  # lần đầu trượt
                if not take_quiz(c, quiz, stu, 0.2, day - 1, attempt, False): attempt += 1
                else: completed.append((les, day)); continue
            take_quiz(c, quiz, stu, ability, day, attempt, True)
        completed.append((les, day))
    if not c["finished"] and done < len(lessons) and lessons[done]["kind"] == "QUIZ" and random.random() < 0.3:
        quiz = next(z for z in c["quizzes"] if z["lesson"] == lessons[done]["id"])
        take_quiz(c, quiz, stu, 0.15, -1, 1, False)   # mới làm thử, chưa đạt
    pct = round(len(completed) / len(lessons) * 100, 2)
    is_completed = c["finished"]
    enr_status = "COMPLETED" if c["finished"] else status
    rows["enrollments"].append([a(eid), a(c["id"]), a(stu["id"]), d(c["start"] - random.randint(3, 10)), f"{pct:.2f}", b(is_completed),
                                d(c["start"] + 105) if is_completed else "NULL", a(enr_status)])
    for les, day in completed:
        rows["lesson_progress"].append([a(gid("lp", eid, les["id"])), a(eid), a(les["id"]), "1", b(les["kind"] == "QUIZ"), d(day), d(day)])
    # bài nộp
    scores = []
    for asg in c["assignments"]:
        if not any(les["id"] == asg["lesson"] for les, _ in completed): continue
        sub_day = asg["due"] - random.uniform(0.2, 4)
        if not c["finished"] and asg["week"] == 8 and random.random() < 0.6: continue  # chưa nộp bài còn hạn
        sid = gid("sub", asg["id"], stu["id"])
        graded = c["finished"] or asg["week"] <= 4 or (asg["week"] == 6 and random.random() < 0.5)
        grade = round(min(10, max(3, random.gauss(5 + ability * 4, 1.0))) * 2) / 2 if graded else None
        late = random.random() < 0.08
        if late: sub_day = asg["due"] + random.uniform(0.2, 2)
        st = "GRADED" if graded else ("LATE" if late else "SUBMITTED")
        if not graded: pending_grading += 1
        fb = (random.choice(FEEDBACK_GOOD) if grade and grade >= 7 else random.choice(FEEDBACK_MID)) if graded else None
        repo = f"https://github.com/{stu['code'].lower()}/{ccode.lower()}-tuan{asg['week']}" if ccode.startswith("INT") else None
        text = f"Em nộp bài tập tuần {asg['week']}. Báo cáo trình bày các bước thực hiện và kết quả."
        rows["submissions"].append([a(sid), a(asg["id"]), a(stu["id"]), q(text), "NULL", a(repo), a(st), f"{grade:.2f}" if grade is not None else "NULL", q(fb),
                                    a(teacher_id[c["teacher"]]) if graded else "NULL", d(sub_day), d(sub_day + 3) if graded else "NULL"])
        if grade is not None: scores.append(grade)
    att = take_attendance(c, stu, eid, ability, status) if status != "DROPPED" else None
    # điểm tổng kết học phần đã kết thúc (bảng điểm đã khóa)
    if c["finished"]:
        ass = round(sum(scores) / len(scores), 2) if scores else 0
        exam = round(min(10, max(1.5, random.gauss(3 + ability * 6, 1.3))) * 4) / 4
        final_grades.append(dict(eid=eid, stu=stu, c=c, att=att, ass=ass, exam=exam))
    return eid


for stu in students:
    stu["ability"] = random.uniform(0.55, 0.95)
    for ccode in ENROLL[stu["major"]]:
        enroll(stu, course_by_code[ccode])

def total_of(g):
    wa, ws, we = g["c"]["weights"]
    return round((g["att"] * wa + g["ass"] * ws + g["exam"] * we) / 100, 2)

# Học lại: sinh viên bị F môn INT2210 ghi danh lớp học lại; thêm một sinh viên điểm thấp học cải thiện
dsa = [g for g in final_grades if g["c"]["code"] == "INT2210"]
for g, ex in zip(sorted(dsa, key=lambda g: g["exam"])[:2], (3.75, 4.5)):   # luôn có sinh viên phải học lại
    g["exam"] = min(g["exam"], ex)
retakers = [g["stu"] for g in dsa if g["exam"] < 5 or total_of(g) < 4]
improvers = sorted((g for g in dsa if g["stu"] not in retakers), key=total_of)[:1]
for stu in retakers + [g["stu"] for g in improvers]:
    enroll(stu, RETAKE)

# Phúc khảo trên các lớp đã kết thúc (ngoài INT2210): một đơn được duyệt, một bị từ chối, một đang chờ
candidates = [g for g in final_grades if g["c"]["code"] != "INT2210"]
near_pass = sorted((g for g in candidates if 4 <= g["exam"] < 5), key=lambda g: -g["exam"]) or sorted(candidates, key=lambda g: g["exam"])
approved = near_pass[0]
rejected = next(g for g in sorted(candidates, key=lambda g: g["exam"]) if g is not approved)
pending = next(g for g in candidates if g["c"]["code"] == "ELT2035" and g is not approved and g is not rejected)
for g, status in [(approved, "APPROVED"), (rejected, "REJECTED"), (pending, "PENDING")]:
    g["appeal"] = status
    old = g["exam"]
    new = min(10, old + 1.0) if status == "APPROVED" else None
    if new is not None: g["exam"] = new
    fin = g["c"]["start"] + 110
    tid = teacher_id[g["c"]["teacher"]]
    reason = {"APPROVED": "Em nghĩ câu 4 phần tự luận bị chấm thiếu, em đã trình bày đủ các bước giải.",
              "REJECTED": "Em xin phúc khảo vì kết quả thấp hơn nhiều so với bài làm của em.",
              "PENDING": "Em đề nghị chấm lại câu 2 và câu 5, em có làm đủ nhưng điểm bằng 0."}[status]
    response = {"APPROVED": "Chấm lại câu 4, cộng 1 điểm vào điểm thi.",
                "REJECTED": "Đã chấm lại toàn bộ bài thi, kết quả giữ nguyên.", "PENDING": None}[status]
    resolved = status != "PENDING"
    rows["grade_appeals"].append([a(gid("appeal", g["eid"])), a(g["eid"]), q(reason), a(status), f"{old:.2f}", f"{new:.2f}" if new is not None else "NULL",
                                  q(response), d(fin + 2), d(fin + 5) if resolved else "NULL", a(tid) if resolved else "NULL"])

for g in final_grades:
    total = total_of(g)
    exam = g["exam"]
    fin = g["c"]["start"] + 110
    tid = teacher_id[g["c"]["teacher"]]
    rows["final_grades"].append([a(gid("fg", g["eid"])), a(g["eid"]), f"{g['att']:.2f}", f"{g['ass']:.2f}", f"{exam:.2f}", f"{total:.2f}",
                                 a("F" if exam < 5 else letter(total)), b(exam >= 5 and total >= 4), d(fin), a(tid), "1", d(fin + 1), a(tid)])

# Lịch thi kết thúc học phần cho các lớp đang học: từ 2 tuần tới, cách nhau 2 ngày, sáng 07:30 hoặc chiều 13:30
ROOMS = ["P.A2-301", "P.A2-302", "P.B1-204", "P.C1-105", "P.D1-401", "P.A2-305", "Phòng máy 3"]
FORMAT = {"INT3306": "PROJECT", "INT2211": "WRITTEN", "INT3401": "MCQ", "FIN2004": "WRITTEN", "ELT3144": "PROJECT", "ENG3005": "ORAL", "INT2210": "WRITTEN"}
NOTE = {"PROJECT": "Nộp báo cáo trước buổi thi, mỗi nhóm trình bày 15 phút.", "ORAL": "Sinh viên bốc thăm chủ đề, chuẩn bị 10 phút.",
        "MCQ": "Thi trắc nghiệm trên máy, không dùng tài liệu.", "WRITTEN": "Được mang một tờ A4 ghi chú viết tay."}
for i, c in enumerate(cc for cc in COURSES if not cc["finished"]):
    fmt = FORMAT[c["code"]]
    rows["exam_schedules"].append([a(gid("exam", c["key"])), a(c["id"]), dt(14 + i * 2, 0 if i % 2 == 0 else 6, 30), str(120 if fmt == "PROJECT" else 90),
                                   q(ROOMS[i % len(ROOMS)]), a(fmt), q(NOTE[fmt]), d(-5)])

# ---------------------------------------------------------------- Thông báo lớp, bình luận, thông báo cá nhân
for c in COURSES:
    tid = teacher_id[c["teacher"]]
    enrolled = [s for s in students if c["code"] in ENROLL[s["major"]]]
    items = [
        (f"Lịch học và hình thức đánh giá {c['code']}", f"Lớp học vào buổi sáng theo thời khóa biểu của phòng đào tạo. Điểm học phần gồm chuyên cần {c['weights'][0]}%, bài tập {c['weights'][1]}%, thi cuối kỳ {c['weights'][2]}%.", True, c["start"] + 1),
        ("Hạn nộp bài tập tuần 8" if not c["finished"] else "Lịch thi cuối kỳ", "Bài tập tuần 8 nộp trên hệ thống trước 16:00 ngày hết hạn, bài nộp muộn bị trừ điểm." if not c["finished"] else "Thi cuối kỳ theo lịch của phòng khảo thí, sinh viên mang thẻ sinh viên khi vào phòng thi.", False, (c["start"] + 60) if c["finished"] else -3),
    ]
    for i, (title, content, pinned, day) in enumerate(items):
        anid = gid("ann", c["key"], i)
        rows["announcements"].append([a(anid), a(c["id"]), a(tid), q(title), q(content), b(pinned), "NULL", d(day), d(day)])
        for j, s in enumerate(random.sample(enrolled, min(2, len(enrolled)))):
            txt = random.choice(["Em đã nắm được, cảm ơn thầy cô.", "Cho em hỏi bài nộp muộn có được chấp nhận không ạ?", "Em xin phép hỏi tài liệu tham khảo thêm ở đâu ạ?"])
            rows["announcement_comments"].append([a(gid("cmt", anid, j)), a(anid), a(s["id"]), q(txt), d(day + 0.5 + j)])
        if not c["finished"] and i == 1:
            for s in enrolled:
                rows["notifications"].append([a(gid("noti", anid, s["id"])), a(s["id"]), q(f"Thông báo mới: {c['code']}"), q(title), a("ANNOUNCEMENT"), b(random.random() < 0.4), a(f"/course/{c['id']}"), d(day)])

for s in students:
    rows["notifications"].append([a(gid("noti-grade", s["id"])), a(s["id"]), q("Đã có điểm tổng kết học kỳ trước"), q("Điểm học phần ENG2001 đã được công bố trong mục Bảng điểm."), a("GRADE"), "1", a("/grades"), d(-60)])
    rows["notifications"].append([a(gid("noti-deadline", s["id"])), a(s["id"]), q("Sắp đến hạn nộp bài tập"), q("Bài tập tuần 8 sẽ hết hạn trong 10 ngày tới."), a("DEADLINE"), "0", a("/my-courses"), d(-1)])
for g in final_grades:
    if g.get("appeal") in ("APPROVED", "REJECTED"):
        rows["notifications"].append([a(gid("noti-appeal", g["eid"])), a(g["stu"]["id"]), q(f"Kết quả phúc khảo {g['c']['code']}"),
                                      q("Đơn phúc khảo được chấp nhận, điểm thi đã cập nhật." if g["appeal"] == "APPROVED" else "Đơn phúc khảo không thay đổi điểm."),
                                      a("GRADE"), "1", a("/grades"), d(g["c"]["start"] + 115)])
for stu in retakers:
    rows["notifications"].append([a(gid("noti-retake", stu["id"])), a(stu["id"]), q("Đã xếp lớp học lại INT2210"),
                                  q("Bạn được ghi danh lớp học lại Cấu trúc dữ liệu và giải thuật, học kỳ I năm học 2026–2027."), a("COURSE"), "1", a("/my-courses"), d(CUR_START - 5)])
for code in teacher_id:
    rows["notifications"].append([a(gid("noti-t", code)), a(teacher_id[code]), q("Có bài nộp mới cần chấm"), q("Sinh viên đã nộp bài tập tuần 6, vào mục Chấm bài để xem."), a("COURSE"), "0", a("/teacher"), d(-2)])
rows["notifications"].append([a(gid("noti-admin")), a(ADMIN_ID), q("Khởi tạo dữ liệu học kỳ"), q("Dữ liệu 4 khoa, 10 ngành, 5 giảng viên và 40 sinh viên đã được nạp."), a("SYSTEM"), "0", a("/admin"), d(0)])

# ---------------------------------------------------------------- Xuất SQL
COLS = {
 "departments": ["id", "code", "name", "dean_name", "email", "phone", "office_location", "description", "created_at"],
 "majors": ["id", "department_id", "code", "name", "degree_level", "total_credits", "duration_years", "description", "created_at"],
 "users": ["id", "email", "password_hash", "full_name", "phone", "avatar_url", "role", "is_active", "created_at", "updated_at"],
 "teacher_profiles": ["user_id", "teacher_code", "department", "academic_title", "bio", "created_at"],
 "student_profiles": ["user_id", "student_code", "administrative_class", "enrollment_year", "major", "created_at"],
 "semesters": ["id", "code", "name", "academic_year", "term_no", "start_date", "end_date", "is_current", "created_at"],
 "courses": ["id", "course_code", "title", "description", "thumbnail_url", "department", "teacher_id", "syllabus_url", "enrollment_password", "access_password", "is_published", "weight_attendance", "weight_assignments", "weight_final_exam", "created_at", "updated_at",
             "semester_id", "credits", "section_code", "max_students"],
 "attendance_sessions": ["id", "course_id", "session_date", "week_no", "title", "created_by", "created_at"],
 "attendance_records": ["id", "session_id", "student_id", "status", "note"],
 "exam_schedules": ["id", "course_id", "exam_date", "duration_minutes", "room", "format", "note", "updated_at"],
 "grade_appeals": ["id", "enrollment_id", "reason", "status", "old_exam_score", "new_exam_score", "response", "created_at", "resolved_at", "resolved_by"],
 "course_sections": ["id", "course_id", "title", "order_index", "is_locked", "is_expanded", "created_at"],
 "lessons": ["id", "course_id", "section_id", "title", "order_index", "content_type", "subtitle", "content_url", "body_markdown", "is_locked", "created_at"],
 "assignments": ["id", "course_id", "lesson_id", "title", "instructions", "attachment_url", "due_date", "max_score", "allow_git_repo", "allowed_extensions", "created_at"],
 "quizzes": ["id", "lesson_id", "title", "description", "password", "passing_score", "max_score", "time_limit_minutes", "max_attempts", "shuffle_questions", "created_at"],
 "quiz_questions": ["id", "quiz_id", "question_text", "question_type", "points", "order_index", "explanation", "created_at"],
 "quiz_options": ["id", "question_id", "option_text", "is_correct", "explanation"],
 "question_banks": ["id", "course_id", "course_code", "week_number", "topic", "question_text", "question_type", "points", "explanation", "created_at"],
 "question_bank_options": ["id", "question_id", "option_text", "is_correct", "explanation", "order_index"],
 "enrollments": ["id", "course_id", "student_id", "enrolled_at", "progress_percentage", "is_completed", "completed_at", "status"],
 "lesson_progress": ["id", "enrollment_id", "lesson_id", "is_completed", "quiz_passed", "completed_at", "last_accessed_at"],
 "submissions": ["id", "assignment_id", "student_id", "submission_text", "file_url", "git_repo_url", "status", "grade", "feedback", "graded_by", "submitted_at", "graded_at"],
 "quiz_attempts": ["id", "quiz_id", "student_id", "attempt_number", "score_achieved", "is_passed", "started_at", "submitted_at"],
 "quiz_attempt_answers": ["id", "attempt_id", "question_id", "selected_option_id", "is_correct", "points_earned"],
 "final_grades": ["id", "enrollment_id", "attendance_score", "assignments_score", "final_exam_score", "total_score", "letter_grade", "is_passed", "finalized_at", "graded_by", "is_locked", "locked_at", "locked_by"],
 "announcements": ["id", "course_id", "teacher_id", "title", "content", "is_pinned", "attachment_url", "created_at", "updated_at"],
 "announcement_comments": ["id", "announcement_id", "user_id", "content", "created_at"],
 "notifications": ["id", "user_id", "title", "message", "type", "is_read", "link_url", "created_at"],
}
rows["users"], rows["teacher_profiles"], rows["student_profiles"] = users, tprof, sprof
INSERT_ORDER = ["semesters", "departments", "majors", "users", "teacher_profiles", "student_profiles", "courses", "attendance_sessions", "exam_schedules", "course_sections", "lessons", "assignments", "quizzes",
                "quiz_questions", "quiz_options", "question_banks", "question_bank_options", "enrollments", "lesson_progress", "submissions", "quiz_attempts",
                "quiz_attempt_answers", "final_grades", "grade_appeals", "attendance_records", "announcements", "announcement_comments", "notifications"]
DELETE_ORDER = ["grade_appeals", "attendance_records", "attendance_sessions", "exam_schedules", "announcement_comments", "announcements", "notifications", "quiz_attempt_answers", "quiz_attempts", "quiz_options", "quiz_questions", "quizzes",
                "submission_files", "submissions", "assignments", "lesson_progress", "final_grades", "enrollments", "lessons", "course_sections",
                "question_bank_options", "question_banks", "courses", "semesters", "student_profiles", "teacher_profiles", "users", "majors", "departments"]
for t in INSERT_ORDER: emit(t, COLS[t], rows[t])

counts = "\n".join(f"--   {t:<22} {len(rows[t])}" for t in INSERT_ORDER)
header = f"""-- =============================================================================
-- Dữ liệu mẫu tầm trung cho lms_db (sinh tự động, chạy lại cho cùng kết quả)
--   1 quản trị viên, 5 giảng viên, 40 sinh viên
--   4 khoa, 10 ngành, mỗi ngành 1 lớp hành chính đánh số <MÃ NGÀNH>-K{COHORT_YEAR % 100}-01
--   (thêm lớp sau: <MÃ NGÀNH>-K{COHORT_YEAR % 100}-02, ...)
--   2 học kỳ: HK II 2025–2026 (4 lớp đã kết thúc, bảng điểm đã khóa) và HK I 2026–2027 (hiện hành)
--   10 học phần, mỗi học phần 8 tuần: 4 đã kết thúc, 6 đang học, cộng 1 lớp học lại INT2210 ở học kỳ hiện hành
--   Mỗi lớp 8 buổi điểm danh; lớp đang học có lịch thi; 3 đơn phúc khảo (duyệt / từ chối / đang chờ)
--   Mỗi học phần có ngân hàng 150 câu trắc nghiệm, mỗi tuần 1 bài trắc nghiệm 15-20 câu
-- Đăng nhập: mật khẩu = tên đăng nhập (admin / GV001..GV005 / SV2024001..SV2024040)
-- XÓA TOÀN BỘ dữ liệu hiện có (giữ __EFMigrationsHistory) rồi nạp lại.
-- Số dòng:
{counts}
-- =============================================================================
SET NOCOUNT ON;
SET XACT_ABORT ON;
USE lms_db;
DECLARE @now DATETIME2 = SYSUTCDATETIME();
BEGIN TRANSACTION;
""" + "\n".join(f"DELETE FROM dbo.{t};" for t in DELETE_ORDER) + "\n"
footer = "\nCOMMIT TRANSACTION;\nPRINT N'Đã nạp dữ liệu mẫu tầm trung.';\n"
open(sys.argv[2], "w", encoding="utf-8-sig", newline="\r\n").write(header + "\n".join(out) + footer)
print({t: len(rows[t]) for t in INSERT_ORDER}, "pending grading:", pending_grading)
print("retake:", [x["code"] for x in retakers], "improve:", [g["stu"]["code"] for g in improvers],
      "appeals:", [(g["stu"]["code"], g["c"]["code"], g["appeal"]) for g in final_grades if g.get("appeal")])
