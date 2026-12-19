// The original is uncropped, unlike the 680 x 480 guide preview.
const mapURL = 'https://media.festiplannr.com/festivals/edc-thailand-2026/map/2d7f8c52ecbf0042d0301f8c57b904a795390b24386889b77ebf6f40e402dffc.jpg';
const mapCache = 'edc-map-2026-' + new URL('./', location.href).href;
const photoKey = new URL('my-map-photo', location.href).href;
const grounds = $('#grounds');
const picture = $('#map-image');
const viewport = $('#map-window');
const statusLine = $('#map-status');
let zoom = 1;
let photoURL;
let requestNumber = 0;

function scaleMap(scale) {
  const ratio = scale / zoom;
  const x = (viewport.scrollLeft + viewport.clientWidth / 2) * ratio;
  const y = (viewport.scrollTop + viewport.clientHeight / 2) * ratio;
  zoom = scale;
  picture.style.width = (100 * zoom) + '%';
  viewport.scrollLeft = x - viewport.clientWidth / 2;
  viewport.scrollTop = y - viewport.clientHeight / 2;
  $('#smaller').disabled = picture.hidden || zoom === 1;
  $('#larger').disabled = picture.hidden || zoom === 6;
  $('#fit').disabled = picture.hidden || zoom === 1;
}

function openMap(stage) {
  $('#map-title').textContent = stage || 'Festival map';
  $('#map-title').dataset.stage = stage || '';
  grounds.showModal();
  scaleMap(1);
  viewport.scrollTop = 0;
  if (picture.hidden && !picture.hasAttribute('src')) loadMap();
}

$('#map').onclick = () => openMap(stages.value);
$('#stage-map').onclick = () => openMap(editing.stage);
$('#close-map').onclick = () => grounds.close();
$('#larger').onclick = () => scaleMap(Math.min(6, zoom + 1));
$('#smaller').onclick = () => scaleMap(Math.max(1, zoom - 1));
$('#fit').onclick = () => { scaleMap(1); viewport.scrollTop = 0; };
$('#choose-map').onclick = () => $('#map-file').click();

// Wait for control on the first visit so the worker can save even a cross-origin image.
async function loadMap() {
  const id = ++requestNumber;
  statusLine.textContent = 'Loading festival map…';
  const cache = await window.caches?.open(mapCache).catch(() => null);
  const photo = await cache?.match(photoKey).catch(() => null);
  const blob = await photo?.blob();
  if (id !== requestNumber) return;
  if (blob) {
    showPhoto(blob, true);
    return;
  }
  picture.onload = async () => {
    picture.hidden = false;
    scaleMap(1);
    const saved = await cache?.match(mapURL).catch(() => null);
    if (id !== requestNumber) return;
    statusLine.textContent = saved && navigator.serviceWorker?.controller
      ? 'FestiPlannr · Map available offline'
      : 'FestiPlannr · Map not saved offline';
  };
  picture.onerror = async () => {
    picture.hidden = true;
    scaleMap(1);
    statusLine.textContent = 'Map unavailable. Reopen online or choose a photo of the grounds.';
    await cache?.delete(mapURL).catch(() => {});
    if (id === requestNumber) picture.removeAttribute('src');
  };
  picture.src = mapURL;
}

function showPhoto(blob, saved) {
  requestNumber++;
  if (photoURL) URL.revokeObjectURL(photoURL);
  photoURL = URL.createObjectURL(blob);
  picture.onload = picture.onerror = null;
  picture.src = photoURL;
  picture.hidden = false;
  $('#restore-map').hidden = false;
  scaleMap(1);
  viewport.scrollTop = 0;
  statusLine.textContent = saved ? 'Your photo · Available offline' : 'Your photo · Only available until you close this page';
}

$('#map-file').onchange = async event => {
  const file = event.target.files[0];
  event.target.value = '';
  if (!file) return;
  const preview = new Image();
  preview.src = URL.createObjectURL(file);
  try {
    await preview.decode();
  } catch {
    statusLine.textContent = 'Couldn’t read that photo. Try a screenshot instead.';
    return;
  } finally {
    URL.revokeObjectURL(preview.src);
  }
  try {
    const cache = await caches.open(mapCache);
    await cache.put(photoKey, new Response(file));
    showPhoto(file, true);
  } catch {
    showPhoto(file, false);
  }
};

$('#restore-map').onclick = async () => {
  try {
    await (await caches.open(mapCache)).delete(photoKey);
  } catch {
    if (window.caches) {
      statusLine.textContent = 'Couldn’t remove the saved photo. Try again.';
      return;
    }
  }
  URL.revokeObjectURL(photoURL);
  photoURL = null;
  $('#restore-map').hidden = true;
  picture.hidden = true;
  loadMap();
};

scaleMap(1);
if (navigator.serviceWorker && !navigator.serviceWorker.controller) {
  navigator.serviceWorker.addEventListener('controllerchange', () => {
    if (!photoURL) loadMap();
  }, {once: true});
} else {
  loadMap();
}
