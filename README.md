# bhoomikapatel.com

Portfolio site for Bhoomika Patel: AI automation, GTM and data analytics, demand generation.

- Static HTML/CSS/JS with no build step
- 3D hero globe (Three.js), scroll motion (GSAP) and interactive project demos
- Blue design with **dark, light and white** themes, remembered per visitor
- Official tool, school and certification logos in their own colours, each on a white tile

## Structure
```
index.html                 page content
projects/                  one page per HubSpot project, with a flow chart and calculators
assets/css/style.css       design tokens and all styles
assets/css/case.css        project pages, flow charts and calculators
assets/js/main.js          theme switcher, navigation, project demos, motion
assets/js/calculators.js   simulators and calculators on the project pages
assets/js/hero3d.js        Three.js hero globe
assets/img/                n8n workflow, Clay table and Power BI screenshots
assets/img/logos/          official tool, school and certification logos
assets/img/proof/          HubSpot and Gmail screenshots for the project pages (setup and live proof)
favicon.svg
.htaccess                  HTTPS + www redirect and caching (Apache/Hostinger)
DEPLOY.md                  step-by-step Hostinger deployment
CONTENT-STYLE.md           writing rules for site copy
```

## Edit content
Search `index.html` for `TODO` to find what's still open: the LinkedIn URL and a portrait photo.

## Project pages
Three projects have their own page in `projects/`: MQL routing and speed-to-lead, signal-based outbound, and persona nurture.

- Each page has the same sections: problem, what I built, flow chart with a simulator, calculator, setup, live test and skills used.
- The flow chart is inline SVG. Each step has a `data-node` name and each connector a `data-edge` name, which the simulator uses to light up a path.
- The rules in `assets/js/calculators.js` (score points, the 70-point threshold, tiers, persona keywords, wait times) come from the HubSpot builds. If a build changes, update the page text and the script together.
- The home page cards use a simplified flow chart made of HTML lists (`.mfc`).
- These are demo builds on sample scenarios. Each page says so.
- Screenshots live in `assets/img/proof/` as a full image and a `-thumb` version. Before adding a new one, cover any private email or street address and crop Gmail captures to the emails only.

## Logos
Each tool name can show its logo: `<img class="brand-logo" src="assets/img/logos/NAME.svg" alt="" />` before the name.

- Skills cards use `<ul class="tools">` for tools (logo + name) and `<ul class="tags">` for methods.
- Elsewhere, a tag with a logo is `<li class="has-logo">`.
- To add a tool, save its official logo in `assets/img/logos/` (SVG preferred) and copy an existing item.
- `sql.svg` is a generic database icon, because SQL has no brand logo.
- Sources: the open-source collections gilbarbara/logos, Simple Icons and svgl, each company's own website (Clay, Apollo, 6sense, Instantly, Charusat), and Wikimedia (Dynamics 365, George Brown College, Saskatchewan Polytechnic).
- Logos are trademarks of their owners. Keep their colours and shapes unchanged.

## Run locally
Serve the folder with any static server, e.g. `npx serve .`. Opening `index.html` directly may block the 3D module.
