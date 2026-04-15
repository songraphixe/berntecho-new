/* ================================================================
   BESITS Admin Dashboard JS
   ================================================================ */

'use strict';

/* ── Default Content ─────────────────────────────────────────── */
const DEFAULT_CONTENT = {
  hero: {
    badge:     "Ghana's #1 Security Company",
    h1:        'We Secure & Power',
    h3:        'Across Ghana.',
    sub:       'BESITS delivers professional CCTV installation, electric fencing, GPS tracking, smart home automation, solar solutions, and IT services — all under one roof.',
    words:     ['Homes', 'Businesses', 'Communities', 'Your Future'],
    cta1Text:  'Explore Services',
    cta1Href:  'services.html',
    cta2Text:  'Get a Free Quote',
    cta2Href:  'contact.html'
  },
  about: {
    tag:         'About BESITS',
    headline:    'Securing Ghana Since 2017',
    desc:        'Berntecho Electronic Security & IT Solutions (BESITS) was founded in Afienya, Ghana with a singular mission: to make professional-grade security and IT solutions accessible to homes, businesses, and communities across the country.',
    year:        '2017',
    badgeLabel:  'Founded in Ghana',
    mission:     'To provide reliable, affordable, and professional electronic security and IT solutions that protect lives and assets across Ghana.',
    vision:      'To be Ghana\'s most trusted technology partner for security, smart automation, and IT services.'
  },
  services: [
    { name: 'CCTV Installation',        desc: 'HD IP camera systems with remote viewing, night vision, and cloud storage.' },
    { name: 'Electric Fencing',          desc: 'High-voltage perimeter protection for residential and commercial properties.' },
    { name: 'GPS Tracking',             desc: 'Real-time vehicle and asset tracking with mobile app alerts.' },
    { name: 'Smart Home Automation',    desc: 'Intelligent lighting, climate, and security control from your phone.' },
    { name: 'Gate Automation',          desc: 'Motorised sliding and swing gates with remote and proximity access.' },
    { name: 'Solar Installation',       desc: 'Off-grid and hybrid solar systems designed for Ghana\'s climate.' },
    { name: 'Access Control',           desc: 'Biometric and card-based entry systems for offices and gated properties.' },
    { name: 'POS Systems',              desc: 'Point-of-sale hardware and software setup for retail and hospitality.' },
    { name: 'Intruder Detection',       desc: 'Motion sensors, glass-break detectors, and siren alert systems.' },
    { name: 'Electrical Wiring',        desc: 'Professional internal wiring, DB boards, and load balancing.' },
    { name: 'General IT Services',      desc: 'Networking, computer repairs, software setup, and tech support.' }
  ],
  products: [
    { name: 'CCTV 4-Camera HD Kit',    price: 'GHS 1,200', category: 'cctv',    desc: '4x 2MP IP cameras, DVR, cables, power supply. Night vision. Remote viewing.' },
    { name: 'CCTV 8-Camera Pro Kit',   price: 'GHS 2,100', category: 'cctv',    desc: '8x 4MP cameras, 8-ch NVR, 2TB HDD. Suitable for large premises.' },
    { name: 'GPS Fleet Tracker',       price: 'GHS 350',   category: 'gps',     desc: 'Real-time tracking with ignition cut-off. Supports iOS & Android.' },
    { name: 'GPS Asset Tracker',       price: 'GHS 180',   category: 'gps',     desc: 'Compact waterproof tracker. 30-day battery. Magnetic mount.' },
    { name: 'Electric Fence Kit 100m', price: 'GHS 950',   category: 'fence',   desc: 'Energiser, 100m barbed wire, insulators, siren, warning signs included.' },
    { name: 'Solar Inverter 2KVA',     price: 'GHS 1,400', category: 'solar',   desc: 'Pure sine wave inverter with built-in MPPT charger. 24V system.' },
    { name: 'Smart Door Lock',         price: 'GHS 520',   category: 'smart',   desc: 'Fingerprint + PIN + card + key. Anti-tamper alarm. Remote unlock via app.' },
    { name: 'Network Switch 24-Port',  price: 'GHS 480',   category: 'it',      desc: 'Managed Gigabit switch for SME networks. Rack-mountable. PoE ready.' },
    { name: 'Wireless Access Point',   price: 'GHS 260',   category: 'it',      desc: 'Dual-band AC1200 ceiling mount AP. PoE powered. Easy cloud management.' }
  ],
  training: {
    t1: { duration: '3 Days', fee: 'GHS 500', desc: 'Hands-on GPS tracker installation, configuration, and platform management. Covers vehicle fitting, SIM setup, and live tracking dashboards.' },
    t2: { duration: '5 Days', fee: 'GHS 600', desc: 'Full electric fence design, installation, and maintenance course. Covers energisers, earth staking, wiring, alarming, and safety standards.' }
  },
  faq: [
    { q: 'What services does BESITS offer?',              a: 'BESITS offers CCTV installation, electric fencing, GPS tracking, smart home automation, gate automation, solar systems, access control, POS systems, intruder detection, electrical wiring, and general IT services — plus certified training programs.' },
    { q: 'Where are you located?',                        a: 'We are based in Afienya, Greater Accra Region, Ghana. We serve clients across Accra and surrounding areas. For large projects, we can travel further — contact us to discuss.' },
    { q: 'What are your business hours?',                 a: 'Monday to Friday: 8:00 AM – 6:00 PM. Saturday: 9:00 AM – 3:00 PM. Closed on Sundays. For urgent matters, reach us via WhatsApp at +233 243 543 893.' },
    { q: 'Do you provide installation after purchase?',   a: 'Yes. All products come with optional professional installation by our certified technicians. We configure, test, and demonstrate everything before leaving your premises.' },
    { q: 'Do you offer support after installation?',      a: 'Yes, we provide after-sales support including remote troubleshooting, on-site repairs, software updates, and system health checks.' },
    { q: 'How long does a typical installation take?',    a: 'A 4-camera CCTV setup typically takes 4–6 hours. Electric fence installations or larger commercial systems may require 1–2 days.' },
    { q: 'Do you sell security equipment directly?',      a: 'Yes. We sell CCTV kits, GPS trackers, electric fence components, access control devices, solar accessories, and IT accessories. Visit our Shop page.' },
    { q: 'Can I get a product demonstration before buying?', a: 'Absolutely. Visit our Afienya office for a hands-on demo. Call ahead to arrange a convenient time.' },
    { q: 'How do I register for training?',               a: 'Visit our Training page and fill out the registration form. You can also call +233 243 543 893 or email support@berntecho.com.' },
    { q: 'Is a certificate issued after training?',       a: 'Yes. Upon successful completion of any BESITS training program, participants receive a certificate of completion demonstrating their practical skills.' },
    { q: 'Do I need prior experience to join?',           a: 'No prior experience required. A basic interest in electronics or IT is helpful but not mandatory. Our trainers start from fundamentals.' }
  ],
  contact: {
    phone:    '+233 243 543 893',
    email:    'support@berntecho.com',
    address:  'Afienya, Greater Accra, Ghana',
    hoursWk:  '8:00 AM – 6:00 PM',
    hoursSat: '9:00 AM – 3:00 PM'
  },
  social: {
    facebook:  'https://web.facebook.com/Berntechco/',
    instagram: '#',
    whatsapp:  '233243543893',
    linkedin:  '#'
  }
};

