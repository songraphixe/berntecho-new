# BESITS — Firebase + Vercel setup

The website stays on **Vercel**. **Firebase** provides the database (Firestore), admin login (Authentication) and project photo storage (Cloud Storage).

Allow about 30 minutes. Do the steps in order. You need a Google account that will own the project. Use a business account, not a personal one.

---

## 1. Create the Firebase project

1. Go to <https://console.firebase.google.com> and click **Create a project**.
2. Name it `besits-website`. The project ID is generated from the name. You can't change it later.
3. Google Analytics: turn it **off**. You can add it later.
4. Click **Create project** and wait for it to finish.

## 2. Register the website and copy the config

1. On the project home page click the **Web** icon (`</>`).
2. App nickname: `besits-web`. Leave **Firebase Hosting unticked**, because we host on Vercel.
3. Firebase shows a `firebaseConfig = { ... }` block. Copy its six values into [`js/firebase-config.js`](../js/firebase-config.js), replacing each `REPLACE_ME`. Copy **only the values**. Don't paste the `import …` or `initializeApp(…)` lines: the site loads Firebase itself, and those lines break the file.

> These values are not secret. Every Firebase website exposes them. The security comes from the rules in steps 4 and 8.

## 3. Create the Firestore database

1. In the left menu go to **Build → Firestore Database → Create database**.
2. Choose the **Standard** edition if asked.
3. Location: **`europe-west1` (Belgium)**. It's the closest well-connected region to Ghana. **You can't change this later.**
4. Choose **Start in production mode**, then **Create**.

## 4. Publish the database security rules

1. In Firestore, open the **Rules** tab.
2. Delete everything there and paste the full contents of [`firestore.rules`](../firestore.rules).
3. Click **Publish**.

What the rules allow:
- Visitors can only **submit** the contact, training and newsletter forms. Each field is checked for length and format.
- Visitors can **read** site content, the gallery, and *published* projects, shop products and blog posts.
- Only admin accounts can read submissions or change anything.

## 5. Add the indexes for the lists

In Firestore open **Indexes → Composite → Create index** and create these three, one at a time. Query scope: **Collection** for each.

| Collection ID | Field 1 | Field 2 |
|---|---|---|
| `projects` | `published` Ascending | `order` Ascending |
| `products` | `is_published` Ascending | `sort_order` Ascending |
| `blogPosts` | `is_published` Ascending | `published_at` **Descending** |

Each takes a few minutes to build. Until an index is ready, that list falls back to the built-in content (shop and blog) or the sample cards (projects).

> **Already did steps 4–5 before the shop/blog/gallery update?** Publish [`firestore.rules`](../firestore.rules) again (it now covers products, blog posts and gallery items), and add the `products` and `blogPosts` indexes above.

## 6. Turn on admin login

1. Go to **Build → Authentication → Get started**.
2. On **Sign-in method**, choose **Email/Password**, turn on the first switch only, and click **Save**.
3. On **Users**, click **Add user**. Enter the admin's email address and a strong password (at least 8 characters).
4. Copy the new user's **User UID** from the users table.
5. Open **Settings → Authorized domains** and add:
   - `berntecho.com`
   - `www.berntecho.com`
   - your Vercel address, for example `besits.vercel.app`

   `localhost` is already listed, for local testing.
6. Optional: on **Templates → Password reset**, set the sender name to `BESITS` so reset emails look official.

## 7. Make that user an admin

A login account can't use the dashboard until it's on the admin list.

1. Go to **Firestore Database → Data → + Start collection**.
2. Collection ID: `admins`.
3. Document ID: paste the **User UID** from step 6.4.
4. Add a field: `email` (string), set to the admin's email. Click **Save**.

Repeat steps 6.3–6.4 and 7 for each extra admin.

**To remove an admin:** delete their document in `admins`, and disable or delete their user in Authentication.

> **About the old admin password.** The previous dashboard kept its password (default `besits2024`) only in each browser. It was never stored on a server, so there's nothing to migrate. The accounts you create here replace it. Forgotten passwords are now reset with the **Forgot password?** link on the login screen.

projects)

Cloud Storage needs the **Blaze (pay-as-you-go)** plan. Usage at this site's size stays inside the free allowance, so the expected cost is GHS 0.

1. Click **Upgrade** (bottom of the left menu) and choose **Blaze**. Link a billing account.
2. Set a **budget alert**, for example US$5/month, so you get an email if anything unexpected happens.
3. Go to **Build → Storage → Get started**. Choose **production mode** and the same region as Firestore.
4. On the **Rules** tab, replace everything with the contents of [`storage.rules`](../storage.rules), then click **Publish**.

5. Open [`js/firebase-config.js`](../js/firebase-config.js), change `STORAGE_ENABLED = false` to `STORAGE_ENABLED = true`, and redeploy. Photo upload then switches on everywhere in the dashboard: Projects, Products, Blog cover images and Gallery.

