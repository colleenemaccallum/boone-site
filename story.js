// The crew's hellos, the Passport photos and the dock you can walk. Every crew
// word here comes from the app (src/copy/words.json: crewCard, hello, dockTalk).

// The crew. Boone, Mabel and Clem talk; Keith and Teddy never do.
const CREW = [
  { key: 'boone', name: 'Boone', job: 'Dock Keeper', likes: 'Coffee before anything, his book, the lantern at nine', fact: 'Turns a little pink in the sun. Says he doesn’t.',
    pose: 'pose-boone',
    talk: [{ words: 'Welcome to Slackwater Harbor.' }, { words: 'My name is Boone.' }, { words: 'Dockmaster, boat watcher, part-time seagull negotiator.' },
      { words: 'Keeping things afloat is sort of my job.' }] },
  { key: 'mabel', name: 'Mabel', job: 'Timekeeper', likes: 'The same rock every afternoon, warm shallows', fact: 'Boone sets his coffee by her bell.',
    pose: 'pose-mabel',
    talk: [{ words: 'I’m Mabel, Slackwater’s timekeeper. Welcome.', replies: ['Thank you.', 'I’m so happy to be here.'] },
      { words: 'Slow mornings are my favorite.' }] },
  { key: 'clem', name: 'Clem', job: 'Historian', likes: 'A full page in his notebook, a fresh shell washing in', fact: 'Keeps a tab of Boone’s shells. Boone has never checked it.',
    pose: 'pose-clem',
    talk: [{ words: 'Greetings, newcomer. I’m Clem, Slackwater Harbor’s historian and bookkeeper.', replies: ['Hi, Clem.', 'Howdy, partner.'] },
      { words: 'It’s a pleasure to meet you.' }] },
  { key: 'keith', name: 'Keith', job: 'First Mate', likes: 'Whatever Boone is eating right now, delivering the Monday mail (mostly sand)', fact: 'One stolen fish, and he came back every day after.' },
  { key: 'teddy', name: 'Teddy', job: 'Companion', likes: 'Lam-Lam, his lamb, and being carried up the ramp (he can walk)', fact: 'Boone took the knocker off the boathouse door for him.', way: 'He sits down next to you.' },
];

const pick = document.getElementById('crew-pick');
const card = document.getElementById('crew-card');
card.tabIndex = -1;

function showMate(mate) {
  pick.querySelectorAll('[role=tab]').forEach((tab) => tab.setAttribute('aria-selected', String(tab.dataset.key === mate.key)));
  card.innerHTML = `
    <img class="mate-photo" src="img/app/${mate.pose ?? `face-${mate.key}`}.webp" alt="">
    <div class="mate-facts">
      <h3>${mate.name}</h3>
      <p class="job">${mate.job}</p>
      <p><b>Likes:</b> ${mate.likes}</p>
      <p>${mate.fact}</p>
    </div>
    <div class="mate-talk" id="mate-talk"></div>`;
  const box = document.getElementById('mate-talk');
  if (mate.way) box.innerHTML = `<p class="way">${mate.way}</p>`;
  if (mate.talk) talkThrough(mate, box, 0);
}

// One line at a time, like the app's talk box: tap on, or pick one of two replies.
function talkThrough(mate, box, index) {
  const line = mate.talk[index];
  const more = index + 1 < mate.talk.length;
  const go = more && !line.replies
    ? '<button class="talk-go" aria-label="Next"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 9l6 6 6-6"/></svg></button>' : '';
  box.innerHTML = `<div class="talk"><span class="talk-name">${mate.name}</span><img src="img/app/face-${mate.key}.webp" alt=""><p>${line.words}</p>${go}</div>`;
  box.querySelector('.talk-go')?.addEventListener('click', () => {
    talkThrough(mate, box, index + 1);
    (box.querySelector('.talk-go') ?? card).focus({ preventScroll: true });
  });
  if (!line.replies) return;
  const replies = document.createElement('div');
  replies.className = 'replies';
  for (const words of line.replies) {
    const reply = document.createElement('button');
    reply.className = 'btn';
    reply.textContent = words;
    reply.addEventListener('click', () => {
      talkThrough(mate, box, index + 1);
      card.focus({ preventScroll: true });
    });
    replies.appendChild(reply);
  }
  box.appendChild(replies);
}

for (const mate of CREW) {
  const tab = document.createElement('button');
  tab.setAttribute('role', 'tab');
  tab.setAttribute('aria-controls', 'crew-card');
  tab.dataset.key = mate.key;
  tab.innerHTML = `<img src="img/app/face-${mate.key}.webp" alt="" loading="lazy"><span>${mate.name}</span>`;
  tab.addEventListener('click', () => showMate(mate));
  pick.appendChild(tab);
}
// Left and right arrows move along the crew, as tabs should.
pick.addEventListener('keydown', (event) => {
  const step = { ArrowRight: 1, ArrowLeft: -1 }[event.key];
  if (!step) return;
  const tabs = [...pick.children];
  const next = tabs[(tabs.indexOf(document.activeElement) + step + tabs.length) % tabs.length];
  next.focus();
  next.click();
});
showMate(CREW[0]);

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

// The dock: Day and Night, and drag to walk with a mouse (touch and trackpads scroll on their own).
const walk = document.getElementById('walk');
const lights = document.querySelectorAll('[data-light]');
for (const button of lights) {
  button.addEventListener('click', () => {
    walk.classList.toggle('day', button.dataset.light === 'day');
    for (const other of lights) other.setAttribute('aria-pressed', String(other === button));
  });
}
walk.scrollLeft = walk.scrollWidth * 0.23 - walk.clientWidth / 2; // Opens on Boone lighting the lantern by his cabin.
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
