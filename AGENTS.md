# JEWEL

This repository publishes the JEWEL funnel to https://maxmoneysix-dev.github.io/jewel-live-funnel/ from the root of `main` through GitHub Pages. Keep changes specific to JEWEL and preserve the `/jewel-live-funnel/` base for public assets and links.

## Pre-monetization

Run `node .github/scripts/check-release.mjs` before proposing a release. GitHub Actions runs the same command on pull requests, on pushes to `main`, and on a daily schedule. Check the rendered site as well. The source scan covers common affiliate URL forms in shipped HTML, JavaScript, and JSON.

When changing either shared script, update its `v` query value where HTML loads it. The release check prints the expected version for every affected page.

Keep direct Amazon product links untagged. MAX links to JEWEL product guides. Before proposing any change to this policy, obtain documented confirmation of the registered website scope and account eligibility, verify the exact product variants and authorized tracking IDs, and check disclosures in the rendered experience.

## Measurement and release

Use the shared analytics bus in `assets/site.js`. Cloud collection starts only after the visitor opts in. Send event types, the page path, and approved product or placement codes. Keep visitor identifiers, URL queries, and messages typed into MAX out of cloud analytics. Use isolated test data to validate the collector and keep test events out of production. Use Associates reports for Amazon sales and revenue.

Review and test changes on a branch before merging to `main`. Confirm the deployed commit and public behavior after merging. Record the prior production SHA so the release can be reverted.
