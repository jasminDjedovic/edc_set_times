# EDC Thailand 2026 · My lineup

A personal timetable for December 18–20 in Phuket. Everything is plain HTML, CSS and JavaScript. The artwork, icons and font are included.

## Publish on GitHub Pages

1. Put the extracted files and the assets folder in the root of your GitHub repository. The main branch should contain index.html directly.
2. In the repository, open Settings → Pages. Under Build and deployment, choose Deploy from a branch.
3. Select main and /(root), then save. Open the published link on your phone once the deployment finishes.

[GitHub Pages publishing instructions](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site)

## Switching schedules

**My lineup** opens with your 17 original slots. **Full schedule** shows all 126 published sets across six stages, starting in List. Tap **On now** to see every stage playing at the current Phuket time. Tap it again to return to the night. The two schedules remember their List or Timeline preference separately. Swipe the timeline sideways to reach more stages.

Tap any set, check **In my lineup** and save to add it. Marking a must-see also adds the set. Removing a set clears its star and keeps its note. The full schedule marks your picks and only shows clashes against your plan.

The 19 December snapshot marks revised slots **Updated**. Tap one to see the original details. Friday’s Vintage Culture slot now lists WhoMadeWho B2B Rafael and Sunday’s Green Velvet B2B Steve Angello slot now lists Steve Angello. Charlotte de Witte and Martin Garrix have revised times. Notes and stars follow these slots.

## Comparing sets

Timeline opens one night at a time. Each stage has a column, and the height of each set shows how long it lasts. Gold bars beside the clock mark clashes between visible sets. A double bar marks three sets playing at once. Tap a set to see the exact times and lengths of all its overlaps, even when filters hide some of those artists.

Switch to List for notes and a compact schedule. The two icons next to the days switch views on smaller screens. The browser remembers your last view.

List includes a short music guide for each set. In Timeline, tap a set to read it. Descriptions summarize typical styles and may differ from a particular performance. Tentative descriptions are marked “Likely” or “unconfirmed”.

## Festival map

Tap **Map** from either schedule, or **View stage map** within a set to keep the stage name above the map. Use + and − to zoom, drag to pan, and tap **Fit** to reset. The map is the original image linked by the [FestiPlannr December guide](https://festiplannr.com/festival/edc-thailand-2026/guide). The app downloads it separately so the schedule can still install if the image fails.

**Use photo** lets you choose a screenshot or photo instead. The photo stays on this device. **Use festival map** removes that copy and returns to the published map.

## Before heading out

Open the installed app online. After updating, close and reopen it if **Map** is missing. Check for **Schedule available offline** in the footer and **Map available offline** in the map panel. Turn on airplane mode with Wi-Fi off, reopen the app and check both the schedule and the map.

Tap any set to add a note or change its star. Clear a note and save to remove it. The published files include the initial schedule and priorities. Changes and notes stay in local storage for that browser and site. They do not sync between devices or between previews and the published site. Clearing site data removes them.

All times use the 24-hour clock in Thailand. Each night stays selected through its final set. The app follows the current night on mobile unless you manually select another. All overlapping sets are marked while playing.

## Maintain the plan

Edit lineup.js in start-time order. Use HH:MM and put after-midnight end times on the night they belong to. The fifth field is the music description. The optional sixth field accepts 'pick', 'must' or 'optional' for personal sets. Leave it out for other acts. The optional seventh field holds the original artist, start and end so the app can show revisions and keep using the original storage key.

Increment the version number in sw.js whenever you publish changed files so returning visitors download a fresh offline copy. Reload online after the new worker installs.

For local development run `python3 -m http.server 8000` from the project directory and open [localhost](http://localhost:8000/). The offline cache requires HTTPS or localhost.

The official set times are on the [Friday](https://thailand.edc.com/en/set-times/day-1/), [Saturday](https://thailand.edc.com/en/set-times/day-2/) and [Sunday](https://thailand.edc.com/en/set-times/day-3/) schedules. This planner is independent and does not pull changes automatically.

Ubuntu Sans © Canonical Ltd. See assets/font-license.txt.
