/* In-page prototype viewer.
   Any link with data-embed="phone" | "wide" | "figma" | "vr" opens its prototype
   in a frame on top of the page. On small screens, or with a modifier key,
   the link simply opens in a new tab as before. */
(function () {
  var css = `
  .pv{position:fixed;inset:0;z-index:10000;display:none;align-items:center;justify-content:center;background:rgba(6,6,5,.82);backdrop-filter:blur(6px);-webkit-backdrop-filter:blur(6px);padding:2.5vh 3vw}
  .pv.open{display:flex}
  .pv-box{display:flex;flex-direction:column;gap:.9rem;max-width:100%;max-height:100%}
  .pv-bar{display:flex;align-items:center;justify-content:space-between;gap:1rem;color:#f0ede8;font-family:'DM Sans',sans-serif}
  .pv-title{font-family:'Bebas Neue',sans-serif;font-size:1.5rem;letter-spacing:.06em}
  .pv-actions{display:flex;gap:.6rem;align-items:center}
  .pv-actions a,.pv-actions button{font:inherit;font-size:.72rem;letter-spacing:.18em;text-transform:uppercase;color:#f0ede8;background:transparent;border:1px solid rgba(255,255,255,.25);padding:.6rem .95rem;text-decoration:none;cursor:pointer;transition:border-color .3s,color .3s}
  .pv-actions a:hover,.pv-actions button:hover{border-color:#E8472C;color:#E8472C}
  .pv-frame{position:relative;background:#111;border:1px solid rgba(255,255,255,.14);border-radius:12px;overflow:hidden;box-shadow:0 30px 80px rgba(0,0,0,.6)}
  .pv-frame iframe{position:relative;z-index:1;display:block;width:100%;height:100%;border:0;background:transparent}
  .pv-hint{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;text-align:center;padding:2rem;color:#8f8f87;font:300 .9rem/1.6 'DM Sans',sans-serif}
  .pv.wide .pv-frame{width:min(94vw,1500px);height:min(80vh,900px)}
  .pv.phone .pv-frame{width:min(390px,90vw);height:min(844px,82vh);border-radius:44px;border:10px solid #0b0d12;outline:1px solid rgba(255,255,255,.14)}
  .pv.phone .pv-box{align-items:center}
  .pv.phone .pv-bar{width:min(560px,92vw)}
  .pv-note{color:#8f8f87;font:300 .78rem/1.5 'DM Sans',sans-serif;text-align:center}
  .pv-note a{color:#E8472C}
  [data-embed]{cursor:pointer}
  `;
  var st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);

  var box = document.createElement('div');
  box.className = 'pv'; box.setAttribute('role', 'dialog'); box.setAttribute('aria-modal', 'true'); box.setAttribute('aria-label', 'Prototype viewer');
  box.innerHTML = '<div class="pv-box"><div class="pv-bar"><span class="pv-title"></span><div class="pv-actions"><a class="pv-open" target="_blank" rel="noopener">Open in new tab ↗</a><button class="pv-close" type="button" aria-label="Close">Close ✕</button></div></div>' +
    '<div class="pv-frame"><div class="pv-hint">Loading the prototype…</div></div>' +
    '<p class="pv-note">Prototype not showing? <a class="pv-open2" target="_blank" rel="noopener">Open it in a new tab</a>.</p></div>';
  document.body.appendChild(box);
  var frameWrap = box.querySelector('.pv-frame');
  var lastFocus = null;

  function embedUrl(url, kind) {
    if (kind === 'figma') return 'https://www.figma.com/embed?embed_host=share&url=' + encodeURIComponent(url);
    return url;
  }
  function open(a) {
    var kind = a.getAttribute('data-embed');
    var url = a.getAttribute('href');
    var title = a.getAttribute('data-title') || a.textContent.trim().split('\n')[0];
    box.className = 'pv open ' + (kind === 'phone' ? 'phone' : 'wide');
    box.querySelector('.pv-title').textContent = title;
    box.querySelector('.pv-open').href = url;
    box.querySelector('.pv-open2').href = url;
    var old = frameWrap.querySelector('iframe'); if (old) old.remove();
    var f = document.createElement('iframe');
    f.src = embedUrl(url, kind);
    f.title = title;
    f.setAttribute('allow', 'fullscreen; xr-spatial-tracking; autoplay; clipboard-write; accelerometer; gyroscope');
    f.setAttribute('allowfullscreen', '');
    frameWrap.appendChild(f);
    lastFocus = document.activeElement;
    document.documentElement.style.overflow = 'hidden';
    box.querySelector('.pv-close').focus();
  }
  function close() {
    box.classList.remove('open');
    var f = frameWrap.querySelector('iframe'); if (f) f.remove();
    document.documentElement.style.overflow = '';
    if (lastFocus) lastFocus.focus();
  }
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a[data-embed]');
    if (!a) return;
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.button === 1) return;   // let people open a new tab on purpose
    if (window.innerWidth < 700) return;                                  // phones: go straight to the prototype
    e.preventDefault(); open(a);
  });
  box.addEventListener('click', function (e) { if (e.target === box) close(); });
  box.querySelector('.pv-close').addEventListener('click', close);
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && box.classList.contains('open')) close(); });
})();
