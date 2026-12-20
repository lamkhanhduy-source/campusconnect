/* Calendar, notifications, profile, settings, help, feedback, event creation, check-in */
(function () {
  const { esc, ic, api, ui: U, fmtDate, fmtTime, fmtLong, rel, DOW, p2 } = CC;
  const V = CC.views, db = () => CC.db(), R = CC.route, A = { auth: true }, S = { auth: true, studentOnly: true };
  R('/calendar', 'calendar', S); R('/calendar/new', 'calNew', S);
  R('/notifications', 'notifications', A); R('/notification/:id', 'notifDetail', A);
  R('/profile', 'profile', S); R('/profile/edit', 'profileEdit', S); R('/achievements', 'achievements', S); R('/activity', 'activity', S); R('/card', 'card', S);
  R('/settings', 'settings', A); R('/password', 'password', A); R('/security', 'security', A); R('/help', 'help', A); R('/feedback', 'feedback', A);
  R('/organizer/new', 'eventNew', A); R('/admin/event/new', 'eventNew', { auth: true, admin: true }); R('/admin/checkin', 'checkin', A);

  /* ---------- calendar ---------- */
  const calState = () => { if (!CC.q.cal) { const n = new Date(); CC.q.cal = { y: n.getFullYear(), m: n.getMonth(), sel: new Date(n.getFullYear(), n.getMonth(), n.getDate()).getTime(), mode: 'month' }; } return CC.q.cal; };
  V.calendar = () => {
    const s = calState(), items = api.calItems(), first = new Date(s.y, s.m, 1), days = new Date(s.y, s.m + 1, 0).getDate(), lead = (first.getDay() + 6) % 7;
    const dayItems = (t) => items.filter((i) => CC.sameDay(i.ts, t)), today = new Date().setHours(0, 0, 0, 0);
    const cells = []; for (let i = 0; i < lead; i++) cells.push('<span></span>');
    for (let d = 1; d <= days; d++) { const t = new Date(s.y, s.m, d).getTime(), it = dayItems(t); cells.push(`<button class="day ${t === s.sel ? 'sel' : ''} ${t === today ? 'today' : ''}" data-act="calDay" data-t="${t}">${d}${it.length ? `<i class="dots">${it.slice(0, 3).map((x) => `<b class="d-${x.color}"></b>`).join('')}</i>` : ''}</button>`); }
    let list = dayItems(s.sel), title = fmtLong(s.sel);
    if (s.mode === 'week') { const st = new Date(s.sel); st.setDate(st.getDate() - ((st.getDay() + 6) % 7)); const t0 = st.setHours(0, 0, 0, 0), t1 = t0 + 7 * 864e5; list = items.filter((i) => i.ts >= t0 && i.ts < t1); title = `Tuần ${fmtDate(t0)} – ${fmtDate(t1 - 1)}`; }
    const row = (i) => `<div class="card row g12 calrow ev-${i.color} c-${i.color}"><div class="f1"><b>${esc(i.title)}</b><div class="sm mu">${s.mode === 'week' ? fmtDate(i.ts) + ' · ' : ''}${esc(i.time)}${i.place ? ' · ' + esc(i.place) : ''}</div>${i.note ? `<div class="xs mu">${esc(i.note)}</div>` : ''}</div>${i.link ? `<button class="icbtn" data-go="${i.link.replace('#', '')}" aria-label="Mở">${ic('chevron-right', 14)}</button>` : ''}${i.kind === 'personal' ? `<button class="icbtn" data-act="delCal" data-id="${i.id}" aria-label="Xóa">${ic('trash', 14)}</button>` : ''}</div>`;
    return {
      title: 'Lịch cá nhân', head: { fallback: '/home' },
      html: `<div class="pad col g12"><div class="row sp"><div class="chips">${[['month', 'Tháng'], ['week', 'Tuần'], ['day', 'Ngày']].map(([k, t]) => `<button class="chip ${s.mode === k ? 'on' : ''}" data-act="calMode" data-v="${k}">${t}</button>`).join('')}</div><button class="btn sm" data-go="/calendar/new">${ic('plus', 12)} Thêm sự kiện</button></div>
        ${s.mode === 'day' ? '' : `<div class="calnav"><button class="icbtn" data-act="calPrev" aria-label="Tháng trước">${ic('chevron-left', 14)}</button><b>Tháng ${s.m + 1}, ${s.y}</b><button class="icbtn" data-act="calNext" aria-label="Tháng sau">${ic('chevron-right', 14)}</button></div>
        <div class="card calcard"><div class="cal">${['T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'CN'].map((d) => `<em>${d}</em>`).join('')}${cells.join('')}</div></div>`}
        <div class="sec"><h2 class="h2">${s.mode === 'month' || s.mode === 'day' ? (t0 => (t0 === today ? 'Hôm nay · ' : '') + p2(new Date(s.sel).getDate()) + '/' + p2(new Date(s.sel).getMonth() + 1))(s.sel) : title}</h2><button class="link sm" data-act="calToday">Hôm nay</button></div>
        <div class="legend"><span><b class="d-blue"></b>Sự kiện</span><span><b class="d-purple"></b>Cá nhân</span><span><b class="d-orange"></b>Hạn nộp</span></div>
        ${list.length ? `<div class="col g8">${list.map(row).join('')}</div>` : U.empty('calendar-days', 'Không có lịch', 'Bạn chưa có hoạt động nào trong khoảng thời gian này.', '<button class="btn sm" data-go="/calendar/new">Thêm lịch</button>')}</div>`,
    };
  };
  CC.acts.calDay = (a) => { calState().sel = +a.dataset.t; CC.rerender(); };
  CC.acts.calPrev = () => { const s = calState(); s.m--; if (s.m < 0) { s.m = 11; s.y--; } CC.rerender(); };
  CC.acts.calNext = () => { const s = calState(); s.m++; if (s.m > 11) { s.m = 0; s.y++; } CC.rerender(); };
  CC.acts.calMode = (a) => { calState().mode = a.dataset.v; CC.rerender(); };
  CC.acts.calToday = () => { CC.q.cal = null; CC.rerender(); };
  CC.acts.delCal = (a) => { const id = a.dataset.id; CC.dialog({ title: 'Xóa lịch này?', text: 'Lịch cá nhân sẽ bị xóa vĩnh viễn.', ok: 'Xóa', danger: true, icon: 'trash', tone: 'red', onOk: () => { api.delPersonal(id); CC.toast('Đã xóa lịch'); CC.rerender(); } }); };
  V.calNew = () => {
    const s = calState(), d = new Date(s.sel); const dv = `${d.getFullYear()}-${p2(d.getMonth() + 1)}-${p2(d.getDate())}`;
    return {
      title: 'Thêm lịch', head: { back: true, fallback: '/calendar' },
      html: `<div class="pad"><form data-form="calNew" class="col g12" novalidate>${U.field({ name: 'title', label: 'Tiêu đề', icon: 'pen', req: true, ph: 'Ví dụ: Họp nhóm đồ án' })}
        <div class="row g10"><div class="f1">${U.field({ name: 'date', label: 'Ngày', type: 'date', req: true, value: dv })}</div><div class="f1">${U.field({ name: 'time', label: 'Giờ', type: 'time', req: true, value: '09:00' })}</div></div>
        ${U.field({ name: 'place', label: 'Địa điểm', icon: 'location-dot', ph: 'Tùy chọn' })}${U.field({ name: 'color', label: 'Màu nhãn', options: [['purple', 'Tím'], ['blue', 'Xanh dương'], ['green', 'Xanh lá'], ['orange', 'Cam'], ['red', 'Đỏ']] })}
        ${U.field({ name: 'note', label: 'Ghi chú', area: true, rows: 3 })}<button class="btn block" type="submit">Lưu lịch</button></form></div>`,
    };
  };
  CC.forms.calNew = (d, f) => {
    if (d.title.length < 2) return CC.setErr(f, 'title', 'Vui lòng nhập tiêu đề');
    const [y, m, dd] = d.date.split('-').map(Number), [h, mi] = d.time.split(':').map(Number); const ts = new Date(y, m - 1, dd, h, mi).getTime();
    api.addPersonal({ title: d.title, date: ts, time: d.time, place: d.place, note: d.note, color: d.color }); const s = calState(); s.sel = new Date(y, m - 1, dd).getTime(); s.y = y; s.m = m - 1;
    CC.toast('Đã thêm lịch'); CC.go('/calendar', true);
  };

  /* ---------- notifications ---------- */
  V.notifications = () => {
    const tab = (CC.q.nt = CC.q.nt || 'all'); let l = api.myNotifs(); if (tab === 'unread') l = l.filter((n) => !n.read); else if (tab !== 'all') l = l.filter((n) => n.cat === tab);
    const today = new Date().setHours(0, 0, 0, 0), isT = (n) => n.ts >= today, a = l.filter(isT), b = l.filter((n) => !isT(n));
    const row = (n) => `<div class="card row g12 clk nrow ${n.read ? '' : 'unread'}" data-go="/notification/${n.id}">${U.ibox(n.icon, n.tone, 42, 17)}<div class="f1"><b>${esc(n.title)}</b><p class="sm mu clamp">${esc(n.text)} · ${rel(n.ts)}</p></div>${n.read ? ic('chevron-right', 12, 'mu') : '<i class="ud"></i>'}</div>`;
    const grp = (t, arr, act) => arr.length ? `<div class="col g10"><div class="sec"><span class="glbl2">${t}</span>${act || ''}</div>${arr.map(row).join('')}</div>` : '';
    return {
      title: 'Thông báo', tab: 'notifications', head: { fallback: '/home' },
      html: `<div class="pad col g12"><div class="chips scrollx">${[['all', 'Tất cả'], ['unread', 'Chưa đọc'], ['events', 'Sự kiện'], ['school', 'Nhà trường'], ['community', 'Cộng đồng'], ['opps', 'Cơ hội']].map(([k, t]) => `<button class="chip ${tab === k ? 'on' : ''}" data-act="nTab" data-v="${k}">${t}</button>`).join('')}</div>
        ${l.length ? grp('Hôm nay', a, '<button class="link" data-act="readAll">Đánh dấu tất cả đã đọc</button>') + grp('Trước đó', b, a.length ? '' : '<button class="link" data-act="readAll">Đánh dấu tất cả đã đọc</button>') : U.empty('bell', 'Chưa có thông báo', 'Khi có sự kiện, học bổng hoặc tin mới, thông báo sẽ hiển thị tại đây.', '<button class="btn sm light" data-go="/events">Khám phá sự kiện</button>')}</div>`,
    };
  };
  CC.acts.nTab = (a) => { CC.q.nt = a.dataset.v; CC.rerender(); };
  CC.acts.readAll = () => { db().notifications.forEach((n) => { if (n.uid === api.me().id) n.read = true; }); CC.save(); CC.toast('Đã đánh dấu tất cả là đã đọc'); CC.rerender(); };
  V.notifDetail = ({ params }) => {
    const n = db().notifications.find((x) => x.id === params.id && x.uid === api.me().id);
    if (!n) return { title: 'Thông báo', head: { back: true, fallback: '/notifications' }, html: U.empty('bell', 'Không tìm thấy thông báo', 'Thông báo có thể đã bị xóa.') };
    if (!n.read) { n.read = true; CC.save(); }
    return {
      title: 'Chi tiết thông báo', head: { back: true, fallback: '/notifications' },
      html: `<div class="pad col g14"><div class="card col g10 c">${U.ibox(n.icon, n.tone, 64, 28)}<h1 class="h2">${esc(n.title)}</h1><span class="xs mu">${fmtDate(n.ts)} ${fmtTime(n.ts)}</span></div><div class="card"><p class="desc">${esc(n.text)}</p></div>
        ${n.link && n.link !== '#/notifications' && !n.link.includes('/notification/') ? `<button class="btn block" data-go="${n.link.replace('#', '')}">Xem chi tiết</button>` : ''}<button class="btn danger-o block" data-act="delNotif" data-id="${n.id}">${ic('trash', 14)} Xóa thông báo</button></div>`,
    };
  };
  CC.acts.delNotif = (a) => { const d = db(); d.notifications = d.notifications.filter((n) => n.id !== a.dataset.id); CC.save(); CC.toast('Đã xóa thông báo'); CC.go('/notifications', true); };

  /* ---------- profile ---------- */
  V.profile = () => {
    const me = api.me(), st = api.stats(me.id), org = me.role === 'organizer', bd = api.badges(me.id);
    const items = [['/profile/edit', 'user', 'Thông tin cá nhân', 'blue'], ['/activity', 'chart-line', 'Hoạt động của tôi', 'green'], ['/my-events', 'ticket', 'Sự kiện đã đăng ký', 'orange'], ['/saved', 'bookmark', 'Tài liệu đã lưu', 'purple'], ['/card', 'id-card', 'Thẻ sinh viên số', 'blue'], ['/applications', 'briefcase', 'Hồ sơ ứng tuyển', 'green'], ...(org ? [['/organizer/new', 'plus', 'Tạo sự kiện mới', 'green'], ['/admin/checkin', 'qrcode', 'Check-in sự kiện', 'purple']] : []), ['/settings', 'gear', 'Cài đặt tài khoản', 'gray'], ['/help', 'circle-question', 'Trợ giúp & hỗ trợ', 'blue']];
    return {
      title: 'Hồ sơ cá nhân', tab: 'profile', head: { fallback: '/home' },
      html: `<div class="pad col g14"><div class="card c col g8 phead">${U.avatar(me, 84)}<h1 class="h1">${esc(me.name)}</h1><span class="mu sm">MSSV: ${esc(me.sid)} · Sinh viên năm ${me.year}</span><span class="mu sm">Khoa ${esc(me.faculty)}</span>${org ? U.tag('Ban tổ chức', 'purple') : ''}<button class="btn sm light" data-go="/profile/edit">${ic('pen', 12)} Chỉnh sửa hồ sơ</button>
        <div class="pstats"><div><b>${st.regs}</b><span>Sự kiện</span></div><div><b>${st.clubs}</b><span>CLB</span></div><div><b>${st.points}</b><span>Điểm RL</span></div></div></div>
        <div class="grp">${items.map(([p, i, l, t]) => `<button class="gr" data-go="${p}">${U.ibox(i, t, 36, 14)}<span class="f1 tl">${l}</span>${ic('chevron-right', 12, 'mu')}</button>`).join('')}</div>
        <div class="sec"><h2 class="h2">Thành tích nổi bật</h2><a class="link" href="#/achievements">Xem tất cả</a></div>
        <button class="card row g12 clk" data-go="/achievements">${U.ibox('trophy', 'orange', 42, 17)}<div class="f1 tl"><b>Thành tích nổi bật</b><div class="sm mu">${bd.filter((b) => b.cur >= b.goal).length}/${bd.length} huy hiệu đã đạt</div></div>${ic('chevron-right', 12, 'mu')}</button>
        <button class="btn danger-o block" data-act="logout">${ic('right-from-bracket', 15)} Đăng xuất</button></div>`,
    };
  };
  V.profileEdit = () => {
    const me = api.me();
    return {
      title: 'Chỉnh sửa hồ sơ', head: { back: true, fallback: '/profile' },
      html: `<div class="pad col g14"><div class="c col g8">${U.avatar(me, 84)}<span class="xs mu">Ảnh đại diện tạo từ chữ cái đầu tên</span></div><form data-form="profile" class="col g12" novalidate>
        ${U.field({ name: 'name', label: 'Họ và tên', icon: 'user', req: true, value: me.name })}${U.field({ name: 'email', label: 'Email', icon: 'envelope', type: 'email', req: true, value: me.email })}${U.field({ name: 'phone', label: 'Số điện thoại', icon: 'phone', value: me.phone })}
        <div class="row g10"><div class="f1">${U.field({ name: 'faculty', label: 'Khoa', value: me.faculty })}</div><div style="width:92px">${U.field({ name: 'year', label: 'Năm', options: [1, 2, 3, 4, 5], value: me.year })}</div></div>
        ${U.field({ name: 'bio', label: 'Giới thiệu bản thân', area: true, rows: 3, value: me.bio })}
        <div class="col g8"><b class="sm">Sở thích</b>${U.chips(Object.entries(CC.CATS).map(([k, c]) => [k, c.name]), '', 'togInt', 'k').replace(/class="chip /g, 'class="chip ').replace(/data-k="(\w+)"/g, (m, k) => `data-k="${k}"`)}</div>
        <button class="btn block" type="submit">Lưu thay đổi</button></form></div>`,
      after() { document.querySelectorAll('[data-act=togInt]').forEach((b) => b.classList.toggle('on', api.me().interests.includes(b.dataset.k))); },
    };
  };
  CC.acts.togInt = (a) => { const l = api.me().interests, i = l.indexOf(a.dataset.k); if (i >= 0) l.splice(i, 1); else l.push(a.dataset.k); a.classList.toggle('on'); CC.save(); };
  CC.forms.profile = (d, f) => {
    const me = api.me(); let bad = false; const er = (n, m) => { CC.setErr(f, n, m); bad = true; };
    if (d.name.length < 2) er('name', 'Vui lòng nhập họ tên'); if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(d.email)) er('email', 'Email không hợp lệ');
    if (db().users.some((u) => u.id !== me.id && CC.norm(u.email) === CC.norm(d.email))) er('email', 'Email đã được sử dụng'); if (d.phone && !/^0\d{9}$/.test(d.phone)) er('phone', 'Số điện thoại không hợp lệ');
    if (bad) return; Object.assign(me, { name: d.name, email: d.email, phone: d.phone, faculty: d.faculty, year: +d.year, bio: d.bio }); CC.save(); CC.toast('Đã cập nhật hồ sơ'); CC.go('/profile', true);
  };
  V.achievements = () => {
    const me = api.me(), b = api.badges(me.id), st = api.stats(me.id);
    return {
      title: 'Thành tích', head: { back: true, fallback: '/profile' },
      html: `<div class="pad col g14"><div class="card c col g8 phead">${U.ibox('trophy', 'orange', 64, 28)}<h2 class="h2">Điểm rèn luyện: ${st.points}/100</h2><div class="bar w100"><i style="width:${st.points}%"></i></div><span class="xs mu">Cộng điểm khi check-in sự kiện, học tập và tham gia CLB</span></div>
        <div class="grid2">${b.map((x) => { const ok = x.cur >= x.goal; return `<div class="card c col g6 badge-card ${ok ? 'got' : ''}">${U.ibox(x.icon, ok ? 'orange' : 'gray', 52, 22)}<b class="sm">${x.name}</b><span class="xs mu">${x.desc}</span><div class="bar w100"><i style="width:${Math.min(100, (x.cur / x.goal) * 100)}%"></i></div><span class="xs ${ok ? 'okc' : 'mu'}">${ok ? 'Đã đạt' : `${x.cur}/${x.goal}`}</span></div>`; }).join('')}</div></div>`,
    };
  };
  V.activity = () => {
    const l = api.activity(api.me().id);
    return { title: 'Hoạt động của tôi', head: { back: true, fallback: '/profile' }, html: `<div class="pad col g8">${l.length ? l.map((a) => `<div class="card row g12">${U.ibox(a.icon, 'blue', 42, 16)}<div class="f1"><b>${esc(a.text)}</b><div class="sm mu">${rel(a.ts)}</div></div></div>`).join('') : U.empty('chart-line', 'Chưa có hoạt động', 'Hãy tham gia sự kiện hoặc câu lạc bộ để bắt đầu.')}</div>` };
  };
  V.card = () => {
    const me = api.me();
    return {
      title: 'Thẻ sinh viên số', head: { back: true, fallback: '/profile' },
      html: `<div class="pad col g14"><div class="idcard"><div class="row sp"><span class="row g8"><img src="assets/logo_trang.svg" width="26" height="26" alt=""><b>CampusConnect</b></span><span class="xs">THẺ SINH VIÊN SỐ</span></div><div class="c col g6">${U.avatar(me, 72)}<h2 class="h2">${esc(me.name)}</h2><span class="sm">MSSV ${esc(me.sid)} · Khoa ${esc(me.faculty)}</span></div><div class="qrbox sm">${U.qr('CAMPUSCONNECT|STUDENT|' + me.sid, 168)}</div><span class="xs c">Quét mã để xác thực sinh viên</span></div>
        <div class="card col g8"><div class="kv"><span>Niên khóa</span><b>${2024 - me.year + 1}–${2024 - me.year + 5}</b></div><div class="kv"><span>Email</span><b>${esc(me.email)}</b></div><div class="kv"><span>Điểm rèn luyện</span><b>${api.stats(me.id).points}/100</b></div></div></div>`,
    };
  };

  /* ---------- settings ---------- */
  V.settings = () => {
    const me = api.me(), s = api.settings(), adm = me.role === 'admin';
    const tg = (k, t, sub, i, tone) => `<div class="gr">${U.ibox(i, tone || 'blue', 36, 14)}<div class="f1"><span>${t}</span><div class="xs mu fw4">${sub}</div></div>${U.toggle(k, s[k])}</div>`;
    return {
      title: 'Cài đặt', tab: adm ? 'settings' : undefined, head: { fallback: '/profile' },
      html: `<div class="pad col g14">${adm ? `<div class="card row g12">${U.avatar(me, 48)}<div class="f1"><b>${esc(me.name)}</b><div class="xs mu">${esc(me.email)}</div></div>${U.tag('Quản trị', 'purple')}</div>` : ''}
        <div class="glbl">Thông báo</div><div class="grp">${tg('notifEvents', 'Sự kiện', 'Nhắc lịch, cập nhật sự kiện', 'calendar-days', 'blue')}${tg('notifCommunity', 'Cộng đồng', 'Bình luận, lượt thích, CLB', 'users', 'purple')}${tg('notifOpps', 'Cơ hội', 'Học bổng, thực tập, hồ sơ', 'briefcase', 'green')}${tg('notifEmail', 'Email', 'Nhận bản tin hằng tuần', 'envelope', 'orange')}</div>
        <div class="glbl">Giao diện</div><div class="grp">${tg('dark', 'Chế độ tối', 'Giảm chói khi dùng ban đêm', 'moon', 'purple')}<div class="gr col">${`<div class="row g12 w100">${U.ibox('language', 'orange', 36, 14)}<span class="f1">Cỡ chữ</span></div>`}${U.chips([['sm', 'Nhỏ'], ['md', 'Vừa'], ['lg', 'Lớn']], s.font, 'fontSize', 'v')}</div></div>
        <div class="glbl">Hỗ trợ</div><div class="grp">${[['/password', 'key', 'Đổi mật khẩu', 'red'], ['/security', 'shield-halved', 'Bảo mật & thiết bị', 'green'], ['/help', 'circle-question', 'Trung tâm trợ giúp', 'blue'], ['/feedback', 'paper-plane', 'Góp ý & báo lỗi', 'purple']].map(([p, i, l, t]) => `<button class="gr" data-go="${p}">${U.ibox(i, t, 36, 14)}<span class="f1 tl">${l}</span>${ic('chevron-right', 12, 'mu')}</button>`).join('')}</div>
        <button class="btn danger-o block" data-act="logout">${ic('right-from-bracket', 15)} Đăng xuất</button><button class="link c sm" data-act="resetData">Đặt lại dữ liệu demo</button></div>`,
    };
  };
  CC.acts.tglChange = (a) => { const s = api.settings(), n = a.dataset.name; if (!(n in s)) return; s[n] = a.classList.contains('on'); CC.save(); if (n === 'dark') document.documentElement.dataset.theme = s.dark ? 'dark' : 'light'; CC.toast('Đã lưu cài đặt'); };
  const _t2 = CC.acts.tglChange; CC.acts.tglChange = (a) => { if (a.dataset.name === 'poll') { document.getElementById('pollbox').hidden = !a.classList.contains('on'); CC.q.pn.poll = a.classList.contains('on'); } else _t2(a); };
  CC.acts.fontSize = (a) => { api.settings().font = a.dataset.v; CC.save(); document.documentElement.dataset.font = a.dataset.v; CC.rerender(); };
  CC.acts.resetData = () => CC.dialog({ title: 'Đặt lại dữ liệu demo?', text: 'Toàn bộ dữ liệu bạn đã tạo sẽ bị xóa và trở về dữ liệu mẫu ban đầu.', ok: 'Đặt lại', danger: true, onOk: () => CC.reset() });
  V.password = () => ({
    title: 'Đổi mật khẩu', head: { back: true, fallback: '/settings' },
    html: `<div class="pad"><form data-form="pw" class="col g12" novalidate>${U.field({ name: 'old', label: 'Mật khẩu hiện tại', icon: 'lock', type: 'password', req: true, pw: true })}${U.field({ name: 'pass', label: 'Mật khẩu mới', icon: 'key', type: 'password', req: true, pw: true, ph: 'Tối thiểu 6 ký tự' })}${U.field({ name: 'pass2', label: 'Nhập lại mật khẩu mới', icon: 'key', type: 'password', req: true, pw: true })}<button class="btn block" type="submit">Cập nhật mật khẩu</button></form></div>`,
  });
  CC.forms.pw = (d, f) => { if (d.pass.length < 6) return CC.setErr(f, 'pass', 'Mật khẩu tối thiểu 6 ký tự'); if (d.pass !== d.pass2) return CC.setErr(f, 'pass2', 'Mật khẩu nhập lại không khớp'); const r = api.changePassword(d.old, d.pass); if (r.err) return CC.setErr(f, 'old', r.err); CC.toast('Đã đổi mật khẩu'); CC.go('/settings', true); };
  V.security = () => ({
    title: 'Bảo mật & thiết bị', head: { back: true, fallback: '/settings' },
    html: `<div class="pad col g12"><div class="card row g12">${U.ibox('circle-check', 'green', 42, 18)}<div class="f1"><b>Tài khoản được bảo vệ</b><div class="xs mu">Mật khẩu mạnh, không có hoạt động bất thường</div></div></div><h3 class="h2">Thiết bị đăng nhập</h3>
      ${[['Trình duyệt này', 'Đang hoạt động', true], ['iPhone 14 · Safari', '2 ngày trước', false], ['Windows · Chrome', '1 tuần trước', false]].map(([n, t, cur]) => `<div class="card row g12">${U.ibox('mobile-screen', 'blue', 40, 16)}<div class="f1"><b class="sm">${n}</b><div class="xs mu">${t}</div></div>${cur ? U.tag('Hiện tại', 'green') : `<button class="btn sm ghost" data-act="signOutDev">Đăng xuất</button>`}</div>`).join('')}</div>`,
  });
  CC.acts.signOutDev = (a) => { a.closest('.card').remove(); CC.toast('Đã đăng xuất thiết bị'); };
  const FAQ = [['Làm sao để đăng ký sự kiện?', 'Vào mục Sự kiện, chọn sự kiện bạn quan tâm và bấm "Đăng ký". Sau khi điền thông tin, bạn sẽ nhận được vé QR.'], ['Mã QR dùng để làm gì?', 'Mã QR là vé điện tử, đưa cho ban tổ chức quét tại cổng để check-in. Mỗi vé chỉ dùng được một lần.'], ['Tôi có thể hủy đăng ký không?', 'Có. Vào "Vé của tôi", chọn sự kiện và bấm "Hủy đăng ký" trước khi sự kiện diễn ra.'], ['Làm sao tham gia câu lạc bộ?', 'Vào Cộng đồng → Câu lạc bộ, chọn CLB và bấm "Tham gia". Một số CLB cần chờ ban chủ nhiệm duyệt đơn.'], ['Điểm rèn luyện được tính thế nào?', 'Điểm cộng khi check-in sự kiện, hoàn thành bài học và tham gia câu lạc bộ.'], ['Tôi quên mật khẩu thì sao?', 'Bấm "Quên mật khẩu?" ở màn hình đăng nhập và làm theo hướng dẫn qua email.']];
  V.help = () => ({
    title: 'Trợ giúp', head: { back: true, fallback: '/settings' },
    html: `<div class="pad col g12"><label class="searchbox in">${ic('magnifying-glass', 15)}<input data-input="hq" placeholder="Tìm câu hỏi thường gặp..." value="${esc(CC.q.hq || '')}"></label><div id="p-hq" class="col g8">${faqList()}</div>
      <div class="card col g8 c">${U.ibox('headset', 'blue', 52, 22)}<b>Cần thêm hỗ trợ?</b><span class="xs mu">Phòng Công tác sinh viên · 028 0000 0000 · ctsv@campus.edu.vn</span><button class="btn sm" data-go="/feedback">Gửi phản hồi</button></div></div>`,
    partials: { hq: () => faqList() },
  });
  const faqList = () => { const k = CC.norm(CC.q.hq || ''); const l = FAQ.filter(([q, a]) => !k || CC.norm(q + a).includes(k)); return l.length ? l.map(([q, a]) => `<details class="card faq"><summary>${esc(q)}${ic('chevron-down', 13)}</summary><p class="sm mu">${esc(a)}</p></details>`).join('') : '<p class="mu sm c">Không tìm thấy câu hỏi phù hợp.</p>'; };
  V.feedback = () => {
    const cur = CC.q.fbStars || 0;
    return {
      title: 'Góp ý & báo lỗi', head: { back: true, fallback: '/settings' },
      html: `<div class="pad"><form data-form="feedback" class="col g12" novalidate><div><b class="sm">Loại góp ý</b>${U.chips([['bug', 'Báo lỗi'], ['idea', 'Đề xuất'], ['other', 'Khác']], CC.q.fbType || 'bug', 'fbType', 'v')}</div>
        <div class="c"><b class="sm">Mức độ hài lòng</b><div class="rate">${[1, 2, 3, 4, 5].map((i) => `<button type="button" class="star ${i <= cur ? 'on' : ''}" data-act="fbStar" data-v="${i}">${ic('star', 32)}</button>`).join('')}</div></div>
        ${U.field({ name: 'text', label: 'Nội dung', area: true, rows: 5, ph: 'Mô tả vấn đề bạn gặp phải hoặc điều bạn muốn cải thiện...', req: true })}
        <div class="card row sp"><span class="sm">Đính kèm thông tin thiết bị</span>${U.toggle('device', true)}</div><div class="card row sp"><span class="sm">Cho phép liên hệ lại qua email</span>${U.toggle('contact', true)}</div>
        <button class="btn block" type="submit">Gửi góp ý</button></form></div>`,
    };
  };
  CC.acts.fbType = (a) => { CC.q.fbType = a.dataset.v; const t = document.querySelector('textarea'); const v = t.value; CC.rerender(); document.querySelector('textarea').value = v; };
  CC.acts.fbStar = (a) => { CC.q.fbStars = +a.dataset.v; const t = document.querySelector('textarea'); const v = t.value; CC.rerender(); document.querySelector('textarea').value = v; };
  CC.forms.feedback = (d, f) => { if (d.text.length < 10) return CC.setErr(f, 'text', 'Vui lòng mô tả tối thiểu 10 ký tự'); db().feedbacks.push({ id: 'f' + Date.now(), uid: api.me().id, type: CC.q.fbType || 'bug', stars: CC.q.fbStars || 0, text: d.text, ts: Date.now() }); CC.save(); CC.q.fbStars = 0; CC.q.fbType = null; CC.toast('Cảm ơn bạn đã góp ý!'); CC.back('/settings'); };

  /* ---------- create event (organizer / admin) ---------- */
  V.eventNew = () => {
    const adm = api.isAdmin(), cats = Object.entries(CC.CATS).map(([k, c]) => [k, c.name]), d = new Date(Date.now() + 7 * 864e5), dv = `${d.getFullYear()}-${p2(d.getMonth() + 1)}-${p2(d.getDate())}`;
    return {
      title: 'Tạo sự kiện', head: { back: true, fallback: adm ? '/admin/content' : '/profile' },
      html: `<div class="pad col g12">${adm ? '' : `<div class="note">${ic('circle-info', 14)} Sự kiện sẽ được quản trị viên xét duyệt trước khi xuất bản.</div>`}<form data-form="eventNew" class="col g12" novalidate>
        ${U.field({ name: 'title', label: 'Tên sự kiện', icon: 'pen', req: true, ph: 'Ví dụ: Workshop Python cơ bản' })}${U.field({ name: 'cat', label: 'Danh mục', options: cats })}
        <div class="row g10"><div class="f1">${U.field({ name: 'date', label: 'Ngày', type: 'date', req: true, value: dv })}</div><div class="f1">${U.field({ name: 'time', label: 'Giờ bắt đầu', type: 'time', req: true, value: '09:00' })}</div></div>
        <div class="row g10"><div class="f1">${U.field({ name: 'dur', label: 'Thời lượng (giờ)', type: 'number', value: '2', attrs: 'min="1" max="24"' })}</div><div class="f1">${U.field({ name: 'cap', label: 'Số chỗ', type: 'number', value: '100', attrs: 'min="1"' })}</div></div>
        ${U.field({ name: 'place', label: 'Địa điểm', icon: 'location-dot', req: true, ph: 'Hội trường A' })}${U.field({ name: 'fee', label: 'Phí tham gia (đ, 0 = miễn phí)', type: 'number', value: '0', attrs: 'min="0" step="1000"' })}
        ${U.field({ name: 'org', label: 'Đơn vị tổ chức', value: adm ? 'Phòng Công tác sinh viên' : 'CLB Công nghệ thông tin' })}${U.field({ name: 'desc', label: 'Mô tả', area: true, rows: 4, req: true, ph: 'Giới thiệu nội dung, đối tượng, quyền lợi...' })}
        <button class="btn block" type="submit">${adm ? 'Xuất bản sự kiện' : 'Gửi duyệt'}</button></form></div>`,
    };
  };
  CC.forms.eventNew = (d, f) => {
    let bad = false; const er = (n, m) => { CC.setErr(f, n, m); bad = true; };
    if (d.title.length < 5) er('title', 'Tên sự kiện tối thiểu 5 ký tự'); if (d.place.length < 2) er('place', 'Vui lòng nhập địa điểm'); if (d.desc.length < 20) er('desc', 'Mô tả tối thiểu 20 ký tự');
    const [y, m, dd] = d.date.split('-').map(Number), [h, mi] = d.time.split(':').map(Number), start = new Date(y, m - 1, dd, h, mi).getTime();
    if (start < Date.now()) er('date', 'Thời gian phải ở tương lai'); if (!(+d.cap > 0)) er('cap', 'Số chỗ không hợp lệ');
    if (bad) return; const adm = api.isAdmin();
    api.createEvent({ title: d.title, cat: d.cat, start, dur: +d.dur || 2, place: d.place, fee: +d.fee || 0, cap: +d.cap, org: d.org, desc: d.desc, agenda: [[d.time, 'Bắt đầu chương trình']] }, adm);
    CC.toast(adm ? 'Đã xuất bản sự kiện' : 'Đã gửi sự kiện chờ duyệt'); CC.go(adm ? '/admin/content' : '/events', true);
  };

  /* ---------- check-in scanner (admin / organizer) ---------- */
  V.checkin = () => {
    const me = api.me(); if (!['admin', 'organizer'].includes(me.role)) return { title: 'Check-in', head: { back: true }, html: U.empty('lock', 'Không có quyền truy cập', 'Chỉ ban tổ chức và quản trị viên được check-in sự kiện.') };
    const res = CC.q.ckRes, evs = api.publishedEvents().filter((e) => api.activeRegs(e.id).length), sel = CC.q.ckEv || (evs[0] && evs[0].id);
    const regs = sel ? api.activeRegs(sel) : [], done = regs.filter((r) => r.checkedIn).length;
    return {
      title: 'Check-in sự kiện', tab: me.role === 'admin' ? 'content' : undefined, head: { back: true, fallback: me.role === 'admin' ? '/admin' : '/profile' },
      html: `<div class="pad col g14"><div class="scan">${ic('qrcode', 46)}<b>Nhập hoặc quét mã vé</b><span class="xs">Dùng máy quét QR (nhập vào ô bên dưới) hoặc chọn vé thử</span></div>
        <form data-form="ck" class="row g8" novalidate><input class="plain" name="code" placeholder="Mã vé, vd: CC-E2-1-0185" autocomplete="off" required><button class="btn" type="submit">Check-in</button></form>
        ${res ? `<div class="card col g6 ${res.ok ? 'res-ok' : 'res-bad'}"><div class="row g10">${U.ibox(res.ok ? 'circle-check' : 'circle-xmark', res.ok ? 'green' : 'red', 42, 18)}<b>${res.ok ? 'Check-in thành công' : esc(res.err)}</b></div>${res.user ? `<div class="kv"><span>Người tham gia</span><b>${esc(res.user.name)}</b></div><div class="kv"><span>MSSV</span><b>${esc(res.user.sid)}</b></div><div class="kv"><span>Sự kiện</span><b>${esc(res.ev.title)}</b></div>` : ''}</div>` : ''}
        <h3 class="h2">Danh sách vé theo sự kiện</h3>${U.field({ name: 'ev', label: 'Sự kiện', options: evs.map((e) => [e.id, e.title]), value: sel }).replace('<select ', '<select data-act="ckEv" ')}
        <div class="card row sp"><span class="sm">Đã check-in</span><b>${done}/${regs.length}</b></div>
        <div class="col g8">${regs.map((r) => { const u = api.user(r.uid); return `<div class="card row g10">${U.avatar(u, 36)}<div class="f1"><b class="sm">${esc(u.name)}</b><div class="xs mu">${r.code}</div></div>${r.checkedIn ? U.tag('Đã vào', 'green') : `<button class="btn sm ghost" data-act="ckScan" data-code="${r.code}">Quét thử</button>`}</div>`; }).join('') || '<p class="mu sm c">Chưa có người đăng ký.</p>'}</div></div>`,
    };
  };
  document.addEventListener('change', (e) => { if (e.target.dataset && e.target.dataset.act === 'ckEv') { CC.q.ckEv = e.target.value; CC.rerender(); } });
  CC.forms.ck = (d) => { CC.q.ckRes = api.checkIn(d.code); if (CC.q.ckRes.ok) CC.toast('Check-in thành công'); else CC.toast(CC.q.ckRes.err, 'err'); CC.rerender(); };
  CC.acts.ckScan = (a) => { CC.q.ckRes = api.checkIn(a.dataset.code); CC.toast(CC.q.ckRes.ok ? 'Check-in thành công' : CC.q.ckRes.err, CC.q.ckRes.ok ? 'ok' : 'err'); CC.rerender(); };
})();
