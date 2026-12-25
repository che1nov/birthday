const pages = document.querySelectorAll('section');
const dots = document.querySelectorAll('nav button');
const form = document.querySelector('form');
const idea = document.querySelector('#idea');
const cash = document.querySelector('#cash');
const message = form.querySelector('textarea');

function showPage(index) {
  pages.forEach((page, i) => { page.hidden = i !== index; });
  dots.forEach(dot => dot.removeAttribute('aria-current'));
  dots[index].setAttribute('aria-current', 'step');
  window.scrollTo(0, 0);
  pages[index].querySelector('h1,h2').focus({preventScroll:true});
  decorate();
  if (index === 1) celebrate();
}

document.querySelectorAll('[data-page]').forEach(button => {
  button.onclick = () => showPage(Number(button.dataset.page));
});

function updateChoice() {
  const wantsMoney = form.elements.gift.value === 'money';
  idea.hidden = wantsMoney;
  message.disabled = wantsMoney;
  cash.hidden = !wantsMoney;
}
window.addEventListener('pageshow', updateChoice);
form.onchange = updateChoice;
message.oninput = () => message.setCustomValidity('');
form.onsubmit = event => {
  event.preventDefault();
  const wish = message.value.trim();
  if (!message.disabled && !wish) {
    message.setCustomValidity('Напиши, какой подарок тебе хочется');
    message.reportValidity();
    return;
  }
  const text = message.disabled
    ? 'Спасибо за поздравление! Я бы выбрала подарок деньгами ❤️'
    : 'Спасибо за поздравление! ❤️ Вот что мне хотелось бы получить в подарок — ' + wish;
  window.location.href = 'https://t.me/che1nov?text=' + encodeURIComponent(text);
};

function celebrate() {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  for (let i = 0; i < 38; i++) {
    const piece = document.createElement('i');
    const color = ['#d72e32', '#3763ba', '#efb333', '#ef92a0'][i % 4];
    piece.style.cssText = `pointer-events:none;position:fixed;top:-16px;left:${Math.random()*100}%;width:7px;height:13px;border-radius:2px;background:${color}`;
    document.body.append(piece);
    const fall = piece.animate([
      {transform:'translate(0,0) rotate(0)'},
      {transform:`translate(${Math.random()*180-90}px,95vh) rotateX(680deg) rotate(360deg)`, opacity:0}
    ], {duration:1250+Math.random()*1200, delay:Math.random()*370});
    fall.onfinish = () => piece.remove();
  }
}

// Fit whole waves along each edge so the border always meets at the corners.
const frame = document.querySelector('#frame');
function drawBorder() {
  const w = frame.clientWidth, h = frame.clientHeight;
  const edge = Math.min(32, Math.max(14, Math.min(innerWidth,innerHeight)*.0245));
  const size = Math.min(52, Math.max(32, edge*2.35));
  const height = size*.17;
  let d = `M${edge} ${edge}`;
  function side(x, y, length) {
    const n = Math.round(length/size);
    const a = length/(4*n);
    d += `q${x*a-y*height} ${y*a+x*height} ${2*x*a} ${2*y*a}`;
    d += `t${2*x*a} ${2*y*a}`.repeat(2*n-1);
  }
  side(1,0,w-2*edge);
  side(0,1,h-2*edge);
  side(-1,0,w-2*edge);
  side(0,-1,h-2*edge);
  frame.querySelector('path').setAttribute('d', d+'Z');
}
new ResizeObserver(drawBorder).observe(document.body);

