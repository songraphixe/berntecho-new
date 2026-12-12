/* ================================================================
   BESITS — Admin Firebase API (ES module, admin.html only)
   ----------------------------------------------------------------
   Real authentication via Firebase Auth. An account can use the
   dashboard only if a document admins/{uid} exists in Firestore;
   the same check is enforced server-side in firestore.rules.
   ================================================================ */

import { app, db, isConfigured } from './db.js';
import { STORAGE_ENABLED } from './firebase-config.js';
import {
  collection, doc, getDoc, getDocs, setDoc, addDoc, updateDoc, deleteDoc,
  query, orderBy, where, serverTimestamp, writeBatch
} from 'https://www.gstatic.com/firebasejs/12.6.0/firebase-firestore.js';
import {
  getAuth, signInWithEmailAndPassword, signOut, onAuthStateChanged,
  sendPasswordResetEmail, updatePassword, reauthenticateWithCredential,
  EmailAuthProvider, setPersistence, browserLocalPersistence, browserSessionPersistence
} from 'https://www.gstatic.com/firebasejs/12.6.0/firebase-auth.js';

export { isConfigured };
export const storageEnabled = STORAGE_ENABLED;
export { loadSiteContent } from './db.js';

const auth = app ? getAuth(app) : null;

function need(x) {
  if (!x) throw new Error('Firebase is not configured yet — see docs/FIREBASE_SETUP.md.');
  return x;
}

/* ── Auth ────────────────────────────────────────────────────── */
const AUTH_MESSAGES = {
  'auth/invalid-credential':     'Wrong email or password.',
  'auth/invalid-email':          'That email address is not valid.',
  'auth/user-disabled':          'This account has been disabled.',
  'auth/too-many-requests':      'Too many attempts. Wait a few minutes or reset your password.',
  'auth/network-request-failed': 'No connection. Check your internet and try again.',
  'auth/missing-password':       'Enter your password.',
  'auth/weak-password':          'Password must be at least 8 characters.',
  'auth/requires-recent-login':  'Please sign out and sign in again, then retry.'
};
export function authMessage(err) {
  return AUTH_MESSAGES[err?.code] || err?.message || 'Something went wrong.';
}

export async function signIn(email, password, remember) {
  const a = need(auth);
  await setPersistence(a, remember ? browserLocalPersistence : browserSessionPersistence);
  await signInWithEmailAndPassword(a, email.trim(), password);
}

export function signOutAdmin() {
  return auth ? signOut(auth) : Promise.resolve();
}

export function resetPassword(email) {
  return sendPasswordResetEmail(need(auth), email.trim());
}

export async function changePassword(currentPassword, newPassword) {
  const user = need(auth).currentUser;
  if (!user) throw new Error('Not signed in.');
  const cred = EmailAuthProvider.credential(user.email, currentPassword);
  await reauthenticateWithCredential(user, cred);
  await updatePassword(user, newPassword);
}

/* Calls back with { user, isAdmin } on every auth change. */
export function watchAuth(cb) {
  if (!auth) { cb({ user: null, isAdmin: false }); return () => {}; }
  return onAuthStateChanged(auth, async user => {
    if (!user) return cb({ user: null, isAdmin: false });
    let isAdmin = false;
    try {
      isAdmin = (await getDoc(doc(db, 'admins', user.uid))).exists();
    } catch (_) { isAdmin = false; }
    cb({ user, isAdmin });
  });
}

/* ── Site content ────────────────────────────────────────────── */
export async function saveSiteContent(content) {
  await setDoc(doc(need(db), 'siteContent', 'main'), {
    ...content,
    updatedAt: serverTimestamp()
  });
}

/* ── Submissions ─────────────────────────────────────────────── */
export const COLLECTIONS = {
  contact:    'contactSubmissions',
  training:   'trainingRegistrations',
  newsletter: 'newsletter'
};

function toRow(d) {
  const data = d.data();
  return { id: d.id, ...data, createdAt: data.createdAt?.toDate?.() ?? null };
}

export async function listCollection(name) {
  const snap = await getDocs(query(collection(need(db), name), orderBy('createdAt', 'desc')));
  return snap.docs.map(toRow);
}

export function setStatus(name, id, status) {
  return updateDoc(doc(need(db), name, id), { status });
}

export function deleteRecord(name, id) {
  return deleteDoc(doc(need(db), name, id));
}

/* ── Projects ────────────────────────────────────────────────── */
export async function listProjects() {
  const snap = await getDocs(query(collection(need(db), 'projects'), orderBy('order', 'asc')));
  return snap.docs.map(d => ({ id: d.id, ...d.data() }));
}

export async function saveProject(project) {
  const { id, ...data } = project;
  data.updatedAt = serverTimestamp();
  if (id) {
    await setDoc(doc(need(db), 'projects', id), data, { merge: true });
    return id;
  }
  data.createdAt = serverTimestamp();
  const created = await addDoc(collection(need(db), 'projects'), data);
  return created.id;
}

