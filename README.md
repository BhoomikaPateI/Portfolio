# bhoomikapatel.com

Portfolio site for Bhoomika Patel: AI automation, GTM and data analytics, demand generation.

- Static HTML/CSS/JS with no build step
- 3D hero globe (Three.js), scroll motion (GSAP) and interactive project demos
- Blue-only design with **dark, light and white** themes, remembered per visitor

## Structure
```
index.html                 page content
assets/css/style.css       design tokens and all styles
assets/js/main.js          theme switcher, navigation, project demos, motion
assets/js/hero3d.js        Three.js hero globe
assets/img/                n8n workflow and Clay table screenshots
favicon.svg
.htaccess                  HTTPS + www redirect and caching (Apache/Hostinger)
DEPLOY.md                  step-by-step Hostinger deployment
CONTENT-STYLE.md           writing rules for site copy
```

## Edit content
Search `index.html` for `TODO` to find what's still open: the LinkedIn URL and a portrait photo.

## Run locally
Serve the folder with any static server, e.g. `npx serve .`. Opening `index.html` directly may block the 3D module.
