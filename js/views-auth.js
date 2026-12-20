/* Auth: splash, welcome, login, register, forgot password, onboarding */
(function () {
  const { esc, ic, api, ui: U } = Object.assign({}, CC, { api: CC.api, ui: CC.ui });
  const V = CC.views, db = () => CC.db();
  const R = CC.route;

  R('/splash', 'splash', { guest: true }); R('/welcome', 'welcome', { guest: true }); R('/login', 'login', { guest: true });
  R('/register', 'register', { guest: true }); R('/forgot', 'forgot', { guest: true }); R('/onboarding', 'onboarding', { auth: true });

  V.splash = () => ({
    title: 'Khởi động', head: false, cls: 'splash',
    html: `<div class="splash-in"><img src="assets/logo_trang.svg" width="96" height="96" alt=""><h1>CampusConnect</h1><p>One Campus – One Connected Community</p><div class="spin"></div></div>`,
    after() { const h = location.hash; setTimeout(() => { if (location.hash === h) CC.go('/welcome', true); }, 1800); },
  });

  V.welcome = () => ({
    title: 'Chào mừng', head: false, cls: 'welcome',
    html: `<div class="wel"><img src="assets/logo.svg" width="84" height="84" alt=""><h1 class="h1 big">CampusConnect</h1><p class="mu c">One Campus – One Connected Community</p>
      <div class="hero-art"><img src="assets/art_campus.svg" alt=""></div>
      <h2 class="wel-h c">Kết nối – Học tập – Phát triển</h2><p class="mu c wel-p">Một nền tảng – Kết nối mọi trải nghiệm sinh viên</p>
      <div class="col g10 w100"><button class="btn block" data-go="/login">Đăng nhập</button><button class="btn ghost block" data-go="/register">Đăng ký</button><button class="link" data-act="demo">Tiếp tục với tư cách khách</button></div></div>`,
  });
  CC.acts.demo = () => { api.login('21510001', '123456'); CC.go('/home', true); CC.toast('Đã đăng nhập bằng tài khoản demo'); };

  const authTop = (tab, title, sub) => `<div class="c authtop"><img src="assets/logo.svg" width="64" height="64" alt=""><div class="brand">CampusConnect</div><h1 class="h1">${title}</h1><p class="mu sm">${sub}</p></div><div class="atabs"><a class="${tab === 'login' ? 'on' : ''}" href="#/login">Đăng nhập</a><a class="${tab === 'reg' ? 'on' : ''}" href="#/register">Đăng ký</a></div>`;
  V.login = () => ({
    title: 'Đăng nhập', head: false, cls: 'authscr',
    html: `<div class="auth auth2">${authTop('login', 'Đăng nhập', 'Chào mừng bạn quay trở lại!')}
      <form data-form="login" class="col g12" novalidate>
        ${U.field({ name: 'id', label: 'Email hoặc MSSV', icon: 'user', ph: 'Email / Số điện thoại / MSSV', req: true, value: (function () { try { return localStorage.getItem('cc_last_id') || ''; } catch (e) { return ''; } })(), ac: 'username' })}
        ${U.field({ name: 'pw', label: 'Mật khẩu', icon: 'lock', type: 'password', ph: 'Mật khẩu', req: true, pw: true, ac: 'current-password' })}
        <div class="row sp"><label class="chk"><input type="checkbox" name="remember" checked><span></span>Ghi nhớ đăng nhập</label><a class="link" href="#/forgot">Quên mật khẩu?</a></div>
        <button class="btn block" type="submit">Đăng nhập</button></form>
      <div class="or"><span>Hoặc đăng nhập bằng</span></div>
      <div class="row g8"><button class="btn ghost f1" data-act="soon">Google</button><button class="btn ghost f1" data-act="soon">Apple</button><button class="btn ghost f1" data-act="soon">Facebook</button></div>
      <div class="demo card"><b class="sm">Tài khoản demo (bấm để điền)</b>
        <div class="row g8 wrap"><button class="chip" data-act="fill" data-id="21510001" data-pw="123456">Sinh viên</button><button class="chip" data-act="fill" data-id="huy@campus.edu.vn" data-pw="123456">Ban tổ chức</button><button class="chip" data-act="fill" data-id="admin" data-pw="admin123">Quản trị viên</button></div></div>
      <p class="c sm mu">Chưa có tài khoản? <a class="link b" href="#/register">Đăng ký</a></p></div>`,
  });
  CC.acts.soon = () => CC.toast('Tính năng đăng nhập mạng xã hội chỉ là minh họa', 'err');
  CC.acts.fill = (a) => { const f = document.querySelector('form[data-form=login]'); f.id.value = a.dataset.id; f.pw.value = a.dataset.pw; };
  CC.forms.login = (d, f) => {
    let bad = false;
    if (!d.id) { CC.setErr(f, 'id', 'Vui lòng nhập email hoặc MSSV'); bad = true; }
    if (!d.pw) { CC.setErr(f, 'pw', 'Vui lòng nhập mật khẩu'); bad = true; }
    if (bad) return;
    const r = api.login(d.id, d.pw);
    if (r.err) { CC.setErr(f, 'pw', r.err); return; }
    try { d.remember ? localStorage.setItem('cc_last_id', d.id) : localStorage.removeItem('cc_last_id'); } catch (e) {}
    CC.toast('Đăng nhập thành công'); CC.go(r.user.role === 'admin' ? '/admin' : '/home', true);
  };

  V.register = () => ({
    title: 'Đăng ký', head: false, cls: 'authscr',
    html: `<div class="auth auth2">${authTop('reg', 'Đăng ký tài khoản', 'Tham gia cộng đồng sinh viên CampusConnect')}
      <form data-form="register" class="col g12" novalidate>
        ${U.field({ name: 'name', label: 'Họ và tên', icon: 'user', ph: 'Họ và tên', req: true })}
        ${U.field({ name: 'sid', label: 'Mã số sinh viên', icon: 'id-card', ph: 'Mã số sinh viên (MSSV)', req: true, attrs: 'inputmode="numeric"' })}
        ${U.field({ name: 'email', label: 'Email', icon: 'envelope', type: 'email', ph: 'Email', req: true })}
        ${U.field({ name: 'phone', label: 'Số điện thoại', icon: 'phone', ph: 'Số điện thoại', attrs: 'inputmode="tel"' })}
        <div class="row g10"><div class="f1">${U.field({ name: 'faculty', label: 'Khoa', options: ['Công nghệ thông tin', 'Quản trị kinh doanh', 'Ngôn ngữ Anh', 'Kế toán', 'Thiết kế đồ họa', 'Khác'] })}</div><div style="width:92px">${U.field({ name: 'year', label: 'Năm', options: [1, 2, 3, 4, 5] })}</div></div>
        ${U.field({ name: 'pass', label: 'Mật khẩu', icon: 'lock', type: 'password', ph: 'Mật khẩu', req: true, pw: true, ac: 'new-password' })}
        ${U.field({ name: 'pass2', label: 'Nhập lại mật khẩu', icon: 'lock', type: 'password', ph: 'Xác nhận mật khẩu', req: true, pw: true, ac: 'new-password' })}
        <label class="chk"><input type="checkbox" name="agree"><span></span>Tôi đồng ý với <a class="link" href="#/register">Điều khoản &amp; Chính sách</a></label><em class="err" data-err="agree"></em>
        <button class="btn block" type="submit">Đăng ký</button></form>
      <div class="or"><span>Hoặc đăng ký bằng</span></div><div class="row g8"><button class="btn ghost f1" data-act="soon" type="button">Google</button><button class="btn ghost f1" data-act="soon" type="button">Apple</button><button class="btn ghost f1" data-act="soon" type="button">Facebook</button></div><p class="c sm mu">Đã có tài khoản? <a class="link b" href="#/login">Đăng nhập</a></p></div>`,
  });
  CC.forms.register = (d, f) => {
    let bad = false; const e = (n, m) => { CC.setErr(f, n, m); bad = true; };
    if (d.name.length < 2) e('name', 'Vui lòng nhập họ tên');
    if (!/^\d{8}$/.test(d.sid)) e('sid', 'MSSV gồm 8 chữ số');
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(d.email)) e('email', 'Email không hợp lệ');
    if (d.phone && !/^0\d{9}$/.test(d.phone)) e('phone', 'Số điện thoại gồm 10 chữ số, bắt đầu bằng 0');
    if (d.pass.length < 6) e('pass', 'Mật khẩu tối thiểu 6 ký tự');
    if (d.pass2 !== d.pass) e('pass2', 'Mật khẩu nhập lại không khớp');
    if (!d.agree) e('agree', 'Bạn cần đồng ý điều khoản để tiếp tục');
    if (bad) return;
    const r = api.register(d);
    if (r.err) { CC.setErr(f, /Email/.test(r.err) ? 'email' : 'sid', r.err); return; }
    CC.toast('Tạo tài khoản thành công'); CC.go('/onboarding', true);
  };

  /* Forgot password: 3 steps (email -> OTP -> new password) */
  V.forgot = () => {
    const s = CC.q.forgot || (CC.q.forgot = { step: 1 });
    const body = s.step === 1
      ? `<form data-form="forgot1" class="col g12" novalidate><p class="mu sm">Nhập email đã đăng ký, chúng tôi sẽ gửi mã xác nhận gồm 6 chữ số.</p>${U.field({ name: 'email', label: 'Email', icon: 'envelope', type: 'email', ph: 'ten@campus.edu.vn', req: true, value: s.email })}<button class="btn block" type="submit">Gửi mã xác nhận</button></form>`
      : s.step === 2
        ? `<form data-form="forgot2" class="col g12" novalidate><p class="mu sm">Mã xác nhận đã được gửi tới <b>${esc(s.email)}</b>.</p><div class="note">${ic('circle-info', 14)} Mã demo: <b>123456</b></div>${U.field({ name: 'code', label: 'Mã xác nhận', icon: 'key', ph: '6 chữ số', req: true, attrs: 'inputmode="numeric" maxlength="6"' })}<button class="btn block" type="submit">Xác nhận</button><button type="button" class="link" data-act="forgotBack">Gửi lại / đổi email</button></form>`
        : s.step === 3
          ? `<form data-form="forgot3" class="col g12" novalidate><p class="mu sm">Tạo mật khẩu mới cho tài khoản của bạn.</p>${U.field({ name: 'pass', label: 'Mật khẩu mới', icon: 'lock', type: 'password', ph: 'Tối thiểu 6 ký tự', req: true, pw: true })}${U.field({ name: 'pass2', label: 'Nhập lại mật khẩu', icon: 'lock', type: 'password', ph: 'Nhập lại mật khẩu', req: true, pw: true })}<button class="btn block" type="submit">Đặt lại mật khẩu</button></form>`
          : `<div class="done">${U.ibox('circle-check', 'green', 72, 32)}<h2 class="h2">Đặt lại mật khẩu thành công</h2><p class="mu sm">Bạn có thể đăng nhập bằng mật khẩu mới.</p><button class="btn block" data-act="forgotDone">Về trang đăng nhập</button></div>`;
    return { title: 'Quên mật khẩu', head: { back: true, fallback: '/login' }, html: `<div class="auth"><div class="steps">${[1, 2, 3].map((i) => `<i class="${i <= Math.min(s.step, 3) ? 'on' : ''}"></i>`).join('')}</div>${body}</div>` };
  };
  CC.forms.forgot1 = (d, f) => {
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(d.email)) return CC.setErr(f, 'email', 'Email không hợp lệ');
    if (!db().users.some((u) => CC.norm(u.email) === CC.norm(d.email))) return CC.setErr(f, 'email', 'Không tìm thấy tài khoản với email này');
    CC.q.forgot = { step: 2, email: d.email }; CC.rerender(); CC.toast('Đã gửi mã xác nhận (demo: 123456)');
  };
  CC.forms.forgot2 = (d, f) => { if (d.code !== '123456') return CC.setErr(f, 'code', 'Mã xác nhận không đúng'); CC.q.forgot.step = 3; CC.rerender(); };
  CC.forms.forgot3 = (d, f) => {
    if (d.pass.length < 6) return CC.setErr(f, 'pass', 'Mật khẩu tối thiểu 6 ký tự');
    if (d.pass !== d.pass2) return CC.setErr(f, 'pass2', 'Mật khẩu nhập lại không khớp');
    api.resetPassword(CC.q.forgot.email, d.pass); CC.q.forgot.step = 4; CC.rerender();
  };
  CC.acts.forgotBack = () => { CC.q.forgot = { step: 1 }; CC.rerender(); };
  CC.acts.forgotDone = () => { CC.q.forgot = null; CC.go('/login', true); };

  V.onboarding = () => {
    const me = api.me(); const sel = (CC.q.onb = CC.q.onb || new Set(me.interests));
    return {
      title: 'Sở thích', head: { back: false },
      html: `<div class="auth"><h1 class="h1">Bạn quan tâm điều gì?</h1><p class="mu sm">Chọn các chủ đề để chúng tôi gợi ý sự kiện và cơ hội phù hợp.</p>
        <div class="pick">${Object.entries(CC.CATS).map(([k, c]) => `<button class="pk ${sel.has(k) ? 'on' : ''}" data-act="pick" data-k="${k}">${U.ibox(c.icon, c.tone, 44, 20)}<b>${c.name}</b>${sel.has(k) ? `<span class="tick">${ic('check', 12)}</span>` : ''}</button>`).join('')}</div>
        <button class="btn block" data-act="onbDone">Hoàn tất</button><button class="link" data-act="onbSkip">Bỏ qua</button></div>`,
    };
  };
  CC.acts.pick = (a) => { const s = CC.q.onb; s.has(a.dataset.k) ? s.delete(a.dataset.k) : s.add(a.dataset.k); CC.rerender(); };
  CC.acts.onbDone = () => { api.me().interests = [...CC.q.onb]; CC.save(); CC.q.onb = null; CC.toast('Đã lưu sở thích'); CC.go('/home', true); };
  CC.acts.onbSkip = () => { CC.q.onb = null; CC.go('/home', true); };
})();
