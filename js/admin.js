/* ================================================================
   BESITS Admin Dashboard JS
   ================================================================ */

import {
  isConfigured, authMessage, signIn, signOutAdmin, resetPassword, changePassword,
  watchAuth, loadSiteContent, saveSiteContent, COLLECTIONS, listCollection,
  setStatus, deleteRecord,
  storageEnabled, listProjects, saveProject, deleteProject,
  uploadProjectImage, deleteProjectImage
} from './admin-api.js';

/* ── Default Content ─────────────────────────────────────────── */
const DEFAULT_CONTENT = window.BESITS_DEFAULTS;

/* ── Content state (loaded from Firebase after sign-in) ──────── */
let loadedContent = null;
function getContent() {
  return loadedContent || DEFAULT_CONTENT;
}

/* ── DOM refs ────────────────────────────────────────────────── */
const loginScreen  = document.getElementById('login-screen');
const app          = document.getElementById('app');
const loginForm    = document.getElementById('login-form');
const loginEmail   = document.getElementById('login-email');
const loginPass    = document.getElementById('login-pass');
const loginBtn     = document.getElementById('login-btn');
const loginError   = document.getElementById('login-error');
const loginInfo    = document.getElementById('login-info');
const btnPublish   = document.getElementById('btn-publish');
const btnLogout    = document.getElementById('btn-logout');
const topbarTitle  = document.getElementById('topbar-title');
const toast        = document.getElementById('toast');
const toastMsg     = document.getElementById('toast-msg');

/* ── Panel map (title labels) ────────────────────────────────── */
const PANEL_TITLES = {
  dashboard:   'Dashboard',
  hero:        'Hero Section',
  about:       'About',
  services:    'Services',
  products:    'Products / Shop',
  projects:    'Projects',
  training:    'Training Programs',
  faq:         'FAQ',
  contact:     'Contact Info',
  submissions: 'Submissions',
  settings:    'Settings'
};

/* ── Toast ───────────────────────────────────────────────────── */
let toastTimer = null;
function showToast(msg = 'Changes published!', success = true) {
  toastMsg.textContent = msg;
  toast.querySelector('i').className = success ? 'fas fa-circle-check' : 'fas fa-circle-xmark';
  toast.querySelector('i').style.color = success ? 'var(--success)' : 'var(--danger)';
  toast.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove('show'), 3000);
}

/* ── Login (Firebase Auth) ───────────────────────────────────── */
function loginMsg(el, text) {
  loginError.classList.remove('show'); loginInfo.classList.remove('show');
  if (!text) return;
  el.textContent = text;
  el.classList.add('show');
}

function setLoginBusy(busy) {
  loginBtn.disabled = busy;
  loginBtn.innerHTML = busy ? '<i class="fas fa-spinner fa-spin"></i> Signing in…' : '<i class="fas fa-lock"></i> Sign In';
}

loginForm.addEventListener('submit', async e => {
  e.preventDefault();
  if (!loginEmail.value.trim() || !loginPass.value) {
    loginMsg(loginError, 'Enter your email and password.');
    return;
  }
  setLoginBusy(true);
  loginMsg(null);
  try {
    await signIn(loginEmail.value, loginPass.value, document.getElementById('login-remember').checked);
    // watchAuth below takes it from here
  } catch (err) {
    loginMsg(loginError, authMessage(err));
    loginPass.select();
    setLoginBusy(false);
  }
});

document.getElementById('login-forgot').addEventListener('click', async () => {
  const email = loginEmail.value.trim();
  if (!email) { loginMsg(loginError, 'Type your email above, then click “Forgot password?” again.'); loginEmail.focus(); return; }
  try {
    await resetPassword(email);
  } catch (err) {
    if (err?.code !== 'auth/user-not-found') { loginMsg(loginError, authMessage(err)); return; }
  }
  // Same message either way, so the form doesn't reveal which emails exist.
  loginMsg(loginInfo, `If ${email} has an admin account, a reset link is on its way. Check spam too.`);
});

async function enterDashboard(user) {
  loginScreen.style.display = 'none';
  app.classList.add('show');
  loginPass.value = '';
  setLoginBusy(false);
  const who = document.getElementById('topbar-user');
  if (who) who.textContent = user.email;
  try {
    loadedContent = await loadSiteContent();
  } catch (err) {
    showToast('Could not load saved content — showing defaults', false);
  }
  loadAllFields();
  loadDashStats();
}

