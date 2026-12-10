# Adithya M — Academic & Portfolio Website

Static multi-page academic portfolio website for **Adithya M** (Assistant Professor, Department of Computer Science & Engineering, Canara Engineering College, Mangaluru).

**Live Site:** https://adithyaneurallab.github.io/Webpage/

## Pages

- `index.html` — Overview, portfolio directory, and Contribution to Open Source Community (6 PyPI Python packages)
- `about.html` — Academic background and biography
- `experience.html` — Teaching and industry experience
- `research.html` — Funded research (CSRG), patent framework, and publications
- `projects.html` — Contribution to Open Source Community (Python packages on PyPI) and 14 filterable GitHub &amp; academic projects
- `events.html` — Academic events and institutional activities
- `talks.html` — Invited talks and workshops
- `credentials.html` — Certifications and credentials
- `contact.html` — Contact details and professional links (LinkedIn, GitHub, PyPI)

## Security & Privacy

- **HTTPS Enforced:** Hosted on GitHub Pages with **Enforce HTTPS** enabled.
- **Content Security Policy (CSP):** Configured in both HTML `<meta http-equiv="Content-Security-Policy">` tags (for GitHub Pages) and `_headers` (for Netlify/Cloudflare Pages), restricting scripts to `'self'` + the SHA-256 hash of the inline theme initializer, and allowing fonts only from `fonts.googleapis.com` and `fonts.gstatic.com`.
- **Additional Headers (`_headers`):** `X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`, `Referrer-Policy: strict-origin-when-cross-origin`, and `Permissions-Policy`.
- **Private Files Excluded:** `.gitignore` excludes `description/` (such as `Description.docx`) and OS metadata so source documents are never published to the web root.

## Optional: Custom Domain Setup (GitHub Pages)

1. In your DNS provider, add:
   - For an apex domain (`example.com`), `A` records pointing to GitHub Pages IPs:
     - `185.199.108.153`
     - `185.199.109.153`
     - `185.199.110.153`
     - `185.199.111.153`
   - For a subdomain (`www.example.com`), a `CNAME` record pointing to `adithyaneurallab.github.io`.
2. In the GitHub repository, go to **Settings → Pages → Custom domain**, enter your domain, and click **Save**.
3. Wait for the TLS certificate to provision, then confirm **Enforce HTTPS** is checked.

## License

Licensed under the [MIT License](LICENSE).