/* ── Storage helpers ─────────────────────────────────────────── */
function getContent() {
  try {
    const raw = localStorage.getItem('besits_content');
    return raw ? JSON.parse(raw) : DEFAULT_CONTENT;
  } catch (e) {
    return DEFAULT_CONTENT;
  }
}

function saveContent(data) {
  localStorage.setItem('besits_content', JSON.stringify(data));
}

function getAdminPwd() {
  return localStorage.getItem('besits_admin_pwd') || 'besits2024';
}

/* ── DOM refs ────────────────────────────────────────────────── */
const loginScreen  = document.getElementById('login-screen');
const app          = document.getElementById('app');
const loginPass    = document.getElementById('login-pass');
const loginBtn     = document.getElementById('login-btn');
const loginError   = document.getElementById('login-error');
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

/* ── Login ───────────────────────────────────────────────────── */
async function attemptLogin() {
  const val = loginPass.value.trim();
  if (val === getAdminPwd()) {
    loginError.classList.remove('show');
    loginScreen.style.display = 'none';
    app.classList.add('show');
    loginPass.value = '';
    // Merge cloud content before loading fields (cache busted on publish)
    try {
      if (typeof loadContentFromCloud === 'function') {
        const cloud = await loadContentFromCloud();
        if (cloud) {
          localStorage.setItem('besits_content', JSON.stringify(cloud));
          localStorage.setItem('besits_content_ts', String(Date.now()));
        }
      }
    } catch (_) {}
    loadAllFields();
    loadDashStats();
    // Pre-load submissions so the panel is ready immediately
    loadSubmissionsPanel();
  } else {
    loginError.classList.add('show');
    loginPass.select();
  }
}

