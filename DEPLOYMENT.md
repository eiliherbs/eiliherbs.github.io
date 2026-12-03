# Deploy to GitHub Pages

The site is a static Vite build. GitHub Pages serves one custom domain. That domain is `eiliherbs.com`. `eiliherbs.gr` does not get a Pages certificate from this site. Redirect it at the registrar.

`public/CNAME` contains `eiliherbs.com`. Vite copies it into `dist/` on every build. `public/404.html` sends a deep link such as `/b2b-portal` to `/?redirect=/b2b-portal`. The script in `index.html` restores the path before React Router starts. `vite.config.ts` sets `base` to `/` because the site is served at the domain root.

## 1. Repository settings

1. Push the repository to GitHub.
2. Settings → Pages → Build and deployment → Source: **GitHub Actions**.
3. Settings → Secrets and variables → Actions:
   - Secret `VITE_SUPABASE_URL`
   - Secret `VITE_SUPABASE_ANON_KEY`
   - Variable `VITE_DEMO_MODE` = `false` for the public site. Set it to `true` only for a temporary demo build. The demo button is a local bypass and must not stay on a live wholesale portal.
4. Do not add the service-role key.

`.github/workflows/pages.yml` builds on every push to `main` and deploys the `dist` folder.

## 2. DNS for eiliherbs.com

At the DNS host for `eiliherbs.com`:

Apex (`@`):

| Type | Value |
| --- | --- |
| A | `185.199.108.153` |
| A | `185.199.109.153` |
| A | `185.199.110.153` |
| A | `185.199.111.153` |
| AAAA | `2606:50c0:8000::153` |
| AAAA | `2606:50c0:8001::153` |
| AAAA | `2606:50c0:8002::153` |
| AAAA | `2606:50c0:8003::153` |

`www`:

| Type | Name | Value |
| --- | --- | --- |
| CNAME | `www` | `<github-user-or-org>.github.io` |

The CNAME target is the GitHub Pages host, without the repository name and without `https://`.

In the repository: Settings → Pages → Custom domain → `eiliherbs.com`. Wait until DNS checks pass, then enable **Enforce HTTPS**. Remove extra A, AAAA, or CNAME records on `@` and `www`. Extra records block the certificate.

GitHub's current addresses are documented at <https://docs.github.com/en/pages/configuring-a-custom-domain-for-your-github-pages-site/managing-a-custom-domain-for-your-github-pages-site>. If those addresses change, follow that page rather than an old copy of this file.

## 3. eiliherbs.gr

At the `.gr` registrar, forward the apex and `www` to `https://eiliherbs.com` with a permanent redirect. Do not add `eiliherbs.gr` as a second Pages custom domain on this repository. Pages issues a certificate for the single host in `CNAME`.

## 4. Supabase before taking orders

1. Create a project and paste `supabase/schema.sql` into the SQL editor.
2. Authentication → Providers → Email. Disable public sign-up.
3. Create a buyer in Authentication, then insert `merchants` with that user id and `approved = true`.
4. Replace the placeholder product prices. Set `figures_are_placeholder` to `false` only when the price list is real.
5. Put the project URL and anon key in the Actions secrets and redeploy.

Until those keys exist, a production build still shows the marketing site. Portal sign-in has no demo button, and the contact form tells the visitor the message stayed in the browser.
