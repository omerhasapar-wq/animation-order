/* Accessibility menu: text size, high contrast, highlighted links, readable font, stop animations.
   Loaded in <head> so saved settings apply before the page is drawn; the menu itself is built once
   the page has loaded. Settings are kept in localStorage, and every change fires "a11y:change". */
(() => {
  const KEY = 'a11y-settings';
  const SIZES = [1, 1.15, 1.3, 1.5];
  const MODES = ['contrast', 'links', 'font', 'still'];
  const root = document.documentElement;
  let s = {};
  try { s = JSON.parse(localStorage.getItem(KEY) || '{}') || {}; } catch (e) { s = {}; }
  s.size = Math.max(0, Math.min(SIZES.length - 1, Math.floor(+s.size) || 0));

  const apply = () => {
    if (s.size) root.style.setProperty('--fs', SIZES[s.size]); else root.style.removeProperty('--fs');
    MODES.forEach(m => root.classList.toggle('a11y-' + m, !!s[m]));
  };
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(s)); } catch (e) {} };
  apply();

  const svg = d => '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + d + '</svg>';
  const ICON = {
    person: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="10.6" fill="none" stroke="currentColor" stroke-width="1.6"/><circle cx="12" cy="6.4" r="1.7" fill="currentColor"/><path d="M6.4 9.2l5.6 1.3 5.6-1.3M12 10.5v3.4l-2.7 5.1M12 13.9l2.7 5.1" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    close: svg('<path d="M6 6l12 12M18 6L6 18"/>'),
    bigger: svg('<path d="M3 19l5-14 5 14M5 14h6M18 8v8M14 12h8"/>'),
    smaller: svg('<path d="M3 19l5-14 5 14M5 14h6M14 12h8"/>'),
    contrast: svg('<circle cx="12" cy="12" r="9"/><path d="M12 3a9 9 0 0 1 0 18z" fill="currentColor"/>'),
    links: svg('<path d="M10 14a4.5 4.5 0 0 0 6.4 0l3-3a4.5 4.5 0 0 0-6.4-6.4l-1 1"/><path d="M14 10a4.5 4.5 0 0 0-6.4 0l-3 3a4.5 4.5 0 0 0 6.4 6.4l1-1"/>'),
    font: svg('<path d="M4 20h16"/><text x="12" y="16.5" text-anchor="middle" font-size="16" font-weight="800" fill="currentColor" stroke="none" font-family="Assistant, Arial, sans-serif">א</text>'),
    still: svg('<circle cx="12" cy="12" r="9"/><path d="M10 9v6M14 9v6"/>')
  };
  const TILES = [
    ['bigger', 'הגדלת טקסט'], ['smaller', 'הקטנת טקסט'],
    ['contrast', 'ניגודיות גבוהה'], ['links', 'הדגשת קישורים'],
    ['font', 'גופן קריא'], ['still', 'עצירת אנימציות']
  ];

  const build = () => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'a11y-btn';
    btn.setAttribute('aria-label', 'תפריט נגישות');
    btn.setAttribute('aria-expanded', 'false');
    btn.setAttribute('aria-controls', 'a11y-panel');
    btn.innerHTML = ICON.person;

    const panel = document.createElement('div');
    panel.className = 'a11y-panel';
    panel.id = 'a11y-panel';
    panel.hidden = true;
    panel.setAttribute('role', 'dialog');
    panel.setAttribute('aria-labelledby', 'a11y-title');
    panel.innerHTML =
      '<div class="a11y-head"><p class="a11y-title" id="a11y-title">תפריט נגישות</p>' +
      '<button type="button" class="a11y-x" aria-label="סגירת התפריט">' + ICON.close + '</button></div>' +
      '<ul class="a11y-grid">' + TILES.map(([k, label]) =>
        '<li><button type="button" data-k="' + k + '"' + (MODES.includes(k) ? ' aria-pressed="false"' : '') + '>' + ICON[k] + label + '</button></li>').join('') + '</ul>' +
      '<p class="a11y-status" role="status"></p>' +
      '<div class="a11y-foot"><button type="button" class="a11y-reset">איפוס הגדרות</button>' +
      '<a href="accessibility.html">הצהרת נגישות</a></div>';

    const skip = document.querySelector('.skip');
    if (skip) skip.after(btn, panel); else document.body.prepend(btn, panel);

    const status = panel.querySelector('.a11y-status');
    const tile = k => panel.querySelector('[data-k="' + k + '"]');
    const refresh = () => {
      MODES.forEach(m => tile(m).setAttribute('aria-pressed', s[m] ? 'true' : 'false'));
      tile('bigger').setAttribute('aria-disabled', s.size >= SIZES.length - 1 ? 'true' : 'false');
      tile('smaller').setAttribute('aria-disabled', s.size <= 0 ? 'true' : 'false');
    };
    const commit = msg => {
      apply(); save(); refresh();
      if (msg) status.textContent = msg;
      document.dispatchEvent(new CustomEvent('a11y:change', { detail: Object.assign({}, s) }));
    };
    const sizeMsg = () => 'גודל הטקסט: ' + Math.round(SIZES[s.size] * 100) + '%';
    refresh();

    panel.querySelector('.a11y-grid').addEventListener('click', e => {
      const b = e.target.closest('button');
      if (!b) return;
      const k = b.dataset.k;
      if (k === 'bigger' || k === 'smaller') {
        const n = Math.max(0, Math.min(SIZES.length - 1, s.size + (k === 'bigger' ? 1 : -1)));
        if (n !== s.size) { s.size = n; commit(sizeMsg()); }
        else status.textContent = sizeMsg() + (k === 'bigger' ? ' (הכי גדול)' : ' (הגודל הרגיל)');
        return;
      }
      s[k] = !s[k];
      commit('');
    });
    panel.querySelector('.a11y-reset').addEventListener('click', () => {
      s = { size: 0 };
      commit('ההגדרות אופסו.');
    });

    const open = () => {
      panel.hidden = false;
      btn.setAttribute('aria-expanded', 'true');
      tile('bigger').focus();
    };
    const close = focusBtn => {
      panel.hidden = true;
      btn.setAttribute('aria-expanded', 'false');
      status.textContent = '';
      if (focusBtn) btn.focus();
    };
    btn.addEventListener('click', () => { if (panel.hidden) open(); else close(false); });
    panel.querySelector('.a11y-x').addEventListener('click', () => close(true));
    document.addEventListener('keydown', e => {
      if (e.key === 'Escape' && !panel.hidden) { e.preventDefault(); close(true); }
    });
    document.addEventListener('pointerdown', e => {
      if (!panel.hidden && !panel.contains(e.target) && !btn.contains(e.target)) close(false);
    });
  };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', build); else build();
})();