loginBtn.addEventListener('click', attemptLogin);
loginPass.addEventListener('keydown', e => { if (e.key === 'Enter') attemptLogin(); });

/* ── Logout ──────────────────────────────────────────────────── */
btnLogout.addEventListener('click', () => {
  app.classList.remove('show');
  loginScreen.style.display = '';
  loginPass.value = '';
  loginError.classList.remove('show');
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

// ── Products — Supabase-backed ──────────────────────────────────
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
            <i class="fas fa-upload"></i> Upload Image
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
      const fi = container.querySelector(`[data-upload-file="${btn.dataset.uploadProd}"]`);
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

  // Products — load from Supabase; fall back to site_content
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
  saveContent(data);
  updateDashStat();

  btnPublish.classList.add('saving');
  btnPublish.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Saving…';
  btnPublish.disabled = true;

  try {
    const saves = [
      typeof saveContentToCloud === 'function' ? saveContentToCloud(data) : Promise.resolve()
    ];
    // Also save products to Supabase products table
    if (typeof upsertProducts === 'function') {
      saves.push(saveProducts().catch(e => console.warn('Products save:', e)));
    }
    await Promise.all(saves);
    btnPublish.innerHTML = '<i class="fas fa-circle-check"></i> Published!';
    showToast('Changes saved and synced to cloud!');
  } catch (err) {
    console.error('Cloud save error:', err);
    btnPublish.innerHTML = '<i class="fas fa-circle-check"></i> Saved locally';
    showToast('Saved locally (cloud sync failed)', false);
  }

  setTimeout(() => {
    btnPublish.classList.remove('saving');
    btnPublish.innerHTML = '<i class="fas fa-upload"></i> Save &amp; Publish';
    btnPublish.disabled = false;
  }, 2500);
});

/* ── Password change ─────────────────────────────────────────── */
document.getElementById('btn-change-pwd').addEventListener('click', () => {
  const current = document.getElementById('pwd-current').value;
  const next    = document.getElementById('pwd-new').value;
  const confirm = document.getElementById('pwd-confirm').value;
  const msg     = document.getElementById('pwd-msg');

  if (current !== getAdminPwd()) {
    msg.textContent = 'Incorrect current password.';
    msg.style.color = 'var(--danger)';
    return;
  }
  if (next.length < 6) {
    msg.textContent = 'New password must be at least 6 characters.';
    msg.style.color = 'var(--danger)';
    return;
  }
  if (next !== confirm) {
    msg.textContent = 'Passwords do not match.';
    msg.style.color = 'var(--danger)';
    return;
  }
  localStorage.setItem('besits_admin_pwd', next);
  document.getElementById('pwd-current').value = '';
  document.getElementById('pwd-new').value = '';
  document.getElementById('pwd-confirm').value = '';
  msg.textContent = 'Password updated successfully.';
  msg.style.color = 'var(--success)';
  showToast('Password updated!');
  setTimeout(() => { msg.textContent = ''; }, 4000);
});

