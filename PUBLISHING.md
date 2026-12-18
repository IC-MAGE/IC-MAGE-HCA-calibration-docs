# Publishing the walkthroughs

The public repository holds the site and the plotted data only. The notebooks, calculation code and
processed data stay in the private `IC-MAGE-HCA-calibration` repository.

## First setup

1. In the repository settings, select **Pages → Build and deployment → Source → GitHub Actions**.
2. Restrict deployments in **Settings → Environments → github-pages** to `main`.
3. Before the first push, check that every published CSV holds only plotted data and that figures and
   text may be shared.

## Update the pages

1. Edit the notebooks in the private repository (`dev_working area/08_calibration_walkthrough_ui`).
2. Export the pages into a clone of this repository:

   ```sh
   python publish/export_docs.py <path to IC-MAGE-HCA-calibration-docs>
   ```

   This rewrites `docs/clay/` (pages and figures), `tutorials/Cowden till/plotted data/` and
   `tutorials/Cowden till/parameters/`.
3. Check the site locally with a Jekyll installation matching [GitHub Pages](https://pages.github.com/versions/):

   ```sh
   jekyll build --source docs --destination _site
   python tools/check_site.py
   ```

4. Update `compatibility.yml`, commit on a short branch and open a pull request. The
   **Check and publish Pages** workflow builds the site and checks the links. Merging into `main` deploys it.
