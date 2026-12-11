# Linkish.pub

A static website for Linkish link-building and manual outreach services, hosted with GitHub Pages.

## Website pages

- `index.html` — home
- `services.html` — services
- `donor-catalog.html` — public donor catalog
- `blog.html` — blog index
- `about.html` — about
- `contact.html` — contact form

## Publish the website

In GitHub, open **Settings → Pages**. Under **Build and deployment**, select **Deploy from a branch**, choose branch **main** and folder **/(root)**, then save. The published address for this repository is normally:

`https://buhoi2025.github.io/linkish.pub/`

## Connect the public Google Sheets catalog

1. Keep your full/private donor database private. Do not publish the master sheet.
2. Create a separate Google Sheets tab named, for example, `Public`, containing only fields safe to show publicly.
3. Exclude adult sites and every row that should not be public. Use a `Show_Public` column with value `1` for rows approved for publication.
4. Publish only that Public tab as CSV using **File → Share → Publish to web**. Copy its CSV URL.
5. Open `assets/js/config.js` and paste the URL into `SHEET_CSV_URL`.

The catalog reads the published CSV in the visitor's browser. Do not include prices, webmaster contacts, private notes, or sensitive data in the published tab. Treat anything in a published sheet as public.

Expected column names (case-insensitive; common variations are supported): `Domain`, `DR`, `Traffic`, `RD`, `LD`, `GEO`, `Link_Type`, `Show_Public`. Optional niche columns can be named `CBD`, `Gambling`, `Pharma`, `Crypto`, `Dating`, `Banner`, and `Homepage`; use `1` for yes and `0` for no. Adult rows are excluded when an `Adult` or `Adult_Niche` column is present and set to 1.

## Activate email delivery for the contact form

The form currently opens the visitor's email application as a fallback. To receive submissions directly through a web form, create a Formspree form, verify the receiving email address, and paste its endpoint into `FORMSPREE_ENDPOINT` in `assets/js/config.js`. Do not paste private API keys into this public repository.

## Add a blog article

1. Create a new HTML file in the repository root, for example `my-new-article.html`.
2. Copy the header/footer structure from an existing page and add the article content inside `<main>`.
3. Add a card linking to the new file in `blog.html`.
4. Commit the changes to branch `main`. GitHub Pages will publish the update automatically after deployment.

## Important limitations

GitHub Pages is static hosting: it does not run server-side code or keep donor data private once published. The public catalog is read-only and depends on a deliberately limited, published CSV. The contact form needs a third-party form endpoint for direct submission.
