const $ = selector => document.querySelector(selector);
const stages = $('#stage');
const favorites = $('#favorites');
const liveFilter = $('#live');
const main = $('main');
const columns = $('#columns');
const dialog = $('#name').closest('dialog');
const timeZone = 'Asia/Bangkok';
const clock = new Intl.DateTimeFormat('en-GB', {timeZone, hour: '2-digit', minute: '2-digit'});
const weekday = new Intl.DateTimeFormat('en-GB', {timeZone, weekday: 'long'});
const dateLabel = new Intl.DateTimeFormat('en-GB', {timeZone, day: 'numeric', month: 'short'});
const minute = 60000;
const halfHour = 30 * minute;
const viewKey = 'edc-thailand:2026:view';
const fullViewKey = 'edc-thailand:2026:full-view';

function festivalTime(date, time) {
  return Date.parse(date + 'T' + time + ':00+07:00');
}

function loadPreferences(key) {
  try {
    return JSON.parse(localStorage.getItem(key));
  } catch {
    return null;
  }
}

const days = lineup.map(({date, sets}) => {
  const evening = festivalTime(date, '18:00');
  const entries = sets.map(([artist, from, to, stage, sound, priority, original]) => {
    const key = 'edc-thailand:' + date + ':' + (original?.[0] ?? artist);
    const saved = loadPreferences(key);
    const start = festivalTime(date, from);
    const end = festivalTime(date, to) + (to < from ? 86400000 : 0);
    return {
      artist, from, to, stage, sound, priority, key, start, end, original,
      picked: saved?.picked ?? Boolean(priority),
      must: saved?.must ?? (priority === 'must'),
      note: saved?.note ?? '',
    };
  });
  for (const entry of entries) {
    entry.clashes = entries.filter(other =>
      other !== entry && other.start < entry.end && other.end > entry.start
    );
  }
  return {
    name: weekday.format(evening), date: dateLabel.format(evening),
    entries, end: Math.max(...entries.map(entry => entry.end)),
  };
});

function currentDay(now) {
  return days.find(day => day.end > now) ?? days.at(-1);
}

let automatic = currentDay(Date.now());
let selected = automatic;
let editing;
let full = false;
let timeline = loadPreferences(viewKey) !== 'list';
let personalStage = '';

function changeScope(showFull) {
  if (full === showFull) return;
  if (!full) personalStage = stages.value;
  full = showFull;
  stages.value = full ? '' : personalStage;
  liveFilter.setAttribute('aria-pressed', 'false');
  // Start the full schedule in List so all six stages fit on a phone.
  timeline = full ? loadPreferences(fullViewKey) === 'timeline' : loadPreferences(viewKey) !== 'list';
  main.classList.toggle('full', full);
  $('#mine').setAttribute('aria-pressed', !full);
  $('#full').setAttribute('aria-pressed', full);
  favorites.hidden = full;
  liveFilter.hidden = !full;
  update();
  focusSchedule();
}

$('#mine').onclick = () => changeScope(false);
$('#full').onclick = () => changeScope(true);

function changeView(useTimeline) {
  timeline = useTimeline;
  try {
    localStorage.setItem(full ? fullViewKey : viewKey, JSON.stringify(timeline ? 'timeline' : 'list'));
  } catch { /* Switching views still works without browser storage. */ }
  update();
  focusSchedule();
}

function focusSchedule() {
  const target = selected.section.querySelector(timeline ? '.now-line' : '.live:not([hidden])');
  if (target) {
    const top = $('.controls').offsetHeight + (timeline ? 110 : 12);
    window.scrollBy(0, target.getBoundingClientRect().top - top);
  } else if (main.getBoundingClientRect().top < 0) {
    window.scrollTo(0, main.offsetTop);
  }
}

$('#timeline').onclick = () => changeView(true);
$('#list').onclick = () => changeView(false);

