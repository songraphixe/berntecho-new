/* ================================================================
   BESITS — Projects page
   Shows projects published from the dashboard (Dashboard → Projects).
   Until the first one is published, it shows SAMPLE_PROJECTS: real
   work photos with generic captions. They disappear automatically
   once any real project is live.
   ================================================================ */
(function () {
  'use strict';

  const grid    = document.getElementById('proj-grid');
  const filters = document.getElementById('proj-filters');
  if (!grid) return;

  const CATS = {
    cctv: 'CCTV', fence: 'Electric Fencing', gps: 'GPS Tracking', smart: 'Smart Home',
    solar: 'Solar', it: 'IT / Networking', access: 'Access Control', training: 'Training', other: 'Installations'
  };

  const SAMPLE_PROJECTS = [
    { title: 'Electric Fence Installation',     category: 'fence',    image: 'MEDIA/work pics/128423.jpg', summary: 'Perimeter electric fence fitted along a boundary wall.' },
    { title: 'Vehicle GPS Tracker Fitting',     category: 'gps',      image: 'MEDIA/work pics/128517.jpg', summary: 'Tracker wired into a vehicle for real-time location and alerts.' },
    { title: 'Wall-top Electric Fencing',       category: 'fence',    image: 'MEDIA/work pics/128422.jpg', summary: 'Our team installing fence posts and wiring on a property wall.' },
    { title: 'Live GPS Tracking Setup',         category: 'gps',      image: 'MEDIA/work pics/IMG_20260327_193521_329.jpg', summary: 'Vehicle tracking set up and shown live on the client’s phone app.' },
    { title: 'Equipment Installation & Wiring', category: 'other',    image: 'MEDIA/work pics/128465.jpg', summary: 'Mounting and wiring equipment on site.' },
    { title: 'Technician Training Graduation',  category: 'training', image: 'MEDIA/work pics/128506.jpg', summary: 'Trainees receiving certificates after completing a BESITS programme.' }
  ];

  const esc = s => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;')
    .replace(/>/g, '&gt;').replace(/"/g, '&quot;');

  function safeImage(url) {
    const u = String(url || '').trim();
    if (!u) return '';
    if (/^https?:\/\//i.test(u)) return u;
    if (/^[a-z][a-z0-9+.-]*:/i.test(u) || u.startsWith('//')) return '';
    return u.replace(/^\/+/, '');
  }

  function card(p) {
    const img  = safeImage(p.image);
    const meta = [p.location, p.date].filter(Boolean).map(esc).join(' · ');
    return `
      <article class="proj-card reveal visible" data-cat="${esc(p.category || 'other')}">
        ${img ? `<div class="proj-card-img"><img src="${esc(img)}" alt="${esc(p.title)}" loading="lazy" /></div>` : ''}
        <div class="proj-card-body">
          <span class="proj-card-cat">${esc(CATS[p.category] || CATS.other)}</span>
          <h3>${esc(p.title)}</h3>
          ${meta ? `<div class="proj-card-meta"><i class="fas fa-location-dot"></i> ${meta}</div>` : ''}
          ${p.summary ? `<p>${esc(p.summary)}</p>` : ''}
        </div>
      </article>`;
  }

  function render(list) {
    grid.innerHTML = list.map(card).join('');
    const cats = [...new Set(list.map(p => p.category || 'other'))];
    if (cats.length < 2) { filters.innerHTML = ''; return; }
    filters.innerHTML = ['all', ...cats].map(c =>
      `<button class="proj-filter${c === 'all' ? ' active' : ''}" data-f="${esc(c)}">${c === 'all' ? 'All' : esc(CATS[c] || CATS.other)}</button>`
    ).join('');
  }

  filters?.addEventListener('click', e => {
    const btn = e.target.closest('[data-f]');
    if (!btn) return;
    filters.querySelectorAll('.proj-filter').forEach(b => b.classList.toggle('active', b === btn));
    grid.querySelectorAll('.proj-card').forEach(c => {
      c.style.display = (btn.dataset.f === 'all' || c.dataset.cat === btn.dataset.f) ? '' : 'none';
    });
  });

  function getDb() {
    return new Promise((resolve, reject) => {
      if (window.BESITS_DB) return resolve(window.BESITS_DB);
      const t = setTimeout(() => reject(new Error('timeout')), 8000);
      window.addEventListener('besits:db-ready', () => { clearTimeout(t); resolve(window.BESITS_DB); }, { once: true });
    });
  }

  render(SAMPLE_PROJECTS); // shown at once; replaced if real projects exist
  getDb()
    .then(db => (db.isConfigured ? db.loadPublishedProjects() : []))
    .then(list => { if (list.length) render(list); })
    .catch(err => console.warn('Projects not loaded, showing samples:', err.message));
})();