const sketches = {
  star:'M48 5 61 38 96 40 69 60 76 94 48 73 19 92 30 58 4 35 38 37Z',
  heart:'M50 88C-28 31 24 -14 48 31 75 -13 130 25 50 88Z',
  curl:'M6 95C7 67 83 66 66 35 51 9 23 62 60 53 89 46 72 12 96 5',
  rays:'M50 7 51 93M9 49 90 50M21 19 78 82M81 22 17 76',
  flash:'M45 3Q44 44 7 51Q45 50 50 96Q52 53 92 46Q56 47 45 3Z',
  dash:'M35 18 63 80',
  dot:'M50 44 51 55',
};
const colors = {r:'#e33b36', b:'#3963b4', g:'#ecaa25', p:'#f19292'};
const marks = [
  ['curl','b',12,21,82,-12],['star','g',22,12,47,18],['heart','r',21,38,53,-15],
  ['rays','g',10,57,38,9],['curl','r',23,72,86,-70],['star','b',12,84,59,-14],
  ['heart','r',80,18,57,15],['curl','g',89,32,78,67],['star','b',79,47,67,13],
  ['curl','b',85,78,94,-6],['heart','r',72,83,44,-18],['rays','g',91,61,41,-10],
  ['flash','g',30,56,30,4],['flash','g',68,65,33,12],['rays','b',29,86,26,12],
  ['dot','r',7,36,14],['dash','g',16,47,19,-64],['dash','b',13,69,20,19],
  ['dot','b',23,54,15],['dash','r',17,12,16,6],['dot','r',20,90,13],
  ['dot','b',83,25,15],['dash','r',88,49,22,60],['dash','b',71,34,19,57],
  ['dot','r',78,61,14],['dash','g',92,86,23,17],['dot','g',70,11,15],
];
function decorate() {
  const small = innerWidth <= 970;
  const cake = document.querySelector('.cake');
  const top = cake.parentElement.offsetTop;
  const y = top + cake.offsetTop;
  const bottom = y + cake.offsetHeight;
  const smallMarks = [
    ['heart','r',16,top-33,37,-12],['star','g',76,top-28,34,19],
    ['curl','b',15,y+25,47,-10],['heart','r',85,y+39,32,20],
    ['flash','g',10,bottom+7,25,4],['star','b',89,bottom+10,32,10],
    ['dot','g',24,y+6,13],['dot','b',76,bottom+10,13],
    ['rays','g',24,document.querySelector('nav').offsetTop+19,24,7],
    ['curl','r',80,document.querySelector('nav').offsetTop+18,36,-63]
  ];
  const art = small ? smallMarks : marks;
  const scale = small ? Math.min(innerWidth/410,innerHeight/860) : Math.min(innerWidth/1280,innerHeight/820,1.35);
  document.querySelector('#doodles').innerHTML = art.map(([type,color,x,y,width,angle=0]) => {
    if (!small) {
      // Keep the side illustrations clear of the text on narrower displays.
      const offset = Math.max(0, 1-innerWidth/1430);
      x += (x < 50 ? -1 : 1) * Math.max(0, Math.min(x,100-x) - 7) * offset;
    }
    const stroke = colors[color];
    const weight = {dot:45,dash:25,heart:7,rays:9,star:6,flash:7,curl:5}[type];
    const fill = type === 'heart' || type === 'dot' ? stroke : 'none';
    return `<svg viewBox="0 0 100 100" width="${width*scale}" style="left:${x}%;top:${y}${small ? "px" : "%"};--angle:${angle}deg">
      <path d="${sketches[type]}" stroke="${stroke}" stroke-width="${weight}" stroke-linecap="round" stroke-linejoin="round" fill="${fill}"/>
    </svg>`;
  }).join('');
}
decorate();
window.addEventListener('resize',decorate);
document.fonts.ready.then(decorate);

// A short music-box waltz, played only on request.
const music = document.querySelector('#music');
let audio;
function stopMusic() {
  audio?.close();
  audio = null;
  music.setAttribute('aria-pressed','false');
  music.title = 'Включить музыку';
  music.setAttribute('aria-label', music.title);
}
function playMusic() {
  const ctx = new AudioContext();
  audio = ctx;
  music.setAttribute('aria-pressed','true');
  music.title = 'Выключить музыку';
  music.setAttribute('aria-label', music.title);
  const start = ctx.currentTime + .06;
  function bell(note, beat, volume) {
    const at = start + beat*.42;
    const gain = ctx.createGain();
    const tone = ctx.createOscillator();
    tone.frequency.value = 440*2**((note-69)/12);
    gain.gain.setValueAtTime(0,at);
    gain.gain.linearRampToValueAtTime(volume,at+.015);
    gain.gain.exponentialRampToValueAtTime(.0001,at+1.9);
    tone.connect(gain).connect(ctx.destination);
    tone.start(at);
    tone.stop(at+2);
    return tone;
  }
  const bass = [48,53,52,55,48,53,55,48];
  const melody = [76,79,84,81,79,77,76,72,74,71,74,79,76,79,84,86,84,81,79,77,74,72];
  bass.forEach((key,i) => bell(key,i*3,.07));
  melody.forEach((key,i) => {
    const tone = bell(key,i,.045);
    bell(key+12,i,.009);
    if (i === melody.length-1) tone.onended = () => { if (ctx === audio) stopMusic(); };
  });
}
music.hidden = !window.AudioContext;
music.onclick = () => audio ? stopMusic() : playMusic();
document.addEventListener('visibilitychange', () => { if (document.hidden) stopMusic(); });
