# Deploying bhoomikapatel.com (two Hostinger accounts)

- **Account B** owns the domain `bhoomikapatel.com` (it was purchased there).
- **Account A** hosts the website files.

The site is static (HTML/CSS/JS), so it doesn't need a build step, a database or Node. Any Hostinger web hosting plan works.

Upload package: `D:\Portfolio\bhoomikapatel-site.zip` must contain `index.html`, `favicon.svg`, `assets/`, the four project folders, `projects/` and the nine section folders. Re-zip it after any change, because an older zip will not include the project pages.

---

## Step 1: Add the website in Account A (hosting)

1. Log in to **Account A** and go to **hPanel → Websites → Add website**.
2. Choose **Custom website / Empty website**. When asked for a domain, choose **Use an existing domain** and enter `bhoomikapatel.com`.
3. Hostinger will say the domain isn't pointed yet. That's expected. Write down:
   - the **nameservers** (usually `ns1.dns-parking.com` and `ns2.dns-parking.com`), and
   - the **website IP address** (hPanel → Websites → your site → Dashboard → Plan details).

## Step 2: Point the domain from Account B

Log in to **Account B → Domains → bhoomikapatel.com**. Pick **one** option.

### Option A: Change nameservers (simplest)
1. Open **DNS / Nameservers → Change nameservers**.
2. Enter the two nameservers from Step 1 and save.
3. DNS for the domain is now managed from Account A.

### Option B: Keep nameservers and edit DNS records
In **Account B → Domains → bhoomikapatel.com → DNS records**:

| Type  | Name  | Points to                   | TTL  |
|-------|-------|-----------------------------|------|
| A     | `@`   | *IP address from Account A* | 3600 |
| CNAME | `www` | `bhoomikapatel.com`         | 3600 |

Delete any **other** A record on `@` and any other CNAME or A record on `www` (for example the default parking records).

> Propagation usually takes 15 minutes to a few hours, and up to 24 hours at most. Check progress at <https://dnschecker.org> by searching `bhoomikapatel.com`.

## Step 3: Upload the files (Account A)

1. **Account A → Files → File Manager → `public_html`**.
2. Delete the placeholder `default.php` or `index.php`.
3. Upload `bhoomikapatel-site.zip`, right-click it and choose **Extract** into `public_html`.
4. Check that `index.html`, `favicon.svg`, `assets/` and the page folders (`mql-routing/`, `leadership/` and the rest) sit **directly inside** `public_html`, not inside a subfolder. Then delete the zip.

## Step 4: Turn on SSL (HTTPS)

In **Account A → Websites → your site → Security → SSL**, install the free SSL certificate for `bhoomikapatel.com` and `www`. It can only be issued **after** DNS points to Account A.

## Step 5: Upload `.htaccess` (only after SSL shows "Active")

Upload `D:\Portfolio\Portfolio\.htaccess` into `public_html`. It forces `https://www.bhoomikapatel.com`, adds caching, and blocks public access to `.md` files, `.gitignore` and the `.git` folder. If you upload it before SSL is active, the site won't load.

## Step 6: Check it's working

- `https://www.bhoomikapatel.com` loads with a padlock.
- `https://www.bhoomikapatel.com/README.md` and `https://www.bhoomikapatel.com/.git/HEAD` are refused ("Forbidden" or "Not Found").
- `http://bhoomikapatel.com` redirects to `https://www.bhoomikapatel.com`.
- The filters on the Power BI dashboard page change the numbers.
- `https://www.bhoomikapatel.com/mql-routing/` opens the MQL routing project page.
- `https://www.bhoomikapatel.com/projects/mql-routing-speed-to-lead.html` (the old address) lands on `/mql-routing/`.
- `https://www.bhoomikapatel.com/leadership/` opens the home page at Leadership.
- "View the workflow" and "View the Clay table" open the screenshots.
- The email buttons open a message to itsbhoomikapatel@gmail.com.

---

## Updating the site later
- **Before each push or upload:** run `node tools/bump-version.js` in the site folder. It updates the `?v=` value on every CSS and JS link in `index.html` and `projects/`, so visitors get the new files instead of a cached copy. Commit the changed pages with the rest of your work.
- **Manual:** re-zip `index.html`, `favicon.svg`, `sitemap.xml`, `robots.txt`, `assets/`, `projects/`, the four project folders (`mql-routing/`, `signal-based-outbound/`, `persona-nurture/`, `peakfield-dashboard/`) and the nine section folders (`work/`, `revops/`, `leadership/`, `experience/`, `approach/`, `skills/`, `about/`, `faq/`, `contact/`), then upload and extract in `public_html` (overwrite the existing files).
- **Auto-deploy from GitHub:** push the repo to `https://github.com/BhoomikaPateI/Portfolio`. Then in **Account A → hPanel → Advanced → Git**, add the repository (branch `main`, directory empty) and enable **Auto Deployment** with the webhook in GitHub → Settings → Webhooks. `public_html` must be empty for the first Git deploy. If the repo is private, add Hostinger's SSH key under GitHub → Settings → Deploy keys.

## Show the live Power BI report (optional)
The dashboard page already has a web version and a screenshot. To add the live report from Power BI:

1. Open the Peakfield report at `app.powerbi.com`.
2. Choose **File → Embed report → Publish to web (public)**, then **Create embed code**.
3. Copy the link under "Link you can send in email". It starts with `https://app.powerbi.com/view?r=`.
4. In `peakfield-dashboard/index.html`, paste it between the quotes of `data-pbi-embed=""` and upload the file.

Before you publish: "Publish to web" makes the report and its underlying rows public, and your Power BI admin must allow it. The model has a Company column with real company names next to simulated deal values, so remove or rename that column first.

## Alternative: keep everything in one account
Ask Hostinger support (from Account B) to move the domain to Account A. After the move, skip Step 2, because the domain and hosting will be in the same account.
