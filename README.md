# Richmond College Media Unit — Official Website

<p align="center">
  <img src="assets/icons/logowhite-02.png" alt="Richmond College Media Unit emblem" width="112">
</p>

<h3 align="center">EXPLORE THE TRUTH</h3>

<p align="center">
  The official digital platform of the Richmond College Media Unit, Sri Lanka.
</p>

<p align="center">
  <a href="https://rcmu-richmond.pages.dev/"><img src="https://img.shields.io/badge/Live%20Website-rcmu-richmond.pages.dev-0B6BCE?style=for-the-badge&logo=cloudflarepages&logoColor=white" alt="Live website"></a>
  <img src="https://img.shields.io/badge/HTML5-Markup-E34F26?style=for-the-badge&logo=html5&logoColor=white" alt="HTML5">
  <img src="https://img.shields.io/badge/CSS3-Styling-1572B6?style=for-the-badge&logo=css3&logoColor=white" alt="CSS3">
  <img src="https://img.shields.io/badge/JavaScript-ES6%2B-F7DF1E?style=for-the-badge&logo=javascript&logoColor=222222" alt="JavaScript">
</p>

<p align="center">
  <a href="https://rcmu-richmond.pages.dev/">Live Website</a> ·
  <a href="https://github.com/Richmond-College-Media-Unit/rcmu.richmond">Repository</a>
</p>

---

## 1. Project Overview

The **Richmond College Media Unit (RCMU) Official Website** is a responsive, multi-page web platform created to represent the Media Unit's identity and publish its activities, publications, events and media-related work.

The website provides a central digital destination for students, the Richmond College community and visitors to discover the Unit, explore its work and access official media resources.