function showLogin() {
  app.classList.remove('show');
  loginScreen.style.display = '';
  setLoginBusy(false);
}

if (!isConfigured) {
  loginMsg(loginError, 'Firebase is not configured yet. Add your project config to js/firebase-config.js (see docs/FIREBASE_SETUP.md).');
  loginBtn.disabled = true;
}

watchAuth(async ({ user, isAdmin }) => {
  if (user && isAdmin) return enterDashboard(user);
  if (user && !isAdmin) {
    await signOutAdmin();
    loginMsg(loginError, `${user.email} is not an admin account. Ask the site owner to add it in Firebase (admins collection).`);
  }
  showLogin();
});

/* ── Logout ──────────────────────────────────────────────────── */
btnLogout.addEventListener('click', async () => {
  await signOutAdmin();
  loadedContent = null;
  loginMsg(null);
});

/* ── Panel navigation ────────────────────────────────────────── */
function switchPanel(panelId) {
  document.querySelectorAll('.panel').forEach(p => p.classList.remove('active'));
  document.querySelectorAll('.snav-item').forEach(n => n.classList.remove('active'));

  const panel = document.getElementById('panel-' + panelId);
  if (panel) panel.classList.add('active');

  const navItem = document.querySelector(`.snav-item[data-panel="${panelId}"]`);
  if (navItem) navItem.classList.add('active');

  topbarTitle.textContent = PANEL_TITLES[panelId] || panelId;
  document.querySelector('.content-area').scrollTop = 0;
}

document.querySelectorAll('[data-panel]').forEach(el => {
  el.addEventListener('click', () => switchPanel(el.dataset.panel));
});

/* ── List Editor helpers ─────────────────────────────────────── */

// Services list
function renderServicesList(services) {
  const container = document.getElementById('services-list');
  container.innerHTML = '';
  services.forEach((svc, i) => {
    const item = document.createElement('div');
    item.className = 'list-item';
    item.innerHTML = `
      <div class="list-item-fields">
        <input type="text" placeholder="Service name" value="${esc(svc.name)}" data-svc-name="${i}" />
        <textarea placeholder="Short description…" data-svc-desc="${i}">${esc(svc.desc)}</textarea>
      </div>
      <button class="btn-remove-item" data-remove-svc="${i}" title="Remove"><i class="fas fa-xmark"></i></button>`;
    container.appendChild(item);
  });
  // Remove listeners
  container.querySelectorAll('[data-remove-svc]').forEach(btn => {
    btn.addEventListener('click', () => {
      const idx = +btn.dataset.removeSvc;
      const svcs = readServicesList();
      svcs.splice(idx, 1);
      renderServicesList(svcs);
      updateDashStat();
    });
  });
}

function readServicesList() {
  const names = document.querySelectorAll('[data-svc-name]');
  const descs = document.querySelectorAll('[data-svc-desc]');
  const arr = [];
  names.forEach((el, i) => arr.push({ name: el.value, desc: descs[i].value }));
  return arr;
}

document.getElementById('add-service').addEventListener('click', () => {
  const svcs = readServicesList();
  svcs.push({ name: '', desc: '' });
  renderServicesList(svcs);
  // Focus last name input
  const inputs = document.querySelectorAll('[data-svc-name]');
  if (inputs.length) inputs[inputs.length - 1].focus();
});

// Products list
function renderProductsList(products) {
  const container = document.getElementById('products-list');
  container.innerHTML = '';
  products.forEach((p, i) => {
    const item = document.createElement('div');
    item.className = 'list-item';
    item.innerHTML = `
      <div class="list-item-fields">
        <div style="display:grid;grid-template-columns:1fr 1fr 1fr;gap:8px">
          <input type="text" placeholder="Product name" value="${esc(p.name)}" data-prod-name="${i}" />
          <input type="text" placeholder="Price (e.g. GHS 350)" value="${esc(p.price)}" data-prod-price="${i}" />
          <select data-prod-cat="${i}" style="background:var(--glass);border:1px solid var(--border);border-radius:8px;padding:9px 13px;font-size:13.5px;color:var(--text);outline:none;font-family:inherit">
            <option value="cctv"  ${p.category==='cctv'  ?'selected':''}>CCTV</option>
            <option value="gps"   ${p.category==='gps'   ?'selected':''}>GPS</option>
            <option value="fence" ${p.category==='fence' ?'selected':''}>Electric Fence</option>
            <option value="solar" ${p.category==='solar' ?'selected':''}>Solar</option>
            <option value="smart" ${p.category==='smart' ?'selected':''}>Smart Home</option>
            <option value="it"    ${p.category==='it'    ?'selected':''}>IT</option>
          </select>
        </div>
        <textarea placeholder="Product description…" data-prod-desc="${i}">${esc(p.desc)}</textarea>
      </div>
      <button class="btn-remove-item" data-remove-prod="${i}" title="Remove"><i class="fas fa-xmark"></i></button>`;
    container.appendChild(item);
  });
  container.querySelectorAll('[data-remove-prod]').forEach(btn => {
    btn.addEventListener('click', () => {
      const idx = +btn.dataset.removeProd;
      const prods = readProductsList();
      prods.splice(idx, 1);
      renderProductsList(prods);
      updateDashStat();
    });
  });
}

