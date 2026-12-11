/* ================================================================
   BESITS — Firebase web config
   ----------------------------------------------------------------
   From Firebase Console → Project settings → General → Your apps →
   Web app → "SDK setup and configuration" (Config option).
   These values are public identifiers, not secrets: access is
   controlled by firestore.rules / storage.rules, not by hiding them.
   ================================================================ */

export const FIREBASE_CONFIG = {
  apiKey:            'AIzaSyDwD8Yk23V5Nz2MDlt8oSxRwyfap4EM1Es',
  authDomain:        'besits-website.firebaseapp.com',
  projectId:         'besits-website',
  storageBucket:     'besits-website.firebasestorage.app',
  messagingSenderId: '831932772592',
  appId:             '1:831932772592:web:2cbbbb77d9cf52b0dc9235'
};

/* Cloud Storage (project photo uploads) needs the Blaze plan.
   Leave false until docs/FIREBASE_SETUP.md step 8 is done, then set
   to true and redeploy. While false, projects use image paths/URLs. */
export const STORAGE_ENABLED = false;
