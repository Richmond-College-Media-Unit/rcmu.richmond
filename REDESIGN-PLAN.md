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
