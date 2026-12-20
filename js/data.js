/* Seed data for the CampusConnect demo system (stored in localStorage after first load). */
(function () {
  const DAY = 86400000;
  const at = (days, h = 9, m = 0) => { const d = new Date(); d.setDate(d.getDate() + days); d.setHours(h, m, 0, 0); return d.getTime(); };
  const ago = (min) => Date.now() - min * 60000;

  const lessonTitles = {
    c1: ['Giới thiệu HTML', 'CSS căn bản', 'Flexbox & Grid', 'JavaScript nhập môn', 'DOM & sự kiện', 'Fetch API', 'Responsive design', 'Triển khai website'],
    c2: ['Tổng quan Data Science', 'Làm sạch dữ liệu', 'Trực quan hóa', 'Thống kê mô tả', 'Hồi quy tuyến tính', 'Đồ án nhỏ'],
    c3: ['AI là gì?', 'Tìm kiếm & heuristic', 'Học máy cơ bản', 'Mạng nơ-ron', 'Xử lý ngôn ngữ', 'Thị giác máy tính', 'AI có trách nhiệm'],
    c4: ['Nguyên tắc giao tiếp', 'Lắng nghe chủ động', 'Thuyết trình hiệu quả', 'Làm việc nhóm', 'Giải quyết xung đột'],
    c5: ['Academic vocabulary', 'Paraphrasing', 'Essay structure', 'Listening for lectures', 'Presentation skills', 'Mock exam'],
    c6: ['Nguyên lý thiết kế', 'Nghiên cứu người dùng', 'Wireframe', 'Design system', 'Prototype', 'Usability testing'],
  };
  const mkLessons = (cid) => lessonTitles[cid].map((t, i) => ({ id: cid + 'l' + (i + 1), title: t, min: 8 + ((i * 7) % 15) }));

  function seed() {
    const users = [
      { id: 'u1', name: 'Lâm Khánh Duy', sid: '21510001', email: 'duy@campus.edu.vn', pass: '123456', phone: '0901234567', faculty: 'Công nghệ thông tin', year: 3, role: 'student', status: 'active', bio: 'Yêu thích lập trình web và thiết kế sản phẩm.', interests: ['tech', 'study'], joined: ago(60 * 24 * 200) },
      { id: 'u2', name: 'Nguyễn Minh Anh', sid: '21510102', email: 'anh@campus.edu.vn', pass: '123456', phone: '0912345678', faculty: 'Ngôn ngữ Anh', year: 2, role: 'student', status: 'active', bio: '', interests: ['study', 'stage'], joined: ago(60 * 24 * 150) },
      { id: 'u3', name: 'Trần Thị Bình', sid: '21510233', email: 'binh@campus.edu.vn', pass: '123456', phone: '0933445566', faculty: 'Quản trị kinh doanh', year: 4, role: 'student', status: 'active', bio: '', interests: ['volunteer'], joined: ago(60 * 24 * 300) },
      { id: 'u4', name: 'Phạm Quốc Huy', sid: '20510077', email: 'huy@campus.edu.vn', pass: '123456', phone: '0977000111', faculty: 'Công nghệ thông tin', year: 4, role: 'organizer', status: 'active', bio: 'Chủ nhiệm CLB Công nghệ thông tin.', interests: ['tech'], joined: ago(60 * 24 * 420) },
      { id: 'u5', name: 'Quản trị viên', sid: 'admin', email: 'admin@campus.edu.vn', pass: 'admin123', phone: '0280000000', faculty: 'Phòng Công tác sinh viên', year: 0, role: 'admin', status: 'active', bio: '', interests: [], joined: ago(60 * 24 * 600) },
    ];
    const extra = ['Lê Hoàng Nam', 'Võ Thu Hà', 'Đặng Gia Bảo', 'Bùi Ngọc Lan', 'Hoàng Đức Thịnh', 'Phan Mỹ Linh', 'Ngô Anh Tuấn'];
    const fac = ['Công nghệ thông tin', 'Quản trị kinh doanh', 'Ngôn ngữ Anh', 'Kế toán', 'Thiết kế đồ họa'];
    extra.forEach((n, i) => users.push({ id: 'u' + (6 + i), name: n, sid: '2151' + String(300 + i * 17).padStart(4, '0'), email: 'sv' + (6 + i) + '@campus.edu.vn', pass: '123456', phone: '09' + String(10000000 + i * 111111), faculty: fac[i % 5], year: 1 + (i % 4), role: 'student', status: i === 5 ? 'locked' : 'active', bio: '', interests: [], joined: ago(60 * 24 * (20 + i * 31)) }));

    const events = [
      { id: 'e1', title: 'Hội thảo AI & Tương lai', cat: 'tech', start: at(2, 9), dur: 3, place: 'Hội trường A', fee: 0, cap: 300, base: 214, org: 'CLB Công nghệ thông tin', desc: 'Các chuyên gia chia sẻ xu hướng trí tuệ nhân tạo, ứng dụng trong học tập và nghề nghiệp. Có phần hỏi đáp và giao lưu cuối buổi.', agenda: [['08:30', 'Đón khách, check-in'], ['09:00', 'Keynote: AI trong giáo dục'], ['10:00', 'Thảo luận nhóm'], ['11:00', 'Hỏi đáp & kết nối']], status: 'published' },
      { id: 'e2', title: 'Workshop Kỹ năng thuyết trình', cat: 'study', start: at(4, 8), dur: 3, place: 'Phòng B203', fee: 0, cap: 120, base: 85, org: 'CLB Kỹ năng mềm', desc: 'Rèn luyện kỹ năng trình bày, kiểm soát giọng nói và ngôn ngữ cơ thể cùng diễn giả khách mời. Người tham gia được cấp giấy chứng nhận và cộng điểm rèn luyện.', agenda: [['08:00', 'Đón khách, check-in'], ['08:30', 'Chia sẻ từ diễn giả'], ['09:45', 'Thực hành theo nhóm'], ['10:45', 'Hỏi đáp & tổng kết']], status: 'published' },
      { id: 'e3', title: 'Giải bóng đá sinh viên 2026', cat: 'sport', start: at(9, 15), dur: 2, place: 'Sân vận động', fee: 0, cap: 200, base: 140, org: 'CLB Bóng đá', desc: 'Giải đấu giao hữu giữa các khoa. Đăng ký tham gia cổ vũ và nhận quà từ ban tổ chức.', agenda: [['15:00', 'Khai mạc'], ['15:30', 'Trận bán kết'], ['17:00', 'Trao giải']], status: 'published' },
      { id: 'e4', title: 'Đêm nhạc gây quỹ "Kết nối"', cat: 'stage', start: at(6, 19), dur: 3, place: 'Hội trường lớn', fee: 50000, cap: 500, base: 322, org: 'CLB Âm nhạc', desc: 'Đêm nhạc với sự tham gia của các ban nhạc sinh viên. Toàn bộ doanh thu ủng hộ quỹ học bổng.', agenda: [['18:30', 'Mở cửa'], ['19:00', 'Phần 1: Acoustic'], ['20:00', 'Phần 2: Band'], ['21:00', 'Kết thúc']], status: 'published' },
      { id: 'e5', title: 'Chiến dịch Mùa đông ấm', cat: 'volunteer', start: at(11, 7), dur: 6, place: 'Cổng chính trường', fee: 0, cap: 150, base: 98, org: 'CLB Tình nguyện Xanh', desc: 'Quyên góp và trao quà mùa đông cho các hoàn cảnh khó khăn. Cần tình nguyện viên vận chuyển, phát quà và hỗ trợ.', agenda: [['07:00', 'Tập trung'], ['07:30', 'Di chuyển'], ['09:00', 'Trao quà'], ['12:30', 'Tổng kết']], status: 'published' },
      { id: 'e6', title: 'Hackathon CampusConnect 2026', cat: 'tech', start: at(14, 8), dur: 10, place: 'Tòa nhà E', fee: 0, cap: 100, base: 76, org: 'CLB Công nghệ thông tin', desc: 'Cuộc thi lập trình theo đội 3–4 người, chủ đề "Công nghệ cho cộng đồng sinh viên". Giải thưởng tiền mặt và cơ hội thực tập.', agenda: [['08:00', 'Khai mạc'], ['09:00', 'Bắt đầu thi'], ['16:00', 'Nộp sản phẩm'], ['17:30', 'Chung kết & trao giải']], status: 'published' },
      { id: 'e7', title: 'Ngày hội việc làm 2026', cat: 'study', start: at(17, 8, 30), dur: 6, place: 'Nhà thi đấu', fee: 0, cap: 1000, base: 540, org: 'Phòng Quan hệ doanh nghiệp', desc: 'Gặp gỡ hơn 40 doanh nghiệp tuyển dụng thực tập và việc làm. Mang theo CV để phỏng vấn nhanh tại chỗ.', agenda: [['08:30', 'Mở cửa'], ['09:00', 'Phỏng vấn nhanh'], ['11:00', 'Talkshow nghề nghiệp'], ['14:00', 'Kết thúc']], status: 'published' },
      { id: 'e8', title: 'Seminar An toàn thông tin', cat: 'tech', start: at(3, 14), dur: 2, place: 'Phòng Lab 2', fee: 0, cap: 80, base: 80, org: 'Khoa Công nghệ thông tin', desc: 'Tìm hiểu các nguy cơ bảo mật phổ biến và cách bảo vệ tài khoản cá nhân. Sự kiện đã đủ chỗ, bạn có thể vào danh sách chờ.', agenda: [['14:00', 'Mở đầu'], ['14:15', 'Demo tấn công & phòng thủ'], ['15:30', 'Hỏi đáp']], status: 'published' },
      { id: 'e9', title: 'Cuộc thi Hùng biện tiếng Anh', cat: 'study', start: at(8, 13, 30), dur: 3, place: 'Hội trường B', fee: 0, cap: 150, base: 60, org: 'CLB Tiếng Anh', desc: 'Sân chơi dành cho sinh viên yêu thích tiếng Anh. Đăng ký thi hoặc đến cổ vũ.', agenda: [['13:30', 'Khai mạc'], ['14:00', 'Vòng 1'], ['15:30', 'Vòng chung kết']], status: 'published' },
      { id: 'e10', title: 'Giải chạy Campus Run 5K', cat: 'sport', start: at(20, 6), dur: 3, place: 'Công viên trường', fee: 30000, cap: 400, base: 210, org: 'CLB Thể thao', desc: 'Chạy 5 km quanh khuôn viên trường, nhận áo và huy chương hoàn thành.', agenda: [['05:30', 'Check-in'], ['06:00', 'Xuất phát'], ['08:00', 'Trao huy chương']], status: 'published' },
      { id: 'e11', title: 'Hiến máu nhân đạo', cat: 'volunteer', start: at(5, 8), dur: 5, place: 'Sảnh chính', fee: 0, cap: 300, base: 120, org: 'Hội Chữ thập đỏ trường', desc: 'Mỗi giọt máu cho đi là một cuộc đời ở lại. Người hiến máu được nhận giấy chứng nhận và bữa nhẹ.', agenda: [['08:00', 'Khám sàng lọc'], ['09:00', 'Hiến máu'], ['12:00', 'Kết thúc']], status: 'published' },
      { id: 'e12', title: 'Liên hoan Văn nghệ Xuân', cat: 'stage', start: at(25, 18, 30), dur: 3, place: 'Hội trường lớn', fee: 0, cap: 600, base: 150, org: 'Đoàn Thanh niên', desc: 'Chương trình văn nghệ chào xuân với các tiết mục của các khoa và câu lạc bộ.', agenda: [['18:30', 'Mở màn'], ['19:00', 'Biểu diễn'], ['21:00', 'Bế mạc']], status: 'published' },
      { id: 'e13', title: 'Workshop UI/UX cho người mới', cat: 'tech', start: at(12, 9), dur: 4, place: 'Phòng Lab 1', fee: 0, cap: 60, base: 0, org: 'CLB Công nghệ thông tin', desc: 'Làm quen quy trình thiết kế sản phẩm từ nghiên cứu đến prototype với Figma.', agenda: [['09:00', 'Giới thiệu'], ['10:00', 'Thực hành Figma']], status: 'pending', by: 'u4' },
      { id: 'e14', title: 'Giao lưu CLB Tiếng Nhật', cat: 'study', start: at(13, 15), dur: 2, place: 'Phòng B105', fee: 0, cap: 50, base: 0, org: 'CLB Tiếng Anh', desc: 'Giao lưu văn hóa Nhật Bản, thử viết thư pháp và trò chơi ngôn ngữ.', agenda: [['15:00', 'Giao lưu']], status: 'pending', by: 'u4' },
      { id: 'e15', title: 'Tọa đàm Khởi nghiệp sinh viên', cat: 'study', start: at(-5, 9), dur: 3, place: 'Hội trường A', fee: 0, cap: 200, base: 150, org: 'CLB Khởi nghiệp', desc: 'Câu chuyện khởi nghiệp từ các cựu sinh viên.', agenda: [['09:00', 'Tọa đàm']], status: 'published' },
    ];

    const courses = [
      { id: 'c1', title: 'Lập trình Web', teacher: 'ThS. Nguyễn Văn An', cover: 'tech', cat: 'CNTT' },
      { id: 'c2', title: 'Data Science', teacher: 'TS. Trần Minh Quân', cover: 'study', cat: 'CNTT' },
      { id: 'c3', title: 'Trí tuệ nhân tạo cơ bản', teacher: 'TS. Lê Thu Hương', cover: 'tech', cat: 'CNTT' },
      { id: 'c4', title: 'Kỹ năng giao tiếp', teacher: 'ThS. Phạm Hồng Nhung', cover: 'stage', cat: 'Kỹ năng' },
      { id: 'c5', title: 'Tiếng Anh học thuật', teacher: 'ThS. Võ Anh Thư', cover: 'study', cat: 'Ngoại ngữ' },
      { id: 'c6', title: 'Thiết kế UI/UX', teacher: 'ThS. Đỗ Quang Vinh', cover: 'volunteer', cat: 'Thiết kế' },
    ].map((c) => ({ ...c, lessons: mkLessons(c.id) }));

    const docs = [
      ['Giáo trình Lập trình Web', 'c1', 'pdf', '4.2 MB', 'ThS. Nguyễn Văn An', 312],
      ['Slide Data Science – Tuần 3', 'c2', 'ppt', '8.9 MB', 'TS. Trần Minh Quân', 188],
      ['Đề cương ôn tập AI', 'c3', 'doc', '1.1 MB', 'TS. Lê Thu Hương', 264],
      ['Mẫu CV sinh viên', '', 'doc', '0.4 MB', 'Phòng Quan hệ doanh nghiệp', 905],
      ['Hướng dẫn viết báo cáo thực tập', '', 'pdf', '2.3 MB', 'Phòng Đào tạo', 421],
      ['Bộ đề thi Tiếng Anh học thuật', 'c5', 'pdf', '3.6 MB', 'ThS. Võ Anh Thư', 177],
      ['Cẩm nang thiết kế UI', 'c6', 'pdf', '12.4 MB', 'ThS. Đỗ Quang Vinh', 236],
      ['Biểu mẫu đăng ký học bổng', '', 'doc', '0.2 MB', 'Phòng Công tác sinh viên', 689],
      ['Tài liệu Kỹ năng thuyết trình', 'c4', 'ppt', '5.5 MB', 'ThS. Phạm Hồng Nhung', 143],
      ['Quy chế đào tạo 2026', '', 'pdf', '1.8 MB', 'Phòng Đào tạo', 1210],
    ].map((d, i) => ({ id: 'd' + (i + 1), title: d[0], course: d[1], type: d[2], size: d[3], author: d[4], downloads: d[5], date: ago(60 * 24 * (3 + i * 4)), by: null }));

    const clubs = [
      { id: 'k1', name: 'CLB Công nghệ thông tin', cat: 'tech', members: 320, approval: false, leader: 'Phạm Quốc Huy', desc: 'Nơi chia sẻ kiến thức lập trình, tổ chức hackathon, workshop và dự án thực tế.' },
      { id: 'k2', name: 'CLB Tiếng Anh', cat: 'study', members: 210, approval: false, leader: 'Nguyễn Minh Anh', desc: 'Luyện nói, tranh biện và giao lưu cùng người nước ngoài mỗi tuần.' },
      { id: 'k3', name: 'CLB Bóng đá', cat: 'sport', members: 180, approval: true, leader: 'Đặng Gia Bảo', desc: 'Tập luyện, thi đấu giao hữu và tổ chức giải đấu giữa các khoa.' },
      { id: 'k4', name: 'CLB Âm nhạc', cat: 'stage', members: 150, approval: true, leader: 'Võ Thu Hà', desc: 'Biểu diễn, sáng tác và tổ chức các đêm nhạc cho sinh viên.' },
      { id: 'k5', name: 'CLB Tình nguyện Xanh', cat: 'volunteer', members: 260, approval: false, leader: 'Trần Thị Bình', desc: 'Các chiến dịch tình nguyện vì cộng đồng và môi trường.' },
      { id: 'k6', name: 'CLB Kỹ năng mềm', cat: 'study', members: 190, approval: false, leader: 'Bùi Ngọc Lan', desc: 'Huấn luyện kỹ năng giao tiếp, thuyết trình, làm việc nhóm.' },
      { id: 'k7', name: 'CLB Nhiếp ảnh', cat: 'stage', members: 120, approval: true, leader: 'Hoàng Đức Thịnh', desc: 'Đi chụp, chia sẻ kỹ thuật và triển lãm ảnh định kỳ.' },
      { id: 'k8', name: 'CLB Khởi nghiệp', cat: 'study', members: 140, approval: true, leader: 'Phan Mỹ Linh', desc: 'Kết nối ý tưởng, mentor và nhà đầu tư cho sinh viên khởi nghiệp.' },
    ];
    const clubMembers = [
      { clubId: 'k1', uid: 'u1', status: 'member', ts: ago(60 * 24 * 90) },
      { clubId: 'k6', uid: 'u1', status: 'member', ts: ago(60 * 24 * 40) },
      { clubId: 'k1', uid: 'u4', status: 'leader', ts: ago(60 * 24 * 300) },
      { clubId: 'k2', uid: 'u2', status: 'leader', ts: ago(60 * 24 * 200) },
      { clubId: 'k3', uid: 'u7', status: 'pending', ts: ago(300) },
    ];

    const posts = [
      { id: 'p1', author: 'u2', clubId: 'k2', text: 'Cùng nhau học tập, cùng nhau phát triển 💙 Tuần này CLB Tiếng Anh mở phòng luyện nói miễn phí vào tối thứ Tư. Ai muốn tham gia thì comment nhé!', tag: 'Học tập', ts: ago(120), likes: ['u1', 'u3', 'u6'], comments: [{ id: 'cm1', uid: 'u3', text: 'Mình đăng ký nhé!', ts: ago(90) }], status: 'published', reports: [] },
      { id: 'p2', author: 'u4', clubId: 'k1', text: 'Mở đơn tuyển thành viên khóa mới của CLB Công nghệ thông tin. Hạn nộp: 20/12. Bạn chỉ cần có tinh thần học hỏi!', tag: 'Tuyển thành viên', ts: ago(300), likes: ['u1', 'u2', 'u3', 'u7', 'u8'], comments: [], status: 'published', reports: [] },
      { id: 'p3', author: 'u3', clubId: 'k5', text: 'Chiến dịch Mùa đông ấm cần thêm 20 tình nguyện viên. Mỗi sự giúp đỡ nhỏ đều có ý nghĩa 🧥', tag: 'Tình nguyện', ts: ago(60 * 20), likes: ['u2'], comments: [], status: 'published', reports: [] },
      { id: 'p4', author: 'u6', clubId: null, text: 'Bạn nào có tài liệu ôn tập môn Cấu trúc dữ liệu chia sẻ mình với? Cảm ơn nhiều!', tag: 'Hỏi đáp', ts: ago(60 * 26), likes: [], comments: [{ id: 'cm2', uid: 'u1', text: 'Mình có slide thầy An, để mình đăng lên mục tài liệu nhé.', ts: ago(60 * 25) }], status: 'published', reports: [] },
      { id: 'p5', author: 'u5', clubId: null, text: 'Thông báo: Cổng đăng ký học bổng học kỳ 2 mở từ hôm nay. Sinh viên xem chi tiết tại mục Cơ hội.', tag: 'Thông báo', ts: ago(60 * 30), likes: ['u1', 'u2'], comments: [], status: 'published', reports: [] },
      { id: 'p6', author: 'u8', clubId: 'k4', text: 'Bình chọn bài hát cho đêm nhạc gây quỹ tuần tới nhé!', tag: 'Khảo sát', ts: ago(60 * 40), likes: ['u3'], comments: [], status: 'published', reports: [],
        poll: { q: 'Bạn muốn nghe thể loại nào nhất?', options: [{ t: 'Pop / Ballad', votes: ['u2', 'u3', 'u7'] }, { t: 'Rock / Band', votes: ['u6', 'u9'] }, { t: 'Acoustic', votes: ['u4'] }] } },
      { id: 'p7', author: 'u7', clubId: null, text: 'Quảng cáo khóa học kiếm tiền online, liên hệ ngay để nhận ưu đãi!!! 🔥🔥', tag: 'Khác', ts: ago(60 * 3), likes: [], comments: [], status: 'published', reports: [{ uid: 'u2', reason: 'Spam / quảng cáo', ts: ago(50) }, { uid: 'u3', reason: 'Spam / quảng cáo', ts: ago(30) }] },
    ];

    const jobs = [
      { id: 'j1', type: 'scholarship', title: 'Học bổng Doanh nghiệp Tương Lai 2027', org: 'Quỹ Tương Lai', loc: 'Toàn quốc', deadline: at(19, 23), value: '20.000.000đ / năm', desc: 'Dành cho sinh viên năm 2–4 có GPA từ 3.2 và hoạt động ngoại khóa nổi bật.', reqs: ['GPA ≥ 3.2', 'Thư giới thiệu của khoa', 'Bài luận 500 từ'], tags: ['Học bổng'] },
      { id: 'j2', type: 'scholarship', title: 'Học bổng Khuyến học Khoa CNTT', org: 'Khoa Công nghệ thông tin', loc: 'Tại trường', deadline: at(9, 23), value: '5.000.000đ', desc: 'Hỗ trợ sinh viên khoa CNTT có thành tích học tập tốt và hoàn cảnh khó khăn.', reqs: ['Sinh viên khoa CNTT', 'Bảng điểm học kỳ gần nhất'], tags: ['Học bổng'] },
      { id: 'j3', type: 'scholarship', title: 'Học bổng Trao đổi Hàn Quốc', org: 'Phòng Quan hệ quốc tế', loc: 'Hàn Quốc', deadline: at(30, 23), value: 'Toàn phần 1 học kỳ', desc: 'Chương trình trao đổi sinh viên một học kỳ tại trường đối tác ở Seoul.', reqs: ['IELTS 5.5 hoặc TOPIK 2', 'GPA ≥ 3.0'], tags: ['Quốc tế'] },
      { id: 'j4', type: 'internship', title: 'Thực tập Frontend Developer', org: 'Công ty Sao Mai Tech', loc: 'Quận 1, TP.HCM', deadline: at(15, 23), value: '5–7 triệu / tháng', desc: 'Tham gia phát triển giao diện web bằng React cùng đội sản phẩm.', reqs: ['Biết HTML/CSS/JS', 'Có thể thực tập 3 tháng'], tags: ['CNTT'] },
      { id: 'j5', type: 'internship', title: 'Thực tập Digital Marketing', org: 'Agency Bình Minh', loc: 'Quận 3, TP.HCM', deadline: at(12, 23), value: '4 triệu / tháng', desc: 'Hỗ trợ lập kế hoạch nội dung và chạy chiến dịch truyền thông mạng xã hội.', reqs: ['Sinh viên năm 3 trở lên', 'Kỹ năng viết tốt'], tags: ['Marketing'] },
      { id: 'j6', type: 'internship', title: 'Thực tập Data Analyst', org: 'Công ty Dữ liệu Việt', loc: 'Thủ Đức, TP.HCM', deadline: at(21, 23), value: '6 triệu / tháng', desc: 'Phân tích dữ liệu bán hàng, xây dựng dashboard bằng SQL và Power BI.', reqs: ['SQL cơ bản', 'Excel nâng cao'], tags: ['CNTT'] },
      { id: 'j7', type: 'internship', title: 'Thực tập Thiết kế UI/UX', org: 'Studio Cánh Diều', loc: 'Làm việc từ xa', deadline: at(7, 23), value: '5 triệu / tháng', desc: 'Thiết kế giao diện ứng dụng di động, làm việc với Figma.', reqs: ['Có portfolio', 'Biết Figma'], tags: ['Thiết kế'] },
      { id: 'j8', type: 'job', title: 'Trợ giảng bán thời gian', org: 'Trung tâm Anh ngữ Sao Việt', loc: 'Quận 10, TP.HCM', deadline: at(10, 23), value: '80.000đ / giờ', desc: 'Hỗ trợ giáo viên chính trong các lớp tiếng Anh thiếu nhi buổi tối.', reqs: ['IELTS 6.0+', 'Yêu trẻ'], tags: ['Bán thời gian'] },
      { id: 'j9', type: 'job', title: 'Nhân viên hỗ trợ khách hàng', org: 'Công ty Cổ phần An Phát', loc: 'Quận Tân Bình', deadline: at(18, 23), value: '9–11 triệu / tháng', desc: 'Giải đáp thắc mắc khách hàng qua điện thoại và chat.', reqs: ['Giao tiếp tốt', 'Ca xoay'], tags: ['Toàn thời gian'] },
      { id: 'j10', type: 'job', title: 'Cộng tác viên sự kiện', org: 'Phòng Công tác sinh viên', loc: 'Tại trường', deadline: at(6, 23), value: '150.000đ / buổi', desc: 'Hỗ trợ đón tiếp, check-in tại các sự kiện của trường.', reqs: ['Nhiệt tình', 'Ưu tiên sinh viên năm 1–2'], tags: ['Bán thời gian'] },
    ];

    const apps = [
      { id: 'a1', uid: 'u1', jobId: 'j7', ts: ago(60 * 24 * 3), status: 'reviewing', note: 'Em đã làm 3 dự án UI trên Figma.', cv: 'CV_LamKhanhDuy.pdf', history: [{ s: 'submitted', ts: ago(60 * 24 * 3) }, { s: 'reviewing', ts: ago(60 * 24) }] },
    ];

    const reg1 = { id: 'r1', uid: 'u1', eventId: 'e2', code: 'CC-E2-1-0185', status: 'confirmed', checkedIn: false, ts: ago(60 * 20), form: { name: 'Lâm Khánh Duy', sid: '21510001', phone: '0901234567', note: '' }, rating: null };
    const reg2 = { id: 'r2', uid: 'u1', eventId: 'e15', code: 'CC-E15-1-0127', status: 'confirmed', checkedIn: true, ts: ago(60 * 24 * 9), form: { name: 'Lâm Khánh Duy', sid: '21510001', phone: '0901234567', note: '' }, rating: null };
    const regs = [reg1, reg2,
      { id: 'r3', uid: 'u2', eventId: 'e1', code: 'CC-E1-2-0210', status: 'confirmed', checkedIn: false, ts: ago(500), form: { name: 'Nguyễn Minh Anh', sid: '21510102', phone: '0912345678', note: '' }, rating: null },
      { id: 'r4', uid: 'u3', eventId: 'e1', code: 'CC-E1-3-0211', status: 'confirmed', checkedIn: false, ts: ago(400), form: { name: 'Trần Thị Bình', sid: '21510233', phone: '0933445566', note: '' }, rating: null },
      { id: 'r5', uid: 'u2', eventId: 'e15', code: 'CC-E15-2-0128', status: 'confirmed', checkedIn: true, ts: ago(60 * 24 * 9), form: { name: 'Nguyễn Minh Anh', sid: '21510102', phone: '0912345678', note: '' }, rating: { stars: 5, text: 'Rất bổ ích!', ts: ago(60 * 24 * 4) } },
    ];

    const notifications = [
      { id: 'n1', uid: 'u1', icon: 'bullhorn', tone: 'blue', title: 'Thông báo đăng ký học phần', text: 'Cổng đăng ký học phần học kỳ 2 sẽ mở từ 08:00 ngày mai. Sinh viên chuẩn bị kế hoạch học tập.', ts: ago(120), read: false, link: '#/notification/n1', cat: 'school' },
      { id: 'n2', uid: 'u1', icon: 'calendar-days', tone: 'orange', title: 'Lịch nghỉ Tết Dương lịch', text: 'Nhà trường thông báo lịch nghỉ Tết Dương lịch 2027 dành cho toàn thể sinh viên.', ts: ago(60 * 26), read: false, link: '#/notification/n2', cat: 'school' },
      { id: 'n3', uid: 'u1', icon: 'award', tone: 'green', title: 'Kết quả học bổng học kỳ 1', text: 'Chúc mừng bạn đã đạt học bổng khuyến khích học tập học kỳ 1. Xem chi tiết tại phòng Công tác sinh viên.', ts: ago(60 * 50), read: true, link: '#/notification/n3', cat: 'opps' },
      { id: 'n4', uid: 'u1', icon: 'calendar-check', tone: 'blue', title: 'Nhắc lịch sự kiện', text: 'Workshop Kỹ năng thuyết trình diễn ra trong 4 ngày tới. Đừng quên mang theo mã QR!', ts: ago(60 * 3), read: false, link: '#/ticket/r1', cat: 'events' },
      { id: 'n5', uid: 'u1', icon: 'comment', tone: 'purple', title: 'Bình luận mới', text: 'Nguyễn Minh Anh đã bình luận về bài viết của bạn.', ts: ago(60 * 60), read: true, link: '#/community', cat: 'community' },
      { id: 'n6', uid: 'u1', icon: 'briefcase', tone: 'orange', title: 'Hồ sơ đang được xem xét', text: 'Hồ sơ ứng tuyển "Thực tập Thiết kế UI/UX" đang được nhà tuyển dụng xem xét.', ts: ago(60 * 24), read: true, link: '#/applications', cat: 'opps' },
    ];

    const calendar = [
      { id: 'pc1', uid: 'u1', title: 'Họp nhóm đồ án Web', date: at(1, 14), time: '14:00', place: 'Thư viện', note: 'Chia task giai đoạn 2', color: 'blue' },
      { id: 'pc2', uid: 'u1', title: 'Nộp bài tập Data Science', date: at(3, 23), time: '23:00', place: '', note: '', color: 'red' },
    ];

    const progress = { u1: { c1: ['c1l1', 'c1l2', 'c1l3', 'c1l4', 'c1l5'], c2: ['c2l1', 'c2l2'] } };

    return {
      v: 3, users, events, courses, docs, clubs, clubMembers, posts, jobs, apps, regs, notifications, calendar, progress,
      saved: { u1: { events: ['e4'], jobs: ['j1'], docs: ['d4'] } },
      downloads: { u1: ['d1'] },
      settings: {}, feedbacks: [], session: null, seq: 100, audit: [],
      reportsDismissed: [],
    };
  }
  window.CCSeed = seed;
})();