function readProductsList() {
  const names  = document.querySelectorAll('[data-prod-name]');
  const prices = document.querySelectorAll('[data-prod-price]');
  const cats   = document.querySelectorAll('[data-prod-cat]');
  const descs  = document.querySelectorAll('[data-prod-desc]');
  const arr = [];
  names.forEach((el, i) => arr.push({
    name: el.value, price: prices[i].value,
    category: cats[i].value, desc: descs[i].value
  }));
  return arr;
}

document.getElementById('add-product').addEventListener('click', () => {
  const prods = readProductsList();
  prods.push({ name: '', price: '', category: 'cctv', desc: '' });
  renderProductsList(prods);
  const inputs = document.querySelectorAll('[data-prod-name]');
  if (inputs.length) inputs[inputs.length - 1].focus();
});

// FAQ list
function renderFaqList(faqs) {
  const container = document.getElementById('faq-list');
  container.innerHTML = '';
  faqs.forEach((f, i) => {
    const item = document.createElement('div');
    item.className = 'list-item';
    item.innerHTML = `
      <div class="list-item-fields">
        <input type="text" placeholder="Question" value="${esc(f.q)}" data-faq-q="${i}" />
        <textarea placeholder="Answer…" data-faq-a="${i}">${esc(f.a)}</textarea>
      </div>
      <button class="btn-remove-item" data-remove-faq="${i}" title="Remove"><i class="fas fa-xmark"></i></button>`;
    container.appendChild(item);
  });
  container.querySelectorAll('[data-remove-faq]').forEach(btn => {
    btn.addEventListener('click', () => {
      const idx = +btn.dataset.removeFaq;
      const faqs = readFaqList();
      faqs.splice(idx, 1);
      renderFaqList(faqs);
      updateDashStat();
    });
  });
}

function readFaqList() {
  const qs = document.querySelectorAll('[data-faq-q]');
  const as = document.querySelectorAll('[data-faq-a]');
  const arr = [];
  qs.forEach((el, i) => arr.push({ q: el.value, a: as[i].value }));
  return arr;
}

document.getElementById('add-faq').addEventListener('click', () => {
  const faqs = readFaqList();
  faqs.push({ q: '', a: '' });
  renderFaqList(faqs);
  const inputs = document.querySelectorAll('[data-faq-q]');
  if (inputs.length) inputs[inputs.length - 1].focus();
});

