/* CampusConnect – core: storage, business logic (mock backend), router, UI layer. */
(function () {
  const KEY = 'cc_system_db_v3';
  const CC = (window.CC = { views: {}, acts: {}, forms: {}, q: {}, cur: null });

  /* ---------- storage ---------- */
  let db = null, memory = null;
  const store = {
    get() { try { return localStorage.getItem(KEY); } catch (e) { return memory; } },
    set(v) { try { localStorage.setItem(KEY, v); } catch (e) { memory = v; } },
    del() { try { localStorage.removeItem(KEY); } catch (e) { memory = null; } },
  };
  CC.load = () => {
    try { db = JSON.parse(store.get()); } catch (e) { db = null; }
    if (!db || db.v !== 3) { db = window.CCSeed(); CC.save(); }
    return db;
  };
  CC.save = () => store.set(JSON.stringify(db));
  CC.reset = () => { store.del(); db = window.CCSeed(); CC.save(); location.hash = '#/welcome'; location.reload(); };
  CC.db = () => db;
  const nid = (p) => p + (++db.seq) + Math.floor(Math.random() * 90 + 10);

  /* ---------- utils ---------- */
  const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const ic = (n, s = 16, cls = '') => {
    const i = window.ICONS[n]; if (!i) return '';
    return `<svg class="ic ${cls}" width="${s}" height="${s}" viewBox="0 0 ${i[0]} ${i[1]}" aria-hidden="true"><path fill="currentColor" d="${i[2]}"/></svg>`;
  };
  const p2 = (n) => String(n).padStart(2, '0');
  const fmtDate = (t) => { const d = new Date(t); return `${p2(d.getDate())}/${p2(d.getMonth() + 1)}/${d.getFullYear()}`; };
  const fmtTime = (t) => { const d = new Date(t); return `${p2(d.getHours())}:${p2(d.getMinutes())}`; };
  const DOW = ['CN', 'T2', 'T3', 'T4', 'T5', 'T6', 'T7'];
  const DOWL = ['Chủ nhật', 'Thứ Hai', 'Thứ Ba', 'Thứ Tư', 'Thứ Năm', 'Thứ Sáu', 'Thứ Bảy'];
  const fmtLong = (t) => { const d = new Date(t); return `${DOWL[d.getDay()]}, ${fmtDate(t)}`; };
  const rel = (t) => {
    const m = Math.round((Date.now() - t) / 60000);
    if (m < 1) return 'Vừa xong'; if (m < 60) return m + ' phút trước';
    if (m < 1440) return Math.round(m / 60) + ' giờ trước';
    if (m < 43200) return Math.round(m / 1440) + ' ngày trước';
    return fmtDate(t);
  };
  const money = (n) => (n ? n.toLocaleString('vi-VN') + 'đ' : 'Miễn phí');
  const sameDay = (a, b) => new Date(a).toDateString() === new Date(b).toDateString();
  const norm = (s) => String(s || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/đ/g, 'd');
  const initials = (n) => String(n || '?').trim().split(/\s+/).slice(-2).map((w) => w[0]).join('').toUpperCase();
  const hue = (s) => { let h = 0; for (const c of String(s)) h = (h * 31 + c.charCodeAt(0)) % 360; return h; };
  Object.assign(CC, { esc, ic, fmtDate, fmtTime, fmtLong, rel, money, sameDay, norm, DOW, DOWL, p2 });

  CC.CATS = {
    tech: { name: 'Công nghệ', icon: 'code', tone: 'blue' }, study: { name: 'Học thuật', icon: 'graduation-cap', tone: 'purple' },
    stage: { name: 'Văn nghệ', icon: 'music', tone: 'pink' }, sport: { name: 'Thể thao', icon: 'futbol', tone: 'green' },
    volunteer: { name: 'Tình nguyện', icon: 'hand-holding-heart', tone: 'orange' },
  };

  /* ---------- sessions ---------- */
  const api = (CC.api = {});
  api.user = (id) => db.users.find((u) => u.id === id);
  api.me = () => (db.session ? api.user(db.session) : null);
  api.isAdmin = () => api.me() && api.me().role === 'admin';
  api.settings = (uid) => {
    uid = uid || (api.me() && api.me().id);
    if (!db.settings[uid]) db.settings[uid] = { notifEvents: true, notifCommunity: true, notifOpps: true, notifEmail: false, dark: false, font: 'md' };
    return db.settings[uid];
  };
  api.login = (idf, pw) => {
    const k = norm(idf).trim();
    const u = db.users.find((x) => norm(x.email) === k || norm(x.sid) === k);
    if (!u || u.pass !== pw) return { err: 'Tài khoản hoặc mật khẩu không đúng.' };
    if (u.status === 'locked') return { err: 'Tài khoản đã bị khóa. Vui lòng liên hệ quản trị viên.' };
    db.session = u.id; u.lastLogin = Date.now(); CC.save(); return { ok: true, user: u };
  };
  api.logout = () => { db.session = null; CC.save(); };
  api.register = (f) => {
    if (db.users.some((u) => norm(u.email) === norm(f.email))) return { err: 'Email này đã được đăng ký.' };
    if (db.users.some((u) => u.sid === f.sid)) return { err: 'Mã số sinh viên này đã tồn tại.' };
    const u = { id: nid('u'), name: f.name.trim(), sid: f.sid.trim(), email: f.email.trim(), pass: f.pass, phone: f.phone || '', faculty: f.faculty || 'Chưa cập nhật', year: Number(f.year) || 1, role: 'student', status: 'active', bio: '', interests: [], joined: Date.now() };
    db.users.push(u); db.session = u.id; api.notify(u.id, { icon: 'graduation-cap', tone: 'blue', title: 'Chào mừng đến CampusConnect', text: 'Hoàn thiện hồ sơ và chọn sở thích để nhận gợi ý phù hợp.', link: '#/profile/edit', cat: 'school' });
    CC.save(); return { ok: true, user: u };
  };
  api.resetPassword = (email, pw) => {
    const u = db.users.find((x) => norm(x.email) === norm(email));
    if (!u) return { err: 'Không tìm thấy tài khoản với email này.' };
    u.pass = pw; CC.save(); return { ok: true };
  };
  api.changePassword = (old, pw) => { const u = api.me(); if (u.pass !== old) return { err: 'Mật khẩu hiện tại không đúng.' }; u.pass = pw; CC.save(); return { ok: true }; };

  /* ---------- notifications ---------- */
  api.notify = (uid, n) => { db.notifications.unshift({ id: nid('n'), uid, icon: 'bell', tone: 'blue', read: false, ts: Date.now(), cat: 'school', link: '#/notifications', ...n }); };
  api.myNotifs = () => db.notifications.filter((n) => n.uid === api.me().id).sort((a, b) => b.ts - a.ts);
  api.unread = () => (api.me() ? db.notifications.filter((n) => n.uid === api.me().id && !n.read).length : 0);

  /* ---------- events ---------- */
  api.event = (id) => db.events.find((e) => e.id === id);
  api.evState = (e) => { const now = Date.now(), end = e.start + e.dur * 3600000; return now > end ? 'ended' : now >= e.start ? 'live' : 'upcoming'; };
  api.activeRegs = (eid) => db.regs.filter((r) => r.eventId === eid && r.status === 'confirmed');
  api.regCount = (e) => e.base + api.activeRegs(e.id).length;
  api.seatsLeft = (e) => Math.max(0, e.cap - api.regCount(e));
  api.myReg = (eid, uid) => db.regs.find((r) => r.eventId === eid && r.uid === (uid || api.me().id) && r.status === 'confirmed');
  api.myRegs = () => db.regs.filter((r) => r.uid === api.me().id).sort((a, b) => b.ts - a.ts);
  api.publishedEvents = () => db.events.filter((e) => e.status === 'published');
  api.conflicts = (e) => api.myRegs().filter((r) => r.status === 'confirmed').map((r) => ({ r, ev: api.event(r.eventId) })).filter((x) => x.ev && x.ev.id !== e.id && x.ev.start < e.start + e.dur * 3600000 && e.start < x.ev.start + x.ev.dur * 3600000);
  api.registerEvent = (eid, form) => {
    const e = api.event(eid), u = api.me();
    if (!e || e.status !== 'published') return { err: 'Sự kiện không tồn tại.' };
    if (api.evState(e) === 'ended') return { err: 'Sự kiện đã kết thúc.' };
    if (api.myReg(eid)) return { err: 'Bạn đã đăng ký sự kiện này.' };
    if (api.seatsLeft(e) <= 0) return { err: 'Sự kiện đã hết chỗ.' };
    const code = `CC-${eid.toUpperCase()}-${u.id.replace('u', '')}-${String(Math.floor(Math.random() * 9000 + 1000))}`;
    const reg = { id: nid('r'), uid: u.id, eventId: eid, code, status: 'confirmed', checkedIn: false, ts: Date.now(), form, rating: null };
    db.regs.push(reg);
    api.notify(u.id, { icon: 'ticket', tone: 'green', title: 'Đăng ký thành công', text: `Bạn đã đăng ký "${e.title}". Dùng mã QR để check-in.`, link: '#/ticket/' + reg.id, cat: 'events' });
    CC.save(); return { ok: true, reg };
  };
  api.cancelReg = (rid) => {
    const r = db.regs.find((x) => x.id === rid); if (!r) return;
    r.status = 'cancelled'; r.cancelTs = Date.now(); const e = api.event(r.eventId);
    api.notify(r.uid, { icon: 'circle-xmark', tone: 'red', title: 'Đã hủy đăng ký', text: `Bạn đã hủy đăng ký "${e.title}".`, link: '#/events/' + e.id, cat: 'events' });
    CC.save();
  };
  api.checkIn = (raw) => {
    let code = String(raw || '').trim(); code = code.replace(/^CAMPUSCONNECT\|TICKET\|/i, '').toUpperCase();
    const r = db.regs.find((x) => x.code.toUpperCase() === code);
    if (!r) return { err: 'Mã vé không hợp lệ.' };
    const e = api.event(r.eventId), u = api.user(r.uid);
    if (r.status !== 'confirmed') return { err: 'Vé đã bị hủy.', reg: r, ev: e, user: u };
    if (r.checkedIn) return { err: 'Vé này đã check-in trước đó.', reg: r, ev: e, user: u };
    r.checkedIn = true; r.checkTs = Date.now();
    api.notify(r.uid, { icon: 'circle-check', tone: 'green', title: 'Check-in thành công', text: `Bạn đã check-in "${e.title}". Hãy để lại đánh giá nhé!`, link: '#/events/' + e.id + '/rate', cat: 'events' });
    CC.save(); return { ok: true, reg: r, ev: e, user: u };
  };
  api.rate = (rid, stars, text) => { const r = db.regs.find((x) => x.id === rid); r.rating = { stars, text, ts: Date.now() }; CC.save(); };
  api.eventRating = (eid) => { const rs = db.regs.filter((r) => r.eventId === eid && r.rating); return rs.length ? { avg: rs.reduce((a, r) => a + r.rating.stars, 0) / rs.length, n: rs.length } : null; };

  /* ---------- saved ---------- */
  api.saved = (type) => { const u = api.me().id; db.saved[u] = db.saved[u] || { events: [], jobs: [], docs: [] }; return db.saved[u][type]; };
  api.isSaved = (type, id) => api.saved(type).includes(id);
  api.toggleSave = (type, id) => { const l = api.saved(type), i = l.indexOf(id); if (i >= 0) l.splice(i, 1); else l.push(id); CC.save(); return i < 0; };

  /* ---------- learning ---------- */
  api.course = (id) => db.courses.find((c) => c.id === id);
  api.done = (cid) => ((db.progress[api.me().id] || {})[cid]) || [];
  api.pct = (c) => Math.round((api.done(c.id).length / c.lessons.length) * 100);
  api.toggleLesson = (cid, lid) => {
    const u = api.me().id; db.progress[u] = db.progress[u] || {}; const l = (db.progress[u][cid] = db.progress[u][cid] || []);
    const i = l.indexOf(lid); if (i >= 0) l.splice(i, 1); else l.push(lid);
    const c = api.course(cid);
    if (l.length === c.lessons.length) api.notify(u, { icon: 'award', tone: 'green', title: 'Hoàn thành khóa học', text: `Chúc mừng bạn đã hoàn thành "${c.title}"!`, link: '#/learn/' + cid, cat: 'school' });
    CC.save();
  };
  api.download = (did) => { const d = db.docs.find((x) => x.id === did), u = api.me().id; db.downloads[u] = db.downloads[u] || []; if (!db.downloads[u].includes(did)) { db.downloads[u].push(did); d.downloads++; } CC.save(); return d; };
  api.uploadDoc = (f) => { const d = { id: nid('d'), title: f.title, course: f.course || '', type: f.type, size: f.size || '1.0 MB', author: api.me().name, downloads: 0, date: Date.now(), by: api.me().id }; db.docs.unshift(d); CC.save(); return d; };

  /* ---------- community ---------- */
  api.post = (id) => db.posts.find((p) => p.id === id);
  api.likePost = (pid) => { const p = api.post(pid), u = api.me().id, i = p.likes.indexOf(u); if (i >= 0) p.likes.splice(i, 1); else { p.likes.push(u); if (p.author !== u) api.notify(p.author, { icon: 'heart', tone: 'red', title: 'Có người thích bài viết', text: `${api.me().name} đã thích bài viết của bạn.`, link: '#/post/' + pid, cat: 'community' }); } CC.save(); };
  api.comment = (pid, text) => { const p = api.post(pid), u = api.me(); p.comments.push({ id: nid('cm'), uid: u.id, text, ts: Date.now() }); if (p.author !== u.id) api.notify(p.author, { icon: 'comment', tone: 'purple', title: 'Bình luận mới', text: `${u.name} đã bình luận về bài viết của bạn.`, link: '#/post/' + pid, cat: 'community' }); CC.save(); };
  api.createPost = (f) => { const p = { id: nid('p'), author: api.me().id, clubId: f.clubId || null, text: f.text, tag: f.tag || 'Chia sẻ', ts: Date.now(), likes: [], comments: [], status: 'published', reports: [] }; if (f.poll) p.poll = f.poll; db.posts.unshift(p); CC.save(); return p; };
  api.vote = (pid, idx) => { const p = api.post(pid), u = api.me().id; p.poll.options.forEach((o) => { const i = o.votes.indexOf(u); if (i >= 0) o.votes.splice(i, 1); }); p.poll.options[idx].votes.push(u); CC.save(); };
  api.report = (pid, reason) => { const p = api.post(pid), u = api.me().id; if (p.reports.some((r) => r.uid === u)) return false; p.reports.push({ uid: u, reason, ts: Date.now() }); CC.save(); return true; };
  api.club = (id) => db.clubs.find((c) => c.id === id);
  api.clubStatus = (kid, uid) => { const m = db.clubMembers.find((x) => x.clubId === kid && x.uid === (uid || api.me().id)); return m ? m.status : null; };
  api.clubMemberCount = (c) => c.members + db.clubMembers.filter((m) => m.clubId === c.id && ['member', 'leader'].includes(m.status) && !['u1', 'u2', 'u4'].includes(m.uid)).length;
  api.joinClub = (kid) => {
    const c = api.club(kid), u = api.me();
    if (api.clubStatus(kid)) return null;
    const st = c.approval ? 'pending' : 'member';
    db.clubMembers.push({ clubId: kid, uid: u.id, status: st, ts: Date.now() });
    api.notify(u.id, { icon: 'people-group', tone: 'purple', title: st === 'member' ? 'Đã tham gia câu lạc bộ' : 'Đã gửi đơn tham gia', text: st === 'member' ? `Bạn đã trở thành thành viên ${c.name}.` : `Đơn tham gia ${c.name} đang chờ duyệt.`, link: '#/club/' + kid, cat: 'community' });
    CC.save(); return st;
  };
  api.leaveClub = (kid) => { const i = db.clubMembers.findIndex((x) => x.clubId === kid && x.uid === api.me().id); if (i >= 0) db.clubMembers.splice(i, 1); CC.save(); };

  /* ---------- opportunities ---------- */
  api.job = (id) => db.jobs.find((j) => j.id === id);
  api.myApps = () => db.apps.filter((a) => a.uid === api.me().id).sort((a, b) => b.ts - a.ts);
  api.myApp = (jid) => db.apps.find((a) => a.jobId === jid && a.uid === api.me().id && a.status !== 'withdrawn');
  api.apply = (jid, f) => {
    if (api.myApp(jid)) return { err: 'Bạn đã ứng tuyển cơ hội này.' };
    const j = api.job(jid); if (j.deadline < Date.now()) return { err: 'Đã hết hạn nộp hồ sơ.' };
    const a = { id: nid('a'), uid: api.me().id, jobId: jid, ts: Date.now(), status: 'submitted', note: f.note, cv: f.cv, history: [{ s: 'submitted', ts: Date.now() }] };
    db.apps.push(a); api.notify(a.uid, { icon: 'paper-plane', tone: 'blue', title: 'Đã nộp hồ sơ', text: `Hồ sơ "${j.title}" đã được gửi thành công.`, link: '#/applications', cat: 'opps' }); CC.save(); return { ok: true, app: a };
  };
  api.withdraw = (aid) => { const a = db.apps.find((x) => x.id === aid); a.status = 'withdrawn'; a.history.push({ s: 'withdrawn', ts: Date.now() }); CC.save(); };
  const ST = { submitted: 'Đã nộp', reviewing: 'Đang xem xét', accepted: 'Được chấp nhận', rejected: 'Không phù hợp', withdrawn: 'Đã rút' };
  CC.APP_STATUS = ST;
  api.setAppStatus = (aid, s) => { const a = db.apps.find((x) => x.id === aid); a.status = s; a.history.push({ s, ts: Date.now() }); const j = api.job(a.jobId); api.notify(a.uid, { icon: s === 'accepted' ? 'circle-check' : 'briefcase', tone: s === 'accepted' ? 'green' : s === 'rejected' ? 'red' : 'orange', title: 'Cập nhật hồ sơ ứng tuyển', text: `Hồ sơ "${j.title}": ${ST[s]}.`, link: '#/applications', cat: 'opps' }); CC.save(); };

  /* ---------- calendar ---------- */
  api.calItems = () => {
    const u = api.me().id, items = [];
    db.regs.filter((r) => r.uid === u && r.status === 'confirmed').forEach((r) => { const e = api.event(r.eventId); items.push({ kind: 'event', id: e.id, title: e.title, ts: e.start, time: fmtTime(e.start) + ' – ' + fmtTime(e.start + e.dur * 3600000), place: e.place, color: 'blue', link: '#/ticket/' + r.id }); });
    db.calendar.filter((c) => c.uid === u).forEach((c) => items.push({ kind: 'personal', id: c.id, title: c.title, ts: c.date, time: c.time, place: c.place, color: c.color || 'purple', note: c.note }));
    const ids = new Set([...api.saved('jobs'), ...db.apps.filter((a) => a.uid === u && !['withdrawn', 'accepted', 'rejected'].includes(a.status)).map((a) => a.jobId)]);
    ids.forEach((id) => { const j = api.job(id); if (j) items.push({ kind: 'deadline', id: j.id, title: 'Hạn nộp: ' + j.title, ts: j.deadline, time: fmtTime(j.deadline), place: j.org, color: 'orange', link: '#/opp/' + j.id }); });
    return items.sort((a, b) => a.ts - b.ts);
  };
  api.addPersonal = (f) => { db.calendar.push({ id: nid('pc'), uid: api.me().id, ...f }); CC.save(); };
  api.delPersonal = (id) => { db.calendar = db.calendar.filter((c) => c.id !== id); CC.save(); };

  /* ---------- profile stats ---------- */
  api.stats = (uid) => {
    const regs = db.regs.filter((r) => r.uid === uid && r.status === 'confirmed');
    const lessons = Object.values(db.progress[uid] || {}).reduce((a, l) => a + l.length, 0);
    const clubs = db.clubMembers.filter((m) => m.uid === uid && ['member', 'leader'].includes(m.status)).length;
    const comments = db.posts.reduce((a, p) => a + p.comments.filter((c) => c.uid === uid).length, 0);
    const apps = db.apps.filter((a) => a.uid === uid).length;
    const checkins = regs.filter((r) => r.checkedIn).length;
    return { regs: regs.length, checkins, lessons, clubs, comments, apps, points: Math.min(100, 60 + checkins * 5 + Math.floor(lessons / 2) + clubs * 3) };
  };
  api.badges = (uid) => {
    const s = api.stats(uid);
    return [
      { id: 'b1', icon: 'user-check', name: 'Thành viên mới', desc: 'Tạo tài khoản CampusConnect', cur: 1, goal: 1 },
      { id: 'b2', icon: 'ticket', name: 'Người tham gia', desc: 'Đăng ký 3 sự kiện', cur: s.regs, goal: 3 },
      { id: 'b3', icon: 'circle-check', name: 'Có mặt đúng giờ', desc: 'Check-in 1 sự kiện', cur: s.checkins, goal: 1 },
      { id: 'b4', icon: 'book-open', name: 'Học viên chăm chỉ', desc: 'Hoàn thành 10 bài học', cur: s.lessons, goal: 10 },
      { id: 'b5', icon: 'people-group', name: 'Gắn kết cộng đồng', desc: 'Tham gia 2 câu lạc bộ', cur: s.clubs, goal: 2 },
      { id: 'b6', icon: 'comment', name: 'Người kết nối', desc: 'Bình luận 3 lần', cur: s.comments, goal: 3 },
      { id: 'b7', icon: 'briefcase', name: 'Ứng viên tiềm năng', desc: 'Nộp 1 hồ sơ cơ hội', cur: s.apps, goal: 1 },
    ];
  };
  api.activity = (uid) => {
    const a = [];
    db.regs.filter((r) => r.uid === uid).forEach((r) => { const e = api.event(r.eventId); a.push({ ts: r.ts, icon: 'ticket', text: `Đăng ký sự kiện "${e.title}"` }); if (r.checkTs) a.push({ ts: r.checkTs, icon: 'circle-check', text: `Check-in "${e.title}"` }); if (r.rating) a.push({ ts: r.rating.ts, icon: 'star', text: `Đánh giá ${r.rating.stars}★ cho "${e.title}"` }); });
    db.posts.filter((p) => p.author === uid).forEach((p) => a.push({ ts: p.ts, icon: 'pen', text: 'Đăng bài viết trong cộng đồng' }));
    db.apps.filter((x) => x.uid === uid).forEach((x) => a.push({ ts: x.ts, icon: 'paper-plane', text: `Ứng tuyển "${api.job(x.jobId).title}"` }));
    db.clubMembers.filter((m) => m.uid === uid).forEach((m) => a.push({ ts: m.ts, icon: 'people-group', text: `${m.status === 'pending' ? 'Gửi đơn tham gia' : 'Tham gia'} ${api.club(m.clubId).name}` }));
    return a.sort((x, y) => y.ts - x.ts);
  };

  /* ---------- admin ---------- */
  api.adminStats = () => {
    const active = db.users.filter((u) => u.status === 'active').length;
    const regs = db.regs.filter((r) => r.status === 'confirmed');
    const checked = regs.filter((r) => r.checkedIn).length;
    const monthly = Array.from({ length: 6 }, (_, i) => { const d = new Date(); d.setMonth(d.getMonth() - (5 - i)); return { label: 'T' + (d.getMonth() + 1), n: 0, m: d.getMonth(), y: d.getFullYear() }; });
    db.regs.forEach((r) => { const d = new Date(r.ts); const m = monthly.find((x) => x.m === d.getMonth() && x.y === d.getFullYear()); if (m) m.n++; });
    const base = [18, 25, 31, 44, 52, 0];
    monthly.forEach((m, i) => { m.n += base[i]; });
    const byCat = {}; api.publishedEvents().forEach((e) => { byCat[e.cat] = (byCat[e.cat] || 0) + api.regCount(e); });
    return { users: db.users.length, active, events: api.publishedEvents().length, clubs: db.clubs.length, regs: regs.length, checked, rate: regs.length ? Math.round((checked / regs.length) * 100) : 0, monthly, byCat, pending: api.queue().length };
  };
  api.queue = () => {
    const q = [];
    db.events.filter((e) => e.status === 'pending').forEach((e) => q.push({ kind: 'event', id: e.id, ts: e.start }));
    db.posts.filter((p) => p.status === 'published' && p.reports.length >= 1 && !(db.reportsDismissed || []).includes(p.id)).forEach((p) => q.push({ kind: 'report', id: p.id, ts: p.reports[0].ts }));
    db.clubMembers.filter((m) => m.status === 'pending').forEach((m) => q.push({ kind: 'club', id: m.clubId + ':' + m.uid, ts: m.ts }));
    db.apps.filter((a) => a.status === 'submitted').forEach((a) => q.push({ kind: 'app', id: a.id, ts: a.ts }));
    return q.sort((a, b) => b.ts - a.ts);
  };
  api.decideEvent = (id, ok) => { const e = api.event(id); e.status = ok ? 'published' : 'rejected'; if (e.by) api.notify(e.by, { icon: ok ? 'circle-check' : 'circle-xmark', tone: ok ? 'green' : 'red', title: ok ? 'Sự kiện đã được duyệt' : 'Sự kiện bị từ chối', text: `"${e.title}" ${ok ? 'đã được xuất bản.' : 'không được duyệt.'}`, link: '#/events/' + id, cat: 'events' }); CC.save(); };
  api.createEvent = (f, publish) => { const e = { id: nid('e'), ...f, base: 0, status: publish ? 'published' : 'pending', by: api.me().id, agenda: f.agenda || [] }; db.events.unshift(e); CC.save(); return e; };
  api.decideClub = (kid, uid, ok) => { const m = db.clubMembers.find((x) => x.clubId === kid && x.uid === uid); if (ok) m.status = 'member'; else db.clubMembers.splice(db.clubMembers.indexOf(m), 1); api.notify(uid, { icon: ok ? 'circle-check' : 'circle-xmark', tone: ok ? 'green' : 'red', title: ok ? 'Đơn tham gia được chấp nhận' : 'Đơn tham gia bị từ chối', text: `${api.club(kid).name}: ${ok ? 'chào mừng bạn!' : 'đơn của bạn chưa được duyệt.'}`, link: '#/club/' + kid, cat: 'community' }); CC.save(); };
  api.resolveReport = (pid, hide) => { const p = api.post(pid); if (hide) { p.status = 'hidden'; api.notify(p.author, { icon: 'triangle-exclamation', tone: 'red', title: 'Bài viết bị gỡ', text: 'Bài viết của bạn vi phạm quy định cộng đồng nên đã bị gỡ.', link: '#/community', cat: 'community' }); } else { db.reportsDismissed.push(pid); } CC.save(); };
  api.setUserStatus = (uid, st) => { api.user(uid).status = st; CC.save(); };
  api.setRole = (uid, role) => { api.user(uid).role = role; CC.save(); };
  api.exportCSV = (name, rows) => {
    const csv = '﻿' + rows.map((r) => r.map((c) => '"' + String(c ?? '').replace(/"/g, '""') + '"').join(',')).join('\r\n');
    const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' })); a.download = name; document.body.appendChild(a); a.click(); a.remove();
  };

  /* ---------- UI components ---------- */
  const U = (CC.ui = {});
  U.avatar = (u, s = 40) => { const n = typeof u === 'string' ? u : u.name; return `<span class="avatar" style="width:${s}px;height:${s}px;font-size:${Math.round(s * 0.38)}px;background:hsl(${hue(n)} 70% 90%);color:hsl(${hue(n)} 60% 32%)">${esc(initials(n))}</span>`; };
  U.ibox = (icon, tone = 'blue', s = 42, i = 18) => `<span class="ibox t-${tone}" style="width:${s}px;height:${s}px">${ic(icon, i)}</span>`;
  U.tag = (t, tone = 'blue') => `<span class="tag t-${tone}">${esc(t)}</span>`;
  U.cover = (cat, h = 120, r = 14) => `<img class="cover" src="assets/art_${cat}.svg" alt="" style="height:${h}px;border-radius:${r}px">`;
  U.empty = (icon, title, text, btn = '') => `<div class="empty">${U.ibox(icon, 'blue', 64, 26)}<b>${esc(title)}</b><p>${esc(text)}</p>${btn}</div>`;
  U.stars = (n, s = 14) => Array.from({ length: 5 }, (_, i) => `<span class="${i < Math.round(n) ? 'star on' : 'star'}">${ic('star', s)}</span>`).join('');
  U.field = (o) => `<label class="fld"><span class="lbl">${esc(o.label)}${o.req ? ' <i>*</i>' : ''}</span><span class="inp ${o.icon ? 'has-ic' : ''}">${o.icon ? ic(o.icon, 15) : ''}${o.area ? `<textarea name="${o.name}" rows="${o.rows || 4}" placeholder="${esc(o.ph || '')}" ${o.req ? 'required' : ''}>${esc(o.value || '')}</textarea>` : o.options ? `<select name="${o.name}" ${o.req ? 'required' : ''}>${o.options.map((x) => { const v = Array.isArray(x) ? x[0] : x, l = Array.isArray(x) ? x[1] : x; return `<option value="${esc(v)}" ${String(o.value) === String(v) ? 'selected' : ''}>${esc(l)}</option>`; }).join('')}</select>` : `<input name="${o.name}" type="${o.type || 'text'}" placeholder="${esc(o.ph || '')}" value="${esc(o.value || '')}" ${o.req ? 'required' : ''} ${o.min ? `minlength="${o.min}"` : ''} ${o.attrs || ''} autocomplete="${o.ac || 'off'}">`}${o.pw ? `<button type="button" class="eye" data-act="togglePw" aria-label="Hiện mật khẩu">${ic('eye', 15)}</button>` : ''}</span><em class="err" data-err="${o.name}"></em></label>`;
  U.toggle = (name, on) => `<button type="button" class="tgl ${on ? 'on' : ''}" role="switch" aria-checked="${on}" data-act="tgl" data-name="${name}"><i></i></button>`;
  U.chips = (items, cur, act, key = 'v') => `<div class="chips">${items.map(([v, l]) => `<button class="chip ${String(cur) === String(v) ? 'on' : ''}" data-act="${act}" data-${key}="${esc(v)}">${esc(l)}</button>`).join('')}</div>`;
  U.qr = (text, size = 180) => window.QR.svg(text, { size, margin: 2, fg: '#102A4C' });

  /* sheet / dialog / toast */
  let toastT;
  CC.toast = (msg, kind = 'ok') => { const t = document.getElementById('toast'); t.className = 'toast show ' + kind; t.innerHTML = (kind === 'err' ? ic('circle-xmark', 16) : ic('circle-check', 16)) + `<span>${esc(msg)}</span>`; clearTimeout(toastT); toastT = setTimeout(() => (t.className = 'toast'), 2400); };
  CC.sheet = (html) => { const l = document.getElementById('layer'); l.innerHTML = `<div class="scrim" data-act="closeLayer"></div><div class="sheet" role="dialog"><i class="grab"></i>${html}</div>`; document.getElementById('app').classList.add('has-layer'); };
  CC.dialog = ({ icon = 'triangle-exclamation', tone = 'orange', title, text, ok = 'Xác nhận', cancel = 'Hủy', danger, onOk }) => {
    const l = document.getElementById('layer'); CC._dlg = onOk;
    l.innerHTML = `<div class="scrim" data-act="closeLayer"></div><div class="dialog" role="alertdialog">${U.ibox(icon, tone, 64, 28)}<h3>${esc(title)}</h3><p>${esc(text)}</p><div class="row2"><button class="btn ghost" data-act="closeLayer">${esc(cancel)}</button><button class="btn ${danger ? 'danger' : ''}" data-act="dialogOk">${esc(ok)}</button></div></div>`;
    document.getElementById('app').classList.add('has-layer');
  };
  CC.closeLayer = () => { document.getElementById('layer').innerHTML = ''; document.getElementById('app').classList.remove('has-layer'); CC._dlg = null; };

  /* ---------- router ---------- */
  CC.routes = [];
  CC.route = (pattern, view, opt = {}) => CC.routes.push({ pattern, view, opt, parts: pattern.split('/').filter(Boolean) });
  CC.go = (path, replace) => { const h = '#' + path; if (replace) { CC._rep = true; location.replace(h); } else location.hash = h; };
  CC.stack = [];
  CC.back = (fallback) => { if (CC.stack.length > 1) history.back(); else CC.go(fallback || '/home', true); };
  function match(hash) {
    const [path, qs] = hash.replace(/^#/, '').split('?'); const segs = path.split('/').filter(Boolean);
    const query = Object.fromEntries(new URLSearchParams(qs || ''));
    for (const r of CC.routes) {
      if (r.parts.length !== segs.length) continue;
      const params = {}; let ok = true;
      r.parts.forEach((p, i) => { if (p[0] === ':') params[p.slice(1)] = decodeURIComponent(segs[i]); else if (p !== segs[i]) ok = false; });
      if (ok) return { r, params, query, path };
    }
    return null;
  }
  const scrollMem = {};
  CC.render = (keepScroll) => {
    const el = document.getElementById('view');
    const hash = location.hash || '#/splash';
    const m = match(hash);
    const me = api.me();
    if (!m) { CC.go('/home', true); return; }
    const { r, params, query } = m;
    if (r.opt.auth && !me) { CC.go('/welcome', true); return; }
    if (r.opt.admin && (!me || me.role !== 'admin')) { CC.go('/home', true); return; }
    if (me && me.role === 'admin' && r.opt.studentOnly) { CC.go('/admin', true); return; }
    if (me && r.opt.guest) { CC.go(me.role === 'admin' ? '/admin' : '/home', true); return; }
    const prevScroll = document.getElementById('content') ? document.getElementById('content').scrollTop : 0;
    const view = CC.views[r.view]({ params, query, me, hash });
    CC.cur = view; CC.curHash = hash;
    const st = me ? api.settings() : { dark: false, font: 'md' };
    document.documentElement.dataset.theme = st.dark ? 'dark' : 'light';
    document.documentElement.dataset.font = st.font || 'md';
    document.title = (view.title || 'CampusConnect') + ' – CampusConnect';
    el.innerHTML = `<div class="screen ${view.cls || ''}">${CC.header(view)}<main class="content" id="content">${view.html}</main>${view.tab !== undefined && me ? CC.tabbar(view.tab) : ''}</div>`;
    const c = document.getElementById('content');
    c.scrollTop = keepScroll ? prevScroll : (scrollMem[hash] || 0);
    if (view.after) view.after(c);
  };
  CC.header = (v) => {
    if (v.head === false) return '';
    const h = v.head || {};
    const left = h.menu ? `<button class="hbtn" data-act="menu" aria-label="Menu">${ic('bars', 18)}</button>` : h.back === false ? '<span class="hbtn ph"></span>' : `<button class="hbtn" data-act="back" ${`data-fb="${h.fallback || '/home'}"`} aria-label="Quay lại">${ic('chevron-left', 18)}</button>`;
    const title = h.logo ? `<span class="hlogo"><img src="assets/logo.svg" alt="" width="28" height="28"><b>CampusConnect</b></span>` : `<h1 class="htitle">${esc(v.title || '')}</h1>`;
    const right = (h.right || (h.menu ? [{ icon: 'bell', go: '/notifications', badge: api.unread() ? 1 : '', label: 'Thông báo' }] : [{ icon: 'bell', go: '/notifications', badge: api.unread() ? 1 : '', label: 'Thông báo' }])).map((b) => `<button class="hbtn" ${b.act ? `data-act="${b.act}"` : `data-go="${b.go}"`} ${b.data || ''} aria-label="${esc(b.label || '')}">${ic(b.icon, 18)}${b.badge ? `<i class="badge">${b.badge}</i>` : ''}</button>`).join('') || '<span class="hbtn ph"></span>';
    return `<header class="head">${left}${title}<div class="hr">${right}</div></header>`;
  };
  CC.tabbar = (cur) => {
    const admin = api.me().role === 'admin';
    const tabs = admin
      ? [['admin', '/admin', 'gauge', 'Tổng quan'], ['users', '/admin/users', 'users', 'Người dùng'], ['content', '/admin/content', 'file-lines', 'Nội dung'], ['reports', '/admin/reports', 'chart-column', 'Báo cáo'], ['settings', '/settings', 'gear', 'Cài đặt']]
      : [['home', '/home', 'house', 'Trang chủ'], ['events', '/events', 'calendar-days', 'Sự kiện'], ['community', '/community', 'users', 'Cộng đồng'], ['notifications', '/notifications', 'bell', 'Thông báo'], ['profile', '/profile', 'user', 'Cá nhân']];
    const un = api.unread(), q = admin ? api.queue().length : 0;
    return `<nav class="tabbar">${tabs.map(([k, p, i, l]) => `<a class="tab ${cur === k ? 'on' : ''}" href="#${p}">${ic(i, 20)}<span>${l}</span>${k === 'notifications' && un ? `<i class="badge">${un}</i>` : ''}${k === 'content' && q ? `<i class="badge">${q}</i>` : ''}</a>`).join('')}</nav>`;
  };
  CC.partial = (name) => { const p = CC.cur && CC.cur.partials && CC.cur.partials[name]; const e = document.getElementById('p-' + name); if (p && e) e.innerHTML = p(); };

  /* ---------- global events ---------- */
  function formData(f) { const o = {}; new FormData(f).forEach((v, k) => { o[k] = typeof v === 'string' ? v.trim() : v; }); f.querySelectorAll('.tgl').forEach((t) => { o[t.dataset.name] = t.classList.contains('on'); }); return o; }
  CC.setErr = (form, name, msg) => { const e = form.querySelector(`[data-err="${name}"]`); if (e) { e.textContent = msg; e.parentElement.classList.toggle('bad', !!msg); } };
  document.addEventListener('submit', (ev) => {
    const f = ev.target.closest('form[data-form]'); if (!f) return;
    ev.preventDefault(); f.querySelectorAll('.err').forEach((e) => { e.textContent = ''; e.parentElement.classList.remove('bad'); });
    const fn = CC.forms[f.dataset.form]; if (fn) fn(formData(f), f, ev);
  });
  document.addEventListener('click', (ev) => {
    const a = ev.target.closest('[data-act]');
    if (a) {
      const name = a.dataset.act;
      if (name === 'closeLayer') { CC.closeLayer(); return; }
      if (name === 'dialogOk') { const f = CC._dlg; CC.closeLayer(); f && f(); return; }
      if (name === 'back') { ev.preventDefault(); CC.back(a.dataset.fb); return; }
      if (name === 'togglePw') { const i = a.parentElement.querySelector('input'); i.type = i.type === 'password' ? 'text' : 'password'; a.innerHTML = ic(i.type === 'password' ? 'eye' : 'eye-slash', 15); return; }
      if (name === 'tgl') { a.classList.toggle('on'); a.setAttribute('aria-checked', a.classList.contains('on')); const fn = CC.acts.tglChange; fn && fn(a); return; }
      const fn = CC.acts[name]; if (fn) { ev.preventDefault(); fn(a, ev); return; }
    }
    const g = ev.target.closest('[data-go]');
    if (g) { ev.preventDefault(); scrollMem[CC.curHash] = (document.getElementById('content') || {}).scrollTop || 0; CC.go(g.dataset.go); }
  });
  document.addEventListener('input', (ev) => {
    const i = ev.target.closest('[data-input]'); if (!i) return;
    CC.q[i.dataset.input] = i.value; CC.partial(i.dataset.input);
  });
  document.addEventListener('keydown', (ev) => { if (ev.key === 'Escape') CC.closeLayer(); });
  window.addEventListener('hashchange', () => { CC.closeLayer(); CC.render(false); });

  CC.rerender = () => CC.render(true);
  CC.start = () => {
    CC.load();
    if (!location.hash) location.hash = db.session ? '#/home' : '#/splash';
    CC.render(false);
    CC.stack = [location.hash];
    window.addEventListener('hashchange', () => {
      const h = location.hash, n = CC.stack.length;
      if (CC._rep) { CC._rep = false; CC.stack[n - 1] = h; return; }
      if (n > 1 && CC.stack[n - 2] === h) CC.stack.pop(); else if (CC.stack[n - 1] !== h) CC.stack.push(h);
      if (CC.stack.length > 60) CC.stack.shift();
    });
  };
})();
