# bhoomikapatel.com

Portfolio site for Bhoomika Patel, positioned for RevOps, Demand Generation, GTM and AI Automation roles. Based in Toronto and open to relocation across Canada.

- Static HTML, CSS and vanilla JavaScript. No build step, no frameworks and no third-party scripts
- Apple-style design built on one set of tokens at the top of `assets/css/style.css`
- Type: the system font (SF Pro) on Apple devices, self-hosted Inter everywhere else
- Colours: text `#1d1d1f`, grey `#6e6e73`, backgrounds white and `#f5f5f7`, one dark section, and one accent blue (`#0455BF`) used only on buttons and links
- Pip, the hero mascot, is inline SVG animated with CSS and the Web Animations API

## Structure
```
index.html                 home page
mql-routing/               project page: MQL routing and speed to lead
signal-based-outbound/     project page: signal-based outbound and deal handoff
persona-nurture/           project page: persona nurture and sales handoff
peakfield-dashboard/       project page: the Power BI dashboard
projects/                  the old .html addresses, kept as redirects to the folders above
work/, leadership/, …      one small folder per home page section (see Addresses)
assets/bhoomika.jpg        About photo (square, 800 x 800)
assets/css/style.css       design tokens and every shared style, plus the home page sections
assets/css/case.css        project pages: flow charts, calculators and the dashboard
assets/fonts/              Inter 400, 600 and 700 (woff2) and its licence
assets/js/main.js          nav, scroll reveal, lightbox and the home page demos
assets/js/pip.js           Pip's motion (under 3KB)
assets/js/calculators.js   simulators and calculators on the project pages
assets/js/dashboard.js     filters, KPI tiles and charts on the Power BI dashboard page
assets/data/               dashboard data, aggregated from the Power BI model
assets/img/                n8n workflow, Clay table and Power BI screenshots
assets/img/logos/          official tool, school and certification logos
assets/img/proof/          HubSpot and Gmail screenshots for the project pages
assets/img/og/             link-preview images, one per page
sitemap.xml, robots.txt    for search engines
favicon.svg
.htaccess                  HTTPS + www redirect and caching (Apache/Hostinger)
tools/bump-version.js      updates the ?v= value on CSS and JS links (run before each push)
DEPLOY.md                  step-by-step Hostinger deployment
CONTENT-STYLE.md           writing rules for site copy
```

## Design tokens
Everything visual comes from the `:root` block at the top of `assets/css/style.css`. Change a value there, not in a component.

- **Type scale** (desktop / tablet / mobile): hero 80/64/48, section headline 56/48/40, tile headline 40/32/28, subhead 28/24/21, eyebrow and card title 21/19/17, body 17, caption 14, stat 48/40/32, footer 12. Nothing else is under 14px.
- **Breakpoints:** tablet at 1068px and below, mobile at 734px and below.
- **Spacing:** section padding 120/96/72px, card radius 18px, tile radius 28px, card padding 32px (24px on mobile).
- **Buttons:** `.btn .btn-primary` (filled) and `.btn .btn-ghost` (outline). At most two per section and one primary. Other actions are text links that end with " ›".
- **Cards:** every hover card is `.card`. Put `.card-link` on the title link to make the whole card clickable.
- **Motion:** add `data-reveal` to fade an element up once when it scrolls into view. All motion is off under reduced motion.

## Home page sections
Nav, Hero, Results, The short version, RevOps, Work, Leadership, Experience, Approach, Skills, About, FAQ, Contact, Footer.

- **Nav:** the links show in the bar when they fit and collapse to a menu when they don't. The same header is on every page.
- **Hero:** eyebrow with the four target areas, the headline, then five skills (three on the first line, two on the second, one per line on phones).
- **Pip:** the drawing is in the hero in `index.html`, the idle loops are CSS in `style.css` and the toss, blink and eye tracking are in `assets/js/pip.js`. Pip pauses offscreen, in a hidden tab and when the pause button is pressed. The parts that loop (float, shadow, antenna glow) and the tossed lead and check are separate layers, so the browser animates them without redoing layout. Keep it that way: animating shapes inside the SVG in a loop makes phones work on every frame.
- **Work:** seven builds, each on its own tile (`.feature`) with three numbers, three highlights, a "How it works" disclosure and its demo. Order: MQL routing, TNSC Lead Intelligence Engine, Peakfield dashboard, signal-based outbound, persona nurture, AI lead responder, Clay lead gen. The first three are the ones a visitor can open and use.
- **Certifications:** six entries in the Experience section, each with a "Show credential ›" link to the issuer's own page.

## Edit content
Search `index.html` for `TODO` to find what's still open:

- **FAQ, "When can you start?":** write the answer, then delete the word `hidden` from that question's `<details>` tag.

The site has no résumé download. It was removed in December 2026, so the résumé PDF is not part of the site.