/* ── Load all fields from content ────────────────────────────── */
function loadAllFields() {
  const c = getContent();

  // Hero
  v('hero-badge',    c.hero?.badge    ?? DEFAULT_CONTENT.hero.badge);
  v('hero-h1',       c.hero?.h1       ?? DEFAULT_CONTENT.hero.h1);
  v('hero-h3',       c.hero?.h3       ?? DEFAULT_CONTENT.hero.h3);
  v('hero-sub',      c.hero?.sub      ?? DEFAULT_CONTENT.hero.sub);
  const wordsArr = c.hero?.words ?? DEFAULT_CONTENT.hero.words;
  v('hero-words', Array.isArray(wordsArr) ? wordsArr.join('\n') : wordsArr);
  v('hero-cta1-text',c.hero?.cta1Text ?? DEFAULT_CONTENT.hero.cta1Text);
  v('hero-cta1-href',c.hero?.cta1Href ?? DEFAULT_CONTENT.hero.cta1Href);
  v('hero-cta2-text',c.hero?.cta2Text ?? DEFAULT_CONTENT.hero.cta2Text);
  v('hero-cta2-href',c.hero?.cta2Href ?? DEFAULT_CONTENT.hero.cta2Href);

  // About
  v('about-tag',         c.about?.tag         ?? DEFAULT_CONTENT.about.tag);
  v('about-headline',    c.about?.headline     ?? DEFAULT_CONTENT.about.headline);
  v('about-desc',        c.about?.desc         ?? DEFAULT_CONTENT.about.desc);
  v('about-year',        c.about?.year         ?? DEFAULT_CONTENT.about.year);
  v('about-badge-label', c.about?.badgeLabel   ?? DEFAULT_CONTENT.about.badgeLabel);
  v('about-mission',     c.about?.mission      ?? DEFAULT_CONTENT.about.mission);
  v('about-vision',      c.about?.vision       ?? DEFAULT_CONTENT.about.vision);

  // Services
  renderServicesList(c.services ?? DEFAULT_CONTENT.services);

  // Products
  renderProductsList(c.products ?? DEFAULT_CONTENT.products);

  // Training
  const t = c.training ?? DEFAULT_CONTENT.training;
  v('t1-duration', t.t1?.duration ?? DEFAULT_CONTENT.training.t1.duration);
  v('t1-fee',      t.t1?.fee      ?? DEFAULT_CONTENT.training.t1.fee);
  v('t1-desc',     t.t1?.desc     ?? DEFAULT_CONTENT.training.t1.desc);
  v('t2-duration', t.t2?.duration ?? DEFAULT_CONTENT.training.t2.duration);
  v('t2-fee',      t.t2?.fee      ?? DEFAULT_CONTENT.training.t2.fee);
  v('t2-desc',     t.t2?.desc     ?? DEFAULT_CONTENT.training.t2.desc);

  // FAQ
  renderFaqList(c.faq ?? DEFAULT_CONTENT.faq);

  // Contact
  const ct = c.contact ?? DEFAULT_CONTENT.contact;
  v('contact-phone',    ct.phone    ?? DEFAULT_CONTENT.contact.phone);
  v('contact-email',    ct.email    ?? DEFAULT_CONTENT.contact.email);
  v('contact-address',  ct.address  ?? DEFAULT_CONTENT.contact.address);
  v('contact-hours-wk', ct.hoursWk  ?? DEFAULT_CONTENT.contact.hoursWk);
  v('contact-hours-sat',ct.hoursSat ?? DEFAULT_CONTENT.contact.hoursSat);

  // Social
  const sc = c.social ?? DEFAULT_CONTENT.social;
  v('social-fb', sc.facebook  ?? DEFAULT_CONTENT.social.facebook);
  v('social-ig', sc.instagram ?? DEFAULT_CONTENT.social.instagram);
  v('social-wa', sc.whatsapp  ?? DEFAULT_CONTENT.social.whatsapp);
  v('social-li', sc.linkedin  ?? DEFAULT_CONTENT.social.linkedin);

  updateDashStat();
}

/* ── Collect all field values into content object ────────────── */
function collectContent() {
  return {
    hero: {
      badge:    g('hero-badge'),
      h1:       g('hero-h1'),
      h3:       g('hero-h3'),
      sub:      g('hero-sub'),
      words:    g('hero-words').split('\n').map(s => s.trim()).filter(Boolean),
      cta1Text: g('hero-cta1-text'),
      cta1Href: g('hero-cta1-href'),
      cta2Text: g('hero-cta2-text'),
      cta2Href: g('hero-cta2-href')
    },
    about: {
      tag:        g('about-tag'),
      headline:   g('about-headline'),
      desc:       g('about-desc'),
      year:       g('about-year'),
      badgeLabel: g('about-badge-label'),
      mission:    g('about-mission'),
      vision:     g('about-vision')
    },
    services: readServicesList(),
    products: readProductsList(),
    training: {
      t1: { duration: g('t1-duration'), fee: g('t1-fee'), desc: g('t1-desc') },
      t2: { duration: g('t2-duration'), fee: g('t2-fee'), desc: g('t2-desc') }
    },
    faq: readFaqList(),
    contact: {
      phone:    g('contact-phone'),
      email:    g('contact-email'),
      address:  g('contact-address'),
      hoursWk:  g('contact-hours-wk'),
      hoursSat: g('contact-hours-sat')
    },
    social: {
      facebook:  g('social-fb'),
      instagram: g('social-ig'),
      whatsapp:  g('social-wa'),
      linkedin:  g('social-li')
    }
  };
}

