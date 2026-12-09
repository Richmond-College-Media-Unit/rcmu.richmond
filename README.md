# Richmond College Media Unit (RCMU)

<p align="center">
  <img src="assets/icons/logowhite-02.png" alt="Richmond College Media Unit emblem" width="132">
</p>

<h3 align="center">Explore The Truth</h3>

<p align="center">
  Official digital platform of the Richmond College Media Unit, Sri Lanka.
</p>

<p align="center">
  <a href="https://rcmu-richmond.pages.dev/">Live Website</a> ·
  <a href="https://github.com/Richmond-College-Media-Unit/rcmu.richmond">Source Code</a>
</p>

---

## Project Overview

The **Richmond College Media Unit (RCMU) website** is the official digital presence of the Media Unit of Richmond College, Sri Lanka. It brings the Unit's identity, activities, publications, events and media work together in one responsive web experience.

The platform is designed around RCMU's motto, **“Explore The Truth”**, with a visual identity built around a navy, blue and maroon colour palette.

## About RCMU

Established on **16 January 2002** under the guidance of its pioneering Master-in-Charge, **Mr. Raja Weerasinghe**, the Richmond College Media Unit has developed into a student media organisation focused on journalism, broadcasting and creative media.

Its work includes news presenting, announcing, sports commentary, documentary production, dubbing, graphic design and digital media.

## Website Features

- **Responsive interface** — layouts designed for desktop, tablet and mobile screens.
- **Shared navigation and footer** — reusable HTML components loaded by JavaScript.
- **Media-focused homepage** — image slideshow and highlights of RCMU activities.
- **About page** — the Unit's background, history and milestones.
- **Executive Committee** — profiles of the current committee.
- **E-Magazine** — access to the published editions of *රාජාලි සදෙස*.
- **Eagle Awards** — a dedicated page for the Eagle Awards 2026.
- **Media Competition** — information about the Thissa Jayawardhane Memorial All Island Media Competition.
- **Contact page** — official contact information and enquiry information.
- **PWA support** — web app manifest and installable-app metadata.
- **Social media integration** — links to RCMU's official social platforms.
- **Custom 404 and redirects** — removed routes are directed to the custom not-found page.
- **Accessibility and motion considerations** — semantic page structure and motion-aware styling.

## Technology Stack

| Area | Technologies |
| --- | --- |
| Markup | HTML5 |
| Styling | CSS3 |
| Client-side functionality | Vanilla JavaScript (ES6+) |
| Typography | Locally hosted HONOR Sans font files |
| Icons and identity assets | SVG and PNG assets |
| PWA metadata | Web App Manifest |
| Hosting / deployment | Cloudflare Pages |

> **Architecture note:** The current repository contains a static, client-side website built with HTML, CSS and JavaScript. It does not currently include a server-side application, API service or database. The project is documented according to the implementation present in this repository.

## Project Structure

```text
rcmu.richmond/
├── assets/
│   ├── css/              # Main, responsive, animation and brand styles
│   ├── fonts/            # Locally hosted HONOR Sans font family
│   ├── icons/            # RCMU logos and favicon assets
│   ├── images/           # Website, event, slideshow and team imagery
│   └── js/               # Navigation, slideshow and client-side scripts
├── components/
│   ├── navbar.html       # Shared navigation component
│   └── footer.html       # Shared footer component
├── 404.html              # Custom not-found page
├── _redirects            # Hosting redirects for removed routes
├── about.html
├── contactus.html
├── cww-kannangara-day.html
├── e-magazine.html
├── eagle-awards-2026.html
├── executive-committee.html
├── index.html
├── join-comp.html
├── manifest.webmanifest  # PWA metadata
├── robots.txt
└── sitemap.xml
```

## Run Locally

No package installation or build step is required for the current static implementation.

1. Clone the repository:

   ```bash
   git clone https://github.com/Richmond-College-Media-Unit/rcmu.richmond.git
   ```

2. Open the project folder:

   ```bash
   cd rcmu.richmond
   ```

3. Serve the folder using a local development server (for example, the **Live Server** extension in Visual Studio Code).

4. Open the local address provided by the development server.

> Use a local web server rather than opening the HTML files directly, because the shared navigation and footer are loaded using JavaScript `fetch()` requests.

## Deployment

The website is published through **Cloudflare Pages**.

For updates, commit and push the changes to the connected GitHub branch. Cloudflare Pages can then build and deploy the updated static site according to the repository's Pages configuration.

Live website: **https://rcmu-richmond.pages.dev/**

## Content and Contributions

This repository contains the website implementation and its supporting media assets. Before submitting changes:

- Keep the RCMU identity, official wording and visual standards consistent.
- Check layouts on mobile and desktop screen sizes.
- Reuse the shared navigation and footer components.
- Keep asset paths and page links accurate.
- Do not add private credentials, access tokens or confidential student information to the repository.

## Credits

**Project:** Richmond College Media Unit Official Website  
**Organisation:** Richmond College Media Unit, Sri Lanka  
**Motto:** Explore The Truth  
**Website development:** Designed and developed for the Richmond College Media Unit.

---

<p align="center">
  <strong>RICHMOND COLLEGE MEDIA UNIT</strong><br>
  <em>Explore The Truth</em>
</p>
