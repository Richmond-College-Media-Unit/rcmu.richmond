# RCMU Cloudflare migration

## Target architecture
- Cloudflare Pages serves the existing static website.
- Pages Functions / Workers provide the same-origin API and authorization.
- D1 stores members, news, administrator accounts and hashed sessions.
- R2 stores news and member image objects; image bytes are never stored in D1.

## Implemented repository stage
- `functions/api/[[path]].js`: D1/R2 API, admin bootstrap, PBKDF2 password hashes, HttpOnly session cookies, public member/news reads, protected CRUD, image upload.
- `migrations/0001_initial_schema.sql`: D1 schema preserving original document fields in `data_json`.
- `wrangler.toml`: D1 and R2 binding template.
- `CLOUDFLARE_MIGRATION.md`: deployment and migration checklist.

The existing `admin.html`, `index.html`, `news.html`, and `members.html` still use Firebase at this stage. Frontend cutover and data import must be completed and tested before removing those references.

## Cloudflare setup required
1. Create a D1 database named `rcmu-database`.
2. Create a private R2 bucket named `rcmu-media`; do not enable public bucket access.
3. Copy `wrangler.toml.example` to `wrangler.toml` in your local deployment workspace, then replace `REPLACE_WITH_D1_DATABASE_ID` with the real D1 database ID. The example file is intentionally not auto-loaded by the live Pages deployment.
4. Add Pages bindings `DB` (D1) and `MEDIA` (R2) for both Preview and Production environments.
5. Apply schema with `npx wrangler d1 migrations apply rcmu-database --remote`.
6. Add the secret `RCMU_BOOTSTRAP_SECRET` in Pages → Settings → Variables and Secrets. Never put it in Git.
7. Deploy and verify `/api/health` returns `{"ok":true}`.

## First administrator
After the D1 migration is applied and the API is deployed, call `POST /api/admin/bootstrap` once with JSON containing `secret`, `email`, and a new password of at least 12 characters. The endpoint refuses to create another administrator once the table is non-empty. Remove the bootstrap secret immediately after setup. Firebase passwords cannot be exported; the current admin must set a new Cloudflare password.

## API routes
- `GET /api/health`
- `POST /api/auth/login`, `POST /api/auth/logout`, `GET /api/auth/me`
- `GET /api/members`; protected create/update/delete routes
- `GET /api/news` (published only); `GET /api/news?admin=1` and protected create/update/delete routes
- `POST /api/uploads` (authenticated multipart image upload, up to 8 MB)
- `POST /api/admin/import` (authenticated, non-destructive JSON import of members/news; matching IDs are updated and other rows are never deleted)
- `GET /api/media/:key` (R2-backed image delivery)

## Safe data migration and cutover
1. Export Firestore `members` and `news` documents, preserving document IDs and every field.
2. Export/copy every image referenced by news documents from Firebase Storage into R2; verify object counts and image responses.
3. Import records into D1 and compare counts, document IDs, dates, published flags and image availability.
4. Test login, members CRUD, news CRUD, draft visibility, publishing, image upload and deletion on a staging deployment.
5. Only after verification, switch public/admin pages to the Cloudflare API.
6. The Firebase rules source files are removed from this migration branch. The currently deployed rules inside Firebase Console are not changed by GitHub file deletion; leave the Firebase project and its data intact as a rollback source until the Cloudflare production cutover is verified.

## Current live status
No Firebase records, users, rules or buckets have been deleted or modified. The public pages and admin dashboard remain on Firebase until the frontend migration and data verification stages are complete.