function selectDay(day) {
  selected = day;
  for (const item of days) {
    item.tab.setAttribute('aria-pressed', item === day);
    item.section.classList.toggle('selected', item === day);
  }
}

function edit(entry, day) {
  editing = entry;
  $('#name').textContent = entry.artist;
  $('#sound').textContent = entry.sound;
  $('#info').textContent = day.name + ' ' + entry.from + '–' + entry.to + ' · ' + entry.stage;
  $('#revision').textContent = entry.original
    ? 'Originally ' + entry.original[0] + ' · ' + entry.original[1] + '–' + entry.original[2]
    : '';
  $('#picked').checked = entry.picked;
  const conflicts = $('#conflicts');
  conflicts.replaceChildren();
  const clashes = entry.clashes.filter(other => other.picked);
  if (clashes.length) {
    const heading = document.createElement('h3');
    heading.textContent = 'Overlaps in your lineup';
    conflicts.append(heading);
    for (const other of clashes) {
      const start = Math.max(entry.start, other.start);
      const end = Math.min(entry.end, other.end);
      const item = document.createElement('div');
      item.dataset.stage = other.stage;
      const artist = document.createElement('strong');
      artist.textContent = other.artist + (other.must ? ' · Must-see' : '');
      const when = document.createElement('span');
      when.textContent = clock.format(start) + '–' + clock.format(end) + ' · ' +
        (end - start) / minute + ' min · ' + other.stage;
      item.append(artist, when);
      conflicts.append(item);
    }
  }
  $('#text').value = entry.note;
  $('#priority').checked = entry.must;
  $('#storage').textContent = 'Notes and changes stay in this browser';
  dialog.showModal();
}

$('#priority').onchange = () => {
  if ($('#priority').checked) $('#picked').checked = true;
};
$('#picked').onchange = () => {
  if (!$('#picked').checked) $('#priority').checked = false;
};

$('#cancel').onclick = () => dialog.close();
$('form').onsubmit = event => {
  event.preventDefault();
  const changes = {picked: $('#picked').checked, note: $('#text').value.trim(), must: $('#priority').checked};
  try {
    localStorage.setItem(editing.key, JSON.stringify(changes));
  } catch {
    $('#storage').textContent = 'Couldn’t save. Enable storage for this site and try again.';
    return;
  }
  Object.assign(editing, changes);
  dialog.close();
  update();
};

function makeRow(entry, day) {
  const row = $('#set').content.firstElementChild.cloneNode(true);
  const times = row.querySelectorAll('time');
  times[0].textContent = entry.from;
  times[1].textContent = entry.to;
  times[0].dateTime = new Date(entry.start).toISOString();
  times[1].dateTime = new Date(entry.end).toISOString();
  row.dataset.stage = entry.stage;
  row.querySelector('.artist').textContent = entry.artist;
  row.querySelector('.venue').textContent = entry.stage;
  row.querySelector('.sound').textContent = entry.sound;
  row.querySelector('button').setAttribute('aria-description', entry.stage);
  row.querySelector('button').onclick = () => edit(entry, day);
  entry.row = row;
  return row;
}

for (const day of days) {
  const tab = document.createElement('button');
  tab.textContent = day.name.slice(0, 3) + ' ' + day.date.split(' ')[0];
  tab.setAttribute('aria-label', day.name + ' ' + day.date);
  tab.onclick = () => {
    liveFilter.setAttribute('aria-pressed', 'false');
    selectDay(day);
    update();
    focusSchedule();
  };
  $('nav').append(tab);
  day.tab = tab;

  const section = document.createElement('section');
  section.innerHTML = '<h3><span></span><time></time></h3>' +
    '<div class="chart"><div class="axis" aria-hidden="true"></div><div class="tracks"><ol></ol></div></div>' +
    '<div class="empty" hidden><p></p><button>Show all sets</button></div>';
  section.querySelector('h3 span').textContent = day.name;
  section.querySelector('time').textContent = day.date;
  const tracks = section.querySelector('.tracks');
  tracks.onscroll = () => {
    if (day === selected) columns.scrollLeft = tracks.scrollLeft;
  };
  section.querySelector('.empty button').onclick = () => {
    if (!full && !day.entries.some(e => e.picked)) {
      selectDay(day);
      changeScope(true);
      return;
    }
    liveFilter.setAttribute('aria-pressed', 'false');
    favorites.setAttribute('aria-pressed', 'false');
    stages.value = '';
    update();
  };
  for (const entry of day.entries) {
    section.querySelector('ol').append(makeRow(entry, day));
  }
  $('#schedule').append(section);
  day.section = section;
}

