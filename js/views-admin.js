/* Admin: dashboard, users, approval queue, reports */
(function () {
  const { esc, ic, api, ui: U, fmtDate, rel, norm } = CC;
  const V = CC.views, db = () => CC.db(), R = CC.route, AD = { auth: true, admin: true };
  R('/admin', 'adminHome', AD); R('/admin/users', 'adminUsers', AD); R('/admin/content', 'adminContent', AD); R('/admin/reports', 'adminReports', AD);

  const ROLE = { student: 'Sinh viên', organizer: 'Ban tổ chức', admin: 'Quản trị' };
  const ST = { active: ['Hoạt động', 'green'], locked: ['Đã khóa', 'red'] };

  /* ---- dashboard ---- */
  const lineChart = (m, max) => {
    const W = 320, H = 120, pad = 14, st = (W - pad * 2) / Math.max(1, m.length - 1), pts = m.map((x, i) => [pad + i * st, H - 10 - (x.n / max) * (H - 30)]);
    const line = pts.map((q) => q.join(',')).join(' '), area = `${pad},${H - 10} ${line} ${pad + (m.length - 1) * st},${H - 10}`;
    return `<svg class="admline" viewBox="0 0 ${W} ${H + 18}" preserveAspectRatio="none" role="img" aria-label="Biểu đồ lượt đăng ký"><polygon points="${area}" fill="var(--pale)" opacity=".8"/><polyline points="${line}" fill="none" stroke="#1565D8" stroke-width="2.2" stroke-linejoin="round" stroke-linecap="round"/>${pts.map((q, i) => `<circle cx="${q[0]}" cy="${q[1]}" r="3" fill="#fff" stroke="#1565D8" stroke-width="2"/><text x="${q[0]}" y="${q[1] - 8}" font-size="10" font-weight="700" text-anchor="middle" fill="currentColor">${m[i].n}</text><text x="${q[0]}" y="${H + 12}" font-size="10" text-anchor="middle" fill="#8A9BB8">${m[i].label}</text>`).join('')}</svg>`;
  };
  V.adminHome = () => {
    const s = api.adminStats(), max = Math.max(...s.monthly.map((m) => m.n), 1), cats = Object.entries(s.byCat), cmax = Math.max(...cats.map((c) => c[1]), 1);
    const kpi = (icon, tone, n, l) => `<div class="stat">${U.ibox(icon, tone, 36, 15)}<b class="big">${n}</b><span class="xs mu">${l}</span></div>`;
    const q = api.queue().slice(0, 3);
    return {
      title: 'Tổng quan quản trị', tab: 'admin', head: { menu: true },
      html: `<div class="pad col g16">
        <div class="stats">${kpi('users', 'blue', s.users, 'Người dùng')}${kpi('calendar-days', 'green', s.events, 'Sự kiện đang mở')}${kpi('ticket', 'orange', s.regs, 'Lượt đăng ký')}${kpi('people-group', 'purple', s.clubs, 'Câu lạc bộ')}</div>
        <div class="card"><div class="row sp"><b>Lượt đăng ký 6 tháng</b><span class="tag t-blue">${s.rate}% check-in</span></div>
          ${lineChart(s.monthly, max)}</div>
        <div class="card"><b>Đăng ký theo danh mục</b><div class="col g8 mt">${cats.map(([k, n]) => `<div><div class="row sp xs"><span>${esc((CC.CATS[k] || { name: k }).name)}</span><b>${n}</b></div><div class="bar"><i style="width:${Math.round((n / cmax) * 100)}%"></i></div></div>`).join('') || '<p class="mu sm">Chưa có dữ liệu</p>'}</div></div>
        <div class="sec"><h2 class="h2">Cần xử lý <span class="tag t-red">${s.pending}</span></h2><button class="link sm" data-go="/admin/content">Xem tất cả</button></div>
        ${q.length ? `<div class="col g8">${q.map(queueRow).join('')}</div>` : U.empty('circle-check', 'Đã xử lý hết', 'Không còn mục nào chờ duyệt.')}
        <div class="grid2"><button class="card row g10 clk" data-go="/admin/checkin">${U.ibox('qrcode', 'purple', 38, 16)}<b class="sm">Check-in</b></button><button class="card row g10 clk" data-go="/admin/reports">${U.ibox('chart-column', 'green', 38, 16)}<b class="sm">Báo cáo</b></button><button class="card row g10 clk" data-go="/admin/event/new">${U.ibox('plus', 'blue', 38, 16)}<b class="sm">Tạo sự kiện</b></button></div></div>`,
    };
  };

  /* ---- queue rows ---- */
  const queueRow = (it) => {
    const d = db();
    if (it.kind === 'event') { const e = api.event(it.id); return `<div class="card col g8"><div class="row g10">${U.ibox('calendar-plus', 'blue', 40, 16)}<div class="f1"><b class="sm">${esc(e.title)}</b><div class="xs mu">${esc(e.org)} · ${fmtDate(e.start)}</div></div>${U.tag('Sự kiện', 'blue')}</div><div class="row g8"><button class="btn sm f1" data-act="qEvent" data-id="${e.id}" data-v="1">Duyệt</button><button class="btn sm ghost f1" data-act="qEvent" data-id="${e.id}" data-v="0">Từ chối</button><button class="btn sm light" data-go="/events/${e.id}">Xem</button></div></div>`; }
    if (it.kind === 'report') { const p = api.post(it.id), u = api.user(p.author); return `<div class="card col g8"><div class="row g10">${U.ibox('flag', 'red', 40, 16)}<div class="f1"><b class="sm">Bài viết bị báo cáo (${p.reports.length})</b><div class="xs mu">${esc(u ? u.name : '')} · ${esc(p.reports[0].reason)}</div></div>${U.tag('Báo cáo', 'red')}</div><p class="sm clamp">${esc(p.text)}</p><div class="row g8"><button class="btn sm danger f1" data-act="qReport" data-id="${p.id}" data-v="1">Gỡ bài</button><button class="btn sm ghost f1" data-act="qReport" data-id="${p.id}" data-v="0">Bỏ qua</button></div></div>`; }
    if (it.kind === 'club') { const [kid, uid] = it.id.split(':'), k = api.club(kid), u = api.user(uid); return `<div class="card col g8"><div class="row g10">${U.avatar(u, 40)}<div class="f1"><b class="sm">${esc(u.name)}</b><div class="xs mu">Xin tham gia ${esc(k.name)}</div></div>${U.tag('CLB', 'purple')}</div><div class="row g8"><button class="btn sm f1" data-act="qClub" data-k="${kid}" data-u="${uid}" data-v="1">Chấp nhận</button><button class="btn sm ghost f1" data-act="qClub" data-k="${kid}" data-u="${uid}" data-v="0">Từ chối</button></div></div>`; }
    const a = d.apps.find((x) => x.id === it.id), j = api.job(a.jobId), u = api.user(a.uid);
    return `<div class="card col g8"><div class="row g10">${U.avatar(u, 40)}<div class="f1"><b class="sm">${esc(u.name)}</b><div class="xs mu">Ứng tuyển: ${esc(j.title)}</div></div>${U.tag('Hồ sơ', 'orange')}</div><div class="row g8"><button class="btn sm f1" data-act="qApp" data-id="${a.id}" data-v="reviewing">Xem xét</button><button class="btn sm ghost f1" data-act="qApp" data-id="${a.id}" data-v="rejected">Từ chối</button></div></div>`;
  };

  /* ---- content queue ---- */
  V.adminContent = () => {
    const tab = (CC.q.aq = CC.q.aq || 'all'), all = api.queue(), l = tab === 'all' ? all : all.filter((x) => x.kind === tab);
    const cnt = (k) => all.filter((x) => x.kind === k).length;
    const recent = db().events.filter((e) => e.status === 'published' || e.status === 'rejected').slice(0, 6);
    return {
      title: 'Duyệt nội dung', tab: 'content', head: { menu: true },
      html: `<div class="pad col g12"><div class="chips scrollx">${[['all', 'Tất cả', all.length], ['event', 'Sự kiện', cnt('event')], ['report', 'Báo cáo', cnt('report')], ['club', 'CLB', cnt('club')], ['app', 'Hồ sơ', cnt('app')]].map(([k, t, n]) => `<button class="chip ${tab === k ? 'on' : ''}" data-act="aqTab" data-v="${k}">${t} (${n})</button>`).join('')}</div>
        ${l.length ? `<div class="col g8">${l.map(queueRow).join('')}</div>` : U.empty('circle-check', 'Không có mục chờ duyệt', 'Mọi nội dung đã được xử lý.')}
        <div class="sec"><h2 class="h2">Sự kiện gần đây</h2></div>
        <div class="col g8">${recent.map((e) => `<div class="card row g10 clk" data-go="/events/${e.id}"><div class="f1"><b class="sm clamp">${esc(e.title)}</b><div class="xs mu">${fmtDate(e.start)} · ${api.regCount(e)}/${e.cap} chỗ</div></div>${U.tag(e.status === 'published' ? 'Đã xuất bản' : 'Từ chối', e.status === 'published' ? 'green' : 'red')}</div>`).join('')}</div></div>`,
    };
  };
  CC.acts.aqTab = (a) => { CC.q.aq = a.dataset.v; CC.rerender(); };
  CC.acts.qEvent = (a) => { const ok = a.dataset.v === '1'; api.decideEvent(a.dataset.id, ok); CC.toast(ok ? 'Đã duyệt sự kiện' : 'Đã từ chối sự kiện', ok ? 'ok' : ''); CC.rerender(); };
  CC.acts.qReport = (a) => { const hide = a.dataset.v === '1'; api.resolveReport(a.dataset.id, hide); CC.toast(hide ? 'Đã gỡ bài viết' : 'Đã bỏ qua báo cáo', 'ok'); CC.rerender(); };
  CC.acts.qClub = (a) => { const ok = a.dataset.v === '1'; api.decideClub(a.dataset.k, a.dataset.u, ok); CC.toast(ok ? 'Đã chấp nhận thành viên' : 'Đã từ chối đơn', 'ok'); CC.rerender(); };
  CC.acts.qApp = (a) => { api.setAppStatus(a.dataset.id, a.dataset.v); CC.toast('Đã cập nhật hồ sơ', 'ok'); CC.rerender(); };

  /* ---- users ---- */
  const uFilter = () => (CC.q.uf = CC.q.uf || { role: 'all', q: '' });
  const userList = () => { const f = uFilter(), k = norm(CC.q.uq || ''); return db().users.filter((u) => (f.role === 'all' || u.role === f.role) && (!k || norm(u.name + ' ' + u.sid + ' ' + u.email).includes(k))); };
  V.adminUsers = () => {
    const f = uFilter();
    const part = () => { const l = userList(); return l.length ? `<p class="mu sm">${l.length} người dùng</p><div class="col g8">${l.map((u) => `<div class="card row g10 clk" data-act="userSheet" data-id="${u.id}">${U.avatar(u, 42)}<div class="f1"><b>${esc(u.name)}</b><div class="xs mu">${esc(u.sid)} · ${esc(u.email)}</div></div><div class="col g4" style="align-items:flex-end">${U.tag(ROLE[u.role], u.role === 'admin' ? 'purple' : u.role === 'organizer' ? 'orange' : 'blue')}${U.tag(...ST[u.status])}</div></div>`).join('')}</div>` : U.empty('users', 'Không tìm thấy', 'Thử từ khóa khác.'); };
    return {
      title: 'Người dùng', tab: 'users', head: { menu: true }, partials: { u: part },
      html: `<div class="pad col g12"><div class="row g8"><label class="searchbox in f1">${ic('magnifying-glass', 15)}<input data-input="uq" id="uq" value="${esc(CC.q.uq || '')}" placeholder="Tìm theo tên, MSSV, email..."></label><button class="btn sq exbtn" data-act="exportUsers" aria-label="Xuất CSV">${ic('download', 15)}</button></div>
        ${U.chips([['all', 'Tất cả'], ['student', 'Sinh viên'], ['organizer', 'Ban tổ chức'], ['admin', 'Quản trị']], f.role, 'uRole')}<div id="p-u">${part()}</div></div>`,
    };
  };
  const _p = CC.partial; CC.partial = (n) => (n === 'uq' ? _p('u') : _p(n));
  CC.acts.uRole = (a) => { uFilter().role = a.dataset.v; CC.rerender(); };
  CC.acts.exportUsers = () => { api.exportCSV('nguoi-dung.csv', [['MSSV', 'Họ tên', 'Email', 'Khoa', 'Vai trò', 'Trạng thái'], ...userList().map((u) => [u.sid, u.name, u.email, u.faculty, ROLE[u.role], ST[u.status][0]])]); CC.toast('Đã xuất danh sách người dùng', 'ok'); };
  CC.acts.userSheet = (a) => {
    const u = api.user(a.dataset.id), me = api.me(), self = u.id === me.id, regs = db().regs.filter((r) => r.uid === u.id).length;
    CC.sheet(`<div class="col g12 c">${U.avatar(u, 64)}<div><b class="h2">${esc(u.name)}</b><div class="xs mu">${esc(u.email)}</div></div></div>
      <div class="kv mt"><span>MSSV</span><b>${esc(u.sid)}</b><span>Khoa</span><b>${esc(u.faculty || '—')}</b><span>Đăng ký sự kiện</span><b>${regs}</b><span>Vai trò</span><b>${ROLE[u.role]}</b><span>Trạng thái</span><b>${ST[u.status][0]}</b></div>
      ${self ? '<p class="note warn mt">Đây là tài khoản của bạn.</p>' : `<div class="col g8 mt"><label class="lbl">Đổi vai trò</label>${U.chips(Object.entries(ROLE), u.role, 'setRole')}
        <button class="btn block ${u.status === 'active' ? 'danger-o' : ''}" data-act="toggleLock" data-id="${u.id}">${u.status === 'active' ? 'Khóa tài khoản' : 'Mở khóa tài khoản'}</button></div>`}
      <button class="btn ghost block mt" data-act="closeLayer">Đóng</button>`);
    CC._uid = u.id;
  };
  CC.acts.setRole = (a) => { api.setRole(CC._uid, a.dataset.v); CC.toast('Đã đổi vai trò', 'ok'); CC.closeLayer(); CC.rerender(); };
  CC.acts.toggleLock = (a) => { const u = api.user(a.dataset.id), lock = u.status === 'active'; CC.dialog({ title: lock ? 'Khóa tài khoản?' : 'Mở khóa tài khoản?', text: `${u.name} ${lock ? 'sẽ không thể đăng nhập.' : 'có thể đăng nhập trở lại.'}`, ok: lock ? 'Khóa' : 'Mở khóa', danger: lock, icon: lock ? 'lock' : 'unlock', tone: lock ? 'red' : 'green', onOk: () => { api.setUserStatus(u.id, lock ? 'locked' : 'active'); CC.toast(lock ? 'Đã khóa tài khoản' : 'Đã mở khóa', 'ok'); CC.rerender(); } }); };

  /* ---- reports ---- */
  V.adminReports = () => {
    const s = api.adminStats(), d = db(), top = d.events.filter((e) => e.status === 'published').map((e) => ({ e, n: api.regCount(e) })).sort((a, b) => b.n - a.n).slice(0, 5);
    const rows = [['Sự kiện', 'Danh mục', 'Thời gian', 'Địa điểm', 'Sức chứa', 'Đã đăng ký', 'Check-in'], ...d.events.filter((e) => e.status === 'published').map((e) => [e.title, (CC.CATS[e.cat] || {}).name, new Date(e.start).toLocaleString('vi-VN'), e.place, e.cap, api.regCount(e), d.regs.filter((r) => r.eventId === e.id && r.checkedIn).length])];
    window._rep = rows;
    return {
      title: 'Báo cáo & thống kê', tab: 'reports', head: { menu: true },
      html: `<div class="pad col g16"><div class="stats">
        <div class="stat"><b class="big">${s.rate}%</b><span class="xs mu">Tỷ lệ check-in</span></div><div class="stat"><b class="big">${s.checked}/${s.regs}</b><span class="xs mu">Đã check-in</span></div>
        <div class="stat"><b class="big">${s.active}</b><span class="xs mu">Tài khoản hoạt động</span></div><div class="stat"><b class="big">${d.feedbacks.length}</b><span class="xs mu">Góp ý nhận được</span></div></div>
        <div class="card"><b>Top sự kiện</b><div class="col g10 mt">${top.map(({ e, n }, i) => `<div class="row g10"><span class="num">${i + 1}</span><div class="f1"><b class="sm clamp">${esc(e.title)}</b><div class="bar"><i style="width:${Math.min(100, Math.round((n / e.cap) * 100))}%"></i></div></div><b class="sm">${n}/${e.cap}</b></div>`).join('')}</div></div>
        <div class="card col g10"><b>Xuất báo cáo</b><button class="btn block" data-act="expEvents">${ic('download', 15)} Báo cáo sự kiện (CSV)</button><button class="btn ghost block" data-act="exportUsers">${ic('download', 15)} Danh sách người dùng (CSV)</button></div>
        <div class="sec"><h2 class="h2">Góp ý gần đây</h2></div>
        <div class="col g8">${d.feedbacks.slice(-5).reverse().map((f) => `<div class="card"><div class="row sp"><b class="sm">${esc({ bug: 'Báo lỗi', idea: 'Đề xuất', other: 'Khác' }[f.type] || 'Góp ý')}</b><span class="xs mu">${rel(f.ts)}</span></div><p class="sm mu">${esc(f.text || f.content || '')}</p></div>`).join('') || '<p class="mu sm">Chưa có góp ý.</p>'}</div></div>`,
    };
  };
  CC.acts.expEvents = () => { api.exportCSV('bao-cao-su-kien.csv', window._rep); CC.toast('Đã xuất báo cáo', 'ok'); };
})();
