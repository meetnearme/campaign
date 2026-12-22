# Save IRL from Big Tech & Private Equity

Two static Meet Near Me campaign concepts built with Eleventy. Netlify runs `pnpm run build` and serves `_site/`. The repository contains the editable sources; `_site/` is generated locally and on Netlify.

## Preview

With Node.js 22+ and pnpm:

```sh
pnpm install --frozen-lockfile
pnpm start
```

Run `pnpm run build` to produce:

- `_site/index.html` — landing page, publisher stories and ZIP calculator.
- `_site/kickstarter.html` — campaign mockup, map, rewards, simulated pledges and updates.
- `_site/robots.txt` — disallows crawling for all user agents.

Both HTML files embed their artwork, fonts, scripts and ZIP data. Keep them together if sharing offline. The film and external links require a connection.

## Campaign preview

Try ZIP `76701` and a $100 pledge. Waco goes from 92 to 102 listings and unlocks a vote. Reset the preview to restore the sample totals. The mockup accepts no payments. The pledge exists only in the current page, and the Save button stores a local browser preference.

- Edit sample counts, rewards and campaign settings in `src/_data/campaign.json`. The `examples` values count listings, each worth $10. Keep leading zeroes in ZIP keys.
- Edit local and national milestones in `src/_includes/project.js`. Coordinates cover 33,642 Census ZIP areas projected onto a US map. This is an approximation of postal geography.
- `src/index.njk` and `src/kickstarter.njk` contain the page copy. The landing page’s campaign links currently point to the mockup.

For a live Kickstarter campaign, publish dated map snapshots and milestone charts in the story and updates. The interactive map and calculator can stay on the hosted site. Confirm the funding goal, fulfillment commitments, voting process, partner permissions, imagery rights and ticket commission language before launch.

## Search visibility

Both HTML templates set `noindex, nofollow`. Netlify also sends `X-Robots-Tag: noindex, nofollow`, and `src/robots.txt` disallows crawling. These settings do not control access or prevent indexing of a public GitHub repository. A crawler blocked by `robots.txt` may still list a URL it discovers elsewhere without seeing its `noindex` directive. Keep the repository and deployment access-restricted if confidentiality is required.

## References

- [Meet Near Me](https://meetnear.me/about), [plans](https://meetnear.me/pricing), and [publisher film](https://www.youtube.com/watch?v=pcN1T3wEG_Q).
- [The Waco Buzz](https://www.thewacobuzz.com/events/), [Catskill Crew](https://catskillcrew.com/calendar), [WyoFile](https://wyofile.com/wyoming-events/) and [The Montclair Pod](https://montclairpod.com/events/). The Waco fee split is based on the campaign brief.
- [Open Legend](https://www.kickstarter.com/projects/seventhsphere/open-legend-open-source-rpg-and-amaureas-dawn-sett) and [campaign updates](https://openlegend.backerkit.com/hosted_preorders/project_updates?page=12) informed the stretch goals.
- Art credits and licenses for Poppins, IBM Plex Sans, US Atlas and us-zips are embedded through `src/_includes/sources.njk`.