/* ── Reset to defaults ───────────────────────────────────────── */
document.getElementById('btn-reset').addEventListener('click', async () => {
  if (!confirm('Reset all site content to defaults? This cannot be undone.')) return;
  localStorage.removeItem('besits_content');
  try {
    if (typeof saveContentToCloud === 'function') {
      await saveContentToCloud(DEFAULT_CONTENT);
    }
  } catch (_) {}
  loadAllFields();
  showToast('Content reset to defaults.');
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
  return (str || '').replace(/&/g,'&amp;').replace(/"/g,'&quot;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
}

/* ── Dashboard live stats (submissions count) ─────────────────── */
async function loadDashStats() {
  const banner = document.getElementById('db-setup-banner');
  try {
    const [contacts, trainings, newsletters] = await Promise.all([
      typeof getContactSubmissions    === 'function' ? getContactSubmissions()    : [],
      typeof getTrainingRegistrations === 'function' ? getTrainingRegistrations() : [],
      typeof getNewsletterSignups     === 'function' ? getNewsletterSignups()     : []
    ]);
    if (banner) banner.style.display = 'none';
    const newMsgs = contacts.filter(r => r.status === 'new').length;
    const el    = document.getElementById('stat-submissions');
    const elNl  = document.getElementById('stat-newsletter');
    const elNew = document.getElementById('stat-new-msgs');
    if (el)    el.textContent    = contacts.length + trainings.length;
    if (elNl)  elNl.textContent  = newsletters.length;
    if (elNew) elNew.textContent = newMsgs || '0';
  } catch (err) {
    console.warn('[Admin] Stats load failed:', err.message);
    // Show setup banner only for schema errors; for lock/network errors show dashes
    if (banner && err.message && (err.message.includes('schema') || err.message.includes('relation'))) {
      banner.style.display = 'block';
    }
    ['stat-submissions','stat-newsletter','stat-new-msgs'].forEach(id => {
      const el = document.getElementById(id);
      if (el && el.textContent === '—') el.textContent = '?';
    });
  }
}

/* ── Submissions Panel ───────────────────────────────────────── */
let subsTab = 'contact';

function fmtDate(iso) {
  if (!iso) return '—';
  const d = new Date(iso);
  return d.toLocaleDateString('en-GB', { day:'2-digit', month:'short', year:'numeric' }) +
    ' ' + d.toLocaleTimeString('en-GB', { hour:'2-digit', minute:'2-digit' });
}

function statusBadge(s) {
  const map = {
    new:'#e8591a', read:'#3b82f6', replied:'#10b981',
    pending:'#f59e0b', confirmed:'#3b82f6', completed:'#10b981',
    subscribed:'#10b981', unsubscribed:'#6b7280'
  };
  return `<span style="background:${map[s]||'#666'};color:#fff;padding:2px 10px;border-radius:20px;font-size:11px;font-weight:600;text-transform:uppercase">${s}</span>`;
}

async function loadSubmissionsPanel() {
  const wrap = document.getElementById('subs-content');
  if (!wrap) return;
  wrap.innerHTML = '<p style="color:rgba(255,255,255,0.4);padding:24px">Loading…</p>';

  try {
    let rows = [];
    let html = '';

    if (subsTab === 'contact') {
      rows = typeof getContactSubmissions === 'function' ? await getContactSubmissions() : [];
      html = `<table class="subs-table">
        <thead><tr><th>Date</th><th>Name</th><th>Email</th><th>Phone</th><th>Subject</th><th>Message</th><th>Status</th><th>Actions</th></tr></thead>
        <tbody>${rows.length ? rows.map(r => `
          <tr id="row-${r.id}">
            <td style="white-space:nowrap">${fmtDate(r.created_at)}</td>
            <td>${esc(r.name)}</td>
            <td><a href="mailto:${esc(r.email)}" style="color:var(--orange)">${esc(r.email)}</a></td>
            <td>${esc(r.phone||'—')}</td>
            <td>${esc(r.subject||'—')}</td>
            <td style="max-width:220px;white-space:pre-wrap;word-break:break-word">${esc(r.message)}</td>
            <td>${statusBadge(r.status)}</td>
            <td style="white-space:nowrap">
              ${r.status==='new'?`<button class="subs-btn" onclick="subsMark('contact_submissions','${r.id}','read')">Mark Read</button>`:''}
              ${r.status!=='replied'?`<button class="subs-btn" onclick="subsMark('contact_submissions','${r.id}','replied')">Replied</button>`:''}
              <button class="subs-btn subs-del" onclick="subsDel('contact_submissions','${r.id}')">Delete</button>
            </td>
          </tr>`).join('') : '<tr><td colspan="8" style="text-align:center;color:rgba(255,255,255,0.3);padding:32px">No messages yet.</td></tr>'}</tbody>
      </table>`;

    } else if (subsTab === 'training') {
      rows = typeof getTrainingRegistrations === 'function' ? await getTrainingRegistrations() : [];
      html = `<table class="subs-table">
        <thead><tr><th>Date</th><th>Name</th><th>Email</th><th>Phone</th><th>Program</th><th>Pref. Date</th><th>Message</th><th>Status</th><th>Actions</th></tr></thead>
        <tbody>${rows.length ? rows.map(r => `
          <tr id="row-${r.id}">
            <td style="white-space:nowrap">${fmtDate(r.created_at)}</td>
            <td>${esc(r.name)}</td>
            <td><a href="mailto:${esc(r.email)}" style="color:var(--orange)">${esc(r.email)}</a></td>
            <td>${esc(r.phone||'—')}</td>
            <td><strong>${r.program==='gps'?'GPS Tracking':'Electric Fencing'}</strong></td>
            <td>${r.preferred_date||'—'}</td>
            <td style="max-width:160px;white-space:pre-wrap;word-break:break-word">${esc(r.message||'—')}</td>
            <td>${statusBadge(r.status)}</td>
            <td style="white-space:nowrap">
              ${r.status==='pending'?`<button class="subs-btn" onclick="subsMark('training_registrations','${r.id}','confirmed')">Confirm</button>`:''}
              ${r.status==='confirmed'?`<button class="subs-btn" onclick="subsMark('training_registrations','${r.id}','completed')">Complete</button>`:''}
              <button class="subs-btn subs-del" onclick="subsDel('training_registrations','${r.id}')">Delete</button>
            </td>
          </tr>`).join('') : '<tr><td colspan="9" style="text-align:center;color:rgba(255,255,255,0.3);padding:32px">No registrations yet.</td></tr>'}</tbody>
      </table>`;

    } else {
      rows = typeof getNewsletterSignups === 'function' ? await getNewsletterSignups() : [];
      html = `<table class="subs-table">
        <thead><tr><th>Date</th><th>Email</th><th>Status</th><th>Actions</th></tr></thead>
        <tbody>${rows.length ? rows.map(r => `
          <tr id="row-${r.id}">
            <td style="white-space:nowrap">${fmtDate(r.created_at)}</td>
            <td>${esc(r.email)}</td>
            <td>${statusBadge(r.status)}</td>
            <td><button class="subs-btn subs-del" onclick="subsDel('newsletter_signups','${r.id}')">Remove</button></td>
          </tr>`).join('') : '<tr><td colspan="4" style="text-align:center;color:rgba(255,255,255,0.3);padding:32px">No subscribers yet.</td></tr>'}</tbody>
      </table>`;
    }

    wrap.innerHTML = html;
  } catch (err) {
    wrap.innerHTML = `<p style="color:#ef4444;padding:24px">Error loading submissions: ${err.message}</p>`;
  }
}

async function subsMark(table, id, status) {
  try {
    await markStatus(table, id, status);
    loadSubmissionsPanel();
    loadDashStats();
  } catch (err) { alert('Update failed: ' + err.message); }
}

async function subsDel(table, id) {
  if (!confirm('Delete this record permanently?')) return;
  try {
    await deleteRecord(table, id);
    const row = document.getElementById('row-' + id);
    if (row) row.remove();
    loadDashStats();
  } catch (err) { alert('Delete failed: ' + err.message); }
}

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
    if (id === 'dashboard')   loadDashStats();
    if (id === 'blog')        loadBlogList();
    if (id === 'gallery')     loadGalleryPanel();
    if (id === 'products')    loadAdminProducts();
  });
});