The LinkedIn profile (`https://www.linkedin.com/in/aigtmp/`) is linked from the Contact section, every footer and each project page. To change it, search all `.html` files for `linkedin.com/in/`.

Every number on the site comes from the December 2026 resume or from a project's own build. When the resume changes, update the hero, Leadership, Experience and Skills sections together.

Demo projects lead with what was built (steps, measures, rules), not with a demo company's simulated performance.

The site is for full-time roles only. The Services section and consulting options were removed in December 2026, so don't add project or consulting calls to action.

## Speed
The home page sends about 80KB on first load and has no third-party scripts. In a Lighthouse test on a simulated slow 4G phone it shows content in about 1.1s and finishes its largest paint in about 1.7s. On desktop both are under 0.5s. What keeps it there:

- Text files are compressed by the server (`mod_deflate` in `.htaccess`). Check this is active on the host.
- Fonts are self-hosted and only one weight is preloaded.
- Images below the hero load lazily and have a set width and height.
- Scripts are deferred and small. Pip's script is under 3KB.

## Addresses
The home page is `https://www.bhoomikapatel.com/` and each section has its own address: `/work/`, `/revops/`, `/leadership/`, `/experience/`, `/approach/`, `/skills/`, `/about/`, `/faq/` and `/contact/`.

- Each of those is a small folder (`leadership/index.html`) that opens the home page at that section. The script in `assets/js/main.js` then puts the clean address back in the address bar.
- Links in the page stay ordinary anchors (`#leadership`). From a project page, link to `../#work`, never `../index.html#work`.
- On the home page, links to files start with `/` (`/assets/…`, `/mql-routing/`), so they keep working when the address bar shows `/leadership/`.
- To add a section: give it an `id`, copy one of the folders, change the two `#id` values in it, and add the id to `sectionPaths` in `main.js`.
- `.htaccess` redirects any `/index.html` address to `/`.

## Project pages
Four projects have their own page, each in its own folder: `/mql-routing/`, `/signal-based-outbound/`, `/persona-nurture/` and `/peakfield-dashboard/`. The old addresses under `/projects/…​.html` redirect to them, so links you have already shared keep working.

The MQL routing page is built around an industrial demand-response scenario (Ontario IESO and PJM). Link to it directly in applications for that sector: `https://www.bhoomikapatel.com/mql-routing/`.

- Each HubSpot page has the same sections: problem, what I built, flow chart with a simulator, calculator, setup, live test and skills used.
- The flow chart is inline SVG. Each step has a `data-node` name and each connector a `data-edge` name, which the simulator uses to light up a path.
- The rules in `assets/js/calculators.js` (score points, the 70-point threshold, tiers, persona keywords, wait times) come from the HubSpot builds. If a build changes, update the page text and the script together.
- The MQL routing tile on the home page uses a simplified flow chart made of HTML lists (`.mfc`, styled in `style.css`).
- These are demo builds on sample scenarios. Each page says so.
- Screenshots live in `assets/img/proof/` in three sizes: `-640` and `-1280` for the grid (the browser picks one by screen density) and `-full` for the full-size view. The `-full` file is twice the pixel size of the capture, so it stays sharp on high-density screens. Before adding a new one, cover any private email or street address and crop Gmail captures to the emails only. Capture new screenshots at 200% browser zoom so they start sharp.

## Power BI dashboard page
`peakfield-dashboard/index.html` shows the dashboard in three ways: a web version that visitors can filter, a screenshot of the report, and a slot for the live Power BI report.

- The web version reads `assets/data/peakfield-data.js`. It holds totals by channel, segment, market, speed to lead, attribution and month. It has no company or contact fields.
- The charts follow the DAX measures listed on the page. If the model changes, export the data again and update both.
- To show the live report, publish it from Power BI (steps in `DEPLOY.md`) and paste the link into `data-pbi-embed=""` on that page.

## Logos
Each tool name can show its logo: `<img class="brand-logo" src="assets/img/logos/NAME.svg" alt="" />` before the name.

- On the home page, each skill group has one row of logos (`<ul class="logo-row">`). Each logo has its name in a `title` and in hidden text for screen readers.
- Project pages use `<ul class="tools">` for logo and name chips.
- To add a tool, save its official logo in `assets/img/logos/` (SVG preferred) and copy an existing item.
- `sql.svg` is a generic database icon, because SQL has no brand logo.
- Sources: the open-source collections gilbarbara/logos, Simple Icons and svgl, each company's own website (Clay, Apollo, 6sense, Charusat), and Wikimedia (McKinsey, George Brown College, Saskatchewan Polytechnic).
- Logos are trademarks of their owners. Keep their colours and shapes unchanged.

## Run locally
Serve the folder with any static server, e.g. `npx serve .`.
