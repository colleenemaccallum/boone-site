// The Passport photos and the dock you can walk.

// Passport photos: six made in the app, one after another.
const PHOTOS = ['long braids and glasses', 'a bob', 'a beard and hearing aids', 'a headscarf', 'straight gray hair', 'a buzz cut'];
let photo = 1;
const photoImg = document.getElementById('photo-img');
document.getElementById('next-photo').addEventListener('click', () => {
  photo = (photo % PHOTOS.length) + 1;
  photoImg.classList.add('redraw');
  setTimeout(() => {
    photoImg.src = `img/app/passport-${photo}.webp`;
    photoImg.alt = `A Passport photo with ${PHOTOS[photo - 1]}`;
    document.getElementById('photo-said').textContent = photoImg.alt;
    photoImg.classList.remove('redraw');
  }, 180);
});

// The dock in five kinds of weather and light. Each picture loads the first time it is asked for.
const walk = document.getElementById('walk');
const strip = walk.querySelector('.strip');
const lights = document.querySelectorAll('[data-light]');
// Where Boone stands in each picture, as a share of the dock's length.
const BOONE = { day: 0.11, sunset: 0.203, cloudy: 0.11, snow: 0.11, night: 0.23 };
let shown = 'sunset';
const pictures = { sunset: strip.querySelector('img') };
const spot = (light) => walk.scrollWidth * BOONE[light] - walk.clientWidth / 2;
const inView = (light) => Math.abs(spot(light) - walk.scrollLeft) < walk.clientWidth / 2 - 30;
async function showDock(light) {
  for (const button of lights) button.setAttribute('aria-pressed', String(button.dataset.light === light));
  if (!pictures[light]) {
    const picture = new Image();
    picture.alt = '';
    picture.draggable = false;
    picture.className = 'away';
    picture.src = `img/app/dock-${light}.webp`;
    strip.appendChild(picture);
    pictures[light] = picture;
  }
  await pictures[light].decode().catch(() => {});
  const wanted = document.querySelector('[data-light][aria-pressed="true"]').dataset.light;
  for (const [name, picture] of Object.entries(pictures)) picture.classList.toggle('away', name !== wanted);
  // Boone moves with the day: follow him, unless you've walked off down the dock.
  if (inView(shown) && !inView(wanted)) walk.scrollTo({ left: spot(wanted), behavior: 'smooth' });
  shown = wanted;
}
for (const button of lights) button.addEventListener('click', () => showDock(button.dataset.light));
walk.scrollLeft = spot('sunset'); // Opens on Boone by the blue cabin.
let grab = null;
walk.addEventListener('pointerdown', (event) => {
  if (event.pointerType !== 'mouse') return;
  grab = { x: event.clientX, left: walk.scrollLeft };
  walk.setPointerCapture(event.pointerId);
  walk.classList.add('dragging');
});
walk.addEventListener('pointermove', (event) => {
  if (grab) walk.scrollLeft = grab.left - (event.clientX - grab.x);
});
for (const end of ['pointerup', 'pointercancel']) {
  walk.addEventListener(end, () => { grab = null; walk.classList.remove('dragging'); });
}
