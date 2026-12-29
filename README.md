# Contents of my Site
This Repo contains files of my portfolio site. Some bad vibe coded stuff :(

## GitHub Pages

`.github/workflows/deploy.yml` builds and deploys `dist/` on every push to `main`
(and via **Run workflow** in the Actions tab). GitHub fetches fresh repo and
CTFtime data during `npm run build`, falling back to the committed snapshots if
a fetch fails.

To enable it, in the repo's **Settings → Pages**, set **Build and deployment →
Source** to **GitHub Actions**.

`astro.config.mjs` defaults `site` to `https://prabeershakya.github.io`, so the
Pages site must serve from the domain root (a `prabeershakya.github.io` repo or
a custom domain). For a project subpath, set the `SITE_URL` repository variable
and Astro's `base` accordingly.
