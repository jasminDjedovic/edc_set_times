# EDC Thailand 2026 · My lineup

A personal timetable for December 18–20 in Phuket. Everything is plain HTML, CSS and JavaScript. The artwork, icons and font are included.

## Publish on GitHub Pages

1. Put the extracted files and the assets folder in the root of your GitHub repository. The main branch should contain index.html directly.
2. In the repository, open Settings → Pages. Under Build and deployment, choose Deploy from a branch.
3. Select main and /(root), then save. Open the published link on your phone once the deployment finishes.

[GitHub Pages publishing instructions](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site)

## Comparing sets

Timeline opens one night at a time. Each stage has a column, and the height of each set shows how long it lasts. Gold bars beside the clock mark clashes between visible sets. A double bar marks three sets playing at once. Tap a set to see the exact times and lengths of all its overlaps, even when filters hide some of those artists.

Switch to List for notes and a compact schedule. The two icons next to the days switch views on smaller screens. The browser remembers your last view.

## Before heading out

Open the published page online in the phone browser you intend to use. If you add it to your home screen, open it from there before entering notes. Wait for “Available offline” at the bottom, switch to airplane mode and reopen it to check the cache.

Tap any set to add a note or change its star. Clear a note and save to remove it. The published files include the initial schedule and priorities. Changes and notes stay in local storage for that browser and site. They do not sync between devices or between previews and the published site. Clearing site data removes them.

All times use the 24-hour clock in Thailand. Each night stays selected through its final set. The app follows the current night on mobile unless you manually select another. All overlapping sets are marked while playing.

## Maintain the plan

Edit lineup.js to change the published schedule. Use HH:MM and put after-midnight end times on the night they belong to. The optional fifth field accepts 'must' or 'optional'. Notes are keyed by festival date and artist name.

Increment the version number in sw.js whenever you publish changed files so returning visitors download a fresh offline copy. Reload online after the new worker installs.

For local development run `python3 -m http.server 8000` from the project directory and open [localhost](http://localhost:8000/). The offline cache requires HTTPS or localhost.

The official set times are on the [Friday](https://thailand.edc.com/en/set-times/day-1/), [Saturday](https://thailand.edc.com/en/set-times/day-2/) and [Sunday](https://thailand.edc.com/en/set-times/day-3/) schedules. This planner is independent and does not pull changes automatically.

Ubuntu Sans © Canonical Ltd. See assets/font-license.txt.
