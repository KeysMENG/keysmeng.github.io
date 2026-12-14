# Hu Meng research portfolio

Published on GitHub Pages.

- Edit **content.json** for page titles, biographies, projects, and links. The text blocks support basic HTML for trusted links and lists.
- Edit **styles.css** for the design. The existing public Wix lab image and portrait are stored under **assets/** so visitors do not depend on Wix JavaScript.
- From PowerShell in the repository run `python build.py`. This generates the HTML files. Open **index.html** to preview the whole site locally.
- After reviewing, commit the source and generated files and push to the **main** branch. GitHub Pages then deploys from that branch. Do not add credentials or private files to this public repository.

Wix served as the visual reference. The static site does not copy the Wix banner, contact-form backend, unpublished data, or chart code.

## Research map

Edit `research-map.json` to update the institution, project, research skill, evidence type, and public reference for each path. Run `python build.py` afterward. The color bands indicate links, not numeric weights or proficiency. The map appears under Profile and is linked from Training and Research.

For Wix-to-GitHub differences and page mapping, see [WIX_MIGRATION.md](WIX_MIGRATION.md). Run `python check_site.py` before publishing.

## Contact form setup

The form stays off until `contact-form.json` contains a verified public Formspree form ID instead of `null`. Set the Gmail recipient in the Formspree dashboard; never put the address or a deploy/API key in this repository. Rebuild and run the site checks, then verify delivery by sending one harmless test from the live Contact page and checking the recipient inbox.