export function deleteProject(id) {
  return deleteDoc(doc(need(db), 'projects', id));
}

/* ── Project photos (Cloud Storage) ──────────────────────────
   Off until setup step 8 (Blaze plan). The SDK is loaded only when
   enabled, so nothing is fetched while it is off. */
const STORAGE_OFF_MSG = 'Photo uploads switch on after billing is enabled (setup step 8). Paste an image path or URL for now.';

async function storageSdk() {
  if (!STORAGE_ENABLED) throw new Error(STORAGE_OFF_MSG);
  const sdk = await import('https://www.gstatic.com/firebasejs/12.6.0/firebase-storage.js');
  return { ...sdk, storage: sdk.getStorage(need(app)) };
}

/* Uploads an image to <folder>/ and returns its public URL.
   Folders allowed by storage.rules: projects, products, blog, gallery. */
async function uploadImage(folder, file) {
  const { storage, ref, uploadBytes, getDownloadURL } = await storageSdk();
  if (!/^image\//.test(file.type)) throw new Error('Only image files can be uploaded.');
  if (file.size > 8 * 1024 * 1024) throw new Error('Images must be under 8 MB.');
  const safe = file.name.toLowerCase().replace(/[^a-z0-9.]+/g, '-');
  const r = ref(storage, `${folder}/${Date.now()}-${safe}`);
  await uploadBytes(r, file, { contentType: file.type, cacheControl: 'public, max-age=31536000' });
  return getDownloadURL(r);
}

export function uploadProjectImage(file) {
  return uploadImage('projects', file);
}

/* Same signature as the old Supabase helper: uploadFile(bucket, path, file).
   The bucket is ignored; the first folder of the path picks the folder. */
export function uploadFile(_bucket, path, file) {
  const folder = String(path || '').split('/')[0];
  return uploadImage(['products', 'blog', 'gallery'].includes(folder) ? folder : 'gallery', file);
}

/* Deletes an uploaded photo. Local MEDIA/ paths and other URLs are left alone. */
export async function deleteProjectImage(url) {
  if (!STORAGE_ENABLED || !/^https:\/\/firebasestorage\.googleapis\.com\//.test(url || '')) return;
  try {
    const { storage, ref, deleteObject } = await storageSdk();
    await deleteObject(ref(storage, url));
  } catch (_) { /* already gone */ }
}

/* ── Shop products (collection: products, doc id = product id) ─ */
const rowsOf = snap => snap.docs.map(d => ({ id: d.id, ...d.data() }));
const productId = id => String(id || '').toLowerCase().replace(/[^a-z0-9-]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 80);

export async function getAllProducts() {
  return rowsOf(await getDocs(query(collection(need(db), 'products'), orderBy('sort_order', 'asc'))));
}

/* Saves the whole list in one batch: an all-or-nothing publish. */
export async function upsertProducts(products) {
  const batch = writeBatch(need(db));
  for (const p of products) {
    const id = productId(p.id || p.name) || `prod-${Date.now()}`;
    const { id: _ignored, created_at, updated_at, ...data } = p;
    batch.set(doc(db, 'products', id), { ...data, updatedAt: serverTimestamp() });
  }
  await batch.commit();
}

export function deleteProduct(id) {
  return deleteDoc(doc(need(db), 'products', productId(id)));
}

/* ── Blog posts (collection: blogPosts) ───────────────────────── */
/* Admin sees drafts too, and gets the full body for editing. */
export async function getAllBlogPosts() {
  return rowsOf(await getDocs(query(collection(need(db), 'blogPosts'), orderBy('published_at', 'desc'))));
}

export async function upsertBlogPost(post) {
  const { id, ...data } = post;
  const clash = await getDocs(query(collection(need(db), 'blogPosts'), where('slug', '==', data.slug)));
  if (clash.docs.some(d => d.id !== id)) throw new Error('Another article already uses that URL slug.');
  data.updatedAt = serverTimestamp();
  if (id) {
    await setDoc(doc(db, 'blogPosts', id), data, { merge: true });
    return { id, ...data };
  }
  data.createdAt = serverTimestamp();
  const created = await addDoc(collection(db, 'blogPosts'), data);
  return { id: created.id, ...data };
}

export function deleteBlogPost(id) {
  return deleteDoc(doc(need(db), 'blogPosts', id));
}

/* ── Gallery items (collection: galleryItems) ─────────────────── */
export async function getGalleryItems() {
  return rowsOf(await getDocs(query(collection(need(db), 'galleryItems'), orderBy('sort_order', 'asc'))));
}

export async function addGalleryItem(item) {
  const created = await addDoc(collection(need(db), 'galleryItems'), { ...item, createdAt: serverTimestamp() });
  return { id: created.id, ...item };
}

export function deleteGalleryItem(id) {
  return deleteDoc(doc(need(db), 'galleryItems', id));
}
