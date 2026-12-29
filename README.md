# Contents of my Site
This Repo contains files of my portfolio site. Some bad vibe coded stuff :(

## GitHub Pages

`.github/workflows/deploy.yml` builds and deploys `dist/` on every push to `main`
(and via **Run workflow** in the Actions tab). GitHub fetches fresh repo and
CTFtime data during `npm run build`, falling back to the committed snapshots if
a fetch fails.

To serve from the domain root at `https://doddleduck.github.io`, rename the
GitHub repo to `doddleduck.github.io`, then in **Settings → Pages** set
**Build and deployment → Source** to **GitHub Actions**.

`astro.config.mjs` defaults `site` to `https://doddleduck.github.io`; the
workflow's optional `SITE_URL` repository variable can override it (e.g. for a
custom domain). If you keep the repo named `Portfolio` instead, set `base:
'/Portfolio'` in `astro.config.mjs` and `SITE_URL` to
`https://doddleduck.github.io/Portfolio/`.
