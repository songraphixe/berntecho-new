/* ================================================================
   BESITS Admin Dashboard JS
   ================================================================ */

import {
  isConfigured, authMessage, signIn, signOutAdmin, resetPassword, changePassword,
  watchAuth, loadSiteContent, saveSiteContent, COLLECTIONS, listCollection,
  setStatus, deleteRecord,
  storageEnabled, listProjects, saveProject, deleteProject,
  uploadProjectImage, deleteProjectImage,
  uploadFile, getAllProducts, upsertProducts, deleteProduct,
  getAllBlogPosts, upsertBlogPost, deleteBlogPost,
  getGalleryItems, addGalleryItem, deleteGalleryItem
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
  blog:        'Blog / Articles',
  gallery:     'Gallery',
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

// ── Products — Firestore (products collection) ──────────────────────────────────
let adminProducts = []; // working copy

const CAT_OPTS = [
  { v:'cctv',   l:'CCTV Kits' },
  { v:'fence',  l:'Electric Fence' },
  { v:'gps',    l:'GPS Tracking' },
  { v:'access', l:'Access Control' },
  { v:'solar',  l:'Solar' },
  { v:'smart',  l:'Smart Home' },
  { v:'it',     l:'IT & Network' },
];
const BADGE_OPTS = ['','NEW','HOT','SALE'];

function catLabel(cat) {
  const opt = CAT_OPTS.find(o => o.v === cat);
  return opt ? opt.l : cat;
}

function renderProductsList(products) {
  adminProducts = products.map(p => ({ ...p })); // clone
  const container = document.getElementById('products-list');
  container.innerHTML = '';

  adminProducts.forEach((p, i) => {
    const catSel = CAT_OPTS.map(o =>
      `<option value="${o.v}" ${(p.cat||p.category)===o.v?'selected':''}>${o.l}</option>`
    ).join('');
    const badgeSel = BADGE_OPTS.map(b =>
      `<option value="${b}" ${(p.badge||'')===b?'selected':''}>${b||'None'}</option>`
    ).join('');

    // Images thumbnails
    const imgs = Array.isArray(p.images) ? p.images : [];
    const thumbsHtml = imgs.map((url, ti) =>
      `<div class="prod-img-thumb">
        <img src="${esc(url)}" alt="" onerror="this.style.display='none'" />
        <button class="thumb-del" data-prod="${i}" data-thumb="${ti}" title="Remove image"><i class="fas fa-xmark"></i></button>
      </div>`
    ).join('');

    const item = document.createElement('div');
    item.className = 'list-item';
    item.dataset.prodIdx = i;
    item.innerHTML = `
      <div class="list-item-fields">
        <div style="display:grid;grid-template-columns:2fr 1fr 1fr 1fr;gap:8px;margin-bottom:8px">
          <input type="text" placeholder="Product name *" value="${esc(p.name||'')}" data-prod-name="${i}" />
          <input type="text" placeholder="Price e.g. GHS 350" value="${esc(p.price||'')}" data-prod-price="${i}" />
          <select data-prod-cat="${i}" style="background:var(--glass);border:1px solid var(--border);border-radius:8px;padding:9px 13px;font-size:13px;color:var(--text);outline:none;font-family:inherit">${catSel}</select>
          <select data-prod-badge="${i}" style="background:var(--glass);border:1px solid var(--border);border-radius:8px;padding:9px 13px;font-size:13px;color:var(--text);outline:none;font-family:inherit">${badgeSel}</select>
        </div>
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-bottom:8px">
          <input type="text" placeholder="SKU (e.g. CCTV-4CAM)" value="${esc(p.sku||'')}" data-prod-sku="${i}" />
          <input type="text" placeholder="ID (auto, or e.g. cctv-4cam)" value="${esc(p.id||'')}" data-prod-id="${i}" />
        </div>
        <textarea placeholder="Short description…" data-prod-desc="${i}" style="margin-bottom:8px">${esc(p.description||p.desc||'')}</textarea>
        <textarea placeholder="Features (one per line)&#10;e.g. Night vision 30m&#10;Mobile app included" data-prod-feats="${i}" style="min-height:80px;margin-bottom:8px">${(Array.isArray(p.features)?p.features:[]).join('\n')}</textarea>

        <div style="margin-bottom:8px">
          <div style="font-size:12px;font-weight:600;color:rgba(255,255,255,0.4);margin-bottom:6px;text-transform:uppercase;letter-spacing:.07em">Product Images</div>
          <div class="prod-imgs" id="prod-imgs-${i}">${thumbsHtml}</div>
          <button class="btn-add-item" data-upload-prod="${i}" style="margin-top:8px;font-size:12px;padding:6px 14px">
            <i class="fas fa-${storageEnabled ? 'upload' : 'link'}"></i> ${storageEnabled ? 'Upload Image' : 'Add Image (path or link)'}
          </button>
          <input type="file" accept="image/*" multiple data-upload-file="${i}" style="display:none" />
        </div>

        <div>
          <div style="font-size:12px;font-weight:600;color:rgba(255,255,255,0.4);margin-bottom:6px;text-transform:uppercase;letter-spacing:.07em">Gumlet Video IDs <span style="font-weight:400;font-size:11px">(one per line, optional)</span></div>
          <textarea placeholder="e.g. 69d657b279cd218090e1f7c3" data-prod-vids="${i}" style="min-height:60px;font-family:monospace;font-size:12px">${(Array.isArray(p.gumlet_ids)?p.gumlet_ids:[]).join('\n')}</textarea>
        </div>
      </div>
      <button class="btn-remove-item" data-remove-prod="${i}" title="Remove product"><i class="fas fa-xmark"></i></button>`;
    container.appendChild(item);
  });

  // Remove product
  container.querySelectorAll('[data-remove-prod]').forEach(btn => {
    btn.addEventListener('click', async () => {
      const idx = +btn.dataset.removeProd;
      const p = adminProducts[idx];
      if (!confirm(`Remove "${p.name || 'this product'}"?`)) return;
      if (p.id && typeof deleteProduct === 'function') {
        try { await deleteProduct(p.id); } catch(e) { console.warn(e); }
      }
      adminProducts.splice(idx, 1);
      renderProductsList(adminProducts);
      updateDashStat();
    });
  });

  // Remove image thumbnail
  container.querySelectorAll('.thumb-del').forEach(btn => {
    btn.addEventListener('click', () => {
      const pi = +btn.dataset.prod, ti = +btn.dataset.thumb;
      adminProducts[pi].images.splice(ti, 1);
      renderProductsList(adminProducts);
    });
  });

  // Upload image buttons
  container.querySelectorAll('[data-upload-prod]').forEach(btn => {
    btn.addEventListener('click', () => {
      const idx = +btn.dataset.uploadProd;
      if (!storageEnabled) {
        const url = askImageUrl();
        if (!url) return;
        adminProducts = readProductsList();
        adminProducts[idx].images.push(url);
        return renderProductsList(adminProducts);
      }
      const fi = container.querySelector(`[data-upload-file="${idx}"]`);
      if (fi) fi.click();
    });
  });

  container.querySelectorAll('[data-upload-file]').forEach(input => {
    input.addEventListener('change', async () => {
      const idx = +input.dataset.uploadFile;
      const files = [...input.files];
      if (!files.length) return;
      const uploadBtn = container.querySelector(`[data-upload-prod="${idx}"]`);
      if (uploadBtn) uploadBtn.disabled = true;
      for (const file of files) {
        try {
          const path = `products/${Date.now()}-${file.name.replace(/\s+/g,'-')}`;
          const url = await uploadFile('media', path, file);
          if (!Array.isArray(adminProducts[idx].images)) adminProducts[idx].images = [];
          adminProducts[idx].images.push(url);
        } catch(e) {
          showToast('Image upload failed: ' + e.message, false);
        }
      }
      renderProductsList(adminProducts);
      input.value = '';
    });
  });
}

function readProductsList() {
  const snap = [];
  document.querySelectorAll('[data-prod-name]').forEach((el, i) => {
    const featsRaw = (document.querySelectorAll('[data-prod-feats]')[i]?.value || '').split('\n').map(s=>s.trim()).filter(Boolean);
    const vidsRaw  = (document.querySelectorAll('[data-prod-vids]')[i]?.value  || '').split('\n').map(s=>s.trim()).filter(Boolean);
    const catEl    = document.querySelectorAll('[data-prod-cat]')[i];
    const cat      = catEl ? catEl.value : 'cctv';
    const idEl     = document.querySelectorAll('[data-prod-id]')[i];
    const rawId    = (idEl ? idEl.value : '').trim();
    snap.push({
      id:          rawId || slugify(el.value) || `prod-${Date.now()}-${i}`,
      name:        el.value,
      price:       (document.querySelectorAll('[data-prod-price]')[i]?.value || ''),
      cat:         cat,
      cat_label:   catLabel(cat),
      badge:       (document.querySelectorAll('[data-prod-badge]')[i]?.value || '') || null,
      sku:         (document.querySelectorAll('[data-prod-sku]')[i]?.value   || ''),
      description: (document.querySelectorAll('[data-prod-desc]')[i]?.value  || ''),
      features:    featsRaw,
      images:      Array.isArray(adminProducts[i]?.images) ? adminProducts[i].images : [],
      gumlet_ids:  vidsRaw,
      sort_order:  i,
      is_published: true
    });
  });
  return snap;
}

function slugify(str) {
  return (str||'').toLowerCase().trim().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');
}

async function saveProducts() {
  const prods = readProductsList();
  if (typeof upsertProducts === 'function') {
    await upsertProducts(prods);
  }
  return prods;
}

document.getElementById('add-product').addEventListener('click', () => {
  const prods = readProductsList();
  prods.push({ id:'', name:'', price:'', cat:'cctv', cat_label:'CCTV Kits', badge:'', sku:'', description:'', features:[], images:[], gumlet_ids:[] });
  renderProductsList(prods);
  const inputs = document.querySelectorAll('[data-prod-name]');
  if (inputs.length) inputs[inputs.length - 1].focus();
});

// Import default products from shop.html hardcoded list
document.getElementById('btn-import-products').addEventListener('click', async () => {
  if (typeof SHOP_PRODUCTS_DEFAULT === 'undefined') {
    showToast('Default products not available.', false); return;
  }
  try {
    await upsertProducts(SHOP_PRODUCTS_DEFAULT);
    renderProductsList(SHOP_PRODUCTS_DEFAULT);
    document.getElementById('products-import-card').style.display = 'none';
    showToast('Default products imported!');
    updateDashStat();
  } catch(e) {
    showToast('Import failed: ' + e.message, false);
  }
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

  // Products — load from Firestore; fall back to site content
  loadAdminProducts();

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
    await saveProducts();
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
  if (statProd) statProd.textContent = adminProducts.length || readProductsList().length;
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

// Hook submissions/dashboard/blog/gallery loading into panel navigation
document.querySelectorAll('[data-panel]').forEach(el => {
  el.addEventListener('click', () => {
    const id = el.dataset.panel;
    if (id === 'submissions') loadSubmissionsPanel();
    if (id === 'projects')    loadProjectsPanel();
    if (id === 'dashboard')   loadDashStats();
    if (id === 'blog')        loadBlogList();
    if (id === 'gallery')     loadGalleryPanel();
    if (id === 'products')    loadAdminProducts();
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

/* ═══════════════════════════════════════════════════════════════
   PRODUCTS — loading (Firestore: products)
═══════════════════════════════════════════════════════════════ */
async function loadAdminProducts() {
  const importCard = document.getElementById('products-import-card');
  try {
    if (typeof getAllProducts === 'function') {
      const prods = await getAllProducts();
      if (prods.length === 0) {
        if (importCard) importCard.style.display = '';
        // Show empty list so user can add products manually too
        renderProductsList([]);
      } else {
        if (importCard) importCard.style.display = 'none';
        renderProductsList(prods);
      }
    } else {
      // DB not available — use site_content fallback
      const c = getContent();
      renderProductsList(c.products ?? DEFAULT_CONTENT.products);
    }
  } catch (e) {
    // Table may not exist yet
    const c = getContent();
    renderProductsList(c.products ?? DEFAULT_CONTENT.products);
    if (importCard) importCard.style.display = '';
  }
  updateDashStat();
}

/* ═══════════════════════════════════════════════════════════════
   BLOG MANAGEMENT
═══════════════════════════════════════════════════════════════ */
let quill = null;
let editingPostId = null;

function initQuill() {
  if (quill) return;
  try {
    quill = new Quill('#blog-body-editor', {
      theme: 'snow',
      placeholder: 'Write your article here…',
      modules: {
        toolbar: [
          [{ header: [2, 3, false] }],
          ['bold', 'italic', 'underline'],
          [{ list: 'ordered' }, { list: 'bullet' }],
          ['link', 'image'],
          ['blockquote'],
          ['clean']
        ]
      }
    });
  } catch(e) {
    console.warn('Quill not loaded yet:', e.message);
  }
}

const CAT_LABELS_BLOG = {
  cctv:'CCTV', fence:'Electric Fencing', gps:'GPS Tracking',
  smart:'Smart Homes', solar:'Solar', it:'IT Services',
  training:'Training', general:'General'
};

async function loadBlogList() {
  const listEl   = document.getElementById('blog-posts-list');
  const countEl  = document.getElementById('blog-post-count');
  if (!listEl) return;

  listEl.innerHTML = '<p style="color:rgba(255,255,255,0.3);padding:16px 0">Loading…</p>';
  try {
    const posts = typeof getAllBlogPosts === 'function' ? await getAllBlogPosts() : [];
    if (countEl) countEl.textContent = posts.length + ' article' + (posts.length !== 1 ? 's' : '');

    if (!posts.length) {
      listEl.innerHTML = `<div style="text-align:center;padding:48px 0;color:rgba(255,255,255,0.25)">
        <i class="fas fa-newspaper" style="font-size:36px;display:block;margin-bottom:12px"></i>
        No articles yet. Click <strong style="color:rgba(255,255,255,0.5)">New Article</strong> to write your first post.
      </div>`;
      return;
    }

    listEl.innerHTML = posts.map(p => `
      <div class="blog-post-item" data-edit-post="${esc(p.id)}">
        ${p.cover_url ? `<img class="bpi-cover" src="${esc(p.cover_url)}" alt="" onerror="this.style.display='none'" />` : `<div class="bpi-cover" style="background:rgba(255,255,255,0.05);display:flex;align-items:center;justify-content:center"><i class="fas fa-image" style="color:rgba(255,255,255,0.2)"></i></div>`}
        <div style="flex:1;min-width:0">
          <div class="bpi-title">
            ${esc(p.title)}
            ${!p.is_published ? '<span class="bpi-draft">DRAFT</span>' : ''}
            ${p.is_featured   ? '<span class="bpi-feat"><i class="fas fa-star" style="font-size:9px"></i> Featured</span>' : ''}
          </div>
          <div class="bpi-meta">
            <span><i class="fas fa-tag" style="color:#D05215;margin-right:4px"></i>${esc(CAT_LABELS_BLOG[p.category] || p.category)}</span>
            &nbsp;·&nbsp;
            <span><i class="far fa-calendar" style="color:#D05215;margin-right:4px"></i>${esc(p.published_at || '—')}</span>
            &nbsp;·&nbsp;
            <span>${esc(p.author)}</span>
          </div>
        </div>
        <i class="fas fa-chevron-right" style="color:rgba(255,255,255,0.2);flex-shrink:0"></i>
      </div>`).join('');

    listEl.querySelectorAll('[data-edit-post]').forEach(el => {
      el.addEventListener('click', () => openBlogEditor(el.dataset.editPost, posts));
    });
  } catch(e) {
    listEl.innerHTML = `<p style="color:#ef4444;padding:16px 0">Error loading articles: ${esc(e.message)}</p>`;
  }
}

function openBlogEditor(postId, posts) {
  // Switch to editor view
  document.getElementById('blog-list-view').style.display = 'none';
  document.getElementById('blog-editor-view').style.display = '';
  initQuill();

  const post = posts ? posts.find(p => p.id === postId) : null;
  editingPostId = postId || null;

  if (post) {
    document.getElementById('editor-heading').textContent = 'Edit: ' + post.title;
    document.getElementById('blog-title').value       = post.title || '';
    document.getElementById('blog-slug').value        = post.slug  || '';
    document.getElementById('blog-category').value    = post.category || 'general';
    document.getElementById('blog-author').value      = post.author || 'BESITS Team';
    document.getElementById('blog-date').value        = post.published_at || '';
    document.getElementById('blog-featured').checked  = !!post.is_featured;
    document.getElementById('blog-published').checked  = !!post.is_published;
    document.getElementById('blog-excerpt').value     = post.excerpt || '';
    document.getElementById('blog-cover-url').value   = post.cover_url || '';
    updateBlogCoverPreview(post.cover_url || '');
    if (quill) quill.clipboard.dangerouslyPasteHTML(post.body_html || '');
    document.getElementById('btn-delete-article').style.display = '';
  } else {
    document.getElementById('editor-heading').textContent = 'New Article';
    document.getElementById('blog-title').value       = '';
    document.getElementById('blog-slug').value        = '';
    document.getElementById('blog-category').value    = 'general';
    document.getElementById('blog-author').value      = 'BESITS Team';
    document.getElementById('blog-date').value        = new Date().toISOString().slice(0,10);
    document.getElementById('blog-featured').checked  = false;
    document.getElementById('blog-published').checked  = true;
    document.getElementById('blog-excerpt').value     = '';
    document.getElementById('blog-cover-url').value   = '';
    updateBlogCoverPreview('');
    if (quill) quill.setContents([]);
    document.getElementById('btn-delete-article').style.display = 'none';
  }
}

function updateBlogCoverPreview(url) {
  const wrap = document.getElementById('blog-cover-preview');
  const img  = document.getElementById('blog-cover-img');
  if (url) {
    img.src = url;
    wrap.style.display = '';
  } else {
    wrap.style.display = 'none';
  }
}

// Auto-generate slug from title
document.getElementById('blog-title').addEventListener('input', function() {
  const slugEl = document.getElementById('blog-slug');
  if (!editingPostId) { // Only auto-fill for new posts
    slugEl.value = slugify(this.value);
  }
});

// Cover URL paste
document.getElementById('blog-cover-url').addEventListener('input', function() {
  updateBlogCoverPreview(this.value.trim());
});

// Cover upload
document.getElementById('btn-blog-cover-upload').addEventListener('click', () => {
  if (storageEnabled) return document.getElementById('blog-cover-file').click();
  showToast('Photo upload switches on after setup step 8. Paste an image path or link in the box instead.', false);
  document.getElementById('blog-cover-url').focus();
});
document.getElementById('blog-cover-file').addEventListener('change', async function() {
  const file = this.files[0];
  if (!file) return;
  const btn = document.getElementById('btn-blog-cover-upload');
  btn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Uploading…';
  btn.disabled = true;
  try {
    const path = `blog/${Date.now()}-${file.name.replace(/\s+/g,'-')}`;
    const url = await uploadFile('media', path, file);
    document.getElementById('blog-cover-url').value = url;
    updateBlogCoverPreview(url);
    showToast('Cover image uploaded!');
  } catch(e) {
    showToast('Upload failed: ' + e.message, false);
  }
  btn.innerHTML = '<i class="fas fa-upload"></i> Upload Photo';
  btn.disabled = false;
  this.value = '';
});

document.getElementById('btn-blog-cover-remove').addEventListener('click', () => {
  document.getElementById('blog-cover-url').value = '';
  updateBlogCoverPreview('');
});

// Back to list
document.getElementById('btn-blog-back').addEventListener('click', () => {
  document.getElementById('blog-editor-view').style.display = 'none';
  document.getElementById('blog-list-view').style.display   = '';
  editingPostId = null;
  loadBlogList();
});

// New article
document.getElementById('btn-new-article').addEventListener('click', () => {
  openBlogEditor(null, null);
});

// Save article
document.getElementById('btn-save-article').addEventListener('click', async () => {
  const title = document.getElementById('blog-title').value.trim();
  const slug  = document.getElementById('blog-slug').value.trim();
  if (!title || !slug) { showToast('Title and slug are required.', false); return; }

  const btn = document.getElementById('btn-save-article');
  btn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Saving…';
  btn.disabled = true;

  try {
    const bodyHtml = quill ? quill.root.innerHTML : '';
    const post = {
      title,
      slug,
      excerpt:      document.getElementById('blog-excerpt').value.trim(),
      body_html:    bodyHtml === '<p><br></p>' ? '' : bodyHtml,
      cover_url:    document.getElementById('blog-cover-url').value.trim(),
      category:     document.getElementById('blog-category').value,
      author:       document.getElementById('blog-author').value.trim() || 'BESITS Team',
      published_at: document.getElementById('blog-date').value || new Date().toISOString().slice(0,10),
      is_featured:  document.getElementById('blog-featured').checked,
      is_published: document.getElementById('blog-published').checked,
    };
    if (editingPostId) post.id = editingPostId;

    await upsertBlogPost(post);
    showToast(editingPostId ? 'Article updated!' : 'Article published!');
    document.getElementById('btn-blog-back').click();
  } catch(e) {
    showToast('Save failed: ' + e.message, false);
  }
  btn.innerHTML = '<i class="fas fa-save"></i> Save Article';
  btn.disabled = false;
});

// Delete article
document.getElementById('btn-delete-article').addEventListener('click', async () => {
  if (!editingPostId) return;
  if (!confirm('Permanently delete this article? This cannot be undone.')) return;
  try {
    await deleteBlogPost(editingPostId);
    showToast('Article deleted.');
    document.getElementById('btn-blog-back').click();
  } catch(e) {
    showToast('Delete failed: ' + e.message, false);
  }
});

/* ═══════════════════════════════════════════════════════════════
   GALLERY MANAGEMENT
═══════════════════════════════════════════════════════════════ */
async function loadGalleryPanel() {
  const grid    = document.getElementById('gallery-items-grid');
  const countEl = document.getElementById('gallery-count');
  if (!grid) return;
  grid.innerHTML = '<p style="color:rgba(255,255,255,0.3);font-size:13px;grid-column:1/-1">Loading…</p>';

  try {
    const items = typeof getGalleryItems === 'function' ? await getGalleryItems() : [];
    if (countEl) countEl.textContent = items.length + ' item' + (items.length !== 1 ? 's' : '');

    if (!items.length) {
      grid.innerHTML = `<p style="color:rgba(255,255,255,0.25);font-size:13px;grid-column:1/-1;text-align:center;padding:32px 0">No gallery items yet. Upload photos above to get started.</p>`;
      return;
    }

    grid.innerHTML = items.map(item => {
      if (item.type === 'video') {
        return `<div class="gallery-admin-item" style="background:#0a0a0a">
          <div class="gai-vid-icon"><i class="fas fa-play-circle"></i></div>
          <div class="gai-cat">${esc(item.category || 'video')}</div>
          <button class="gai-del" data-gal-del="${esc(item.id)}" title="Remove"><i class="fas fa-xmark"></i></button>
        </div>`;
      }
      return `<div class="gallery-admin-item">
        <img src="${esc(item.url)}" alt="${esc(item.alt||'')}" loading="lazy" onerror="this.parentElement.style.background='rgba(255,255,255,0.05)'" />
        <div class="gai-cat">${esc(item.category || '')}</div>
        <button class="gai-del" data-gal-del="${esc(item.id)}" title="Remove"><i class="fas fa-xmark"></i></button>
      </div>`;
    }).join('');
  } catch(e) {
    grid.innerHTML = `<p style="color:#ef4444;font-size:13px;grid-column:1/-1">Error: ${esc(e.message)}</p>`;
  }
}

async function deleteGalleryItemAdmin(id) {
  if (!confirm('Remove this item from the gallery?')) return;
  try {
    await deleteGalleryItem(id);
    loadGalleryPanel();
    showToast('Gallery item removed.');
  } catch(e) {
    showToast('Delete failed: ' + e.message, false);
  }
}

document.getElementById('gallery-items-grid').addEventListener('click', e => {
  const btn = e.target.closest('[data-gal-del]');
  if (btn) deleteGalleryItemAdmin(btn.dataset.galDel);
});

/* While Storage is off (setup step 8), "upload" buttons ask for an
   image path or link instead. Returns a cleaned URL, or '' if cancelled. */
function askImageUrl() {
  const raw = prompt('Photo upload switches on after setup step 8.\n\nPaste an image path (e.g. MEDIA/work pics/128416.jpg) or an https:// image link:');
  if (raw === null) return '';
  const url = safeImage(raw);
  if (!url) showToast('That is not a site path or an http(s) link.', false);
  return url;
}

// Upload photos
document.getElementById('btn-gallery-upload').addEventListener('click', async () => {
  if (storageEnabled) return document.getElementById('gallery-file-input').click();
  const url = askImageUrl();
  if (!url) return;
  try {
    const cat = document.getElementById('gallery-upload-cat').value;
    await addGalleryItem({ type: 'image', url, alt: '', category: cat, sort_order: 0 });
    loadGalleryPanel();
    showToast('Photo added to the gallery.');
  } catch (e) {
    showToast('Failed: ' + e.message, false);
  }
});

document.getElementById('gallery-file-input').addEventListener('change', async function() {
  const files = [...this.files];
  if (!files.length) return;
  const cat    = document.getElementById('gallery-upload-cat').value;
  const status = document.getElementById('gallery-upload-status');
  const btn    = document.getElementById('btn-gallery-upload');
  status.style.display = '';
  btn.disabled = true;
  let done = 0;

  for (const file of files) {
    status.textContent = `Uploading ${++done} of ${files.length}…`;
    try {
      const path = `gallery/${Date.now()}-${file.name.replace(/\s+/g,'-')}`;
      const url  = await uploadFile('media', path, file);
      await addGalleryItem({ type: 'image', url, alt: file.name, category: cat, sort_order: 0 });
    } catch(e) {
      showToast('Upload failed: ' + e.message, false);
    }
  }

  status.style.display = 'none';
  btn.disabled = false;
  this.value = '';
  loadGalleryPanel();
  showToast(`${done} photo${done > 1 ? 's' : ''} uploaded!`);
});

// Add video
document.getElementById('btn-add-gallery-video').addEventListener('click', async () => {
  const gid = document.getElementById('gallery-video-id').value.trim();
  const cat = document.getElementById('gallery-video-cat').value;
  if (!gid) { showToast('Please enter a Gumlet video ID.', false); return; }
  try {
    await addGalleryItem({ type: 'video', gumlet_id: gid, category: cat, sort_order: 0 });
    document.getElementById('gallery-video-id').value = '';
    loadGalleryPanel();
    showToast('Video added to gallery!');
  } catch(e) {
    showToast('Failed: ' + e.message, false);
  }
});



/* Relabel upload buttons while Storage is off (setup step 8). */
if (!storageEnabled) {
  const label = (id, html) => { const el = document.getElementById(id); if (el) el.innerHTML = html; };
  label('btn-gallery-upload',    '<i class="fas fa-link"></i> Add Photo (path or link)');
  label('btn-blog-cover-upload', '<i class="fas fa-link"></i> Upload (after setup step 8)');
}
