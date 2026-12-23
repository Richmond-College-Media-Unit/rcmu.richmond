# Richmond College Media Unit — Official Website

<p align="center">
  <img src="assets/icons/logowhite-02.png" alt="Richmond College Media Unit emblem" width="112">
</p>

<h3 align="center">EXPLORE THE TRUTH</h3>

<p align="center">
  The official digital platform of the Richmond College Media Unit, Sri Lanka.
</p>

<p align="center">
  <a href="https://rcmu.lk/"><img src="https://img.shields.io/badge/Live%20Website-rcmu.lk-0B6BCE?style=for-the-badge&logo=cloudflarepages&logoColor=white" alt="Live website"></a>
  <img src="https://img.shields.io/badge/HTML5-Frontend-E34F26?style=for-the-badge&logo=html5&logoColor=white" alt="HTML5">
  <img src="https://img.shields.io/badge/CSS3-Responsive%20UI-1572B6?style=for-the-badge&logo=css3&logoColor=white" alt="CSS3">
  <img src="https://img.shields.io/badge/JavaScript-Vanilla-F7DF1E?style=for-the-badge&logo=javascript&logoColor=222222" alt="JavaScript">
  <img src="https://img.shields.io/badge/Hosting-Cloudflare%20Pages-F38020?style=for-the-badge&logo=cloudflare&logoColor=white" alt="Cloudflare Pages">
</p>

<p align="center">
  <a href="https://rcmu.lk/">Visit Website</a> ·
  <a href="https://github.com/Richmond-College-Media-Unit/rcmu.richmond">Source Repository</a> ·
  <a href="https://github.com/Richmond-College-Media-Unit/">GitHub Organisation</a>
</p>

---

## Overview

The **Richmond College Media Unit (RCMU) Official Website** is the Media Unit's public digital platform. It presents the organisation, shares its activities and events, highlights its members and work, and provides access to publications and official contact information.

The site is built as a lightweight, responsive multi-page website using HTML, CSS and vanilla JavaScript. It is deployed on Cloudflare Pages.

