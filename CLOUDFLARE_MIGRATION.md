# RCMU Cloudflare migration

This repository is being prepared to move RCMU from Firebase to Cloudflare D1, R2, and Pages Functions / Workers.

## Target architecture

- D1: members, news, administrator accounts, and server-side sessions.
- R2: member/news image objects. Image bytes must not be stored in D1.
- Pages Functions / Workers: same-origin API, authentication, authorization, uploads, and CRUD.
- Static Pages site: existing public pages and design remain in place while their data sources are migrated.

## Safety rules

1. Do not delete or disable the Firebase project during migration.
2. Keep Firestore document IDs as D1 primary keys.
3. Keep a complete export of Firestore documents and Storage objects before cutover.
4. Keep legacy image URLs readable until every image has been copied to R2 and verified.
5. Never put Cloudflare API tokens, R2 credentials, passwords, or bootstrap secrets in Git.
6. Test against a separate staging D1 database and R2 bucket before production cutover.

## D1 schema

Apply migrations/0001_initial_schema.sql to a newly created D1 database using Wrangler. The schema includes data_json columns to retain original Firestore fields that are not yet represented as first-class columns.

## Administrator migration

Firebase Authentication does not provide the existing plaintext password or a portable password hash for this custom login system. The existing administrator email and authorization identity can be retained, but the administrator must set a new password once through a secure, one-time bootstrap flow. Do not attempt to copy Firebase passwords or expose them in an export.

## Current stage

Stage 1: repository schema preparation only. The live site still uses Firebase until the D1/R2 resources, API, data export/import, and verification steps are completed. No production data has been changed or deleted.
