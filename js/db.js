/* ================================================================
   BESITS — Public Firebase data layer (ES module)
   ----------------------------------------------------------------
   Loaded on every public page. Exposes window.BESITS_DB and fires
   a 'besits:db-ready' event so classic scripts (main.js) can use it.
   Visitors can only CREATE form entries and READ site content /
   published projects — see firestore.rules.
   ================================================================ */

import { FIREBASE_CONFIG } from './firebase-config.js';
import { initializeApp } from 'https://www.gstatic.com/firebasejs/12.6.0/firebase-app.js';
import {
  getFirestore, collection, addDoc, doc, setDoc, getDoc, getDocs,
  query, where, orderBy, limit, serverTimestamp
} from 'https://www.gstatic.com/firebasejs/12.6.0/firebase-firestore.js';

export const isConfigured = !String(FIREBASE_CONFIG.apiKey).startsWith('REPLACE');

export const app = isConfigured ? initializeApp(FIREBASE_CONFIG) : null;
export const db  = app ? getFirestore(app) : null;

function ready() {
  if (!db) throw new Error('Our form is temporarily unavailable. Please call or WhatsApp us.');
  return db;
}

const clip = (v, max) => {
  const s = (v ?? '').toString().trim();
  return s ? s.slice(0, max) : null;
};

/* ── Forms ───────────────────────────────────────────────────── */
export async function submitContactForm(data) {
  await addDoc(collection(ready(), 'contactSubmissions'), {
    name:      clip(data.name, 120),
    phone:     clip(data.phone, 40),
    email:     clip(data.email, 200)?.toLowerCase() ?? null,
    subject:   clip(data.subject, 200),
    message:   clip(data.message, 5000),
    status:    'new',
    createdAt: serverTimestamp()
  });
}

export async function submitTrainingForm(data) {
  await addDoc(collection(ready(), 'trainingRegistrations'), {
    name:          clip(data.name, 120),
    phone:         clip(data.phone, 40),
    email:         clip(data.email, 200)?.toLowerCase() ?? null,
    program:       clip(data.program, 60),
    preferredDate: clip(data.date, 20),
    message:       clip(data.message, 5000),
    status:        'pending',
    createdAt:     serverTimestamp()
  });
}

/* Newsletter: the document id is the email, so a repeat signup is an
   update, which the rules refuse to visitors. That means "already
   subscribed", so it is reported as success. */
export async function subscribeNewsletter(email) {
  const e = clip(email, 200)?.toLowerCase();
  if (!e) throw new Error('Please enter your email.');
  try {
    await setDoc(doc(ready(), 'newsletter', e), {
      email: e, status: 'subscribed', createdAt: serverTimestamp()
    });
  } catch (err) {
    if (err?.code === 'permission-denied') return; // already on the list
    throw err;
  }
}

/* ── Site content (edited in the admin dashboard) ────────────── */
export async function loadSiteContent() {
  const snap = await getDoc(doc(ready(), 'siteContent', 'main'));
  if (!snap.exists()) return null;
  const { updatedAt, ...content } = snap.data();
  return content;
}

/* ── Projects / portfolio ────────────────────────────────────── */
export async function loadPublishedProjects() {
  const q = query(
    collection(ready(), 'projects'),
    where('published', '==', true),
    orderBy('order', 'asc')
  );
  const snap = await getDocs(q);
  return snap.docs.map(d => ({ id: d.id, ...d.data() }));
}

/* ── Shop products, blog posts, gallery items ─────────────────
   Edited in the admin dashboard. Field names (is_published,
   sort_order, cover_url…) match what shop.html, blog.html,
   article.html and gallery.js already expect. */
const rows = snap => snap.docs.map(d => ({ id: d.id, ...d.data() }));

export async function getProducts() {
  return rows(await getDocs(query(collection(ready(), 'products'),
    where('is_published', '==', true), orderBy('sort_order', 'asc'))));
}

export async function getBlogPosts() {
  return rows(await getDocs(query(collection(ready(), 'blogPosts'),
    where('is_published', '==', true), orderBy('published_at', 'desc'))));
}

export async function getBlogPost(slug) {
  const snap = await getDocs(query(collection(ready(), 'blogPosts'),
    where('slug', '==', String(slug)), where('is_published', '==', true), limit(1)));
  return snap.empty ? null : rows(snap)[0];
}

export async function getGalleryItems() {
  return rows(await getDocs(query(collection(ready(), 'galleryItems'), orderBy('sort_order', 'asc'))));
}

/* ── Bridge for classic (non-module) scripts ─────────────────── */
window.BESITS_DB = {
  isConfigured,
  submitContactForm,
  submitTrainingForm,
  subscribeNewsletter,
  loadSiteContent,
  loadPublishedProjects,
  getProducts,
  getBlogPosts,
  getBlogPost,
  getGalleryItems
};
// shop.html, blog.html, article.html and gallery.js call these by name.
Object.assign(window, { getProducts, getBlogPosts, getBlogPost, getGalleryItems });
window.dispatchEvent(new Event('besits:db-ready'));
