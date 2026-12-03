# RCMU Website Redesign — Step 1: Audit & Design Foundation

## Goal
Prepare a complete visual redesign of the Richmond College Media Unit website while preserving its established identity and existing content/features.

## Non-negotiable brand constraints
- Keep the existing three-colour palette: Navy Blue, Light Blue, and Maroon Red.
- Preserve the RCMU identity, logo, official wording, real photography, and existing page content.
- Do not remove or silently disable existing website features.
- Do not change the homepage hero, slideshow, or its content unless the owner explicitly approves that change.
- Build and test all redesign work on `redesign/site-wide-redesign`; do not commit redesign changes to `main`.

## Step 1 audit — current structure inspected
- Homepage: `index.html`
  - Existing sections include the hero slideshow, What We Did, Kannangara Day, Media Competition, Join RCMU, Executive Committee, Publications, and About.
- Shared navigation: `components/navbar.html`
- Shared footer: `components/footer.html`
- Shared stylesheets loaded by the inspected pages:
  - `assets/css/style.css`
  - `assets/css/responsive.css`
  - `assets/css/animations.css`
  - `assets/css/brand-refresh.css`
- Inspected interior pages:
  - `about.html`
  - `contactus.html`
  - `join-comp.html`
- `gallery.html` was not found at the repository root during this audit; locate the actual gallery route/file before redesigning it.

## Design direction
Use a premium editorial / student-media publication identity:
- Strong, intentional typography and clear content hierarchy.
- Asymmetric editorial layouts where appropriate.
- Photography-led storytelling using existing RCMU images.
- Restrained surfaces, borders, and shadows; avoid decorative circles, glow blobs, excessive gradients, and glassmorphism.
- Consistent responsive layouts for mobile, tablet, and desktop.
- Keep navy as the main identity colour, light blue for contrast/highlights, and maroon for selected emphasis and actions.

## Planned sequence
1. Audit & design foundation — this document.
2. Establish shared design tokens, typography, buttons, cards, spacing, and responsive foundations.
3. Redesign shared navigation and footer.
4. Redesign homepage sections while preserving the hero/slideshow.
5. Redesign interior pages one by one, preserving their content and functionality.
6. Verify mobile/tablet/desktop layouts, links, forms, media, and existing interactions.
7. Review the branch diff before any merge to `main`.

## Audit status
Step 1 complete. No existing page layout, content, or live `main` branch files were changed in this step.


## Step 2 — Shared design system foundation
- Added `assets/css/design-system.css`.
- Established semantic colour, typography, spacing, layout, radius, border, and elevation tokens.
- Kept the existing navy, light-blue, and maroon brand palette unchanged.
- Added reusable editorial primitives for containers, display titles, panels, rules, and primary/secondary buttons.
- Loaded the foundation from `assets/css/brand-refresh.css`, so pages already using the shared stylesheet receive the tokens.
- Added readable text measure, balanced headings, consistent focus-visible treatment, responsive button sizing, and reduced-motion support.
- Explicitly excluded the homepage `.hero` from the new styling foundation; the hero and slideshow remain unchanged.

### Step 2 scope
This is the shared foundation, not the full page redesign. Existing page layouts and features are retained. Subsequent steps will apply the system to shared navigation/footer, homepage sections, and individual interior pages.

### Verification note
The foundation and shared stylesheet were committed to `redesign/site-wide-redesign` only. No changes were made to `main`. Visual browser testing has not yet been performed.


## Step 3 — Shared navigation and footer redesign
- Reworked `components/navbar.html` into a restrained editorial header using the existing RCMU logo and anniversary mark.
- Preserved existing navigation destinations and made Join RCMU the primary maroon action.
- Added active-page visual styling and `aria-current="page"`.
- Improved the mobile navigation button with `aria-controls`, synchronized `aria-expanded`, accessible labels, Escape-to-close, outside-click dismissal, and close-on-navigation.
- Rebuilt `components/footer.html` into a structured editorial footer with Explore and Media link groups.
- Preserved the 2027 copyright line and existing developer credit destination.
- Added shared responsive navbar/footer styling to `assets/css/design-system.css`.
- Kept the established navy, light-blue, and maroon palette.
- No page-specific content or homepage hero/slideshow was edited.

### Verification note
The shared components and navigation script were updated on `redesign/site-wide-redesign` only. Code inspection confirms the reviewed About and Contact pages include the shared navbar/footer mounts. Browser-based visual testing has not yet been performed.


## Step 4 — Homepage sections redesign (hero preserved)
- Updated homepage section styling in `assets/css/brand-refresh.css` only.
- Reworked the What We Did section into an editorial three-column story layout with larger photography, clearer metadata, and calmer typography.
- Reworked Kannangara Day, Media Competition, Join RCMU, and Executive Committee feature bands into structured editorial panels.
- Reworked Publications and About Us closing sections with clearer hierarchy and responsive spacing.
- Added tablet and mobile layout adjustments and reduced-motion handling.
- Preserved all homepage section copy, image sources, destinations, IDs, and existing feature links.
- Kept navy blue, light blue, and maroon red as the brand palette.
- **Homepage hero protection:** `index.html` was not edited. The `.hero` markup, slideshow images, hero copy, logo elements, and slideshow script were not changed.

### Verification note
Changes were committed to `redesign/site-wide-redesign` only. The hero was left untouched at source level. Browser-based visual regression testing has not yet been performed.


## Step 5 — Interior pages editorial redesign
- Applied a shared editorial styling pass to About Us, Contact Us, Competition, E-Magazine, Members, Executive Committee, Join RCMU, and Eagle Awards page templates using their existing class structures.
- Refined heading hierarchy, section dividers, page widths, typography, cards, buttons, form controls, and mobile layouts.
- Preserved page markup and existing content, links, form fields, submission scripts, registration status, rules PDF link, publication links, team data, and event media.
- Contact Us retains its existing “Send Enquiry feature is available soon” notice; no nonfunctional enquiry form was added.
- Competition registration state and existing rules/download controls were not changed.
- Kept the established navy, light-blue, and maroon palette.
- No homepage files or hero assets/scripts were changed in this step.

### Verification note
Changes were committed to `redesign/site-wide-redesign` only. This was a CSS-only page-template styling pass. Browser-based visual regression, form submission, and external-link testing have not yet been performed.


## Step 6 — Re-check audit findings and corrections
- Compared `redesign/site-wide-redesign` against `main`: branch is 14 commits ahead, 0 behind; changed files are limited to the redesign plan, two stylesheets, navigation script, and shared navbar/footer.
- Re-inspected all nine principal pages and the shared components.
- Confirmed the homepage hero and slideshow source are unchanged: `index.html` is not modified in the branch diff.
- Confirmed the reviewed interior pages include shared navbar/footer mounts and load the shared `brand-refresh.css`.
- Found a broken shared navigation/footer destination: `achievements.html` does not exist in the branch. Removed that dead link from both shared components.
- Corrected invalid CSS math syntax in `--ds-content-width` so the shared container utility resolves to a valid `min(calc(...), 82rem)` value.
- Verified the competition rules PDF path and team image paths are referenced by their pages; binary assets cannot be content-decoded by the text-file inspection endpoint, so their visual rendering remains unverified.
- Checked the CSS additions against the actual page class names; the pages use the existing class structures rather than the speculative class names noted in earlier planning.

### Remaining verification limits
- No live browser session or visual screenshot testing was available in this audit, so responsive appearance, console errors, and actual click behavior remain unverified.
- The members directory and Join RCMU submission require their live backend to test end-to-end.
- No changes were made to `main`.
