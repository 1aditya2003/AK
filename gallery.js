const captions = {
  IMG_1491: 'Where we begin', IMG_1503: 'Room for one more', IMG_1536: 'Spotted together',
  IMG_1548: 'Two halves', IMG_1553: 'A different perspective', IMG_1559: 'A little upside down',
  IMG_1563: 'Pieces of us', IMG_1578: 'Matching moods', IMG_1616: 'After dark',
  IMG_1691: 'A little closer', IMG_1700: 'That look', IMG_1705: 'Side-eye, together',
  IMG_1714: 'Very serious people', IMG_1813: 'Sip, selfie, repeat', IMG_1822: 'Just us',
  IMG_1823: 'One of those faces', IMG_1830: 'Close enough', IMG_1832: 'Right here',
  IMG_1852: 'The camera was ready', IMG_1886: 'Cheek to cheek', IMG_1887: 'In the frame',
  IMG_1918: 'Sunshine & side-eye', IMG_1929: 'An ordinary moment', IMG_1934: 'Found a mirror',
  IMG_1937: 'All bundled up', IMG_1938: 'One more face', IMG_1939: 'Almost a serious photo',
  IMG_1940: 'Looking at you'
};
function readSaved(key, fallback) {
  try { return JSON.parse(localStorage.getItem(key)) ?? fallback; } catch { return fallback; }
}
function remember(key, value) {
  try { localStorage.setItem(key, JSON.stringify(value)); } catch { /* Browsing works without storage. */ }
}
let photos = [];
const storedFavourites = readSaved('since-august-favourites', []);
const favourites = new Set(Array.isArray(storedFavourites) ? storedFavourites : []);
let page = Number(readSaved('since-august-page', 1)) || 1;
let chapter = 'all';
let onlyFavourites = false;
let viewerPhotos = [];
let activeIndex = 0;
const pageSize = 6;
const grid = document.querySelector('#grid');
const viewer = document.querySelector('#viewer');
const filteredPhotos = () => photos.filter(photo => (chapter === 'all' || photo.chapter === chapter) && (!onlyFavourites || favourites.has(photo.id)));