**Skipping this step for now?** That's fine. The site ships with `STORAGE_ENABLED = false`. Everything else works. Wherever the dashboard would upload a photo (Projects, Products, Blog cover, Gallery), it asks for an image path or link instead:
- a photo already on the site, such as `MEDIA/work pics/128416.jpg` (add new photos to `MEDIA/work pics/` and redeploy), or
- a full `https://…` image link.

Come back to this step whenever billing is linked. Existing projects keep working.

## 9. Test it

1. Deploy to Vercel, or run the site locally from the project folder with `npx serve .` or `python3 -m http.server 3000`.
2. Submit the **Contact** form. Check that a document appears in Firestore under `contactSubmissions`.
3. Open `/admin` and sign in with the account from step 6. Check that the message shows under **Submissions**.
4. Edit something small, for example the phone number under Contact Info, and click **Save & Publish**. Reload the public site and confirm the change shows.
5. Test **Forgot password?** on the login screen and confirm the email arrives.
6. **Shop products.** Open **Products / Shop**. The first time, click **Import Default Products**, then edit and click **Save & Publish**. Check `/shop` shows your changes.
7. **Blog.** Open **Blog / Articles → New Article**, write a short test post, and save. It appears on `/blog`, and opens at `/article?slug=…`. Untick **Published** to keep it as a draft.
8. **Gallery.** Open **Gallery → Add Photo**, enter `MEDIA/work pics/128417.jpg`, and check it appears first on `/gallery`.
9. **Add a sample project.** In the dashboard open **Projects**, fill in a title, category and summary, set the image to `MEDIA/work pics/128416.jpg`, leave **Show on the website** ticked, and click **Save Project**. Open `/projects`: your project replaces the sample cards. Click **Hide** in the dashboard and it disappears on the next reload; when no project is live, the sample cards come back.
10. **Getting to the dashboard.** Every page has a small, faint key icon at the very end of the footer, after “Privacy Policy”. Click it to open the sign-in page, or go straight to `/admin`. Locally that is `http://localhost:3000/admin.html`.

Optional: the rules can also be deployed from the command line:
```bash
npm i -g firebase-tools
firebase login
firebase use --add            # pick besits-website
firebase deploy --only firestore:rules,firestore:indexes,storage
```

## 10. Shut down Supabase

The old Supabase database lets **anyone** read and delete contact details. Once step 9 passes:

1. Open the Supabase project and go to **Project Settings → General → Pause project**, or delete it.
2. If you want to keep it for a while, run this in its SQL Editor first to stop public reads and deletes:
   ```sql
   drop policy if exists "anon_read_contact"      on contact_submissions;
   drop policy if exists "anon_update_contact"    on contact_submissions;
   drop policy if exists "anon_delete_contact"    on contact_submissions;
   drop policy if exists "anon_read_training"     on training_registrations;
   drop policy if exists "anon_update_training"   on training_registrations;
   drop policy if exists "anon_delete_training"   on training_registrations;
   drop policy if exists "anon_read_newsletter"   on newsletter_signups;
   drop policy if exists "anon_delete_newsletter" on newsletter_signups;
   drop policy if exists "anon_update_newsletter" on newsletter_signups;
   drop policy if exists "anon_write_site_content" on site_content;
   ```

---

## 11. Connect the domain on Vercel

1. In Vercel, open the project and go to **Settings → Domains**. Add `berntecho.com`, then add `www.berntecho.com`.
2. Vercel shows the DNS records to create. Add them at the domain registrar (Namecheap, GoDaddy, etc.). They are normally:

   | Type  | Host  | Value                  |
   |-------|-------|------------------------|
   | A     | `@`   | `76.76.21.21`          |
   | CNAME | `www` | `cname.vercel-dns.com` |

   Always use the exact values Vercel displays, because they can differ per project. Don't touch the existing **MX** records, or the `support@berntecho.com` email will stop working.
3. In Vercel, set `www.berntecho.com` to **redirect to** `berntecho.com`. The site's canonical links and sitemap use the version without `www`.
4. Wait for Vercel to show **Valid Configuration**. DNS can take from a few minutes to a few hours. HTTPS is issued automatically.
5. Make sure the new domains are in Firebase **Authorized domains** (step 6.5).

## 12. Search engines

1. Open **Google Search Console** (<https://search.google.com/search-console>) and add a **Domain** property for `berntecho.com`. Verify it with the DNS TXT record it gives you.
2. Under **Sitemaps**, submit `https://berntecho.com/sitemap.xml`.
3. Optional: add the site to **Bing Webmaster Tools**. You can import it straight from Search Console. Bing also feeds Copilot and ChatGPT search.
4. Set up or claim a **Google Business Profile** for BESITS in Afienya. Use exactly the same name, phone number and address as the website. This matters a lot for local searches and AI answers.
