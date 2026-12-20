/* Home, search, events, tickets, learning */
(function () {
  const { esc, ic, api, ui: U, fmtDate, fmtTime, fmtLong, rel, money, norm } = CC;
  const V = CC.views, db = () => CC.db(), R = CC.route, S = { auth: true, studentOnly: true };

  R('/home', 'home', S); R('/menu', 'home', S); R('/search', 'search', S);
  R('/events', 'events', S); R('/events/:id', 'eventDetail', { auth: true }); R('/events/:id/register', 'eventRegister', S); R('/events/:id/rate', 'eventRate', S);
  R('/ticket/:id', 'ticket', S); R('/my-events', 'myEvents', S); R('/saved', 'saved', S);
  R('/learn', 'learn', S); R('/learn/:id', 'course', S); R('/docs', 'docs', S); R('/docs/upload', 'docUpload', S);

  /* ---------- shared pieces ---------- */
  const eventStatusTag = (e) => { const s = api.evState(e); return s === 'ended' ? U.tag('Đã kết thúc', 'gray') : s === 'live' ? U.tag('Đang diễn ra', 'green') : api.seatsLeft(e) <= 0 ? U.tag('Hết chỗ', 'red') : ''; };
  const seatBar = (e) => { const n = api.regCount(e), p = Math.min(100, Math.round((n / e.cap) * 100)); return `<div class="seat"><div class="bar"><i style="width:${p}%"></i></div><span class="xs mu">${n}/${e.cap} người đăng ký</span></div>`; };
  const eventCard = (e, compact) => {
    const c = CC.CATS[e.cat], reg = api.myReg(e.id), saved = api.isSaved('events', e.id), st = api.evState(e), full = api.seatsLeft(e) <= 0;
    const btn = reg ? `<button class="btn sm light block" data-go="/ticket/${reg.id}">${ic('qrcode', 12)} Xem vé QR</button>` : st === 'ended' ? '' : `<button class="btn sm light block" ${full ? 'disabled' : `data-go="/events/${e.id}/register"`}>${full ? 'Hết chỗ' : 'Đăng ký'}</button>`;
    if (!compact) return `<article class="card ev grid" data-go="/events/${e.id}">
      <div class="evc">${U.cover(e.cat, 96, 12)}<button class="fab-save ${saved ? 'on' : ''}" data-act="saveEv" data-id="${e.id}" aria-label="Lưu sự kiện">${ic('bookmark', 12)}</button></div>
      <div class="evb"><h3 class="evt">${esc(e.title)}</h3>
      <div class="meta">${ic('calendar-days', 12)}<span>${fmtDate(e.start)}</span></div>
      <div class="meta">${ic('location-dot', 12)}<span>${esc(e.place)}</span></div>${btn}</div></article>`;
    return `<article class="card ev compact" data-go="/events/${e.id}">
      <div class="evc">${U.cover(e.cat, 96, 12)}</div>
      <div class="evb"><div class="row g6 wrap">${U.tag(c.name, c.tone)}${e.fee ? U.tag(money(e.fee), 'orange') : U.tag('Miễn phí', 'green')}${eventStatusTag(e)}</div>
      <h3 class="evt">${esc(e.title)}</h3>
      <div class="meta">${ic('calendar-days', 12)}<span>${fmtDate(e.start)} · ${fmtTime(e.start)}</span></div>
      <div class="meta">${ic('location-dot', 12)}<span>${esc(e.place)}</span></div></div></article>`;
  };
  CC.eventCard = eventCard;
  CC.acts.saveEv = (a, ev) => { ev.stopPropagation(); const on = api.toggleSave('events', a.dataset.id); CC.toast(on ? 'Đã lưu sự kiện' : 'Đã bỏ lưu'); CC.rerender(); };
  CC.acts.share = (a) => {
    const url = location.href.split('#')[0] + a.dataset.h; const t = a.dataset.t || 'CampusConnect';
    CC.sheet(`<h3 class="h2">Chia sẻ</h3><p class="mu sm">${esc(t)}</p><div class="col g10 mt">
      <button class="btn ghost block" data-act="copyLink" data-url="${esc(url)}">${ic('copy', 15)} Sao chép liên kết</button>
      <button class="btn ghost block" data-act="nativeShare" data-url="${esc(url)}" data-t="${esc(t)}">${ic('share-nodes', 15)} Chia sẻ qua ứng dụng khác</button>
      <button class="btn ghost block" data-act="closeLayer">Đóng</button></div>`);
  };
  CC.acts.copyLink = (a) => { (navigator.clipboard ? navigator.clipboard.writeText(a.dataset.url) : Promise.reject()).then(() => CC.toast('Đã sao chép liên kết')).catch(() => CC.toast('Không thể sao chép tự động', 'err')); CC.closeLayer(); };
  CC.acts.nativeShare = (a) => { if (navigator.share) navigator.share({ title: a.dataset.t, url: a.dataset.url }).catch(() => {}); else CC.toast('Trình duyệt không hỗ trợ chia sẻ', 'err'); CC.closeLayer(); };

  /* ---------- home ---------- */
  V.home = () => {
    const me = api.me(), st = api.stats(me.id), settings = api.settings();
    const ups = api.publishedEvents().filter((e) => api.evState(e) !== 'ended').sort((a, b) => a.start - b.start);
    const rec = ups.slice().sort((a, b) => (me.interests.includes(b.cat) ? 1 : 0) - (me.interests.includes(a.cat) ? 1 : 0) || a.start - b.start);
    const feat = rec[0], myUp = api.myRegs().filter((r) => r.status === 'confirmed' && api.evState(api.event(r.eventId)) !== 'ended').length;
    const ns = api.myNotifs().slice(0, 3), opps = db().jobs.filter((j) => j.deadline > Date.now()).sort((a, b) => a.deadline - b.deadline).slice(0, 2);
    const learning = db().courses.map((c) => ({ c, p: api.pct(c) })).filter((x) => x.p > 0 && x.p < 100)[0];
    const grid = [['/events', 'calendar-days', 'Sự kiện', 'orange'], ['/learn', 'book-open', 'Học tập', 'blue'], ['/opps', 'briefcase', 'Cơ hội', 'green'], ['/community', 'users', 'Cộng đồng', 'purple'], ['/calendar', 'calendar-check', 'Lịch', 'red'], ['/clubs', 'people-group', 'CLB', 'gray'], ['/my-events', 'qrcode', 'Mã QR', 'blue'], ['/search', 'magnifying-glass', 'Tìm kiếm', 'green']];
    return {
      title: 'Trang chủ', tab: 'home', head: { menu: true, logo: true, right: [{ icon: 'bell', go: '/notifications', badge: api.unread() || '', label: 'Thông báo' }] },
      html: `<div class="pad col g16">
        <div><h1 class="h1">Xin chào, ${esc(me.name.split(' ').slice(-1)[0])}! 👋</h1><p class="mu sm">Chào mừng bạn quay trở lại!</p></div>
        <button class="searchbox" data-go="/search">${ic('magnifying-glass', 15)}<span>Tìm kiếm khóa học, sự kiện, tài liệu...</span></button>
        ${feat ? `<div class="banner" data-go="/events/${feat.id}"><img src="assets/art_campus.svg" alt=""><div class="bt"><b class="h2">${esc(feat.title)}</b><span class="sm">${fmtLong(feat.start)} · ${esc(feat.place)}</span><span class="btn sm light">Xem chi tiết</span></div></div>` : ''}
        <div class="qgrid">${grid.map(([p, i, l, t]) => `<button class="q" data-go="${p}">${U.ibox(i, t, 52, 21)}<span>${l}</span></button>`).join('')}</div>
        <div class="stats">
          <div class="card stat" data-go="/my-events">${U.ibox('calendar-days', 'blue', 36, 15)}<b>${myUp}</b><span>Sự kiện sắp tham gia</span></div>
          <div class="card stat" data-go="/notifications">${U.ibox('bell', 'orange', 36, 15)}<b>${api.unread()}</b><span>Thông báo mới</span></div>
          <div class="card stat" data-go="/opps">${U.ibox('briefcase', 'green', 36, 15)}<b>${db().jobs.filter((j) => j.deadline > Date.now()).length}</b><span>Cơ hội đang mở</span></div>
          <div class="card stat" data-go="/achievements">${U.ibox('trophy', 'purple', 36, 15)}<b>${st.points}</b><span>Điểm rèn luyện</span></div></div>
        ${learning ? `<section><div class="sec"><h2 class="h2">Tiếp tục học</h2><a class="link sm" href="#/learn">Xem tất cả</a></div><div class="card row g12 clk" data-go="/learn/${learning.c.id}">${U.ibox('book-open', 'purple', 46, 20)}<div class="f1"><b>${esc(learning.c.title)}</b><div class="bar mt4"><i style="width:${learning.p}%"></i></div><span class="xs mu">Đã học ${learning.p}%</span></div>${ic('chevron-right', 14, 'mu')}</div></section>` : ''}
        <section><div class="sec"><h2 class="h2">Sự kiện sắp diễn ra</h2><a class="link sm" href="#/events">Xem tất cả</a></div><div class="grid2 evgrid">${rec.slice(0, 2).map((e) => eventCard(e)).join('')}</div></section>
        <section><div class="sec"><h2 class="h2">Thông báo mới nhất</h2><a class="link sm" href="#/notifications">Xem tất cả</a></div><div class="col g8">${ns.map(notifRow).join('') || '<p class="mu sm">Chưa có thông báo.</p>'}</div></section>
        <section><div class="sec"><h2 class="h2">Cơ hội nổi bật</h2><a class="link sm" href="#/opps">Xem tất cả</a></div><div class="col g8">${opps.map((j) => CC.oppRow(j, true)).join('')}</div></section></div>`,
    };
  };
  const notifRow = (n) => `<div class="card row g12 clk ${n.read ? '' : 'unread'}" data-go="/notification/${n.id}">${U.ibox(n.icon, n.tone, 36, 14)}<div class="f1"><b>${esc(n.title)}</b><div class="xs mu">${rel(n.ts)}</div></div>${ic('chevron-right', 13, 'mu')}</div>`;
  CC.notifRow = notifRow;
  CC.acts.menu = () => {
    const me = api.me(), adm = me.role === 'admin', un = api.unread();
    const items = adm ? [['/admin', 'gauge', 'Tổng quan', 'blue'], ['/admin/users', 'users', 'Người dùng', 'purple'], ['/admin/content', 'file-lines', 'Duyệt nội dung', 'orange'], ['/admin/checkin', 'qrcode', 'Check-in sự kiện', 'green'], ['/admin/reports', 'chart-column', 'Báo cáo', 'blue'], ['/settings', 'gear', 'Cài đặt', 'gray']]
      : [['/home', 'house', 'Trang chủ', 'blue'], ['/learn', 'book-open', 'Học tập', 'blue'], ['/events', 'calendar-days', 'Sự kiện', 'gray'], ['/community', 'users', 'Cộng đồng', 'purple'], ['/opps', 'briefcase', 'Cơ hội', 'green'], ['/calendar', 'calendar-check', 'Lịch cá nhân', 'green'], ['/notifications', 'bell', 'Thông báo', 'orange'], ['/profile', 'user', 'Hồ sơ', 'purple'], ['/settings', 'gear', 'Cài đặt', 'gray'], ...(me.role === 'organizer' ? [['/organizer/new', 'plus', 'Tạo sự kiện', 'blue']] : []), ['/saved', 'bookmark', 'Đã lưu', 'purple']];
    CC.sheet(`<div class="menuhead"><h2>Menu</h2><button class="hbtn" data-act="closeLayer" aria-label="Đóng">${ic('xmark', 18)}</button></div>
      <button class="card row g12 menuuser" data-go="${adm ? '/settings' : '/profile'}">${U.avatar(me, 48)}<div class="f1 tl"><b>${esc(me.name)}</b><div class="xs mu">Xem hồ sơ</div></div>${ic('chevron-right', 13, 'mu')}</button>
      <div class="card menulist">${items.map(([p, i, l, t]) => `<button data-go="${p}">${U.ibox(i, t, 34, 14)}<span>${l}</span>${p === '/notifications' && un ? `<em class="mbadge">${un}</em>` : ''}${ic('chevron-right', 12, 'mu')}</button>`).join('')}<button class="red" data-act="logout">${U.ibox('right-from-bracket', 'red', 34, 14)}<span>Đăng xuất</span></button></div>`);
    const sh = document.querySelector('#layer .sheet'); if (sh) sh.classList.add('menupage');
  };
  CC.acts.logout = () => CC.dialog({ icon: 'right-from-bracket', tone: 'red', title: 'Đăng xuất?', text: 'Bạn sẽ cần đăng nhập lại để tiếp tục sử dụng CampusConnect.', ok: 'Đăng xuất', danger: true, onOk: () => { api.logout(); CC.toast('Đã đăng xuất'); CC.go('/welcome', true); } });
  CC.closeLayerThen = (f) => { CC.closeLayer(); f(); };

  /* ---------- search ---------- */
  const searchAll = (q, scope) => {
    const k = norm(q).trim(); if (!k) return null; const has = (...f) => f.some((x) => norm(x).includes(k));
    const d = db();
    return {
      events: scope === 'all' || scope === 'events' ? api.publishedEvents().filter((e) => has(e.title, e.place, e.org, CC.CATS[e.cat].name)) : [],
      courses: scope === 'all' || scope === 'learn' ? d.courses.filter((c) => has(c.title, c.teacher)) : [],
      docs: scope === 'all' || scope === 'learn' ? d.docs.filter((x) => has(x.title, x.author)) : [],
      clubs: scope === 'all' || scope === 'clubs' ? d.clubs.filter((c) => has(c.name, c.desc)) : [],
      jobs: scope === 'all' || scope === 'opps' ? d.jobs.filter((j) => has(j.title, j.org, j.tags.join(' '))) : [],
    };
  };
  V.search = ({ query }) => {
    if (query.q && CC.q.s === undefined) CC.q.s = query.q;
    CC.q.s = CC.q.s || ''; CC.q.sScope = CC.q.sScope || 'all';
    const part = () => {
      const r = searchAll(CC.q.s, CC.q.sScope);
      if (!r) return `<div class="empty">${U.ibox('magnifying-glass', 'blue', 64, 26)}<b>Tìm kiếm mọi thứ</b><p>Nhập từ khóa để tìm sự kiện, khóa học, tài liệu, câu lạc bộ và cơ hội.</p></div><div class="sec"><h3 class="h2">Gợi ý</h3></div><div class="chips">${['AI', 'Hackathon', 'Học bổng', 'Thực tập', 'Tiếng Anh', 'Tình nguyện'].map((t) => `<button class="chip" data-act="searchTerm" data-t="${t}">${t}</button>`).join('')}</div>`;
      const total = r.events.length + r.courses.length + r.docs.length + r.clubs.length + r.jobs.length;
      if (!total) return U.empty('magnifying-glass', 'Không tìm thấy kết quả', `Không có kết quả cho "${CC.q.s}". Hãy thử từ khóa khác.`);
      const blk = (t, l, fn) => (l.length ? `<section><h3 class="h2 sec2">${t} <span class="mu sm">(${l.length})</span></h3><div class="col g8">${l.map(fn).join('')}</div></section>` : '');
      return `<p class="mu sm">${total} kết quả</p>` +
        blk('Sự kiện', r.events, (e) => eventCard(e, true)) +
        blk('Khóa học', r.courses, (c) => `<div class="card row g12 clk" data-go="/learn/${c.id}">${U.ibox('book-open', 'purple', 42, 17)}<div class="f1"><b class="sm">${esc(c.title)}</b><div class="xs mu">${esc(c.teacher)}</div></div>${ic('chevron-right', 13, 'mu')}</div>`) +
        blk('Tài liệu', r.docs, (d) => `<div class="card row g12 clk" data-go="/docs">${U.ibox('file-lines', 'blue', 42, 17)}<div class="f1"><b class="sm">${esc(d.title)}</b><div class="xs mu">${d.type.toUpperCase()} · ${d.size}</div></div></div>`) +
        blk('Câu lạc bộ', r.clubs, (c) => `<div class="card row g12 clk" data-go="/club/${c.id}">${U.ibox('people-group', CC.CATS[c.cat].tone, 42, 17)}<div class="f1"><b class="sm">${esc(c.name)}</b><div class="xs mu">${api.clubMemberCount(c)} thành viên</div></div>${ic('chevron-right', 13, 'mu')}</div>`) +
        blk('Cơ hội', r.jobs, (j) => CC.oppRow(j));
    };
    return {
      title: 'Tìm kiếm', head: { back: true, fallback: '/home' }, partials: { s: part },
      html: `<div class="pad col g12"><label class="searchbox in">${ic('magnifying-glass', 15)}<input data-input="s" value="${esc(CC.q.s)}" placeholder="Tìm kiếm..." autofocus></label>${U.chips([['all', 'Tất cả'], ['events', 'Sự kiện'], ['learn', 'Học tập'], ['clubs', 'CLB'], ['opps', 'Cơ hội']], CC.q.sScope, 'sScope', 'v')}<div id="p-s" class="col g12">${part()}</div></div>`,
    };
  };
  CC.acts.sScope = (a) => { CC.q.sScope = a.dataset.v; CC.rerender(); };
  CC.acts.searchTerm = (a) => { CC.q.s = a.dataset.t; CC.rerender(); };

  /* ---------- events list ---------- */
  const evFilter = () => (CC.q.evf = CC.q.evf || { cat: 'all', fee: 'all', time: 'all', sort: 'soon', q: '' });
  const filterEvents = () => {
    const f = evFilter(), k = norm(f.q).trim(), now = Date.now();
    let l = api.publishedEvents().filter((e) => api.evState(e) !== 'ended');
    if (f.cat !== 'all') l = l.filter((e) => e.cat === f.cat);
    if (f.fee === 'free') l = l.filter((e) => !e.fee); if (f.fee === 'paid') l = l.filter((e) => e.fee);
    if (f.time === 'week') l = l.filter((e) => e.start < now + 7 * 864e5); if (f.time === 'month') l = l.filter((e) => e.start < now + 30 * 864e5);
    if (k) l = l.filter((e) => norm(e.title + ' ' + e.place + ' ' + e.org).includes(k));
    l.sort(f.sort === 'popular' ? (a, b) => api.regCount(b) - api.regCount(a) : (a, b) => a.start - b.start);
    return l;
  };
  V.events = () => {
    const f = evFilter(); CC.q.evTab = CC.q.evTab || 'all';
    const nf = (f.fee !== 'all') + (f.time !== 'all') + (f.sort !== 'soon');
    const part = () => { const l = filterEvents(); return l.length ? `<div class="grid2 evgrid">${l.map((e) => eventCard(e)).join('')}</div>` : U.empty('calendar-days', 'Không có sự kiện phù hợp', 'Hãy thử thay đổi bộ lọc hoặc từ khóa tìm kiếm.', '<button class="btn sm" data-act="evReset">Xóa bộ lọc</button>'); };
    return {
      title: 'Sự kiện & Hoạt động', tab: 'events', head: { fallback: '/home' }, partials: { ev: part },
      html: `<div class="pad col g12"><label class="searchbox in">${ic('magnifying-glass', 15)}<input data-input="evq" id="evq" value="${esc(f.q)}" placeholder="Tìm kiếm sự kiện..."><button type="button" class="sbtn" data-act="evFilterSheet" aria-label="Bộ lọc">${ic('sliders', 16)}${nf ? `<i class="badge">${nf}</i>` : ''}</button></label>
        <div class="chips scrollx">${[['all', 'Tất cả'], ...Object.entries(CC.CATS).map(([k, c]) => [k, c.name])].map(([k, l]) => `<button class="chip ${f.cat === k ? 'on' : ''}" data-act="evCat" data-v="${k}">${l}</button>`).join('')}</div>
        ${(f.cat === 'all' && !f.q) ? `<div class="evfeat" data-go="/events/${(api.publishedEvents().filter((e) => api.evState(e) !== 'ended').sort((a, b) => a.start - b.start)[0] || {}).id}"><img src="assets/art_${(api.publishedEvents().filter((e) => api.evState(e) !== 'ended').sort((a, b) => a.start - b.start)[0] || { cat: 'tech' }).cat}.svg" alt=""><b>${esc((api.publishedEvents().filter((e) => api.evState(e) !== 'ended').sort((a, b) => a.start - b.start)[0] || {}).title || '')}</b></div>` : ''}
        <div class="sec"><h2 class="h2">Sự kiện nổi bật</h2><a class="link" href="#/my-events">Sự kiện đã đăng ký</a></div>
        <div id="p-ev">${part()}</div></div>`,
    };
  };
  const _ph = CC.partial; CC.partial = (n) => { if (n === 'evq') { evFilter().q = CC.q.evq; return _ph('ev'); } return _ph(n); };
  CC.acts.evCat = (a) => { evFilter().cat = a.dataset.v; CC.rerender(); };
  CC.acts.evReset = () => { CC.q.evf = null; CC.rerender(); };
  CC.acts.evFilterSheet = () => {
    const f = evFilter();
    const grp = (t, key, items) => `<div class="col g8"><b class="sm">${t}</b>${U.chips(items, f[key], 'evSet', 'v').replace(/data-act="evSet"/g, `data-act="evSet" data-k="${key}"`)}</div>`;
    CC.sheet(`<h3 class="h2">Bộ lọc sự kiện</h3><div class="col g16 mt">${grp('Chi phí', 'fee', [['all', 'Tất cả'], ['free', 'Miễn phí'], ['paid', 'Có phí']])}${grp('Thời gian', 'time', [['all', 'Tất cả'], ['week', 'Trong 7 ngày'], ['month', 'Trong 30 ngày']])}${grp('Sắp xếp', 'sort', [['soon', 'Sắp diễn ra'], ['popular', 'Phổ biến nhất']])}
      <div class="row2"><button class="btn ghost" data-act="evReset2">Đặt lại</button><button class="btn" data-act="closeLayerRerender">Áp dụng</button></div></div>`);
  };
  CC.acts.evSet = (a) => { evFilter()[a.dataset.k] = a.dataset.v; CC.acts.evFilterSheet(); };
  CC.acts.evReset2 = () => { CC.q.evf = null; CC.acts.evFilterSheet(); };
  CC.acts.closeLayerRerender = () => { CC.closeLayer(); CC.rerender(); };

  /* ---------- event detail ---------- */
  V.eventDetail = ({ params }) => {
    const e = api.event(params.id); if (!e) return { title: 'Không tìm thấy', html: U.empty('circle-question', 'Không tìm thấy sự kiện', 'Sự kiện có thể đã bị xóa.', '<button class="btn sm" data-go="/events">Về danh sách</button>') };
    const me = api.me(), c = CC.CATS[e.cat], reg = me.role === 'admin' ? null : api.myReg(e.id), st = api.evState(e), full = api.seatsLeft(e) <= 0, saved = api.isSaved('events', e.id);
    const rating = api.eventRating(e.id), conf = reg ? [] : api.conflicts(e);
    const reviews = db().regs.filter((r) => r.eventId === e.id && r.rating).slice(0, 3);
    const myPast = me.role !== 'admin' && db().regs.find((r) => r.eventId === e.id && r.uid === me.id && r.checkedIn);
    let cta;
    if (me.role === 'admin') cta = `<button class="btn block" data-go="/admin/checkin">${ic('qrcode', 15)} Check-in sự kiện</button>`;
    else if (myPast && !myPast.rating) cta = `<button class="btn block" data-go="/events/${e.id}/rate">${ic('star', 15)} Đánh giá sự kiện</button>`;
    else if (reg) cta = `<button class="btn block" data-go="/ticket/${reg.id}">${ic('qrcode', 15)} Xem vé QR</button>`;
    else if (st === 'ended') cta = '<button class="btn block" disabled>Sự kiện đã kết thúc</button>';
    else if (full) cta = '<button class="btn block" disabled>Đã hết chỗ</button>';
    else if (e.status !== 'published') cta = `<button class="btn block" disabled>${e.status === 'pending' ? 'Đang chờ duyệt' : 'Không được duyệt'}</button>`;
    else cta = `<button class="btn block" data-go="/events/${e.id}/register">Đăng ký tham gia${e.fee ? ' · ' + money(e.fee) : ''}</button>`;
    return {
      title: 'Chi tiết sự kiện', tab: 'events', head: { back: true, fallback: '/events' },
      html: `<div class="pad col g14 bottom-cta">${U.cover(e.cat, 190, 16)}
        <div class="row g6 wrap">${U.tag(c.name, c.tone)}${e.fee ? U.tag(money(e.fee), 'orange') : U.tag('Miễn phí', 'green')}${eventStatusTag(e)}${e.status === 'pending' ? U.tag('Chờ duyệt', 'orange') : ''}</div>
        <h1 class="h1">${esc(e.title)}</h1>
        <div class="card col g10"><div class="meta">${ic('calendar-days', 14)}<span>${fmtLong(e.start)}</span></div><div class="meta">${ic('clock', 14)}<span>${fmtTime(e.start)} – ${fmtTime(e.start + e.dur * 36e5)}</span></div><div class="meta">${ic('location-dot', 14)}<span>${esc(e.place)}</span></div><div class="meta">${ic('wallet', 14)}<span>${money(e.fee)}</span></div>${seatBar(e)}</div>
        ${conf.length ? `<div class="note warn">${ic('triangle-exclamation', 14)} Trùng lịch với "${esc(conf[0].ev.title)}" bạn đã đăng ký.</div>` : ''}
        <div class="card row g12">${U.ibox('people-group', 'purple', 42, 17)}<div class="f1"><b class="sm">${esc(e.org)}</b><div class="xs mu">Đơn vị tổ chức</div></div>${rating ? `<div class="c"><b>${rating.avg.toFixed(1)}</b><div class="stars">${U.stars(rating.avg, 11)}</div><span class="xs mu">${rating.n} đánh giá</span></div>` : ''}</div>
        <section><h2 class="h2">Thông tin chi tiết</h2><p class="mu desc">${esc(e.desc)}</p></section>
        <section><h2 class="h2">Chương trình</h2><div class="card agenda">${e.agenda.map(([t, x]) => `<div class="row g12"><b class="tm">${t}</b><span>${esc(x)}</span></div>`).join('') || '<span class="mu sm">Đang cập nhật</span>'}</div></section>
        ${reviews.length ? `<section><h2 class="h2">Đánh giá từ người tham gia</h2><div class="col g8">${reviews.map((r) => { const u = api.user(r.uid); return `<div class="card"><div class="row g8">${U.avatar(u, 32)}<b class="sm f1">${esc(u.name)}</b><span class="stars">${U.stars(r.rating.stars, 11)}</span></div><p class="sm mt4">${esc(r.rating.text || '')}</p></div>`; }).join('')}</div></section>` : ''}
      </div><div class="cta"><button class="btn ghost sq ${saved ? 'on' : ''}" data-act="saveEv" data-id="${e.id}" aria-label="Lưu">${ic('bookmark', 15)}</button><button class="btn ghost sq" data-act="share" data-h="#/events/${e.id}" data-t="${esc(e.title)}" aria-label="Chia sẻ">${ic('share-nodes', 15)}</button>${cta}</div>`,
    };
  };

  /* ---------- register for event ---------- */
  V.eventRegister = ({ params }) => {
    const e = api.event(params.id), me = api.me(); if (!e) return { title: 'Lỗi', html: '' };
    return {
      title: 'Đăng ký sự kiện', head: { back: true, fallback: '/events/' + e.id },
      html: `<div class="pad col g14"><div class="card row g12">${U.cover(e.cat, 64, 12).replace('class="cover"', 'class="cover" style="width:84px;flex:none"')}<div class="f1"><b>${esc(e.title)}</b><div class="xs mu mt4">${fmtDate(e.start)} · ${fmtTime(e.start)}</div><div class="xs mu">${esc(e.place)}</div></div></div>
        <form data-form="evReg" data-id="${e.id}" class="col g12" novalidate>
          ${U.field({ name: 'name', label: 'Họ và tên', icon: 'user', req: true, value: me.name })}
          ${U.field({ name: 'sid', label: 'Mã số sinh viên', icon: 'id-card', req: true, value: me.sid })}
          ${U.field({ name: 'phone', label: 'Số điện thoại', icon: 'phone', req: true, value: me.phone, attrs: 'inputmode="tel"' })}
          ${U.field({ name: 'note', label: 'Ghi chú (tùy chọn)', area: true, rows: 3, ph: 'Yêu cầu đặc biệt, ví dụ: ăn chay...' })}
          ${e.fee ? U.field({ name: 'pay', label: 'Phương thức thanh toán', options: ['Ví điện tử', 'Chuyển khoản ngân hàng', 'Thanh toán tại quầy'] }) : ''}
          <div class="card col g6"><div class="row sp"><span class="mu sm">Giá vé</span><b>${money(e.fee)}</b></div><div class="row sp"><span class="mu sm">Phí dịch vụ</span><b>0đ</b></div><hr><div class="row sp"><b>Tổng cộng</b><b class="pri">${money(e.fee)}</b></div></div>
          <label class="chk"><input type="checkbox" name="agree"><span></span>Tôi xác nhận thông tin chính xác và đồng ý nội quy sự kiện</label><em class="err" data-err="agree"></em>
          <button class="btn block" type="submit">Xác nhận đăng ký</button></form></div>`,
    };
  };
  CC.forms.evReg = (d, f) => {
    let bad = false; const er = (n, m) => { CC.setErr(f, n, m); bad = true; };
    if (d.name.length < 2) er('name', 'Vui lòng nhập họ tên'); if (!/^\d{8}$/.test(d.sid)) er('sid', 'MSSV gồm 8 chữ số'); if (!/^0\d{9}$/.test(d.phone)) er('phone', 'Số điện thoại không hợp lệ'); if (!d.agree) er('agree', 'Bạn cần xác nhận để tiếp tục');
    if (bad) return;
    const r = api.registerEvent(f.dataset.id, { name: d.name, sid: d.sid, phone: d.phone, note: d.note, pay: d.pay });
    if (r.err) { CC.toast(r.err, 'err'); return; }
    CC.q.newReg = r.reg.id; CC.go('/ticket/' + r.reg.id, true);
  };

  /* ---------- ticket ---------- */
  V.ticket = ({ params }) => {
    const r = db().regs.find((x) => x.id === params.id);
    if (!r || r.uid !== api.me().id) return { title: 'Vé', html: U.empty('ticket', 'Không tìm thấy vé', 'Vé này không tồn tại hoặc không thuộc về bạn.', '<button class="btn sm" data-go="/my-events">Vé của tôi</button>'), head: { back: true } };
    const e = api.event(r.eventId), stt = r.status === 'cancelled' ? ['Đã hủy', 'red'] : r.checkedIn ? ['Đã check-in', 'green'] : api.evState(e) === 'ended' ? ['Hết hạn', 'gray'] : ['Hợp lệ', 'blue'];
    const fresh = CC.q.newReg === r.id;
    return {
      title: 'QR Check-in', tab: 'events', head: { back: true, fallback: '/my-events' },
      html: `<div class="pad col g14">${fresh ? `<div class="note ok">${ic('circle-check', 15)} Đăng ký thành công! Vé điện tử đã được lưu vào mục "Sự kiện đã đăng ký".</div>` : ''}
        <div class="card ticket col c g10 ${r.status === 'cancelled' ? 'dim' : ''}"><h2 class="tk-h">Mã QR tham gia sự kiện</h2><span class="mu tk-s">${esc(e.title)}</span>
          <div class="qrbox qrdash">${U.qr('CAMPUSCONNECT|TICKET|' + r.code, 210)}${r.status === 'cancelled' ? '<div class="stamp">ĐÃ HỦY</div>' : r.checkedIn ? '<div class="stamp ok">ĐÃ CHECK-IN</div>' : ''}</div>
          <b class="tk-n">${esc(r.form.name)}</b><span class="mu xs">MSSV: ${esc(r.form.sid)} · Mã vé ${r.code} ${U.tag(stt[0], stt[1])}</span>
          <span class="xs">${ic('clock', 11)} ${fmtDate(e.start)} · ${fmtTime(e.start)} – ${fmtTime(e.start + e.dur * 36e5)} · ${esc(e.place)}</span></div>
        <div class="row g10"><button class="btn f1" data-act="dlTicket" data-id="${r.id}">${ic('download', 14)} Tải xuống</button><button class="btn ghost f1" data-act="rerender">${ic('rotate', 14)} Làm mới</button></div>
        <p class="c xs mu">Đưa mã cho ban tổ chức quét tại cửa vào.</p>
        <div class="row g10"><button class="btn light f1 sm" data-go="/events/${e.id}">Xem sự kiện</button>${r.checkedIn && !r.rating ? `<button class="btn light f1 sm" data-go="/events/${e.id}/rate">${ic('star', 13)} Đánh giá</button>` : ''}${r.status === 'confirmed' && !r.checkedIn && api.evState(e) !== 'ended' ? `<button class="btn sm light danger f1" data-act="cancelReg" data-id="${r.id}">Hủy đăng ký</button>` : ''}</div></div>`,
      after() { CC.q.newReg = null; },
    };
  };
  CC.acts.rerender = () => CC.rerender();
  CC.acts.dlTicket = (a) => { const r = db().regs.find((x) => x.id === a.dataset.id); const url = URL.createObjectURL(new Blob([U.qr('CAMPUSCONNECT|TICKET|' + r.code, 400)], { type: 'image/svg+xml' })); const l = document.createElement('a'); l.href = url; l.download = r.code + '.svg'; document.body.appendChild(l); l.click(); l.remove(); CC.toast('Đã tải mã QR'); };
  CC.acts.cancelReg = (a) => { const id = a.dataset.id; const r = db().regs.find((x) => x.id === id), e = api.event(r.eventId); CC.dialog({ title: 'Hủy đăng ký sự kiện?', text: `Bạn sẽ mất chỗ của mình tại "${e.title}". Bạn có thể đăng ký lại nếu sự kiện còn chỗ.`, ok: 'Hủy đăng ký', cancel: 'Giữ lại', danger: true, onOk: () => { api.cancelReg(id); CC.toast('Đã hủy đăng ký'); CC.rerender(); } }); };

  /* ---------- my events / saved ---------- */
  V.myEvents = () => {
    const tab = (CC.q.myTab = CC.q.myTab || 'all'); const regs = api.myRegs();
    const stOf = (r) => r.status === 'cancelled' ? 'can' : (r.checkedIn || api.evState(api.event(r.eventId)) === 'ended') ? 'past' : 'up';
    const list = regs.filter((r) => tab === 'all' || stOf(r) === tab);
    const row = (r) => { const e = api.event(r.eventId), k = stOf(r); const tag = r.status === 'cancelled' ? U.tag('Đã hủy', 'red') : r.checkedIn ? U.tag('Đã tham gia', 'green') : k === 'past' ? U.tag('Đã diễn ra', 'gray') : api.evState(e) === 'live' ? U.tag('Đang diễn ra', 'green') : e.status !== 'published' ? U.tag('Chờ duyệt', 'orange') : U.tag('Sắp diễn ra', 'blue');
      return `<div class="card col g10 myev"><div class="row g12 clk top" data-go="/events/${e.id}"><img class="cover mythumb" src="assets/art_${e.cat}.svg" alt=""><div class="f1"><b class="evt">${esc(e.title)}</b><div class="xs mu mt4">${fmtDate(e.start)} · ${esc(e.place)}</div><div class="mt4">${tag}</div></div></div>
      <div class="row g8"><button class="btn sm light f1" data-go="/events/${e.id}">Xem chi tiết</button>${r.status === 'confirmed' && !r.checkedIn && k === 'up' ? `<button class="btn sm ghost f1" data-go="/ticket/${r.id}">Mã QR</button>` : ''}${r.status === 'confirmed' && !r.checkedIn && k === 'up' && e.status !== 'published' ? `<button class="btn sm light danger f1" data-act="cancelReg" data-id="${r.id}">Hủy đăng ký</button>` : ''}${r.checkedIn && !r.rating ? `<button class="btn sm ghost f1" data-go="/events/${e.id}/rate">Đánh giá</button>` : ''}${r.rating ? `<span class="stars f1" style="justify-content:center">${U.stars(r.rating.stars, 12)}</span>` : ''}${r.status === 'cancelled' ? `<button class="btn sm ghost f1" data-go="/events/${e.id}">Đăng ký lại</button>` : ''}</div></div>`; };
    return {
      title: 'Sự kiện đã đăng ký', tab: 'events', head: { back: true, fallback: '/events' },
      html: `<div class="pad col g12"><div class="chips">${[['all', 'Tất cả'], ['up', 'Sắp diễn ra'], ['past', 'Đã diễn ra'], ['can', 'Đã hủy']].map(([k, l]) => `<button class="chip ${tab === k ? 'on' : ''}" data-act="myTab" data-v="${k}">${l}</button>`).join('')}</div>
        ${list.length ? list.map(row).join('') : U.empty('ticket', 'Chưa có sự kiện nào', 'Khám phá và đăng ký sự kiện đầu tiên của bạn!', '<button class="btn sm" data-go="/events">Khám phá sự kiện</button>')}</div>`,
    };
  };
  CC.acts.myTab = (a) => { CC.q.myTab = a.dataset.v; CC.rerender(); };
  V.saved = () => {
    const ev = api.saved('events').map(api.event).filter(Boolean), jobs = api.saved('jobs').map(api.job).filter(Boolean), docs = api.saved('docs').map((id) => db().docs.find((d) => d.id === id)).filter(Boolean);
    return {
      title: 'Đã lưu', head: { back: true, fallback: '/profile' },
      html: `<div class="pad col g14">${!ev.length && !jobs.length && !docs.length ? U.empty('bookmark', 'Chưa lưu mục nào', 'Bấm biểu tượng đánh dấu để lưu sự kiện, cơ hội hoặc tài liệu.') : ''}
        ${ev.length ? `<section><h2 class="h2 sec2">Sự kiện</h2><div class="col g10">${ev.map((e) => eventCard(e, true)).join('')}</div></section>` : ''}
        ${jobs.length ? `<section><h2 class="h2 sec2">Cơ hội</h2><div class="col g10">${jobs.map((j) => CC.oppRow(j, true)).join('')}</div></section>` : ''}
        ${docs.length ? `<section><h2 class="h2 sec2">Tài liệu</h2><div class="col g10">${docs.map(docRow).join('')}</div></section>` : ''}</div>`,
    };
  };

  /* ---------- rate ---------- */
  V.eventRate = ({ params }) => {
    const e = api.event(params.id), r = db().regs.find((x) => x.eventId === e.id && x.uid === api.me().id && x.checkedIn);
    if (!r) return { title: 'Đánh giá', head: { back: true }, html: U.empty('star', 'Chưa thể đánh giá', 'Bạn cần check-in sự kiện trước khi đánh giá.') };
    const cur = CC.q.rate || (CC.q.rate = r.rating ? r.rating.stars : 0);
    return {
      title: 'Đánh giá sự kiện', head: { back: true, fallback: '/my-events' },
      html: `<div class="pad col g14 c"><div>${U.cover(e.cat, 110, 14)}</div><h2 class="h2">${esc(e.title)}</h2><p class="mu sm">Bạn thấy sự kiện này như thế nào?</p>
        <div class="rate">${[1, 2, 3, 4, 5].map((i) => `<button class="star ${i <= cur ? 'on' : ''}" data-act="rateStar" data-v="${i}" aria-label="${i} sao">${ic('star', 38)}</button>`).join('')}</div><b class="pri">${['', 'Rất tệ', 'Chưa tốt', 'Bình thường', 'Tốt', 'Tuyệt vời'][cur]}</b>
        <form data-form="rate" data-id="${r.id}" data-eid="${e.id}" class="col g12 tl" novalidate>${U.field({ name: 'text', label: 'Nhận xét của bạn', area: true, rows: 4, ph: 'Chia sẻ trải nghiệm của bạn...', value: r.rating ? r.rating.text : '' })}<button class="btn block" type="submit">Gửi đánh giá</button></form></div>`,
    };
  };
  CC.acts.rateStar = (a) => { CC.q.rate = +a.dataset.v; const t = document.querySelector('form[data-form=rate] textarea'); const v = t ? t.value : ''; CC.rerender(); const t2 = document.querySelector('form[data-form=rate] textarea'); if (t2) t2.value = v; };
  CC.forms.rate = (d, f) => { if (!CC.q.rate) { CC.toast('Hãy chọn số sao', 'err'); return; } api.rate(f.dataset.id, CC.q.rate, d.text); CC.q.rate = 0; CC.toast('Cảm ơn bạn đã đánh giá!'); CC.go('/events/' + f.dataset.eid, true); };

  /* ---------- learning ---------- */
  V.learn = () => {
    const cs = db().courses, docs = db().docs.slice(0, 5);
    return {
      title: 'Học tập & Tài liệu', tab: 'home', head: { back: true, fallback: '/home' },
      html: `<div class="pad col g14"><button class="searchbox" data-go="/docs">${ic('magnifying-glass', 15)}<span class="f1 tl">Tìm kiếm tài liệu...</span>${ic('sliders', 15)}</button>
        <div class="chips">${[['all', 'Tất cả'], ['pdf', 'Tài liệu'], ['doc', 'Bài giảng'], ['ppt', 'Khác']].map(([k, l], i) => `<button class="chip ${i ? '' : 'on'}" data-act="docChip" data-v="${k}">${l}</button>`).join('')}</div>
        <div class="sec"><h2 class="h2">Khóa học của tôi</h2><a class="link" href="#/learn">Xem tất cả</a></div>
        <div class="grid2 evgrid">${cs.slice(0, 4).map((c) => { const p = api.pct(c); return `<div class="card clk course" data-go="/learn/${c.id}"><img class="cover" src="assets/art_${c.cover}.svg" alt=""><b class="evt">${esc(c.title)}</b><div class="xs mu">${c.lessons.length} bài giảng · Đã học ${p}%</div><div class="bar"><i style="width:${p}%"></i></div><span class="btn sm light block">${p >= 100 ? 'Xem lại' : 'Tiếp tục học'}</span></div>`; }).join('')}</div>
        <div class="sec"><h2 class="h2">Tài liệu mới</h2><a class="link" href="#/docs">Xem tất cả</a></div>
        <div class="col g8">${docs.map(docRow).join('')}</div></div>`,
    };
  };
  CC.acts.docChip = (a) => { CC.q.dt = a.dataset.v; CC.go('/docs'); };
  V.course = ({ params }) => {
    const c = api.course(params.id), done = api.done(c.id), p = api.pct(c);
    return {
      title: c.title, head: { back: true, fallback: '/learn' },
      html: `<div class="pad col g14">${U.cover(c.cover, 130, 16)}<div><h1 class="h1">${esc(c.title)}</h1><p class="mu sm">${esc(c.teacher)} · ${esc(c.cat)}</p></div>
        <div class="card"><div class="row sp"><b>Tiến độ</b><b class="pri">${p}%</b></div><div class="bar mt4"><i style="width:${p}%"></i></div><span class="xs mu">${done.length}/${c.lessons.length} bài học hoàn thành</span></div>
        <h2 class="h2">Nội dung khóa học</h2><div class="col g8">${c.lessons.map((l, i) => { const d = done.includes(l.id); return `<button class="card row g12 lesson ${d ? 'done' : ''}" data-act="lesson" data-c="${c.id}" data-l="${l.id}"><span class="num">${d ? ic('check', 14) : i + 1}</span><div class="f1 tl"><b class="sm">${esc(l.title)}</b><div class="xs mu">${ic('clock', 11)} ${l.min} phút</div></div>${ic(d ? 'circle-check' : 'circle-play', 20, d ? 'okc' : 'mu')}</button>`; }).join('')}</div>
        ${p === 100 ? `<div class="note ok">${ic('award', 15)} Bạn đã hoàn thành khóa học này!</div>` : ''}
        <div class="sec"><h2 class="h2">Tài liệu liên quan</h2></div>${db().docs.filter((d) => d.course === c.id).map(docRow).join('') || '<p class="mu sm">Chưa có tài liệu.</p>'}</div>`,
    };
  };
  CC.acts.lesson = (a) => { api.toggleLesson(a.dataset.c, a.dataset.l); CC.rerender(); };

  const docIcon = { pdf: ['file-pdf', 'red'], doc: ['file-lines', 'blue'], ppt: ['file-lines', 'orange'] };
  const docRow = (d) => { const [i, t] = docIcon[d.type] || docIcon.doc, got = (db().downloads[api.me().id] || []).includes(d.id), sv = api.isSaved('docs', d.id); return `<div class="card row g12 docrow">${U.ibox(i, t, 42, 17)}<div class="f1"><b>${esc(d.title)}</b><div class="xs mu mt4">${d.type.toUpperCase()} · ${d.size} · ${d.downloads} lượt tải</div></div><button class="icbtn dlb ${got ? 'on' : ''}" data-act="dlDoc" data-id="${d.id}" aria-label="Tải xuống">${ic(got ? 'circle-check' : 'download', 14)}</button></div>`; };
  V.docs = () => {
    CC.q.dq = CC.q.dq || ''; CC.q.dt = CC.q.dt || 'all';
    const part = () => { const k = norm(CC.q.dq); const l = db().docs.filter((d) => (CC.q.dt === 'all' || d.type === CC.q.dt) && (!k || norm(d.title + d.author).includes(k))); return l.length ? `<div class="col g8">${l.map(docRow).join('')}</div>` : U.empty('folder-open', 'Không có tài liệu', 'Thử từ khóa khác hoặc tải lên tài liệu của bạn.'); };
    return {
      title: 'Tài liệu', head: { back: true, fallback: '/learn', right: [{ icon: 'upload', go: '/docs/upload', label: 'Tải lên' }] }, partials: { dq: part },
      html: `<div class="pad col g12"><label class="searchbox in">${ic('magnifying-glass', 15)}<input data-input="dq" value="${esc(CC.q.dq)}" placeholder="Tìm tài liệu..."></label>${U.chips([['all', 'Tất cả'], ['pdf', 'PDF'], ['doc', 'Word'], ['ppt', 'Slide']], CC.q.dt, 'docType', 'v')}<div id="p-dq">${part()}</div></div>`,
    };
  };
  CC.acts.docType = (a) => { CC.q.dt = a.dataset.v; CC.rerender(); };
  CC.acts.saveDoc = (a) => { const on = api.toggleSave('docs', a.dataset.id); CC.toast(on ? 'Đã lưu tài liệu' : 'Đã bỏ lưu'); CC.rerender(); };
  CC.acts.dlDoc = (a) => { const d = api.download(a.dataset.id); const blob = new Blob([`CampusConnect – ${d.title}\nTác giả: ${d.author}\n(Tệp minh họa của hệ thống demo)`], { type: 'text/plain;charset=utf-8' }); const l = document.createElement('a'); l.href = URL.createObjectURL(blob); l.download = d.title.replace(/[^\w\- ]+/g, '') + '.txt'; document.body.appendChild(l); l.click(); l.remove(); CC.toast('Đã tải xuống tài liệu'); CC.rerender(); };
  V.docUpload = () => ({
    title: 'Tải tài liệu lên', head: { back: true, fallback: '/docs' },
    html: `<div class="pad"><form data-form="docUp" class="col g12" novalidate>
      ${U.field({ name: 'title', label: 'Tên tài liệu', icon: 'file-lines', req: true, ph: 'Ví dụ: Đề cương ôn tập Cấu trúc dữ liệu' })}
      ${U.field({ name: 'course', label: 'Khóa học liên quan', options: [['', 'Không thuộc khóa học nào'], ...db().courses.map((c) => [c.id, c.title])] })}
      ${U.field({ name: 'type', label: 'Loại tệp', options: [['pdf', 'PDF'], ['doc', 'Word'], ['ppt', 'Slide']] })}
      <label class="drop">${ic('upload', 24)}<b>Chọn tệp để tải lên</b><span class="xs mu" id="fname">PDF, DOCX, PPTX · tối đa 20MB</span><input type="file" name="file" hidden onchange="document.getElementById('fname').textContent=this.files[0]?this.files[0].name+' ('+(this.files[0].size/1048576).toFixed(1)+' MB)':''"></label>
      <button class="btn block" type="submit">Tải lên</button></form></div>`,
  });
  CC.forms.docUp = (d, f) => {
    if (d.title.length < 3) return CC.setErr(f, 'title', 'Vui lòng nhập tên tài liệu');
    const file = f.querySelector('input[type=file]').files[0];
    if (file && file.size > 20 * 1048576) return CC.toast('Tệp vượt quá 20MB', 'err');
    api.uploadDoc({ title: d.title, course: d.course, type: d.type, size: file ? (file.size / 1048576).toFixed(1) + ' MB' : '1.0 MB' });
    CC.toast('Đã tải tài liệu lên'); CC.go('/docs', true);
  };
})();
