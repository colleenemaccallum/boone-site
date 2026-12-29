// The Passport photos and the dock you can walk.

// Passport photos: six made in the app, one after another.
const PHOTOS = 6;
let photo = 1;
const photoImg = document.getElementById('photo-img');
document.getElementById('next-photo').addEventListener('click', () => {
  photo = (photo % PHOTOS) + 1;
  photoImg.classList.add('redraw');
  setTimeout(() => {
    photoImg.src = `img/app/passport-${photo}.webp`;
    photoImg.classList.remove('redraw');
  }, 180);
});

// The dock in five kinds of weather and light. Each picture loads the first time it is asked for.
const walk = document.getElementById('walk');
const strip = walk.querySelector('.strip');
const lights = document.querySelectorAll('[data-light]');
const pictures = { sunset: strip.querySelector('img') };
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
}
for (const button of lights) button.addEventListener('click', () => showDock(button.dataset.light));
walk.scrollLeft = walk.scrollWidth * 0.203 - walk.clientWidth / 2; // Opens on Boone by the blue cabin.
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