function toggleFavourite(id) {
  if (favourites.has(id)) favourites.delete(id);
  else favourites.add(id);
  remember('since-august-favourites', [...favourites]);
}
function render() {
  const matches = filteredPhotos();
  const pages = Math.max(1, Math.ceil(matches.length / pageSize));
  page = Math.max(1, Math.min(page, pages));
  remember('since-august-page', page);
  document.querySelector('#count').textContent = matches.length + ' memories';
  document.querySelector('#empty').hidden = matches.length !== 0;
  grid.replaceChildren();
  matches.slice((page - 1) * pageSize, page * pageSize).forEach((photo, index) => {
    const card = document.createElement('article');
    card.className = 'photo-card';
    card.style.animationDelay = index * 40 + 'ms';
    const open = document.createElement('button');
    open.className = 'photo-open';
    const img = document.createElement('img');
    img.src = photo.src;
    img.alt = captions[photo.id];
    img.loading = 'lazy';
    const label = document.createElement('span');
    label.className = 'photo-label';
    label.textContent = captions[photo.id];
    const subtitle = document.createElement('small');
    subtitle.textContent = photo.chapter;
    label.append(subtitle);
    open.append(img, label);
    open.addEventListener('click', () => openViewer(photo, matches));
    const heart = document.createElement('button');
    heart.className = 'heart';
    heart.textContent = favourites.has(photo.id) ? '♥' : '♡';
    heart.setAttribute('aria-label', 'Favourite ' + captions[photo.id]);
    heart.setAttribute('aria-pressed', String(favourites.has(photo.id)));
    heart.addEventListener('click', () => { toggleFavourite(photo.id); render(); });
    card.append(open, heart);
    grid.append(card);
  });
  const pagination = document.querySelector('#pagination');
  pagination.replaceChildren();
  if (!matches.length) return;
  function addPage(label, target, disabled, current) {
    const button = document.createElement('button');
    button.textContent = label;
    button.disabled = disabled;
    if (current) button.setAttribute('aria-current', 'page');
    button.addEventListener('click', () => {
      page = target;
      render();
      document.querySelector('#collection').scrollIntoView();
      document.querySelector('[aria-current="page"]').focus({ preventScroll: true });
    });
    pagination.append(button);
  }
  addPage('Previous', page - 1, page === 1, false);
  for (let number = 1; number <= pages; number++) addPage(String(number), number, false, number === page);
  addPage('Next', page + 1, page === pages, false);
}
function showPhoto() {
  const photo = viewerPhotos[activeIndex];
  const image = document.querySelector('#full-photo');
  image.src = photo.src;
  image.alt = captions[photo.id];
  document.querySelector('#caption').textContent = captions[photo.id];
  document.querySelector('#photo-chapter').textContent = photo.chapter;
  document.querySelector('#position').textContent = (activeIndex + 1) + ' / ' + viewerPhotos.length;
  const save = document.querySelector('#save-photo');
  save.textContent = favourites.has(photo.id) ? '♥ Saved' : '♡ Save';
  save.setAttribute('aria-pressed', String(favourites.has(photo.id)));
}
function openViewer(photo, collection) {
  viewerPhotos = collection;
  activeIndex = collection.findIndex(item => item.id === photo.id);
  showPhoto();
  viewer.showModal();
  document.body.classList.add('modal-open');
}
function movePhoto(direction) {
  activeIndex = (activeIndex + direction + viewerPhotos.length) % viewerPhotos.length;
  showPhoto();
}
document.querySelector('#close').addEventListener('click', () => viewer.close());
viewer.addEventListener('close', () => { document.body.classList.remove('modal-open'); render(); });
document.querySelector('#prev-photo').addEventListener('click', () => movePhoto(-1));
document.querySelector('#next-photo').addEventListener('click', () => movePhoto(1));
viewer.addEventListener('keydown', event => {
  if (event.key === 'ArrowLeft') { event.preventDefault(); movePhoto(-1); }
  if (event.key === 'ArrowRight') { event.preventDefault(); movePhoto(1); }
});
let touchStart = null;
viewer.addEventListener('touchstart', event => { touchStart = event.touches.length === 1 ? event.touches[0].clientX : null; }, { passive: true });
viewer.addEventListener('touchend', event => {
  if (touchStart === null) return;
  const distance = event.changedTouches[0].clientX - touchStart;
  if (Math.abs(distance) > 65) movePhoto(distance < 0 ? 1 : -1);
  touchStart = null;
}, { passive: true });
document.querySelector('#save-photo').addEventListener('click', () => { toggleFavourite(viewerPhotos[activeIndex].id); showPhoto(); });
document.querySelector('#random').addEventListener('click', () => {
  if (photos.length) openViewer(photos[Math.floor(Math.random() * photos.length)], photos);
});
document.querySelector('#chapter-filter').addEventListener('change', event => { chapter = event.target.value; page = 1; render(); });
function setFavourites(enabled) {
  onlyFavourites = enabled;
  document.querySelector('#favourites-filter').setAttribute('aria-pressed', String(enabled));
  page = 1;
  render();
}
document.querySelector('#favourites-filter').addEventListener('click', () => setFavourites(!onlyFavourites));
document.querySelector('#nav-favourites').addEventListener('click', () => {
  chapter = 'all';
  document.querySelector('#chapter-filter').value = chapter;
  setFavourites(true);
  document.querySelector('#collection').scrollIntoView();
});
document.querySelectorAll('[data-chapter]').forEach(button => button.addEventListener('click', () => {
  chapter = button.dataset.chapter;
  document.querySelector('#chapter-filter').value = chapter;
  setFavourites(false);
  document.querySelector('#collection').scrollIntoView();
}));
fetch('photos.json').then(response => {
  if (!response.ok) throw new Error('Could not load collection');
  return response.json();
}).then(data => { photos = data; render(); }).catch(() => {
  document.querySelector('#empty').hidden = false;
  document.querySelector('#empty').textContent = 'The collection could not load. Please refresh to try again.';
});
