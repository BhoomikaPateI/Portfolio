# bhoomikapatel.com

Portfolio site for Bhoomika Patel, positioned for full-time GTM leadership, demand generation and revenue operations roles. Based in Toronto and open to relocation across Canada.

- Static HTML/CSS/JS with no build step
- 3D hero globe (Three.js), scroll motion (GSAP) and interactive project demos
- Blue and white design: `#0455BF`, `#438EF2` and white, in one light theme
- Apple-style type: the system font (SF Pro) on Apple devices and Inter everywhere else
- Official tool, school and certification logos in their own colours, each on a white tile

## Structure
```
index.html                 page content
projects/                  one page per project: three HubSpot builds and the Power BI dashboard
mql-routing/               short address that opens the MQL routing project page
assets/css/style.css       design tokens and all styles
assets/css/case.css        project pages, flow charts and calculators
assets/js/main.js          navigation, project demos, motion
assets/js/calculators.js   simulators and calculators on the project pages
assets/js/hero3d.js        Three.js hero globe
assets/js/dashboard.js     filters, KPI tiles and charts on the Power BI dashboard page
assets/data/               dashboard data, aggregated from the Power BI model
assets/img/                n8n workflow, Clay table and Power BI screenshots
assets/img/logos/          official tool, school and certification logos
assets/img/proof/          HubSpot and Gmail screenshots for the project pages (setup and live proof)
assets/img/og/             link-preview images, one per page
sitemap.xml, robots.txt    for search engines
favicon.svg
.htaccess                  HTTPS + www redirect and caching (Apache/Hostinger)
DEPLOY.md                  step-by-step Hostinger deployment
CONTENT-STYLE.md           writing rules for site copy
```

## Edit content
Search `index.html` for `TODO` to find what's still open: a portrait photo.

The resume PDF is left off the site on purpose, because it shows a phone number. The LinkedIn profile (`https://www.linkedin.com/in/aigtmp/`) is linked from the hero, the Contact section, every footer and each project page. To change it, search all `.html` files for `linkedin.com/in/`.

Every number on the site comes from the December 2026 resume or from a project's own build. When the resume changes, update the hero, Leadership, Experience and Skills sections together.

Demo projects lead with what was built (steps, measures, rules), not with a demo company's simulated performance.

The site is for full-time roles only. The Services section and consulting options were removed in December 2026, so don't add project or consulting calls to action.

## Project pages
Four projects have their own page in `projects/`: MQL routing and speed-to-lead, signal-based outbound, persona nurture and the Peakfield Power BI dashboard.

The MQL routing page is built around an industrial demand-response scenario (Ontario IESO and PJM). Link to it directly in applications for that sector: `https://www.bhoomikapatel.com/projects/mql-routing-speed-to-lead.html`, or the short form `https://www.bhoomikapatel.com/mql-routing/`.

- Each HubSpot page has the same sections: problem, what I built, flow chart with a simulator, calculator, setup, live test and skills used.
- The flow chart is inline SVG. Each step has a `data-node` name and each connector a `data-edge` name, which the simulator uses to light up a path.
- The rules in `assets/js/calculators.js` (score points, the 70-point threshold, tiers, persona keywords, wait times) come from the HubSpot builds. If a build changes, update the page text and the script together.
- The home page cards use a simplified flow chart made of HTML lists (`.mfc`).
- These are demo builds on sample scenarios. Each page says so.
- Screenshots live in `assets/img/proof/` as a full image and a `-thumb` version. Before adding a new one, cover any private email or street address and crop Gmail captures to the emails only.

## Power BI dashboard page
`projects/peakfield-pipeline-dashboard.html` shows the dashboard in three ways: a web version that visitors can filter, a screenshot of the report, and a slot for the live Power BI report.

- The web version reads `assets/data/peakfield-data.js`. It holds totals by channel, segment, market, speed to lead, attribution and month. It has no company or contact fields.
- The charts follow the DAX measures listed on the page. If the model changes, export the data again and update both.
- To show the live report, publish it from Power BI (steps in `DEPLOY.md`) and paste the link into `data-pbi-embed=""` on that page.

## Logos
Each tool name can show its logo: `<img class="brand-logo" src="assets/img/logos/NAME.svg" alt="" />` before the name.

- Skills cards use `<ul class="tools">` for tools (logo + name) and `<ul class="tags">` for methods.
- Elsewhere, a tag with a logo is `<li class="has-logo">`.
- To add a tool, save its official logo in `assets/img/logos/` (SVG preferred) and copy an existing item.
- `sql.svg` is a generic database icon, because SQL has no brand logo.
- Sources: the open-source collections gilbarbara/logos, Simple Icons and svgl, each company's own website (Clay, Apollo, 6sense, Charusat), and Wikimedia (McKinsey, George Brown College, Saskatchewan Polytechnic).
- Logos are trademarks of their owners. Keep their colours and shapes unchanged.

## Run locally
Serve the folder with any static server, e.g. `npx serve .`. Opening `index.html` directly may block the 3D module.
