/* Community, clubs, opportunities */
(function () {
  const { esc, ic, api, ui: U, fmtDate, fmtTime, rel, norm } = CC;
  const V = CC.views, db = () => CC.db(), R = CC.route, S = { auth: true, studentOnly: true };
  R('/community', 'community', S); R('/post/new', 'postNew', S); R('/post/:id', 'postDetail', { auth: true });
  R('/clubs', 'clubs', S); R('/club/:id', 'club', { auth: true });
  R('/opps', 'opps', S); R('/opp/:id', 'oppDetail', { auth: true }); R('/opp/:id/apply', 'oppApply', S); R('/applications', 'applications', S);

  /* ---------- posts ---------- */
  const authorOf = (p) => { const u = api.user(p.author), c = p.clubId ? api.club(p.clubId) : null; return { u, c }; };
  const postCard = (p, detail) => {
    const { u, c } = authorOf(p), me = api.me(), liked = p.likes.includes(me.id);
    const poll = p.poll ? (() => { const tot = p.poll.options.reduce((a, o) => a + o.votes.length, 0), mine = p.poll.options.findIndex((o) => o.votes.includes(me.id)); return `<div class="poll"><b class="sm">${esc(p.poll.q)}</b>${p.poll.options.map((o, i) => { const pc = tot ? Math.round((o.votes.length / tot) * 100) : 0; return `<button class="opt ${mine === i ? 'on' : ''}" data-act="vote" data-id="${p.id}" data-i="${i}"><i style="width:${pc}%"></i><span>${esc(o.t)}</span><b>${pc}%</b></button>`; }).join('')}<span class="xs mu">${tot} lượt bình chọn${mine >= 0 ? ' · bạn đã bình chọn' : ''}</span></div>`; })() : '';
    return `<article class="card post" id="post-${p.id}"><div class="row g10">${U.avatar(u, 40)}<div class="f1"><b class="sm">${esc(u.name)}${u.role === 'admin' ? ' ' + ic('circle-check', 12, 'pri') : ''}</b><div class="xs mu">${c ? esc(c.name) + ' · ' : ''}${rel(p.ts)}</div></div><button class="icbtn" data-act="postMenu" data-id="${p.id}" aria-label="Tùy chọn">${ic('ellipsis', 16)}</button></div>
      <p class="ptext" ${detail ? '' : `data-go="/post/${p.id}"`}>${esc(p.text)}</p>${U.tag(p.tag, 'blue')}${poll}
      <div class="pact"><button class="${liked ? 'on' : ''}" data-act="like" data-id="${p.id}">${ic('heart', 15)} ${p.likes.length}</button><button data-go="/post/${p.id}">${ic('comment', 15)} ${p.comments.length}</button><button data-act="share" data-h="#/post/${p.id}" data-t="${esc(p.text.slice(0, 60))}">${ic('share-nodes', 15)} Chia sẻ</button></div></article>`;
  };
  CC.acts.like = (a) => { api.likePost(a.dataset.id); CC.rerender(); };
  CC.acts.vote = (a) => { api.vote(a.dataset.id, +a.dataset.i); CC.rerender(); };
  CC.acts.postMenu = (a) => {
    const p = api.post(a.dataset.id), mine = p.author === api.me().id, adm = api.isAdmin();
    CC.sheet(`<h3 class="h2">Tùy chọn bài viết</h3><div class="menu mt">${mine || adm ? `<button class="red" data-act="delPost" data-id="${p.id}">${ic('trash', 16)}<span>Xóa bài viết</span></button>` : ''}${!mine ? `<button data-act="reportPost" data-id="${p.id}">${ic('flag', 16)}<span>Báo cáo bài viết</span></button>` : ''}<button data-act="share" data-h="#/post/${p.id}" data-t="Bài viết">${ic('share-nodes', 16)}<span>Chia sẻ</span></button><button data-act="closeLayer">${ic('xmark', 16)}<span>Đóng</span></button></div>`);
  };
  CC.acts.delPost = (a) => { const id = a.dataset.id; CC.dialog({ title: 'Xóa bài viết?', text: 'Hành động này không thể hoàn tác.', ok: 'Xóa', danger: true, icon: 'trash', tone: 'red', onOk: () => { const d = db(); d.posts = d.posts.filter((p) => p.id !== id); CC.save(); CC.toast('Đã xóa bài viết'); if (/#\/post\//.test(location.hash)) CC.go('/community', true); else CC.rerender(); } }); };
  CC.acts.reportPost = (a) => {
    const id = a.dataset.id;
    CC.sheet(`<h3 class="h2">Báo cáo bài viết</h3><p class="mu sm">Chọn lý do báo cáo:</p><div class="menu mt">${['Spam / quảng cáo', 'Nội dung không phù hợp', 'Thông tin sai lệch', 'Quấy rối / xúc phạm'].map((r) => `<button data-act="doReport" data-id="${id}" data-r="${r}">${ic('flag', 15)}<span>${r}</span></button>`).join('')}</div>`);
  };
  CC.acts.doReport = (a) => { const ok = api.report(a.dataset.id, a.dataset.r); CC.closeLayer(); CC.toast(ok ? 'Đã gửi báo cáo tới quản trị viên' : 'Bạn đã báo cáo bài viết này', ok ? 'ok' : 'err'); };

  V.community = () => {
    const me = api.me(), tab = (CC.q.cTab = CC.q.cTab || 'all'), myClubs = db().clubMembers.filter((m) => m.uid === me.id && ['member', 'leader'].includes(m.status)).map((m) => m.clubId);
    let l = db().posts.filter((p) => p.status === 'published');
    if (tab === 'club') l = l.filter((p) => p.clubId && myClubs.includes(p.clubId)); if (tab === 'mine') l = l.filter((p) => p.author === me.id);
    return {
      title: 'Cộng đồng sinh viên', tab: 'community', head: { fallback: '/home' },
      html: `<div class="pad col g12"><div class="chips">${[['all', 'Dành cho bạn'], ['club', 'CLB của tôi'], ['mine', 'Bài của tôi']].map(([k, t]) => `<button class="chip ${tab === k ? 'on' : ''}" data-act="cTab" data-v="${k}">${t}</button>`).join('')}</div>
        <div class="stories">${[['tech', 'Công nghệ'], ['sport', 'Bóng đá'], ['stage', 'Âm nhạc'], ['volunteer', 'Tình nguyện']].map(([k, t]) => `<button data-go="/clubs"><img src="assets/art_${k}.svg" alt=""><span>${t}</span></button>`).join('')}</div>
        <div class="card composer2">${U.avatar(me, 36)}<button class="cfield" data-go="/post/new">Tạo bài viết...</button><div class="crow"><span>${ic('image', 12)} Ảnh/Video</span><span>${ic('calendar-days', 12)} Sự kiện</span><span>${ic('square-poll-vertical', 12)} Khảo sát</span><button class="btn sm" data-go="/post/new">Đăng</button></div></div>
        ${l.length ? l.map((p) => postCard(p)).join('') : U.empty('users', 'Chưa có bài viết', tab === 'club' ? 'Hãy tham gia câu lạc bộ để xem bài viết của họ.' : 'Hãy là người đầu tiên chia sẻ!', '<button class="btn sm" data-go="/post/new">Tạo bài viết</button>')}</div><button class="fab" data-go="/post/new" aria-label="Tạo bài viết">${ic('plus', 22)}</button>`,
    };
  };
  CC.acts.cTab = (a) => { CC.q.cTab = a.dataset.v; CC.rerender(); };

  V.postNew = () => {
    const me = api.me(), mine = db().clubMembers.filter((m) => m.uid === me.id && ['member', 'leader'].includes(m.status)).map((m) => api.club(m.clubId));
    const st = (CC.q.pn = CC.q.pn || { tag: 'Chia sẻ', poll: false });
    return {
      title: 'Tạo bài viết', head: { back: true, fallback: '/community' },
      html: `<div class="pad"><form data-form="post" class="col g12" novalidate><div class="row g10">${U.avatar(me, 40)}<b>${esc(me.name)}</b></div>
        ${U.field({ name: 'text', label: 'Nội dung', area: true, rows: 5, ph: 'Chia sẻ điều bạn muốn nói với cộng đồng...', req: true })}
        <div class="col g8"><b class="sm">Chủ đề</b>${U.chips(['Chia sẻ', 'Hỏi đáp', 'Học tập', 'Tình nguyện', 'Tuyển thành viên', 'Khảo sát'].map((t) => [t, t]), st.tag, 'pnTag', 'v')}</div>
        ${U.field({ name: 'clubId', label: 'Đăng với tư cách', options: [['', 'Cá nhân'], ...mine.map((c) => [c.id, c.name])] })}
        <label class="row sp card"><span class="row g8">${ic('square-poll-vertical', 16)}<b class="sm">Thêm khảo sát nhanh</b></span>${U.toggle('poll', st.poll)}</label>
        <div id="pollbox" class="col g8" ${st.poll ? '' : 'hidden'}>${U.field({ name: 'pq', label: 'Câu hỏi khảo sát', ph: 'Bạn thích điều gì nhất?' })}${[1, 2, 3].map((i) => U.field({ name: 'po' + i, label: 'Lựa chọn ' + i, ph: i < 3 ? 'Bắt buộc' : 'Tùy chọn' })).join('')}</div>
        <button class="btn block" type="submit">Đăng bài</button></form></div>`,
    };
  };
  CC.acts.pnTag = (a) => { CC.q.pn.tag = a.dataset.v; const t = document.querySelector('form textarea'); const v = t.value; CC.rerender(); document.querySelector('form textarea').value = v; };
  const _tc = CC.acts.tglChange; CC.acts.tglChange = (a) => { if (a.dataset.name === 'poll') { document.getElementById('pollbox').hidden = !a.classList.contains('on'); CC.q.pn.poll = a.classList.contains('on'); } else if (_tc) _tc(a); };
  CC.forms.post = (d, f) => {
    if (d.text.length < 5) return CC.setErr(f, 'text', 'Nội dung tối thiểu 5 ký tự');
    let poll = null;
    if (d.poll) { const opts = [d.po1, d.po2, d.po3].filter(Boolean); if (!d.pq) return CC.setErr(f, 'pq', 'Nhập câu hỏi khảo sát'); if (opts.length < 2) return CC.setErr(f, 'po2', 'Cần ít nhất 2 lựa chọn'); poll = { q: d.pq, options: opts.map((t) => ({ t, votes: [] })) }; }
    api.createPost({ text: d.text, tag: CC.q.pn.tag, clubId: d.clubId || null, poll }); CC.q.pn = null; CC.toast('Đã đăng bài viết'); CC.go('/community', true);
  };

  V.postDetail = ({ params }) => {
    const p = api.post(params.id); if (!p || p.status !== 'published') return { title: 'Chi tiết bài viết & bình luận', head: { back: true, fallback: '/community' }, html: U.empty('circle-question', 'Bài viết không tồn tại', 'Bài viết có thể đã bị xóa hoặc gỡ bỏ.') };
    return {
      title: 'Chi tiết bài viết & bình luận', head: { back: true, fallback: '/community' },
      html: `<div class="pad col g12 bottom-cta">${postCard(p, true)}<h3 class="h2">Bình luận (${p.comments.length})</h3><div class="col g10">${p.comments.map((c) => { const u = api.user(c.uid); return `<div class="row g10 top">${U.avatar(u, 34)}<div class="cm f1"><b class="sm">${esc(u.name)}</b> <span class="xs mu">${rel(c.ts)}</span><p class="sm">${esc(c.text)}</p></div>${c.uid === api.me().id || api.isAdmin() ? `<button class="icbtn" data-act="delCm" data-p="${p.id}" data-id="${c.id}" aria-label="Xóa">${ic('trash', 13)}</button>` : ''}</div>`; }).join('') || '<p class="mu sm">Chưa có bình luận nào.</p>'}</div></div>
        <form class="cta cm-form" data-form="comment" data-id="${p.id}" novalidate>${U.avatar(api.me(), 34)}<input name="text" placeholder="Viết bình luận..." autocomplete="off"><button class="btn sm" type="submit" aria-label="Gửi">${ic('paper-plane', 14)}</button></form>`,
      after(c) { if (CC.q.scrollEnd) { c.scrollTop = c.scrollHeight; CC.q.scrollEnd = false; } },
    };
  };
  CC.forms.comment = (d, f) => { if (!d.text) return; api.comment(f.dataset.id, d.text); CC.q.scrollEnd = true; CC.rerender(); };
  CC.acts.delCm = (a) => { const p = api.post(a.dataset.p); p.comments = p.comments.filter((c) => c.id !== a.dataset.id); CC.save(); CC.rerender(); };

  /* ---------- clubs ---------- */
  const clubBtn = (c) => { const s = api.clubStatus(c.id); return s === 'member' || s === 'leader' ? `<span class="btn sm light block">Đã tham gia</span>` : s === 'pending' ? `<span class="btn sm light block">Chờ duyệt</span>` : `<button class="btn sm block" data-act="joinClub" data-id="${c.id}">Tham gia</button>`; };
  V.clubs = () => {
    CC.q.kc = CC.q.kc || 'all'; CC.q.kq = CC.q.kq || '';
    const part = () => { const k = norm(CC.q.kq); const l = db().clubs.filter((c) => (CC.q.kc === 'all' || c.cat === CC.q.kc) && (!k || norm(c.name + c.desc).includes(k))); return l.length ? `<div class="grid2 kgrid">${l.map((c) => `<div class="card kcard clk" data-go="/club/${c.id}">${U.ibox(CC.CATS[c.cat].icon, CC.CATS[c.cat].tone, 60, 24)}<b>${esc(c.name)}</b><span class="xs mu">${api.clubMemberCount(c)} thành viên · ${CC.CATS[c.cat].name}</span>${clubBtn(c)}</div>`).join('')}</div>` : U.empty('people-group', 'Không tìm thấy CLB', 'Thử từ khóa hoặc danh mục khác.'); };
    return {
      title: 'Câu lạc bộ', head: { back: true, fallback: '/community' }, partials: { kq: part },
      html: `<div class="pad col g12"><label class="searchbox in">${ic('magnifying-glass', 15)}<input data-input="kq" value="${esc(CC.q.kq)}" placeholder="Tìm kiếm CLB..."></label>${U.chips([['all', 'Tất cả'], ...Object.entries(CC.CATS).map(([k, c]) => [k, c.name])], CC.q.kc, 'kCat', 'v')}<div id="p-kq">${part()}</div></div>`,
    };
  };
  CC.acts.kCat = (a) => { CC.q.kc = a.dataset.v; CC.rerender(); };
  CC.acts.joinClub = (a, ev) => {
    ev.stopPropagation(); const c = api.club(a.dataset.id);
    if (c.approval) CC.sheet(`<h3 class="h2">Đơn tham gia ${esc(c.name)}</h3><p class="mu sm">CLB này cần ban chủ nhiệm duyệt đơn.</p><form data-form="join" data-id="${c.id}" class="col g12 mt" novalidate>${U.field({ name: 'reason', label: 'Lý do tham gia', area: true, rows: 3, ph: 'Giới thiệu ngắn về bản thân và mong muốn của bạn...', req: true })}<div class="row2"><button type="button" class="btn ghost" data-act="closeLayer">Hủy</button><button class="btn" type="submit">Gửi đơn</button></div></form>`);
    else { api.joinClub(c.id); CC.toast('Đã tham gia ' + c.name); CC.rerender(); }
  };
  CC.forms.join = (d, f) => { if (d.reason.length < 10) return CC.setErr(f, 'reason', 'Vui lòng nhập tối thiểu 10 ký tự'); api.joinClub(f.dataset.id); CC.closeLayer(); CC.toast('Đã gửi đơn, vui lòng chờ duyệt'); CC.rerender(); };
  V.club = ({ params }) => {
    const c = api.club(params.id), tab = (CC.q.kTab = CC.q.kTab || 'intro'), s = api.clubStatus(c.id), t = CC.CATS[c.cat];
    const mem = db().clubMembers.filter((m) => m.clubId === c.id && ['member', 'leader'].includes(m.status));
    const posts = db().posts.filter((p) => p.clubId === c.id && p.status === 'published'), evs = api.publishedEvents().filter((e) => e.org === c.name);
    const body = tab === 'intro' ? `<p class="mu desc">${esc(c.desc)}</p><div class="card col g8"><div class="kv"><span>Chủ nhiệm</span><b>${esc(c.leader)}</b></div><div class="kv"><span>Lĩnh vực</span><b>${t.name}</b></div><div class="kv"><span>Thành viên</span><b>${api.clubMemberCount(c)}</b></div><div class="kv"><span>Tuyển thành viên</span><b>${c.approval ? 'Xét duyệt đơn' : 'Tham gia tự do'}</b></div></div>`
      : tab === 'posts' ? (posts.map((p) => postCard(p)).join('') || U.empty('comment', 'Chưa có bài viết', 'CLB chưa đăng bài nào.'))
      : tab === 'events' ? (evs.map((e) => CC.eventCard(e, true)).join('') || U.empty('calendar-days', 'Chưa có sự kiện', 'CLB chưa có sự kiện sắp tới.'))
      : `<div class="col g8"><div class="card row g10">${U.avatar(c.leader, 38)}<div class="f1"><b class="sm">${esc(c.leader)}</b><div class="xs mu">Chủ nhiệm</div></div></div>${mem.map((m) => { const u = api.user(m.uid); return `<div class="card row g10">${U.avatar(u, 38)}<div class="f1"><b class="sm">${esc(u.name)}</b><div class="xs mu">${m.status === 'leader' ? 'Chủ nhiệm' : 'Thành viên'} · từ ${fmtDate(m.ts)}</div></div></div>`; }).join('')}<p class="xs mu c">Và ${api.clubMemberCount(c) - mem.length - 1} thành viên khác</p></div>`;
    return {
      title: 'Chi tiết CLB', head: { back: true, fallback: '/clubs' },
      html: `<div class="pad col g14"><img class="kcover" src="assets/art_${c.cat}.svg" alt=""><div class="row g12 kh">${U.ibox(t.icon, t.tone, 52, 22)}<div class="f1"><h1 class="h2">${esc(c.name)}</h1><span class="mu sm">${t.name} · ${api.clubMemberCount(c)} thành viên</span></div></div><div class="clubact">
        ${s === 'member' ? `<span class="btn light">${ic('check', 14)} Đã tham gia</span><button class="btn ghost" data-act="leaveClub" data-id="${c.id}">Rời CLB</button>` : s === 'leader' ? '<span class="btn light">Chủ nhiệm</span>' : s === 'pending' ? '<span class="btn light">Đơn đang chờ duyệt</span>' : `<button class="btn" data-act="joinClub" data-id="${c.id}">${ic('user-plus', 14)} Tham gia</button><button class="btn ghost" data-act="soon">${ic('message', 14)} Nhắn tin</button>`}</div>
        <div class="stats3">${[[api.clubMemberCount(c), 'Thành viên'], [evs.length, 'Sự kiện'], [posts.length, 'Bài viết']].map(([n, l]) => `<div class="stat c"><b>${n}</b><span>${l}</span></div>`).join('')}</div>
        <div class="chips">${[['intro', 'Giới thiệu'], ['posts', 'Bài viết'], ['events', 'Sự kiện'], ['members', 'Thành viên']].map(([k, l]) => `<button class="chip ${tab === k ? 'on' : ''}" data-act="kTab" data-v="${k}">${l}</button>`).join('')}</div>${body}</div>`,
    };
  };
  CC.acts.soon = () => CC.toast('Tính năng sắp ra mắt');
  CC.acts.kTab = (a) => { CC.q.kTab = a.dataset.v; CC.rerender(); };
  CC.acts.leaveClub = (a) => { const id = a.dataset.id; CC.dialog({ title: 'Rời câu lạc bộ?', text: 'Bạn sẽ không còn nhận thông báo từ CLB này.', ok: 'Rời CLB', danger: true, onOk: () => { api.leaveClub(id); CC.toast('Đã rời câu lạc bộ'); CC.rerender(); } }); };

  /* ---------- opportunities ---------- */
  const TYPES = { scholarship: ['Học bổng', 'award', 'green'], internship: ['Thực tập', 'briefcase', 'blue'], job: ['Việc làm', 'handshake', 'orange'] };
  const left = (t) => { const d = Math.ceil((t - Date.now()) / 864e5); return d < 0 ? ['Đã hết hạn', 'gray'] : d === 0 ? ['Hết hạn hôm nay', 'red'] : d <= 7 ? [`Còn ${d} ngày`, 'red'] : [`Còn ${d} ngày`, 'blue']; };
  CC.oppRow = (j, simple) => {
    const [n, i, t] = TYPES[j.type], [lt, lc] = left(j.deadline), saved = api.isSaved('jobs', j.id), a = api.myApp(j.id), over = j.deadline < Date.now();
    if (simple) return `<div class="card row g12 clk orow-s" data-go="/opp/${j.id}">${U.ibox(i, t, 36, 14)}<div class="f1"><b>${esc(j.title)}</b><div class="xs mu">Hạn: ${fmtDate(j.deadline)}</div></div>${ic('chevron-right', 12, 'mu')}</div>`;
    const abbr = esc((j.org || '').split(/\s+/)[0].slice(0, 3).toUpperCase());
    return `<div class="card orow" data-go="/opp/${j.id}"><div class="row g12 top"><span class="olg t-${t}">${abbr}</span><div class="f1"><b class="otl">${esc(j.title)}</b><div class="xs mu">${esc(j.value && j.type !== 'job' ? 'Giá trị: ' + j.value : j.org + ' · ' + j.loc)}</div></div><button class="icbtn bm ${saved ? 'on' : ''}" data-act="saveJob" data-id="${j.id}" aria-label="Lưu">${ic('bookmark', 14)}</button></div>
      <div class="orow-b">${U.tag(n, t)}<span class="xs mu dl">Hạn:<br>${fmtDate(j.deadline)}</span><span class="f1"></span><button class="btn sm light" data-go="/opp/${j.id}">Chi tiết</button>${a ? `<button class="btn sm" data-go="/applications">Đã nộp</button>` : `<button class="btn sm" ${over ? 'disabled' : `data-go="/opp/${j.id}/apply"`}>Ứng tuyển</button>`}</div></div>`;
  };
  CC.acts.saveJob = (a, ev) => { ev.stopPropagation(); const on = api.toggleSave('jobs', a.dataset.id); CC.toast(on ? 'Đã lưu cơ hội' : 'Đã bỏ lưu'); CC.rerender(); };
  V.opps = () => {
    CC.q.ot = CC.q.ot || 'all'; CC.q.oq = CC.q.oq || '';
    const part = () => { const k = norm(CC.q.oq); const l = db().jobs.filter((j) => (CC.q.ot === 'all' || j.type === CC.q.ot) && (!k || norm(j.title + j.org + j.tags.join(' ')).includes(k))).sort((a, b) => (a.deadline < Date.now()) - (b.deadline < Date.now()) || a.deadline - b.deadline); return l.length ? `<div class="col g12">${l.map((j) => CC.oppRow(j)).join('')}</div>` : U.empty('briefcase', 'Không có cơ hội phù hợp', 'Thử từ khóa hoặc bộ lọc khác.'); };
    return {
      title: 'Cơ hội & Phát triển', head: { fallback: '/home', right: [{ icon: 'list-check', go: '/applications', label: 'Hồ sơ của tôi' }] }, partials: { oq: part },
      html: `<div class="pad col g12"><label class="searchbox in">${ic('magnifying-glass', 15)}<input data-input="oq" value="${esc(CC.q.oq)}" placeholder="Tìm kiếm cơ hội..."><span class="sbtn">${ic('sliders', 16)}</span></label>${U.chips([['all', 'Tất cả'], ['scholarship', 'Học bổng'], ['internship', 'Thực tập'], ['job', 'Việc làm']], CC.q.ot, 'oType', 'v')}<div id="p-oq">${part()}</div></div>`,
    };
  };
  CC.acts.oType = (a) => { CC.q.ot = a.dataset.v; CC.rerender(); };
  V.oppDetail = ({ params }) => {
    const j = api.job(params.id), [n, i, t] = TYPES[j.type], [lt, lc] = left(j.deadline), saved = api.isSaved('jobs', j.id), a = api.myApp(j.id), adm = api.isAdmin();
    return {
      title: 'Chi tiết cơ hội', head: { back: true, fallback: '/opps', right: [{ icon: 'share-nodes', act: 'share', data: `data-h="#/opp/${j.id}" data-t="${esc(j.title)}"`, label: 'Chia sẻ' }] },
      html: `<div class="pad col g14 bottom-cta"><div class="card c col g8 clubhead"><span class="olg big72 t-${t}">${esc((j.org || '').split(/\s+/)[0].slice(0, 3).toUpperCase())}</span><h1 class="h2">${esc(j.title)}</h1><div class="row g6">${U.tag(n, t)}${U.tag(lt, lc)}</div><span class="mu sm">${esc(j.org)}</span></div>
        <div class="card col g10"><div class="meta">${ic('location-dot', 14)}<span>${esc(j.loc)}</span></div><div class="meta">${ic('wallet', 14)}<span>${esc(j.value)}</span></div><div class="meta">${ic('clock', 14)}<span>Hạn nộp: ${fmtDate(j.deadline)} ${fmtTime(j.deadline)}</span></div></div>
        <section><h2 class="h2">Mô tả</h2><p class="mu desc">${esc(j.desc)}</p></section>
        <section class="col g8"><h2 class="h2">Điều kiện</h2><div class="card chklist">${j.reqs.map((r) => `<div class="row g10">${ic('circle-check', 15, 'navyc')}<span>${esc(r)}</span></div>`).join('')}</div></section>
        ${a ? `<section><h2 class="h2">Trạng thái hồ sơ</h2>${appTimeline(a)}</section>` : ''}</div>
        <div class="cta"><button class="btn ghost sq savebtn ${saved ? 'on' : ''}" data-act="saveJob" data-id="${j.id}" aria-label="Lưu">${ic('bookmark', 16)}</button>${adm ? '<button class="btn block" disabled>Quản trị viên</button>' : a ? `<button class="btn block" data-go="/applications">Xem hồ sơ của tôi</button>` : j.deadline < Date.now() ? '<button class="btn block" disabled>Đã hết hạn</button>' : `<button class="btn block" data-go="/opp/${j.id}/apply">Ứng tuyển ngay</button>`}</div>`,
    };
  };
  V.oppApply = ({ params }) => {
    const j = api.job(params.id), me = api.me();
    return {
      title: 'Nộp hồ sơ', head: { back: true, fallback: '/opp/' + j.id },
      html: `<div class="pad col g14"><div class="card row g12">${U.ibox(TYPES[j.type][1], TYPES[j.type][2], 44, 18)}<div class="f1"><b class="sm">${esc(j.title)}</b><div class="xs mu">${esc(j.org)}</div></div></div>
        <form data-form="apply" data-id="${j.id}" class="col g12" novalidate>
          ${U.field({ name: 'name', label: 'Họ và tên', icon: 'user', value: me.name, req: true })}${U.field({ name: 'email', label: 'Email liên hệ', icon: 'envelope', type: 'email', value: me.email, req: true })}${U.field({ name: 'phone', label: 'Số điện thoại', icon: 'phone', value: me.phone, req: true })}
          <label class="drop">${ic('upload', 22)}<b>Đính kèm CV / hồ sơ</b><span class="xs mu" id="fname">PDF hoặc DOCX · tối đa 10MB</span><input type="file" name="cv" hidden accept=".pdf,.doc,.docx" onchange="document.getElementById('fname').textContent=this.files[0]?this.files[0].name:''"></label><em class="err" data-err="cv"></em>
          ${U.field({ name: 'note', label: 'Thư giới thiệu', area: true, rows: 4, ph: 'Giới thiệu ngắn về bản thân và lý do bạn phù hợp...', req: true })}
          <label class="chk"><input type="checkbox" name="agree"><span></span>Tôi cam đoan thông tin cung cấp là chính xác</label><em class="err" data-err="agree"></em>
          <button class="btn block" type="submit">Nộp hồ sơ</button></form></div>`,
    };
  };
  CC.forms.apply = (d, f) => {
    let bad = false; const er = (n, m) => { CC.setErr(f, n, m); bad = true; };
    const file = f.querySelector('input[type=file]').files[0];
    if (!file) er('cv', 'Vui lòng đính kèm CV'); else if (file.size > 10 * 1048576) er('cv', 'Tệp vượt quá 10MB');
    if (d.note.length < 20) er('note', 'Thư giới thiệu tối thiểu 20 ký tự'); if (!/^0\d{9}$/.test(d.phone)) er('phone', 'Số điện thoại không hợp lệ'); if (!d.agree) er('agree', 'Bạn cần xác nhận cam đoan');
    if (bad) return;
    const r = api.apply(f.dataset.id, { note: d.note, cv: file.name }); if (r.err) return CC.toast(r.err, 'err');
    CC.toast('Đã nộp hồ sơ thành công'); CC.go('/applications', true);
  };
  const appTimeline = (a) => { const order = ['submitted', 'reviewing', a.status === 'rejected' ? 'rejected' : 'accepted']; const done = a.history.map((h) => h.s); return `<div class="tl">${(a.status === 'withdrawn' ? ['submitted', 'withdrawn'] : order).map((s) => { const h = a.history.find((x) => x.s === s); return `<div class="tli ${h ? 'on' : ''} ${s === 'rejected' || s === 'withdrawn' ? 'bad' : ''}"><i>${h ? ic(s === 'rejected' || s === 'withdrawn' ? 'xmark' : 'check', 10) : ''}</i><div><b class="sm">${CC.APP_STATUS[s]}</b><div class="xs mu">${h ? fmtDate(h.ts) + ' ' + fmtTime(h.ts) : 'Chưa diễn ra'}</div></div></div>`; }).join('')}</div>`; };
  const appSteps = (a) => { const n = a.status === 'submitted' || a.status === 'withdrawn' ? 1 : a.status === 'reviewing' ? 2 : 4; return `<div class="asteps">${['Đã nộp', 'Xét hồ sơ', 'Phỏng vấn', 'Kết quả'].map((l, k) => `<div class="${k < n ? 'on' : ''}"><i>${k < n ? ic('check', 11) : ''}</i><span>${l}</span></div>`).join('')}</div>`; };
  V.applications = () => {
    const l = api.myApps();
    return {
      title: 'Theo dõi hồ sơ ứng tuyển', head: { back: true, fallback: '/opps' },
      html: `<div class="pad col g12">${l.length ? l.map((a) => { const j = api.job(a.jobId); return `<div class="card col g10"><div class="row g12 clk" data-go="/opp/${j.id}"><span class="olg t-${TYPES[j.type][2]}">${esc((j.org || '').split(/\s+/)[0].slice(0, 3).toUpperCase())}</span><div class="f1"><b class="otl">${esc(j.title)}</b><div class="xs mu">Nộp ${fmtDate(a.ts)}</div></div>${U.tag(CC.APP_STATUS[a.status], a.status === 'accepted' ? 'green' : a.status === 'rejected' ? 'red' : a.status === 'withdrawn' ? 'gray' : 'orange')}</div>${appSteps(a)}<div class="xs mu">${ic('file-lines', 11)} ${esc(a.cv)}</div>${['submitted', 'reviewing'].includes(a.status) ? `<button class="btn sm ghost" data-act="withdraw" data-id="${a.id}">Rút hồ sơ</button>` : ''}</div>`; }).join('') : U.empty('briefcase', 'Chưa có hồ sơ nào', 'Khám phá cơ hội và nộp hồ sơ đầu tiên của bạn.', '<button class="btn sm" data-go="/opps">Khám phá cơ hội</button>')}</div>`,
    };
  };
  CC.acts.withdraw = (a) => { const id = a.dataset.id; CC.dialog({ title: 'Rút hồ sơ?', text: 'Hồ sơ sẽ không còn được xem xét.', ok: 'Rút hồ sơ', danger: true, onOk: () => { api.withdraw(id); CC.toast('Đã rút hồ sơ'); CC.rerender(); } }); };
  CC.appTimeline = appTimeline;
})();