/* ── Publish ─────────────────────────────────────────────────── */
btnPublish.addEventListener('click', async () => {
  const data = collectContent();
  updateDashStat();

  btnPublish.classList.add('saving');
  btnPublish.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Saving…';
  btnPublish.disabled = true;

  try {
    await saveSiteContent(data);
    loadedContent = data;
    btnPublish.innerHTML = '<i class="fas fa-circle-check"></i> Published!';
    showToast('Changes published to the live site.');
  } catch (err) {
    console.error('Publish error:', err);
    btnPublish.innerHTML = '<i class="fas fa-circle-xmark"></i> Not saved';
    showToast('Not saved: ' + (err.code === 'permission-denied' ? 'your account is not an admin.' : err.message), false);
  }

  setTimeout(() => {
    btnPublish.classList.remove('saving');
    btnPublish.innerHTML = '<i class="fas fa-upload"></i> Save &amp; Publish';
    btnPublish.disabled = false;
  }, 2500);
});

/* ── Password change (Firebase Auth, applies on every device) ── */
document.getElementById('btn-change-pwd').addEventListener('click', async () => {
  const current = document.getElementById('pwd-current').value;
  const next    = document.getElementById('pwd-new').value;
  const confirm = document.getElementById('pwd-confirm').value;
  const msg     = document.getElementById('pwd-msg');
  const fail = text => { msg.textContent = text; msg.style.color = 'var(--danger)'; };

  if (!current) return fail('Enter your current password.');
  if (next.length < 8) return fail('New password must be at least 8 characters.');
  if (next !== confirm) return fail('New passwords do not match.');

  try {
    await changePassword(current, next);
  } catch (err) {
    return fail(err.code === 'auth/invalid-credential' ? 'Current password is incorrect.' : authMessage(err));
  }
  ['pwd-current', 'pwd-new', 'pwd-confirm'].forEach(id => { document.getElementById(id).value = ''; });
  msg.textContent = 'Password updated. Use the new password next time you sign in.';
  msg.style.color = 'var(--success)';
  showToast('Password updated!');
  setTimeout(() => { msg.textContent = ''; }, 6000);
});

/* ── Reset to defaults ───────────────────────────────────────── */
document.getElementById('btn-reset').addEventListener('click', async () => {
  if (!confirm('Reset all site content to defaults? This replaces what is live on the website.')) return;
  try {
    await saveSiteContent(DEFAULT_CONTENT);
    loadedContent = null;
    loadAllFields();
    showToast('Content reset to defaults.');
  } catch (err) {
    showToast('Reset failed: ' + err.message, false);
  }
});

/* ── Dashboard stat counts ───────────────────────────────────── */
function updateDashStat() {
  const c = collectContent();
  const statProd = document.getElementById('stat-products');
  const statFaq  = document.getElementById('stat-faq');
  if (statProd) statProd.textContent = c.products.length;
  if (statFaq)  statFaq.textContent  = c.faq.length;
}