| Project detail | Information |
| --- | --- |
| Organisation | Richmond College Media Unit |
| Location | Richmond College, Galle, Sri Lanka |
| Website | [https://rcmu.lk/](https://rcmu.lk/) |
| Repository | [Richmond-College-Media-Unit/rcmu.richmond](https://github.com/Richmond-College-Media-Unit/rcmu.richmond) |
| Hosting | Cloudflare Pages |
| Frontend | HTML5, CSS3 and vanilla JavaScript |
| Site type | Static, multi-page website |

## About the Media Unit

The Richmond College Media Unit was established on **16 January 2002** under the guidance of its pioneering Master-in-Charge, **Mr. Raja Weerasinghe**.

The Unit supports student communication and creative media through activities such as news presenting, announcing, sports commentary, documentary production, dubbing, graphic design and digital media.

## Website Sections

The current website includes the following main pages and sections:

| Page | Purpose |
| --- | --- |
| [Home](https://rcmu.lk/) | Main introduction, featured content and Media Unit highlights |
| [About Us](https://rcmu.lk/about.html) | Background and information about the organisation |
| [Eagle Awards 2026](https://rcmu.lk/eagle-awards-2026.html) | Official event information |
| [Eagle Crew](https://rcmu.lk/eagle-crew.html) | Media Unit crew and member information |
| [Executive Committee](https://rcmu.lk/executive-committee.html) | Executive Committee information |
| [Publications](https://rcmu.lk/e-magazine.html) | E-Magazine and publication content |
| [Contact Us](https://rcmu.lk/contactus.html) | Contact and enquiry information |
| [TJMAIMC](https://rcmu.lk/join-comp.html) | Thissa Jayawardhane Memorial All Island Media Competition information |

The homepage also features a media slideshow and links visitors to important areas of the website.

## Features

- Responsive layouts for desktop, tablet and mobile devices.
- Shared navigation and footer components.
- Client-side loading of shared HTML fragments.
- Dedicated pages for the organisation, committee, crew, publications and events.
- Homepage image slideshow.
- Locally hosted typography and brand assets.
- Web App Manifest and application icon metadata.
- Search-engine and social-sharing metadata.
- Custom 404 page and Cloudflare Pages redirect rules.
- Security and caching headers through Cloudflare Pages configuration.
- Reduced-motion-aware styling.

## Technology

| Technology | Usage |
| --- | --- |
| HTML5 | Semantic page structure and content |
| CSS3 | Design system, layout, responsive styling and visual effects |
| Vanilla JavaScript (ES6+) | Navigation, shared component loading and slideshow behaviour |
| HONOR Sans | Locally hosted typography |
| SVG and PNG | Icons, logos and visual assets |
| Web App Manifest | Installable website metadata |
| Cloudflare Pages | Static hosting and deployment |

### Architecture

This repository is a static frontend project. Each page is an HTML document, shared interface elements are stored as reusable HTML fragments, and JavaScript handles browser-side interactions.

```mermaid
flowchart TD
    A[Visitor] --> B[Cloudflare Pages]
    B --> C[HTML Pages]
    C --> D[CSS Stylesheets]
    C --> E[JavaScript]
    E --> F[Shared Navbar]
    E --> G[Shared Footer]
    C --> H[Static Assets]
    H --> I[Fonts, Images, Icons and Videos]
    B --> J[404 Page and Redirect Rules]
```

### Shared components

The shared navigation and footer are maintained in:

- `components/navbar.html`
- `components/footer.html`

The script `assets/js/navigation.js` fetches these fragments and inserts them into the relevant page containers. It also initializes navigation interactions and the active-page state.

### Backend scope

The current repository contains the public-facing static website. It does not include a dedicated application server, database, or backend API. Cloudflare Pages serves the HTML, stylesheets, scripts and static assets.

## Repository Structure

The main repository structure is:

```text
rcmu.richmond/
├── assets/
│   ├── css/
│   │   ├── pages/
│   │   ├── animations.css
│   │   ├── brand-refresh.css
│   │   ├── page-load.css
│   │   ├── premium-snow.css
│   │   ├── responsive.css
│   │   └── style.css
│   ├── fonts/                 # Locally hosted fonts
│   ├── icons/                 # Logo, favicon and app icons
│   ├── images/                # Slideshow, event and team imagery
│   ├── js/
│   │   ├── competition-effects.js
│   │   ├── navigation.js
│   │   ├── page-load.js
│   │   ├── premium-snow.js
│   │   └── slideshow.js
│   └── videos/
├── components/
│   ├── footer.html
│   └── navbar.html
├── 404.html
├── _headers
├── _redirects
├── about.html
├── contactus.html
├── e-magazine.html
├── eagle-awards-2026.html
├── eagle-crew.html
├── executive-committee.html
├── index.html
├── join-comp.html
├── manifest.webmanifest
├── robots.txt
├── sitemap.xml
└── README.md
```

## Run Locally

### Requirements

- Git
- A modern web browser
- A local HTTP development server (for example, Visual Studio Code with Live Server)

The current project does not require Node.js, npm or a framework build step.

### Clone the repository

```bash
git clone https://github.com/Richmond-College-Media-Unit/rcmu.richmond.git
cd rcmu.richmond
```

Open the folder in your preferred code editor and start a local static server from the repository root.

> **Important:** Do not open the pages directly with a `file://` URL. The shared navbar and footer use the browser Fetch API, which requires the site to run through a local HTTP server.

## Deployment

The website is hosted on **Cloudflare Pages** and published from this GitHub repository.

| Setting | Value |
| --- | --- |
| Production website | [https://rcmu.lk/](https://rcmu.lk/) |
| Source repository | [Richmond-College-Media-Unit/rcmu.richmond](https://github.com/Richmond-College-Media-Unit/rcmu.richmond) |
| Hosting provider | Cloudflare Pages |
| Build command | Not required |
| Build output directory | Repository root |

When a change is pushed to the branch connected to the Cloudflare Pages project, Cloudflare Pages handles the deployment.

## Before Publishing

Use this checklist when making website updates:

- [ ] Check that all affected pages load correctly.
- [ ] Confirm that the shared navbar and footer appear.
- [ ] Check internal links and external destinations.
- [ ] Verify images, icons, fonts and other assets.
- [ ] Test layouts on mobile, tablet and desktop.
- [ ] Check keyboard navigation and visible focus states.
- [ ] Respect reduced-motion preferences.
- [ ] Verify the 404 page and redirect rules.
- [ ] Confirm that page metadata, manifest icons and sitemap entries are correct.

There is currently no automated test suite or package-based build process in this repository. Test changes using a local browser and the deployed website.

## Contribution Guidelines

Contributions should preserve the identity and purpose of the Richmond College Media Unit website.

1. Create a separate branch for a focused change.
2. Keep shared navigation and footer updates in the `components/` directory.
3. Reuse existing styles and scripts where practical.
4. Keep asset paths correct and verify them on the relevant pages.
5. Test the affected pages at common screen sizes.
6. Provide a clear summary and screenshots when submitting visual changes.

Never commit passwords, access tokens, private student information or other confidential data.

## Credits

This website is maintained for the **Richmond College Media Unit**.

- **Organisation:** Richmond College Media Unit
- **Brand motto:** Explore The Truth
- **Hosting platform:** Cloudflare Pages
- **Source code:** [Richmond College Media Unit on GitHub](https://github.com/Richmond-College-Media-Unit/rcmu.richmond)

---

<p align="center">
  <strong>RICHMOND COLLEGE MEDIA UNIT</strong><br>
  <em>EXPLORE THE TRUTH</em><br><br>
  <a href="https://rcmu.lk/">rcmu.lk</a>
</p>