const venues = ['Kinetic Field', 'Circuit Grounds', 'Neon Garden', 'Stereo Bloom', 'Bionic Jungle', 'Boombox Stage'];
for (const venue of [...venues].sort()) stages.add(new Option(venue, venue));

// Split only at actual start/end times. A three-way clash gets one stripe,
// and back-to-back sets never count as simultaneous.
function overlaps(entries) {
  const points = [...new Set(entries.flatMap(e => [e.start, e.end]))].sort((a, b) => a - b);
  const spans = [];
  for (let i = 0; i < points.length - 1; i++) {
    const start = points[i];
    const count = entries.filter(e => e.start <= start && start < e.end).length;
    if (count > 1) spans.push({start, end: points[i + 1], count});
  }
  return spans;
}

function drawTimeline(day, visible, now) {
  const key = $('#key');
  const chart = day.section.querySelector('.chart');
  const axis = chart.querySelector('.axis');
  columns.replaceChildren();
  key.textContent = '';
  axis.replaceChildren();
  if (!visible.length) return;

  const lanes = venues.filter(stage => visible.some(e => e.stage === stage));
  if (!full) lanes.sort();
  const start = Math.floor(Math.min(...visible.map(e => e.start)) / halfHour) * halfHour;
  const end = Math.ceil(Math.max(...visible.map(e => e.end)) / halfHour) * halfHour;
  const position = time => (time - start) / minute;
  main.style.setProperty('--lanes', lanes.length);
  chart.style.setProperty('--minutes', position(end));
  main.classList.toggle('wide-grid', full || lanes.length > 3);
  const bands = overlaps(visible.filter(e => e.picked));
  key.textContent = bands.length ? 'Clash' : 'Time';
  key.classList.toggle('key', bands.length > 0);
  for (const stage of lanes) {
    const label = document.createElement('span');
    label.textContent = stage;
    label.dataset.stage = stage;
    columns.append(label);
  }
  function mark(kind, time, label = '') {
    const line = document.createElement('span');
    line.className = kind;
    line.style.setProperty('--at', position(time));
    line.textContent = label;
    axis.append(line);
    return line;
  }
  for (let time = start; time <= end; time += halfHour) {
    mark('tick', time, clock.format(time));
  }
  for (const band of bands) {
    const bar = mark('band', band.start);
    bar.style.setProperty('--duration', (band.end - band.start) / minute);
    bar.classList.toggle('triple', band.count > 2);
  }
  if (now >= start && now < end) mark('now-line', now, clock.format(now));
  for (const e of visible) {
    e.row.style.gridColumn = lanes.indexOf(e.stage) + 1;
    e.row.style.gridRow = (position(e.start) + 1) + ' / ' + (position(e.end) + 1);
  }
  columns.scrollLeft = chart.querySelector('.tracks').scrollLeft;
}

