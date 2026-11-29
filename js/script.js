(() => {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* placeholder photo (swap for your own: click it on the page, or set #photo src) */
  const ph = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 222 135"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#8f8f8f"/><stop offset="1" stop-color="#2e2e2e"/></linearGradient></defs><rect width="222" height="135" fill="url(#g)"/><ellipse cx="111" cy="56" rx="27" ry="33" fill="#dcdcdc"/><path d="M36 135c5-32 30-44 75-44s70 12 75 44z" fill="#cdcdcd"/><text x="111" y="126" text-anchor="middle" font-family="Arial" font-size="10" fill="#444">click to change photo</text></svg>';
  const photo = $('#photo');
  photo.src = 'public/download (2).jpeg';
  $('#file').addEventListener('change', e => {
    const f = e.target.files[0];
    if (!f) return;
    const r = new FileReader();
    r.onload = () => { photo.src = r.result; };
    r.readAsDataURL(f);
  });

  /* custom retro scrollbars */
  function scroller(panel) {
    const view = $('.view', panel), track = $('.track', panel), thumb = $('.thumb', panel);
    const up = $('.up', panel), down = $('.down', panel);
    function update() {
      const vh = view.clientHeight, sh = view.scrollHeight, th = track.clientHeight;
      if (sh <= vh + 1 || th <= 0) { thumb.style.display = 'none'; return; }
      thumb.style.display = '';
      const h = Math.max(30, th * vh / sh);
      const max = sh - vh;
      thumb.style.height = h + 'px';
      thumb.style.transform = 'translateY(' + (view.scrollTop / max) * (th - h) + 'px)';
    }
    view.addEventListener('scroll', update, { passive: true });
    if (window.ResizeObserver) { const ro = new ResizeObserver(update); ro.observe(view); ro.observe(track); }

    function hold(btn, dir) {
      let t, iv;
      const go = () => view.scrollBy({ top: dir * 36 });
      const stop = () => { clearTimeout(t); clearInterval(iv); };
      btn.addEventListener('pointerdown', e => { e.preventDefault(); go(); t = setTimeout(() => { iv = setInterval(go, 70); }, 350); });
      ['pointerup', 'pointerleave', 'pointercancel'].forEach(ev => btn.addEventListener(ev, stop));
      btn.addEventListener('click', e => { if (e.detail === 0) go(); });
    }
    hold(up, -1); hold(down, 1);

    track.addEventListener('pointerdown', e => {
      if (e.target === thumb) return;
      const r = thumb.getBoundingClientRect();
      view.scrollBy({ top: (e.clientY < r.top ? -1 : 1) * view.clientHeight * 0.9 });
    });
    thumb.addEventListener('pointerdown', e => {
      e.preventDefault();
      thumb.setPointerCapture(e.pointerId);
      const y0 = e.clientY, s0 = view.scrollTop;
      const room = track.clientHeight - thumb.offsetHeight;
      const max = view.scrollHeight - view.clientHeight;
      const move = ev => { if (room > 0) view.scrollTop = s0 + (ev.clientY - y0) * (max / room); };
      const end = () => { thumb.removeEventListener('pointermove', move); thumb.removeEventListener('pointerup', end); thumb.removeEventListener('pointercancel', end); };
      thumb.addEventListener('pointermove', move); thumb.addEventListener('pointerup', end); thumb.addEventListener('pointercancel', end);
    });
    update();
    return { update, view };
  }
  const sc = $$('.panel').map(scroller);
  const refresh = () => sc.forEach(s => s.update());
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(refresh);
  addEventListener('load', refresh);

  /* tabs */
  const tabs = $$('.tab'), pages = $$('.page');
  function openTab(i) {
    tabs.forEach((t, j) => t.setAttribute('aria-selected', String(j === i)));
    pages.forEach((p, j) => { p.hidden = j !== i; });
    sc[2].view.scrollTop = 0;
    sc[2].update();
    $('#slide').textContent = 'Slide ' + (i + 1);
    if (i === 2) $('#hiMsg').focus({ preventScroll: true });
  }
  tabs.forEach((t, i) => t.addEventListener('click', () => openTab(i)));

  /* messages */
  const msgs = $('#msgs');
  const clock = () => new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });
  function say(who, text) {
    const h = document.createElement('div'); h.className = 'who'; h.textContent = who + ' : ' + clock();
    const b = document.createElement('div'); b.className = 'bub'; b.textContent = text;
    msgs.append(h, b);
    msgs.scrollTop = msgs.scrollHeight;
    sc[0].update();
  }
  const replies = ["u're DELLUSIONAL", 'who asked', 'ok and?', 'touch grass'];
  $('#hiForm').addEventListener('submit', e => {
    e.preventDefault();
    const inp = $('#hiMsg'), t = inp.value.trim();
    if (!t) return;
    say('Me', t);
    inp.value = '';
    setTimeout(() => say('Unknown', replies[Math.floor(Math.random() * replies.length)]), 900);
  });

  /* commission radios */
  const rep = { yes: 'ok noted!! copy my link at the top and send me a message there :)', int: 'cool! copy my link at the top to get in touch.', later: 'no rush :)' };
  $$('input[name="c"]').forEach(r => r.addEventListener('change', () => {
    $('#reply').textContent = rep[r.value];
    sc[1].update();
  }));

  /* volume + mp3 bars */
  const eq = $('#eq'), vol = $('#vol'), pp = $('#pp'), spk = $('#spk');
  for (let i = 0; i < 24; i++) eq.append(document.createElement('i'));
  const bars = $$('i', eq);
  let playing = true, last = +vol.value;
  function frame() {
    const v = +vol.value / 100;
    bars.forEach(b => {
      const r = playing ? Math.random() : 0.04;
      b.style.height = Math.max(3, Math.round(r * 22 * (0.25 + v * 0.75))) + 'px';
    });
  }
  frame();
  if (!reduce) setInterval(frame, 140);
  vol.addEventListener('input', () => {
    spk.classList.toggle('mute', +vol.value === 0);
    if (+vol.value > 0) last = +vol.value;
    aud.volume = +vol.value / 100;
    frame();
  });
  spk.addEventListener('click', () => {
    if (+vol.value === 0) vol.value = last || 55; else { last = +vol.value; vol.value = 0; }
    vol.dispatchEvent(new Event('input'));
  });
  /* music: list your own audio files here, e.g. const MUSIC = ['music/song.mp3'];
     Visitors can also click "MP3" to load audio files from their own device. */
  const MUSIC = [];
  const aud = $('#aud');
  let tracks = MUSIC.slice(), ti = 0, blobs = [];
  aud.volume = +vol.value / 100;
  function setPlaying(on) {
    playing = on;
    pp.classList.toggle('off', !on);
    pp.setAttribute('aria-label', on ? 'Pause' : 'Play');
    frame();
  }
  function loadTrack(i, autoplay) {
    ti = i;
    aud.src = tracks[i];
    if (autoplay) aud.play().then(() => setPlaying(true)).catch(() => setPlaying(false));
  }
  pp.addEventListener('click', () => {
    if (!tracks.length) { setPlaying(!playing); return; }
    if (aud.paused) aud.play().then(() => setPlaying(true)).catch(() => setPlaying(false));
    else { aud.pause(); setPlaying(false); }
  });
  aud.addEventListener('ended', () => { if (tracks.length) loadTrack((ti + 1) % tracks.length, true); });
  aud.addEventListener('error', () => { if (tracks.length) setPlaying(false); });
  $('#music').addEventListener('change', e => {
    const files = [...e.target.files].filter(f => f.type.startsWith('audio/'));
    if (!files.length) return;
    blobs.forEach(u => URL.revokeObjectURL(u));
    blobs = files.map(f => URL.createObjectURL(f));
    tracks = blobs.slice();
    loadTrack(0, true);
    e.target.value = '';
  });
  if (tracks.length) { loadTrack(0, false); setPlaying(false); }

  /* window controls + status bar */
  const win = $('#win'), stage = $('#stage'), helpCell = $('#helpCell');
  let ft;
  function flash(t) {
    helpCell.textContent = t;
    clearTimeout(ft);
    ft = setTimeout(() => { helpCell.textContent = 'Press F1 for help'; }, 2400);
  }
  $('#min').addEventListener('click', () => win.classList.toggle('min'));
  $('#max').addEventListener('click', () => { stage.classList.toggle('max'); setTimeout(refresh, 0); });
  $('#cls').addEventListener('click', () => flash("This window can't be closed :)"));

  const link = $('.title h1');
link.style.cursor = 'pointer';
link.title = 'Click to copy';
link.addEventListener('click', () => {
  navigator.clipboard.writeText(link.textContent.trim())
    .then(() => flash('Link copied!'))
    .catch(() => flash('Select the link and copy it'));
});

  /* CPU readout: a web page can't read the real CPU usage, so this estimates how busy the device is.
     Every 1.5 s it times a ~20 ms fixed calculation (slower than its best time = the CPU is shared with
     other work) and adds timer lag. It's an estimate, not the system's number. */
  const cpuEl = $('#cpu');
  let best = Infinity, smooth = null, runs = 0, prevT = performance.now(), sink = 0, N = 1000000;
  function spin(n) {
    const t = performance.now();
    let x = 0;
    for (let i = 0; i < n; i++) x += Math.sqrt(i);
    sink = x;
    return performance.now() - t;
  }
  function sample() {
    const lag = Math.max(0, performance.now() - prevT - 1500);
    if (!document.hidden) {
      const dt = spin(N);
      runs++;
      let load = 0;
      if (runs === 2 && dt > 0) N = Math.max(200000, Math.round(N * 20 / dt));
      else if (runs > 3) {
        best = Math.min(best * 1.002, dt);
        load = Math.max(0, (1 - best / dt) * 100) + Math.min(50, lag / 8);
      }
      smooth = smooth === null ? load : smooth * 0.6 + load * 0.4;
      cpuEl.textContent = 'CPU Usage: ' + Math.max(1, Math.min(99, Math.round(smooth))) + '%';
    }
    prevT = performance.now();
    setTimeout(sample, 1500);
  }
  sample();

  /* help dialog */
  const dlg = $('#dlg');
  const openHelp = () => { dlg.hidden = false; $('#dlgOk').focus(); };
  const closeHelp = () => { dlg.hidden = true; helpCell.focus({ preventScroll: true }); };
  helpCell.addEventListener('click', openHelp);
  $('#dlgOk').addEventListener('click', closeHelp);
  dlg.addEventListener('click', e => { if (e.target === dlg) closeHelp(); });
  addEventListener('keydown', e => {
    if (e.key === 'F1') { e.preventDefault(); openHelp(); }
    else if (e.key === 'Escape' && !dlg.hidden) closeHelp();
  });
})();
