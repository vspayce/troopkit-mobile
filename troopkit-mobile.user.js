// ==UserScript==
// @name         TroopKit Mobile
// @description  Unofficial. Makes TroopKit easy to use on a phone: event cards, big sign-up buttons, folded rosters.
// @version      1.6
// @author       vspayce
// @homepageURL  https://github.com/vspayce/troopkit-mobile
// @updateURL    https://raw.githubusercontent.com/vspayce/troopkit-mobile/main/troopkit-mobile.user.js
// @downloadURL  https://raw.githubusercontent.com/vspayce/troopkit-mobile/main/troopkit-mobile.user.js
// @match        https://www.troopkit.com/*
// @match        https://troopkit.com/*
// @run-at       document-end
// @grant        none
// @noframes
// ==/UserScript==

(function () {
  'use strict';
  if (window.top !== window.self) return;          // leave TroopKit's hidden data frames alone
  const loginForm = document.getElementById('logon');   // TroopKit's sign-in box
  if (!loginForm && !/\/(profile3|events3|qm|comms)\//.test(location.pathname)) return;  // only signed-in pages and the sign-in page
  if (document.documentElement.dataset.tkm) return;
  document.documentElement.dataset.tkm = '1';

  // ---------- 1. Tell the phone to use its real width ----------
  let vp = document.querySelector('meta[name=viewport]');
  if (!vp) { vp = document.createElement('meta'); vp.name = 'viewport'; document.head.appendChild(vp); }
  vp.content = 'width=device-width, initial-scale=1';

  // ---------- 2. Styles ----------
  const css = `
    html, body { -webkit-text-size-adjust: 100%; }
    body.tkm { margin:0; font: 16px/1.4 -apple-system, system-ui, sans-serif; background:#f3ecdc; color:#222; }
    .tkm img { max-width:100%; height:auto; }
    .tkm table, .tkm div { max-width:100% !important; }
    .tkm table[width], .tkm div[style*="width"] { width:100% !important; }
    .tkm #top1, .tkm #top4, .tkm map { display:none !important; }
    .tkm #top0 { position:sticky; top:0; z-index:50; background:#5b5b3c; padding:0 !important; height:auto !important; }
    .tkm #top0 table { width:100%; }
    .tkm #top0 center { display:flex; gap:6px; overflow-x:auto; padding:10px 8px; white-space:nowrap; justify-content:flex-start; }
    .tkm #top0 br { display:none; }
    .tkm a.nav { color:#fff !important; background:rgba(255,255,255,.15); padding:7px 12px; border-radius:16px; font-size:15px; text-decoration:none; }
    .tkm input[type=button], .tkm input[type=submit], .tkm button { font-size:15px; padding:8px 12px; margin:3px; border-radius:8px; border:1px solid #999; background:#fff; }
    .tkm input[type=text], .tkm textarea, .tkm select { font-size:16px; padding:8px; width:100%; box-sizing:border-box; border-radius:8px; border:1px solid #aaa; }
    .tkm input[type=radio], .tkm input[type=checkbox] { transform:scale(1.6); margin:6px 12px 6px 6px; }
    .tkm #inst { font-size:15px; }
    .tkm #top5 { margin:0 !important; padding:4px 10px 24px !important; text-align:left; }
    .tkm #top5 > p:first-child { display:none; }
    .tkm #top5 { top:0 !important; }
    .tkm #top0 table, .tkm #top0 tbody, .tkm #top0 tr, .tkm #top0 td { display:block; width:100% !important; max-width:100vw; }
    .tkm #top0 center { max-width:100vw; box-sizing:border-box; }
    .tkm span.nop { display:block; white-space:normal; max-width:100%; }
    .tkm iframe#dataframe { height:0 !important; border:0 !important; }
    .tkm-reg table { table-layout:fixed; }
    .tkm-reg input, .tkm-reg hr, .tkm-waiver { max-width:100%; box-sizing:border-box; }
    .tkm .tkm-btn, .tkm .tkm-card a { text-decoration:none !important; }
    .tkm-waiver { max-height:220px; overflow:auto; font-size:13px; background:#fff; border:1px solid #ccc; border-radius:10px; padding:8px 10px; margin:8px 0 12px; }

    .tkm-wrap { padding:12px; max-width:640px; margin:0 auto; }
    .tkm-h { font-size:20px; font-weight:700; margin:16px 4px 10px; }
    .tkm-card { display:block; background:#fff; border-radius:12px; padding:12px 14px; margin:0 0 10px; box-shadow:0 1px 3px rgba(0,0,0,.15); text-decoration:none; color:#222; }
    .tkm-card-title { font-size:17px; font-weight:600; color:#3d3d1f; margin-bottom:4px; }
    .tkm-card-sub { font-size:14px; color:#555; }
    .tkm-row { display:flex; align-items:center; justify-content:space-between; gap:8px; margin-top:8px; flex-wrap:wrap; }
    .tkm-pill { display:inline-block; font-size:13px; font-weight:600; padding:3px 10px; border-radius:12px; }
    .tkm-go { background:#d6f5d6; color:#1d6b1d; }
    .tkm-no { background:#e6e2d8; color:#666; }
    .tkm-need { background:#ffe0d6; color:#b23a12; }
    .tkm-btn { display:inline-block; font-size:15px; font-weight:600; padding:9px 14px; border-radius:10px; background:#5b5b3c; color:#fff !important; text-decoration:none; text-align:center; }
    .tkm-btn.light { background:#fff; color:#5b5b3c !important; border:1px solid #5b5b3c; }
    .tkm-btn.big { display:block; font-size:18px; padding:14px; margin:8px 0; }
    .tkm-hidden { display:none !important; }
    details.tkm-fold { background:#fff; border-radius:12px; margin:10px 0; padding:4px 12px; box-shadow:0 1px 3px rgba(0,0,0,.15); }
    details.tkm-fold > summary { font-size:17px; font-weight:600; padding:12px 0; cursor:pointer; }
    details.tkm-fold table { font-size:14px; }
    .tkm .ctab { width:100% !important; margin-bottom:10px; }
    .tkm-roster-cell { display:block !important; width:100% !important; }
    .tkm-signup { background:#fff; border-radius:12px; padding:12px 14px; margin:10px 0; box-shadow:0 1px 3px rgba(0,0,0,.15); }
    .tkm-signup .tkm-row { border-top:1px solid #eee; padding-top:8px; }
    .tkm-reg label.tkm-opt { box-sizing:border-box; max-width:calc(100vw - 32px); white-space:normal; display:block; background:#fff; border:2px solid #ccc; border-radius:12px; padding:12px; margin:8px 0; font-size:17px; }
    .tkm-reg label.tkm-opt:has(input:checked) { border-color:#5b5b3c; background:#f1f1e4; }
    .tkm-reg input[value=SUBMIT], .tkm-reg input[type=button][value=SUBMIT] { display:block; width:100%; font-size:19px; font-weight:700; padding:14px; margin:14px 0; background:#5b5b3c; color:#fff; border:none; border-radius:12px; }
  `;
  const style = document.createElement('style');
  style.textContent = css;
  document.head.appendChild(style);
  document.body.classList.add('tkm');

  // ---------- Sign-in page: just the sign-in box, big and centered ----------
  if (loginForm) {
    const title = (document.querySelector('meta[name="apple-mobile-web-app-title"]') || {}).content || 'TroopKit';
    const wrap = document.createElement('div');
    wrap.className = 'tkm-login';
    wrap.innerHTML = `<h1>${title.replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]))}</h1><p>Sign in with your TroopKit access code, or your username and password.</p>`;
    const lost = document.querySelector('a[href*="lostpass"]');
    wrap.appendChild(loginForm);
    if (lost) { const p = document.createElement('p'); p.className = 'tkm-lost'; p.appendChild(lost); lost.textContent = 'Lost your code?'; wrap.appendChild(p); }
    [...document.body.children].forEach(ch => { if (ch.tagName !== 'SCRIPT') ch.style.display = 'none'; });
    loginForm.querySelectorAll('tr').forEach(tr => { if (/REGISTER|request your access/i.test(tr.textContent)) tr.remove(); });
    document.body.prepend(wrap);
    const lcss = document.createElement('style');
    lcss.textContent = `
      .tkm-login { max-width:420px; margin:0 auto; padding:48px 20px; }
      .tkm-login h1 { font-size:28px; margin:0 0 6px; color:#3d3d1f; }
      .tkm-login p { color:#555; margin:0 0 20px; }
      .tkm-login table, .tkm-login tbody, .tkm-login tr, .tkm-login td { display:block; width:100% !important; text-align:left !important; }
      .tkm-login td { padding:2px 0; font-weight:600; }
      .tkm-login input[type=text], .tkm-login input[type=password] { width:100%; box-sizing:border-box; border:1px solid #aaa; border-radius:8px; font-size:18px; padding:12px; margin-bottom:10px; }
      .tkm-login input[type=submit] { display:block; width:100%; font-size:19px; font-weight:700; padding:14px; margin:14px 0 0; background:#5b5b3c; color:#fff; border:none; border-radius:12px; }
      .tkm-login .tkm-lost { margin-top:20px; text-align:center; }
      .tkm-login .tkm-lost a { color:#5b5b3c; font-weight:600; }`;
    document.head.appendChild(lcss);
    return;
  }

  // ---------- helpers ----------
  const txt = el => (el ? el.textContent.replace(/ /g, ' ').replace(/\s+/g, ' ').trim() : '');
  const el = (tag, cls, html) => { const e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; };
  const esc = s => s.replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  function statusPill(s) {
    const l = s.toLowerCase();
    let cls = 'tkm-need', label = s || 'No reply';
    if (/not\s*going|declin/.test(l)) cls = 'tkm-no';
    else if (/going|regist|attend|yes/.test(l)) cls = 'tkm-go';
    else if (/unknown|need|^$/.test(l)) { cls = 'tkm-need'; label = 'Needs reply'; }
    else if (/inactive|info/.test(l)) cls = 'tkm-no';
    return `<span class="tkm-pill ${cls}">${esc(label)}</span>`;
  }
  function fmtWhen(start, end) {
    if (!start) return '';
    const sd = start.split(' ')[0], ed = (end || '').split(' ')[0];
    return sd === ed || !end ? `${start}${end ? ' – ' + end.split(' ')[1] : ''}` : `${start} → ${end}`;
  }

  // "Add" sends the event to the iPhone Shortcut named "Add Troop Event",
  // which asks which calendar to put it in.
  const SHORTCUT_NAME = 'Add Troop Event';
  function fmtDate(d) {
    const date = d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
    const time = d.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' });
    return `${date} ${time}`.replace(/[\u202f\u00a0]/g, ' ');
  }
  function parseGDate(s) {           // 20261212T163000Z -> Date
    const m = /^(\d{4})(\d{2})(\d{2})T(\d{2})(\d{2})(\d{2})Z?$/.exec(s || '');
    return m ? new Date(Date.UTC(+m[1], +m[2] - 1, +m[3], +m[4], +m[5], +m[6])) : null;
  }
  function shortcutUrl(row, eventLink) {
    const g = row.querySelector('a[href*="google.com/calendar"]');
    if (!g) return '';
    let q;
    try { q = new URL(g.href).searchParams; } catch (e) { return ''; }
    const [s, e] = (q.get('dates') || '').split('/');
    const start = parseGDate(s), end = parseGDate(e);
    if (!start) return '';
    const tmp = document.createElement('div');
    tmp.innerHTML = (q.get('details') || '').replace(/<br\s*\/?>/gi, '\n');
    const eventPage = new URL(eventLink.getAttribute('href'), location.href).href;
    const data = {
      title: q.get('text') || txt(eventLink),
      start: fmtDate(start),
      end: fmtDate(end || start),
      location: q.get('location') || '',
      notes: (tmp.textContent.trim() + '\n\nTroopKit: ' + eventPage).trim()
    };
    return 'shortcuts://run-shortcut?name=' + encodeURIComponent(SHORTCUT_NAME) +
           '&input=text&text=' + encodeURIComponent(JSON.stringify(data));
  }

  // TroopKit fills parts of its pages in after they load, so this runs again whenever the page changes.
  function enhance() {
  // ---------- 3. Event tables (Home "My Events" and Events list) -> cards ----------
  document.querySelectorAll('table').forEach(tbl => {
    const head = tbl.rows[0];
    if (!head) return;
    const labels = [...head.cells].map(c => txt(c).toLowerCase());
    const iEvent = labels.indexOf('event'), iStatus = labels.indexOf('status');
    if (iEvent < 0 || iStatus < 0 || tbl.classList.contains('tkm-hidden')) return;
    const iStart = labels.indexOf('start'), iRet = labels.indexOf('return');
    const iGroup = labels.findIndex(l => l.startsWith('planning'));
    const iCoord = labels.findIndex(l => l.includes('coordinator'));
    const list = el('div', 'tkm-list');
    [...tbl.rows].slice(1).forEach(r => {
      const c = r.cells;
      const a = c[iEvent] && c[iEvent].querySelector('a');
      if (!a) return;
      const addUrl = shortcutUrl(r, a);
      const start = iStart >= 0 ? txt(c[iStart]) : '';
      const ret = iRet >= 0 ? txt(c[iRet]) : '';
      const who = [iGroup >= 0 ? txt(c[iGroup]) : '', iCoord >= 0 ? txt(c[iCoord]) : ''].filter(Boolean).join(' · ');
      const card = el('div', 'tkm-card');
      card.innerHTML = `
        <a href="${a.getAttribute('href')}" style="text-decoration:none"><div class="tkm-card-title">${esc(txt(a))}</div></a>
        <div class="tkm-card-sub">${esc(fmtWhen(start, ret))}${who ? '<br>' + esc(who) : ''}</div>
        <div class="tkm-row">${statusPill(txt(c[iStatus]))}
          <span>${addUrl ? `<a class="tkm-btn light" href="${addUrl}">📅 Add</a> ` : ''}<a class="tkm-btn" href="${a.getAttribute('href')}">Open</a></span>
        </div>`;
      list.appendChild(card);
    });
    if (!list.children.length) return;
    tbl.parentNode.insertBefore(list, tbl);
    tbl.classList.add('tkm-hidden');
  });

  // ---------- 4. Home page: fold the big month calendar ----------
  const cal = document.getElementById('cal');
  if (cal && !cal.closest('details.tkm-fold')) {
    const d = el('details', 'tkm-fold');
    d.appendChild(el('summary', '', 'Month calendar'));
    cal.parentNode.insertBefore(d, cal);
    d.appendChild(cal);
    // the profile/contact table above it isn't needed every visit either
  }

  // ---------- 5. Event page: sign-up box at the top, roster folded ----------
  if (/multieventview\.php/.test(location.pathname)) {
    const regLinks = [...document.querySelectorAll('a[href*="multieventregister.php"]')];
    const firstCtab = document.querySelector('table.ctab');
    let rosterBlock = null;
    if (firstCtab && !firstCtab.closest('details.tkm-fold')) {
      // the outer table that holds every patrol's roster
      rosterBlock = firstCtab.parentElement.closest('table');
      while (rosterBlock && rosterBlock.parentElement.closest('table') &&
             rosterBlock.parentElement.closest('table').querySelectorAll('table.ctab').length === rosterBlock.querySelectorAll('table.ctab').length &&
             !rosterBlock.parentElement.closest('table').querySelector('#inst')) {
        const up = rosterBlock.parentElement.closest('table');
        if (up.textContent.includes('WHAT:')) break;
        rosterBlock = up;
      }
    }

    if (regLinks.length && !document.querySelector('.tkm-signup')) {
      const box = el('div', 'tkm-signup');
      box.appendChild(el('div', 'tkm-card-title', 'Sign up'));
      regLinks.forEach(a => {
        const row = a.closest('tr');
        let status = '';
        if (row) {
          const cells = [...row.cells];
          // The Go / No columns are the last two cells of the row
          const goCell = cells[cells.length - 2], noCell = cells[cells.length - 1];
          if (txt(goCell) === 'X') status = 'Going';
          else if (txt(noCell) === 'X') status = 'Not going';
        }
        const name = txt(a).split(' ')[0];
        const r = el('div', 'tkm-row');
        r.innerHTML = `<span><b>${esc(txt(a))}</b> ${statusPill(status)}</span>
          <a class="tkm-btn" href="${a.getAttribute('href')}">${status ? 'Change' : 'Sign up ' + esc(name)}</a>`;
        box.appendChild(r);
      });
      // put it right after the event title
      const title = null;
      const detailsTable = [...document.querySelectorAll('table')].find(t => /WHAT:/.test(t.textContent) && /WHEN:/.test(t.textContent) && !t.querySelector('table.ctab') && t.querySelectorAll('table').length < 3);
      const anchor = detailsTable || title;
      if (anchor) anchor.parentNode.insertBefore(box, anchor);
      else document.body.insertBefore(box, document.body.firstChild.nextSibling);
    }

    if (rosterBlock) {
      // Stack the two-column patrol layout
      rosterBlock.querySelectorAll('td.trooptable').forEach(td => td.classList.add('tkm-roster-cell'));
      rosterBlock.querySelectorAll('tr').forEach(tr => { if (tr.querySelector(':scope > td.trooptable')) tr.style.display = 'block'; });
      const d = el('details', 'tkm-fold');
      const count = txt([...document.querySelectorAll('td')].find(td => /^Scouts:$/.test(txt(td)))?.nextElementSibling);
      d.appendChild(el('summary', '', "Who's signed up" + (count ? ` <span class="tkm-card-sub" style="font-weight:400">— ${esc(count.replace(/^There are /, ''))}</span>` : '')));
      rosterBlock.parentNode.insertBefore(d, rosterBlock);
      d.appendChild(rosterBlock);
    }
  }

  // ---------- 6. Sign-up page: big tappable choices ----------
  if (/multieventregister\.php/.test(location.pathname)) {
    const form = [...document.forms].find(f => f.querySelector('input[type=radio]'));
    if (form) {
      form.classList.add('tkm-reg');
      document.body.classList.add('tkm-reg');
      form.querySelectorAll('input[type=radio]').forEach(r => {
        if (r.closest('label')) return;
        // gather the text that sits next to the radio up to the next <br> or radio
        const lab = el('label', 'tkm-opt');
        r.parentNode.insertBefore(lab, r);
        lab.appendChild(r);
        let n = lab.nextSibling;
        while (n && !(n.nodeName === 'BR' || (n.nodeType === 1 && (n.matches('input,label,table,div,p'))))) {
          const next = n.nextSibling; lab.appendChild(n); n = next;
        }
        if (n && n.nodeName === 'BR') n.remove();
      });
      // Fold the long event description so the choices are near the top
      const whatLabel = [...form.querySelectorAll('td')].find(td => txt(td) === 'WHAT:');
      const whatVal = whatLabel && whatLabel.nextElementSibling;
      if (whatVal && !whatVal.querySelector('details')) {
        const d = el('details', 'tkm-fold');
        d.appendChild(el('summary', '', 'Event details'));
        while (whatVal.firstChild) d.appendChild(whatVal.firstChild);
        whatVal.appendChild(d);
      }
      // Put the long permission/waiver text in a scrolling box (still readable, just shorter)
      const ph = form.querySelector('[name=ph]');
      const pEl = ph && ph.closest('p');
      if (pEl && !pEl.querySelector('.tkm-waiver')) {
        const nodes = [...pEl.childNodes];
        const first = nodes.findIndex(n => /I understand/.test(n.textContent));
        let end = nodes.findIndex(n => n === ph || (n.contains && n.contains(ph)));
        if (end > 0 && nodes[end - 1].nodeType === 3 && txt(nodes[end - 1])) end -= 1;  // keep "Try me at:" next to the box
        if (first >= 0 && end > first) {
          const box = el('div', 'tkm-waiver');
          pEl.insertBefore(box, nodes[first]);
          nodes.slice(first, end).forEach(n => box.appendChild(n));
        }
      }
    }
  }
  }
  enhance();
  let tkmTimer;
  new MutationObserver(() => { clearTimeout(tkmTimer); tkmTimer = setTimeout(enhance, 80); })
    .observe(document.body, { childList: true, subtree: true });
})();
