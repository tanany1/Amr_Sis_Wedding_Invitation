const cover = document.querySelector('#cover');
const invitation = document.querySelector('#invitation');
const openButton = document.querySelector('#open');
const closeButton = document.querySelector('#close');
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');

function showInvitation(open) {
  document.body.classList.toggle('opened', open);
  closeButton.hidden = !open;
  cover.inert = open;
  invitation.inert = !open;
  window.scrollTo(0, 0);
  (open ? invitation : openButton).focus({preventScroll:true});
}

openButton.addEventListener('click', event => {
  event.preventDefault();
  showInvitation(true);
});
closeButton.addEventListener('click', () => showInvitation(false));
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && !closeButton.hidden) showInvitation(false);
});
document.body.classList.add('enhanced');
invitation.inert = true;

const music = document.querySelector('#music');
const player = document.querySelector('audio');
const message = document.querySelector('#message');
let musicEnabled = true;
music.hidden = false;
function updateMusic() {
  music.setAttribute('aria-pressed', String(!player.paused));
  music.title = player.paused ? 'Play music' : 'Pause music';
  music.setAttribute('aria-label', music.title);
}
player.addEventListener('play', updateMusic);
player.addEventListener('pause', updateMusic);
async function startMusic(automatic = false) {
  if (!musicEnabled || !player.paused) return;
  message.textContent = '';
  try {
    await player.play();
  } catch (error) {
    updateMusic();
    if (automatic || error.name === 'AbortError') return;
    message.textContent = 'Music unavailable. Tap the note to try again.';
    setTimeout(() => { message.textContent = ''; }, 4000);
  }
}
music.addEventListener('click', () => {
  musicEnabled = player.paused;
  if (musicEnabled) startMusic();
  else player.pause();
});
// A guest's tap can start audio when the browser blocks playback on load.
openButton.addEventListener('click', () => startMusic());
startMusic(true);

const countdown = document.querySelector('.countdown');
const target = Date.parse(document.querySelector('.hour').dateTime);
const numbers = countdown.querySelectorAll('.clock span');
function tick() {
  const remaining = Math.ceil((target - Date.now()) / 1000);
  if (remaining <= 0) {
    countdown.querySelector('p').textContent = 'With love, Maha & Ahmed';
    countdown.querySelector('.clock').hidden = true;
    return;
  }
  const values = [Math.floor(remaining/86400), Math.floor(remaining/3600)%24,
    Math.floor(remaining/60)%60, remaining%60];
  numbers.forEach((number, i) => {
    const value = String(values[i]).padStart(2, '0');
    if (number.textContent !== value) number.textContent = value;
  });
  setTimeout(tick, 1000 - Date.now()%1000);
}
tick();
countdown.hidden = false;

function celebrate() {
  if (reducedMotion.matches || !Element.prototype.animate) return;
  const colors = ['#ac884b', '#f6d6c2', '#a5ad82', '#efc979', '#fffdf8'];
  for (let i = 0; i < 50; i++) {
    const petal = document.createElement('span');
    petal.className = 'petal';
    petal.style.background = colors[i % colors.length];
    petal.style.left = Math.random()*100 + '%';
    petal.style.top = '-20px';
    document.body.append(petal);
    const drift = Math.random()*180 - 90;
    const fall = petal.animate([
      {transform:'translate(0,0)', opacity:0},
      {opacity:1, offset:.12},
      {transform:'translate(' + drift + 'px,50vh) rotate(240deg) rotateX(160deg)', opacity:.95, offset:.52},
      {transform:'translate(' + -drift + 'px,105vh) rotate(490deg) rotateX(330deg)', opacity:0}
    ], {duration:2600+Math.random()*1900, delay:Math.random()*600, fill:'both'});
    fall.onfinish = () => petal.remove();
  }
}

// Each seal has its own fixed-resolution scratch layer, independent of device scale.
const hint = document.querySelector('.hint');
const dateText = hint.textContent;
const seals = document.querySelectorAll('.seals button');
function prepareSeal(button) {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 240;
  canvas.setAttribute('aria-hidden','true');
  const ctx = canvas.getContext('2d', {willReadFrequently:true});
  if (!ctx) return;
  const gold = ctx.createLinearGradient(10,0,210,230);
  ['#96713c','#e3c183','#fde8ac','#c59954','#99703c'].forEach((color,i) => gold.addColorStop(i/4,color));
  ctx.fillStyle = gold;
  ctx.beginPath();
  ctx.arc(120,120,120,0,Math.PI*2);
  ctx.fill();
  ctx.lineWidth = 3;
  ctx.strokeStyle = '#fff5cf';
  ctx.beginPath();
  ctx.arc(120,120,107,0,Math.PI*2);
  ctx.stroke();
  ctx.fillStyle = '#825d2d';
  ctx.fill(new Path2D('M120 165 C110 155 69 128 69 103 C69 72 105 69 120 93 C135 69 171 72 171 103 C171 128 130 155 120 165Z'));
  ctx.globalCompositeOperation = 'destination-out';
  ctx.lineWidth = 72;
  ctx.lineCap = 'round';
  button.append(canvas);
  let pointer = null;
  let last;
  let dragged = false;
  function position(event) {
    const box = button.getBoundingClientRect();
    return { x:(event.clientX - box.left)*240/box.width,
      y:(event.clientY - box.top)*240/box.height };
  }
  function scratch({x,y}) {
    ctx.beginPath();
    ctx.moveTo(last.x,last.y);
    ctx.lineTo(x,y);
    ctx.stroke();
    last = {x,y};
  }
  function reveal() {
    if (button.disabled) return;
    button.disabled = true;
    button.setAttribute('aria-label', button.textContent);
    celebrate();
    if (!document.querySelector('.seals button:enabled')) {
      hint.textContent = dateText;
    }
  }
  button.addEventListener('pointerdown', event => {
    if (button.disabled || event.button !== 0 || pointer !== null) return;
    button.setPointerCapture(event.pointerId);
    pointer = event.pointerId;
    dragged = false;
    last = position(event);
  });
  button.addEventListener('pointermove', event => {
    if (pointer !== event.pointerId) return;
    const point = position(event);
    if (!dragged && Math.hypot(point.x-last.x,point.y-last.y) < 20) return;
    dragged = true;
    scratch(point);
  });
  button.addEventListener('pointerup', event => {
    if (pointer !== event.pointerId) return;
    pointer = null;
    if (!dragged) return reveal();
    const pixels = ctx.getImageData(0,0,240,240).data;
    let covered = 0;
    for (let i = 3; i < pixels.length; i += 16) if (pixels[i] > 0) covered++;
    if (covered < .73 * Math.PI * 60 * 60) reveal();
  });
  button.addEventListener('lostpointercapture', () => { pointer = null; });
  button.addEventListener('click', event => {
    if (!dragged || event.detail === 0) reveal();
  });
}
if (window.Path2D && window.PointerEvent) {
  seals.forEach(prepareSeal);
  if (document.querySelectorAll('.seals canvas').length === seals.length) {
    hint.textContent = 'Scratch or tap to reveal the date';
    document.querySelector('.seals').hidden = false;
  }
}