**Project type:** Static, client-rendered multi-page website  
**Organisation:** Richmond College Media Unit, Sri Lanka  
**Live environment:** [https://rcmu-richmond.pages.dev/](https://rcmu-richmond.pages.dev/)  
**Deployment platform:** Cloudflare Pages

## 2. About the Organisation

Established on **16 January 2002** under the guidance of its pioneering Master-in-Charge, **Mr. Raja Weerasinghe**, the Richmond College Media Unit is a student media organisation built around journalism, communication and creative media.

Its activities include news presenting, announcing, sports commentary, documentary production, dubbing, graphic design and digital media.

## 3. Core Features

| Area | Implementation |
| --- | --- |
| Responsive experience | Layouts adapt to desktop, tablet and mobile viewports |
| Shared site chrome | Navbar and footer are maintained as reusable HTML fragments |
| Component loading | Shared fragments are loaded on the client with the Fetch API |
| Homepage | Media-focused landing page with an image slideshow |
| Organisation profile | About page with RCMU background and information |
| Committee directory | Executive Committee page |
| Publications | E-Magazine page linking to published editions |
| Events and recognition | C.W.W. Kannangara Day and Eagle Awards pages |
| Media competition | Dedicated Thissa Jayawardhane Memorial competition page |
| Contact | Official contact and enquiry information |
| Installability | Web App Manifest and app icon metadata |
| Search/social previews | Page metadata and social-sharing assets |
| Error handling | Custom 404 page and Cloudflare Pages redirect rules |
| Motion accessibility | Reduced-motion-aware styling |

## 4. Technology & Engineering

### Frontend stack

- **HTML5** — semantic document structure and page content.
- **CSS3** — design system, layout, responsive behaviour and animation.
- **Vanilla JavaScript (ES6+)** — navigation behaviour, shared component loading and slideshow interactions.
- **HONOR Sans** — locally hosted typography.
- **SVG / PNG** — interface icons, identity assets and imagery.
- **Web App Manifest** — installable web app metadata.
- **Cloudflare Pages** — static hosting and deployment.

### Application architecture

The project follows a lightweight static-site architecture. Each route is an HTML document, while shared interface elements are kept in reusable component files. Browser-side JavaScript fetches and mounts those shared fragments after the document loads.

```mermaid
flowchart TD
    A[Visitor's Browser] --> B[Cloudflare Pages]
    B --> C[HTML Pages]
    C --> D[CSS Design System]
    C --> E[JavaScript Modules]
    E --> F[Shared Navbar]
    E --> G[Shared Footer]
    C --> H[Static Assets]
    H --> I[Fonts, Images, Icons and Media]
    B --> J[404 Page and Redirect Rules]
```

### Shared component lifecycle

1. A page includes mount points for the navigation and footer.
2. `assets/js/navigation.js` requests the matching HTML fragments.
3. The fragments are inserted into their mount points.
4. Navigation interactions and the active-page state are initialized.
5. The footer year is updated in the browser.

### Runtime and backend scope

This repository currently implements a **static frontend**. It does not contain a dedicated application server, backend API or database layer. Cloudflare Pages serves the website and its static assets. The README intentionally documents the architecture that exists in the codebase rather than describing unimplemented backend services.

## 5. Repository Layout

```text
rcmu.richmond/
├── assets/
│   ├── css/
│   │   ├── style.css
│   │   ├── responsive.css
│   │   ├── animations.css
│   │   └── brand-refresh.css
│   ├── fonts/                 # HONOR Sans font family and font licence
│   ├── icons/                 # RCMU identity, favicon and app icons
│   ├── images/
│   │   ├── events/
│   │   ├── slideshow/
│   │   └── team/
│   └── js/
│       ├── main.js
│       ├── navigation.js
│       └── slideshow.js
├── components/
│   ├── navbar.html            # Shared navigation
│   └── footer.html            # Shared footer
├── 404.html                   # Custom not-found page
├── _redirects                 # Cloudflare Pages route rules
├── index.html                 # Homepage
├── about.html
├── contactus.html
├── cww-kannangara-day.html
├── e-magazine.html
├── eagle-awards-2026.html
├── executive-committee.html
├── join-comp.html
├── silver-jubilee.html
├── manifest.webmanifest
├── robots.txt
├── sitemap.xml
└── README.md
```

## 6. Local Development

### Prerequisites

- Git
- A modern web browser
- A local static development server (for example, Visual Studio Code with Live Server)

No Node.js installation, package manager or compilation step is required by the current project.

### Setup

```bash
git clone https://github.com/Richmond-College-Media-Unit/rcmu.richmond.git
cd rcmu.richmond
```

Open the project folder in your editor and start a local static server from the repository root.

> **Important:** Do not open the HTML files directly with a `file://` URL. The shared navigation and footer use browser `fetch()` requests, which should be tested through a local HTTP server.

## 7. Deployment

The production website is hosted on **Cloudflare Pages**.

| Setting | Value |
| --- | --- |
| Production URL | [https://rcmu-richmond.pages.dev/](https://rcmu-richmond.pages.dev/) |
| Source repository | [Richmond-College-Media-Unit/rcmu.richmond](https://github.com/Richmond-College-Media-Unit/rcmu.richmond) |
| Hosting | Cloudflare Pages |
| Build process | No framework build step required |
| Published directory | Repository root |

Changes committed to the deployment-connected branch are published through the Cloudflare Pages deployment workflow.

## 8. Quality Checks

Before publishing a change, review the following:

- [ ] All affected pages load without broken assets.
- [ ] Navigation and footer fragments load correctly.
- [ ] Internal links and external destinations are valid.
- [ ] Layouts work on mobile, tablet and desktop.
- [ ] Keyboard navigation and visible focus states remain usable.
- [ ] Reduced-motion preferences are respected.
- [ ] The custom 404 page and redirect rules behave as expected.
- [ ] Manifest, icons and social preview metadata reference valid assets.

The repository does not currently define an automated test or build command. These checks should therefore be performed in a local browser and against the deployed site.

## 9. Contribution Guidelines

Contributions and maintenance updates should preserve the project's identity and keep the implementation straightforward.

1. Create a focused branch for the change.
2. Keep shared navigation and footer updates inside the `components/` directory.
3. Reuse existing styles and scripts where practical.
4. Keep asset paths relative and verify them from the relevant page.
5. Test the affected pages at common viewport sizes.
6. Submit a pull request with a clear summary and relevant screenshots for visual changes.

Do not commit credentials, access tokens, private student information or other confidential data.

## 10. Credits

| Responsibility | Credit |
| --- | --- |
| Organisation | Richmond College Media Unit |
| Website design and development | Dasindu Sanujana |
| Brand motto | Explore The Truth |
| Hosting platform | Cloudflare Pages |

---

<p align="center">
  <strong>RICHMOND COLLEGE MEDIA UNIT</strong><br>
  <em>Explore The Truth</em><br><br>
  <a href="https://rcmu-richmond.pages.dev/">rcmu-richmond.pages.dev</a>
</p>