/* ── Utility: get / set field value ─────────────────────────── */
function g(id) {
  const el = document.getElementById(id);
  return el ? el.value : '';
}
function v(id, val) {
  const el = document.getElementById(id);
  if (el) el.value = val ?? '';
}
function esc(str) {
  return String(str ?? '').replace(/&/g,'&amp;').replace(/"/g,'&quot;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
}

/* ── Dashboard live stats (submission counts) ────────────────── */
async function loadDashStats() {
  const banner = document.getElementById('db-setup-banner');
  try {
    const [contacts, trainings, newsletters, projects] = await Promise.all([
      listCollection(COLLECTIONS.contact),
      listCollection(COLLECTIONS.training),
      listCollection(COLLECTIONS.newsletter),
      listProjects().catch(() => null)
    ]);
    if (banner) banner.style.display = 'none';
    const set = (id, n) => { const el = document.getElementById(id); if (el) el.textContent = n; };
    set('stat-submissions', contacts.length + trainings.length);
    set('stat-newsletter', newsletters.length);
    set('stat-new-msgs', contacts.filter(r => r.status === 'new').length);
    set('stat-projects', projects ? projects.length : '—');
  } catch (err) {
    console.error('Stats error:', err);
    if (banner) banner.style.display = 'block';
  }
}

/* ── Submissions panel ───────────────────────────────────────── */
let subsTab = 'contact';
const PROGRAM_LABELS = { gps: 'GPS Tracking', fence: 'Electric Fencing' };

function fmtDate(d) {
  if (!d) return '—';
  return d.toLocaleDateString('en-GB', { day:'2-digit', month:'short', year:'numeric' }) +
    ' ' + d.toLocaleTimeString('en-GB', { hour:'2-digit', minute:'2-digit' });
}

function statusBadge(s) {
  const map = {
    new:'#e8591a', read:'#3b82f6', replied:'#10b981',
    pending:'#f59e0b', confirmed:'#3b82f6', completed:'#10b981',
    subscribed:'#10b981', unsubscribed:'#6b7280'
  };
  return `<span style="background:${map[s]||'#666'};color:#fff;padding:2px 10px;border-radius:20px;font-size:11px;font-weight:600;text-transform:uppercase">${esc(s)}</span>`;
}

const actBtn = (col, id, status, label) =>
  `<button class="subs-btn" data-act="status" data-col="${col}" data-id="${esc(id)}" data-status="${status}">${label}</button>`;
const delBtn = (col, id, label = 'Delete') =>
  `<button class="subs-btn subs-del" data-act="delete" data-col="${col}" data-id="${esc(id)}">${label}</button>`;
const emptyRow = (cols, text) =>
  `<tr><td colspan="${cols}" style="text-align:center;color:rgba(255,255,255,0.3);padding:32px">${text}</td></tr>`;

async function loadSubmissionsPanel() {
  const wrap = document.getElementById('subs-content');
  if (!wrap) return;
  wrap.innerHTML = '<p style="color:rgba(255,255,255,0.4);padding:24px">Loading…</p>';

  try {
    let html = '';
    if (subsTab === 'contact') {
      const col = COLLECTIONS.contact;
      const rows = await listCollection(col);
      html = `<table class="subs-table">
        <thead><tr><th>Date</th><th>Name</th><th>Email</th><th>Phone</th><th>Subject</th><th>Message</th><th>Status</th><th>Actions</th></tr></thead>
        <tbody>${rows.length ? rows.map(r => `
          <tr data-row="${esc(r.id)}">
            <td style="white-space:nowrap">${fmtDate(r.createdAt)}</td>
            <td>${esc(r.name)}</td>
            <td><a href="mailto:${esc(r.email)}" style="color:var(--orange)">${esc(r.email)}</a></td>
            <td>${esc(r.phone||'—')}</td>
            <td>${esc(r.subject||'—')}</td>
            <td style="max-width:220px;white-space:pre-wrap;word-break:break-word">${esc(r.message)}</td>
            <td>${statusBadge(r.status)}</td>
            <td style="white-space:nowrap">
              ${r.status==='new' ? actBtn(col, r.id, 'read', 'Mark Read') : ''}
              ${r.status!=='replied' ? actBtn(col, r.id, 'replied', 'Replied') : ''}
              ${delBtn(col, r.id)}
            </td>
          </tr>`).join('') : emptyRow(8, 'No messages yet.')}</tbody>
      </table>`;

    } else if (subsTab === 'training') {
      const col = COLLECTIONS.training;
      const rows = await listCollection(col);
      html = `<table class="subs-table">
        <thead><tr><th>Date</th><th>Name</th><th>Email</th><th>Phone</th><th>Program</th><th>Pref. Date</th><th>Message</th><th>Status</th><th>Actions</th></tr></thead>
        <tbody>${rows.length ? rows.map(r => `
          <tr data-row="${esc(r.id)}">
            <td style="white-space:nowrap">${fmtDate(r.createdAt)}</td>
            <td>${esc(r.name)}</td>
            <td><a href="mailto:${esc(r.email)}" style="color:var(--orange)">${esc(r.email)}</a></td>
            <td>${esc(r.phone||'—')}</td>
            <td><strong>${esc(PROGRAM_LABELS[r.program] || r.program || '—')}</strong></td>
            <td>${esc(r.preferredDate||'—')}</td>
            <td style="max-width:160px;white-space:pre-wrap;word-break:break-word">${esc(r.message||'—')}</td>
            <td>${statusBadge(r.status)}</td>
            <td style="white-space:nowrap">
              ${r.status==='pending' ? actBtn(col, r.id, 'confirmed', 'Confirm') : ''}
              ${r.status==='confirmed' ? actBtn(col, r.id, 'completed', 'Complete') : ''}
              ${delBtn(col, r.id)}
            </td>
          </tr>`).join('') : emptyRow(9, 'No registrations yet.')}</tbody>
      </table>`;

    } else {
      const col = COLLECTIONS.newsletter;
      const rows = await listCollection(col);
      html = `<table class="subs-table">
        <thead><tr><th>Date</th><th>Email</th><th>Status</th><th>Actions</th></tr></thead>
        <tbody>${rows.length ? rows.map(r => `
          <tr data-row="${esc(r.id)}">
            <td style="white-space:nowrap">${fmtDate(r.createdAt)}</td>
            <td>${esc(r.email)}</td>
            <td>${statusBadge(r.status)}</td>
            <td>${delBtn(col, r.id, 'Remove')}</td>
          </tr>`).join('') : emptyRow(4, 'No subscribers yet.')}</tbody>
      </table>`;
    }
    wrap.innerHTML = html;
  } catch (err) {
    wrap.innerHTML = `<p style="color:#ef4444;padding:24px">Error loading submissions: ${esc(err.message)}</p>`;
  }
}

// Row actions (event delegation; no inline handlers)
document.getElementById('subs-content')?.addEventListener('click', async e => {
  const btn = e.target.closest('[data-act]');
  if (!btn) return;
  const { act, col, id, status } = btn.dataset;
  try {
    if (act === 'status') {
      await setStatus(col, id, status);
      loadSubmissionsPanel();
    } else if (act === 'delete') {
      if (!confirm('Delete this record permanently?')) return;
      await deleteRecord(col, id);
      btn.closest('tr')?.remove();
    }
    loadDashStats();
  } catch (err) {
    alert('Action failed: ' + err.message);
  }
});

// Submissions tab switcher
document.addEventListener('click', e => {
  const tab = e.target.closest('[data-subs-tab]');
  if (!tab) return;
  subsTab = tab.dataset.subsTab;
  document.querySelectorAll('[data-subs-tab]').forEach(t => t.classList.remove('active'));
  tab.classList.add('active');
  loadSubmissionsPanel();
});

// Hook submissions/dashboard loading into existing panel navigation
document.querySelectorAll('[data-panel]').forEach(el => {
  el.addEventListener('click', () => {
    const id = el.dataset.panel;
    if (id === 'submissions') loadSubmissionsPanel();
    if (id === 'projects')    loadProjectsPanel();
    if (id === 'dashboard')   loadDashStats();
  });
});

/* ── Projects panel ──────────────────────────────────────────── */
const PROJECT_CATS = {
  cctv: 'CCTV', fence: 'Electric Fencing', gps: 'GPS Tracking', smart: 'Smart Home',
  solar: 'Solar', it: 'IT / Networking', access: 'Access Control', training: 'Training', other: 'Other'
};
let projects = [];

const projForm    = document.getElementById('proj-form');
const projList    = document.getElementById('proj-list');
const projFile    = document.getElementById('proj-file');
const projImage   = document.getElementById('proj-image');
const projPreview = document.getElementById('proj-preview');
const projSave    = document.getElementById('proj-save');
const projCancel  = document.getElementById('proj-cancel');

// Only site-relative paths and http(s) URLs are accepted as images.
function safeImage(url) {
  const u = String(url || '').trim();
  if (!u) return '';
  if (/^https?:\/\//i.test(u)) return u;
  if (/^[a-z][a-z0-9+.-]*:/i.test(u) || u.startsWith('//')) return ''; // other schemes
  return u.replace(/^\/+/, '');
}

function showPreview() {
  const src = safeImage(projImage.value);
  projPreview.hidden = !src;
  if (src) projPreview.querySelector('img').src = src;
}
projImage?.addEventListener('input', showPreview);

// Upload placeholder until Storage (setup step 8) is switched on
if (!storageEnabled && projFile) {
  projFile.disabled = true;
  document.getElementById('storage-notice').hidden = false;
  document.getElementById('proj-file-hint').textContent = 'Available after Firebase Storage is enabled (setup step 8).';
}

function resetProjectForm() {
  projForm.reset();
  document.getElementById('proj-id').value = '';
  document.getElementById('proj-order').value = projects.length
    ? Math.max(...projects.map(p => +p.order || 0)) + 1 : 0;
  document.getElementById('proj-form-title').textContent = 'Add a Project';
  projCancel.hidden = true;
  showPreview();
}

function fillProjectForm(p) {
  v('proj-id', p.id);
  v('proj-title', p.title);
  v('proj-cat', p.category || 'other');
  v('proj-location', p.location);
  v('proj-date', p.date);
  v('proj-summary', p.summary);
  v('proj-image', p.image);
  v('proj-order', p.order ?? 0);
  document.getElementById('proj-published').checked = !!p.published;
  document.getElementById('proj-form-title').textContent = 'Edit Project';
  projCancel.hidden = false;
  showPreview();
  document.querySelector('.content-area').scrollTop = 0;
}

function renderProjects() {
  if (!projects.length) {
    projList.innerHTML = '<p class="field-hint">No projects yet. Add your first one above.</p>';
    return;
  }
  projList.innerHTML = projects.map(p => {
    const img = safeImage(p.image);
    return `
    <div class="proj-item">
      ${img ? `<img class="proj-thumb" src="${esc(img)}" alt="" loading="lazy" />`
            : '<div class="proj-thumb"><i class="fas fa-image"></i></div>'}
      <div class="proj-meta">
        <strong>${esc(p.title)}</strong>
        <span>#${esc(p.order ?? 0)} · ${esc(PROJECT_CATS[p.category] || 'Other')}${p.location ? ' · ' + esc(p.location) : ''}</span>
        <span class="proj-badge ${p.published ? 'on' : 'off'}">${p.published ? 'Live' : 'Hidden'}</span>
      </div>
      <div class="proj-actions">
        <button class="subs-btn" data-proj="edit" data-id="${esc(p.id)}">Edit</button>
        <button class="subs-btn" data-proj="toggle" data-id="${esc(p.id)}">${p.published ? 'Hide' : 'Show'}</button>
        <button class="subs-btn subs-del" data-proj="delete" data-id="${esc(p.id)}">Delete</button>
      </div>
    </div>`;
  }).join('');
}

async function loadProjectsPanel() {
  try {
    projects = await listProjects();
    renderProjects();
    if (!document.getElementById('proj-id').value) resetProjectForm();
  } catch (err) {
    projList.innerHTML = `<p style="color:var(--danger)">Could not load projects: ${esc(err.message)}</p>`;
  }
}

projForm?.addEventListener('submit', async e => {
  e.preventDefault();
  const title = g('proj-title').trim();
  if (!title) return showToast('Give the project a title.', false);

  projSave.disabled = true;
  projSave.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Saving…';
  try {
    let image = safeImage(g('proj-image'));
    if (g('proj-image').trim() && !image) throw new Error('Image must be a site path (MEDIA/…) or an http(s) URL.');
    const file = projFile?.files?.[0];
    if (file) {
      if (file.size > 8 * 1024 * 1024) throw new Error('Photo must be under 8 MB.');
      image = await uploadProjectImage(file);
    }
    const id = g('proj-id') || undefined;
    const previous = id && projects.find(p => p.id === id);
    await saveProject({
      id,
      title:     title.slice(0, 120),
      category:  g('proj-cat'),
      location:  g('proj-location').trim().slice(0, 120),
      date:      g('proj-date').trim().slice(0, 40),
      summary:   g('proj-summary').trim().slice(0, 1000),
      image,
      order:     Number.parseInt(g('proj-order'), 10) || 0,
      published: document.getElementById('proj-published').checked
    });
    if (previous?.image && previous.image !== image) deleteProjectImage(previous.image);
    showToast(id ? 'Project updated.' : 'Project added.');
    document.getElementById('proj-id').value = '';
    await loadProjectsPanel();
    resetProjectForm();
  } catch (err) {
    showToast('Not saved: ' + (err.code === 'permission-denied' ? 'your account is not an admin.' : err.message), false);
  } finally {
    projSave.disabled = false;
    projSave.innerHTML = '<i class="fas fa-floppy-disk"></i> Save Project';
  }
});

projCancel?.addEventListener('click', resetProjectForm);

projList?.addEventListener('click', async e => {
  const btn = e.target.closest('[data-proj]');
  if (!btn) return;
  const p = projects.find(x => x.id === btn.dataset.id);
  if (!p) return;
  try {
    if (btn.dataset.proj === 'edit') return fillProjectForm(p);
    if (btn.dataset.proj === 'toggle') {
      await saveProject({ id: p.id, published: !p.published });
      showToast(p.published ? 'Project hidden from the site.' : 'Project is now live.');
    } else if (btn.dataset.proj === 'delete') {
      if (!confirm(`Delete “${p.title}”? This cannot be undone.`)) return;
      await deleteProject(p.id);
      if (p.image) deleteProjectImage(p.image);
      if (g('proj-id') === p.id) resetProjectForm();
      showToast('Project deleted.');
    }
    await loadProjectsPanel();
  } catch (err) {
    showToast('Action failed: ' + err.message, false);
  }
});