function update() {
  const now = Date.now();
  main.classList.toggle('timeline', timeline);
  $('#timeline').setAttribute('aria-pressed', timeline);
  $('#list').setAttribute('aria-pressed', !timeline);
  $('#now').textContent = clock.format(now);
  const nextDay = currentDay(now);
  if (nextDay !== automatic && !dialog.open) {
    if (selected === automatic) selectDay(nextDay);
    automatic = nextDay;
  }
  const onlyMust = !full && favorites.getAttribute('aria-pressed') === 'true';
  const onlyLive = full && liveFilter.getAttribute('aria-pressed') === 'true';
  $('#selection').textContent = stages.value || 'All stages';
  for (const day of days) {
    if (full && day !== selected) continue;
    const visible = day.entries.filter(e => (full || e.picked) &&
      (!onlyMust || e.must) && (!onlyLive || (e.start <= now && now < e.end)) &&
      (!stages.value || stages.value === e.stage));
    day.section.querySelector('.chart').hidden = !visible.length;
    const empty = day.section.querySelector('.empty');
    empty.hidden = visible.length > 0;
    const noPicks = !full && !day.entries.some(e => e.picked);
    empty.querySelector('button').textContent = noPicks ? 'Browse full schedule' : 'Clear filters';
    empty.querySelector('p').textContent = (onlyLive ? 'Nothing playing now' : onlyMust ? 'No must-sees' : 'No sets') +
      (stages.value ? ' at ' + stages.value : '') + ' on ' + day.name;
    const next = visible.find(e => e.start > now);
    for (const e of day.entries) {
      const row = e.row;
      row.hidden = !visible.includes(e);
      if (row.hidden) continue;
      const badges = [];
      if (full && e.picked && !e.must) badges.push('My lineup');
      if (e.original) badges.push('Updated');
      row.querySelector('.badge').textContent = badges.join(' · ');
      row.classList.toggle('first', visible[0] === e);
      row.classList.toggle('last', visible.at(-1) === e);
      row.querySelector('.priority').style.display = e.must ? '' : 'none';
      row.querySelector('.optional').hidden = e.priority !== 'optional' || e.must;
      row.querySelector('.memo').textContent = e.note;
      const others = full ? [] : e.clashes.filter(other => visible.includes(other));
      row.querySelector('.overlap').textContent = others.length ?
        'Overlaps ' + others.map(other => other.artist).join(', ') : '';
      row.classList.toggle('has-note', Boolean(e.note));
      const live = now >= e.start && now < e.end;
      const minutes = Math.ceil((e.start - now) / 60000);
      const upcoming = next?.start === e.start && minutes <= 60;
      row.classList.toggle('live', live);
      row.classList.toggle('past', now >= e.end);
      row.querySelector('.status').textContent = live ? 'On now' :
        upcoming ? 'In ' + minutes + ' min' : '';
    }
    if (timeline && day === selected) drawTimeline(day, visible, now);
  }
}

favorites.onclick = () => {
  favorites.setAttribute('aria-pressed', favorites.getAttribute('aria-pressed') !== 'true');
  update();
};
liveFilter.onclick = () => {
  const enable = liveFilter.getAttribute('aria-pressed') !== 'true';
  if (enable) {
    selectDay(currentDay(Date.now()));
    stages.value = '';
  }
  liveFilter.setAttribute('aria-pressed', enable);
  update();
  focusSchedule();
};
stages.onchange = () => {
  update();
  focusSchedule();
};
selectDay(selected);
update();
// On a late arrival, bring the first current set into view without
// jumping the page while someone is reading the rest of the plan.
const playing = $('.selected .live:not([hidden])');
if (playing && playing.getBoundingClientRect().bottom > window.innerHeight) {
  focusSchedule();
}
setInterval(update, 15000);
document.addEventListener('visibilitychange', () => { if (!document.hidden) update(); });

if ('serviceWorker' in navigator && location.protocol !== 'file:') {
  navigator.serviceWorker.register('./sw.js')
    .then(() => navigator.serviceWorker.ready)
    .then(() => { $('#offline').textContent = 'Schedule available offline'; })
    .catch(() => { $('#offline').textContent = 'Offline access unavailable'; });
}