/* ═══════════════════════════════════════════════════════════════
   PRODUCTS — Supabase-backed loading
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
      <div class="blog-post-item" data-edit-post="${p.id}">
        ${p.cover_url ? `<img class="bpi-cover" src="${esc(p.cover_url)}" alt="" onerror="this.style.display='none'" />` : `<div class="bpi-cover" style="background:rgba(255,255,255,0.05);display:flex;align-items:center;justify-content:center"><i class="fas fa-image" style="color:rgba(255,255,255,0.2)"></i></div>`}
        <div style="flex:1;min-width:0">
          <div class="bpi-title">
            ${esc(p.title)}
            ${!p.is_published ? '<span class="bpi-draft">DRAFT</span>' : ''}
            ${p.is_featured   ? '<span class="bpi-feat"><i class="fas fa-star" style="font-size:9px"></i> Featured</span>' : ''}
          </div>
          <div class="bpi-meta">
            <span><i class="fas fa-tag" style="color:#D05215;margin-right:4px"></i>${CAT_LABELS_BLOG[p.category] || p.category}</span>
            &nbsp;·&nbsp;
            <span><i class="far fa-calendar" style="color:#D05215;margin-right:4px"></i>${p.published_at || '—'}</span>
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
    listEl.innerHTML = `<p style="color:#ef4444;padding:16px 0">Error loading articles: ${e.message}</p>`;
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
    // Load body HTML (requires full post data — fetch if needed)
    loadBlogPostBody(postId);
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

async function loadBlogPostBody(postId) {
  try {
    const slug = document.getElementById('blog-slug').value;
    if (!slug) { if (quill) quill.setContents([]); return; }
    // We need the full post with body — getBlogPost requires slug
    const post = typeof getBlogPost === 'function' ? await getBlogPost(slug) : null;
    if (post && quill) {
      quill.clipboard.dangerouslyPasteHTML(post.body_html || '');
    }
  } catch(e) { console.warn('Body load:', e); }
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
  document.getElementById('blog-cover-file').click();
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
          <div class="gai-cat">${item.category || 'video'}</div>
          <button class="gai-del" onclick="deleteGalleryItemAdmin('${item.id}')" title="Remove"><i class="fas fa-xmark"></i></button>
        </div>`;
      }
      return `<div class="gallery-admin-item">
        <img src="${esc(item.url)}" alt="${esc(item.alt||'')}" loading="lazy" onerror="this.parentElement.style.background='rgba(255,255,255,0.05)'" />
        <div class="gai-cat">${item.category || ''}</div>
        <button class="gai-del" onclick="deleteGalleryItemAdmin('${item.id}')" title="Remove"><i class="fas fa-xmark"></i></button>
      </div>`;
    }).join('');
  } catch(e) {
    grid.innerHTML = `<p style="color:#ef4444;font-size:13px;grid-column:1/-1">Error: ${e.message}</p>`;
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

// Upload photos
document.getElementById('btn-gallery-upload').addEventListener('click', () => {
  document.getElementById('gallery-file-input').click();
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

/* ── Auto-draft: save to localStorage on any field change ─────── */
(function initAutoDraft() {
  let draftTimer = null;
  document.getElementById('app').addEventListener('input', () => {
    clearTimeout(draftTimer);
    draftTimer = setTimeout(() => {
      try {
        saveContent(collectContent());
      } catch (_) {}
    }, 800);
  });
})();

/* ── Invalidate content cache on publish so next page load re-fetches ─ */
const _origPublish = btnPublish.onclick;
btnPublish.addEventListener('click', () => {
  localStorage.removeItem('besits_content_ts');
});
