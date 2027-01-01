'use strict';

const $ = selector => document.querySelector(selector);
const pages = [...document.querySelectorAll('main section')];
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
let current = 0;
const marks = pages.map(() => $('#marks').appendChild(document.createElement('i')));

function show(index) {
  pages[current].hidden = true;
  pages[current].classList.remove('enter');
  current = index;
  const section = pages[index];
  section.hidden = false;
  section.classList.add('enter');
  $('#back').hidden = index === 0;
  $('#steps').setAttribute('aria-valuenow', index + 1);
  $('#page').textContent = String(index + 1).padStart(2, '0');
  marks.forEach((mark, i) => mark.classList.toggle('filled', i <= index));
  window.scrollTo(0, 0);
  section.querySelector('h1,h2').focus({preventScroll:true});
  celebrate(section.id);
}

function next() {
  if (current < pages.length - 1) show(current + 1);
}
document.querySelectorAll('[data-next]').forEach(button => button.onclick = next);
$('#back').onclick = () => show(current - 1);
$('#again').onclick = () => location.reload();

// Start on the first tap unless the reader has already used the music control.
const song = $('#song');
const sound = $('#sound');
const openSurprise = $('#start [data-next]');
openSurprise.addEventListener('click', playSong, {once:true});
function soundState() {
  sound.title = song.paused ? 'Включить музыку' : 'Выключить музыку';
  sound.setAttribute('aria-label', sound.title);
  sound.setAttribute('aria-pressed', String(!song.paused));
}
song.onplay = song.onpause = soundState;
async function playSong() {
  try {
    await song.play();
  } catch (error) {
    soundState();
    if (error.name === 'AbortError') return;
    $('#status').textContent = 'Не удалось включить музыку';
    setTimeout(() => { $('#status').textContent = ''; }, 3500);
  }
}
sound.onclick = () => {
  openSurprise.removeEventListener('click', playSong);
  if (song.paused) playSong();
  else song.pause();
};
let resumeSong = false;
document.addEventListener('visibilitychange', () => {
  if (document.hidden) {
    resumeSong = !song.paused;
    song.pause();
  } else {
    if (resumeSong) song.play().catch(soundState);
    if (pages[current].id === 'final') celebrate('final');
  }
});

function reveal(object, button, label) {
  const open = () => {
    object.setAttribute('aria-expanded', 'true');
    object.disabled = true;
    button.textContent = label;
    button.onclick = next;
    if (object.id === 'cookie') $('#prediction').hidden = false;
    button.focus({preventScroll:true});
  };
  object.onclick = button.onclick = open;
}
reveal($('#envelope'), $('#openLetter'), 'Прочитать письмо');
reveal($('#cookie'), $('#crack'), 'Собрать букет');

const wishes = [
  [10,58,'Счастья','Пусть по вечерам всегда будет что-то хорошее, о чём захочется рассказать.'],
  [29.5,20,'Любви','Пусть рядом будут те, с кем можно быть собой даже в самый неудачный день.'],
  [50.25,73,'Здоровья','Желаю легко просыпаться по утрам и оставлять силы на любимые занятия.'],
  [69,44,'Вдохновения','Пусть одна случайная идея станет делом, от которого у тебя загорятся глаза.'],
  [89.25,24,'Исполнения мечты','Пусть то самое «когда-нибудь» однажды окажется в календаре с точной датой.']
];
const stars = wishes.map(([x,y,title,body]) => {
  const button = document.createElement('button');
  button.innerHTML = '<svg aria-hidden="true"><use href="#star"/></svg>';
  button.style.left = x + '%';
  button.style.top = y + '%';
  button.setAttribute('aria-label', title);
  button.setAttribute('aria-pressed','false');
  button.onclick = () => {
    stars.forEach(star => star.setAttribute('aria-pressed', String(button === star)));
    button.classList.add('seen');
    const heading = document.createElement('strong');
    heading.textContent = title;
    $('#blessing').replaceChildren(heading, body);
    $('#stars [data-next]').disabled = stars.some(star => !star.classList.contains('seen'));
  };
  return $('#starButtons').appendChild(button);
});

// Each stem rotates around the ribbon, keeping the five flowers in a fan.
const flowers = [
  [0,0,1.14], [1,-35,1.1], [3,35,1.09], [2,-67,.94], [1,67,.94]
];
let grown = 0;
function addFlower() {
  const [col, angle, scale] = flowers[grown++];
  const stem = document.createElement('span');
  stem.className = 'flower';
  stem.style.setProperty('--pos', col * 100 / 3 + '%');
  stem.style.setProperty('--rot', angle + 'deg');
  stem.style.setProperty('--scale', scale);
  $('#bouquet').append(stem);
  $('#flowersCount').textContent = grown + ' из ' + flowers.length;
  if (grown === flowers.length) {
    $('#flowersCount').textContent = 'Букет собран!';
    $('#grow').textContent = 'Дальше';
    $('#bouquet').disabled = true;
    $('#bouquet').setAttribute('aria-label','Букет из пяти цветов');
    $('#grow').onclick = next;
  }
}
$('#grow').onclick = $('#bouquet').onclick = addFlower;
addFlower();

const balloons = [
  [0, 34, '#f17997','Тебе очень идёт улыбка!'],
  [20, 2, '#f5bc5b','Пусть тебя чаще радуют без повода.'],
  [40, 42, '#c494cc','У тебя золотые руки!'],
  [60, 4, '#fa91a0','Пусть сегодня тебя балуют весь день!'],
  [80, 36, '#f5a574','Ты умеешь делать людей чуточку счастливее.']
];
let remaining = balloons.length;
balloons.forEach(([left,top,hue,text], i) => {
  const balloon = document.createElement('button');
  balloon.style.cssText = `left:${left}%;top:${top}%;--hue:${hue};--delay:-${i * .71}s`;
  balloon.setAttribute('aria-label','Лопнуть шарик ' + (i + 1));
  balloon.onclick = () => {
    balloon.disabled = true;
    balloon.classList.add('popped');
    $('#compliment').textContent = text;
    burstAt(balloon);
    if (--remaining === 0) {
      $('#pop [data-next]').disabled = false;
      $('#pop h2').textContent = 'Вот что было внутри';
      $('#pop p').hidden = true;
      const previous = balloons.filter(b => b[3] !== text).map(b => {
        const line = document.createElement('span');
        line.textContent = b[3];
        return line;
      });
      $('#balloons').replaceChildren(...previous);
      $('#balloons').classList.add('finished');
    }
  };
  $('#balloons').append(balloon);
});

function offer(id, text) {
  $(id).href = 'https://t.me/che1nov?text=' + encodeURIComponent(text);
}
offer('#money', 'Илья, спасибо за поздравление! Я бы выбрала денежный подарок 😊');
offer('#surprise', 'Илья, спасибо за поздравление! Выбираю подарок-сюрприз 🎁');

const nothing = $('#nothing');
const question = $('#giftQuestion');
nothing.onclick = () => {
  const changed = nothing.classList.toggle('changed');
  nothing.textContent = changed ? 'Надо!' : 'Ничего не надо';
  if (changed) {
    question.textContent = 'Ой, «ничего не» улетело с шариками 🎈';
    burstAt(nothing);
  } else {
    question.textContent = 'Так и знал! Какой из двух? 😉';
    if (!reduced.matches) {
      document.querySelectorAll('.options a').forEach((card, i) => {
        card.animate([{translate:'0 0'}, {translate:'0 -10px'}, {translate:'0 0'}],
          {duration:420, delay:i*140});
      });
    }
    $('.options').scrollIntoView({block:'nearest', behavior:reduced.matches ? 'instant' : 'smooth'});
  }
};
$('#moreFireworks').onclick = () => {
  question.textContent = 'Тогда ещё один салют в твою честь! ✨';
  $('#moreFireworks').textContent = 'Ещё салют!';
  nothing.classList.remove('changed');
  nothing.textContent = 'Ничего не надо';
  celebrate('final');
};

function atmosphere() {
  const air = $('#air');
  const petals = [[4,21,32,12],[13,77,25,76],[19,10,20,155],[32,91,36,-30],
    [60,13,28,150],[91,22,44,55],[92,73,28,134],[74,87,22,82],[49,67,16,24]];
  function speck(kind,x,y,size,angle=0) {
    const item = document.createElement('i');
    item.className = kind;
    item.style.cssText = `left:${x}%;top:${y}%;--size:${size}px;--angle:${angle}deg;--wait:-${Math.random()*9}s`;
    air.append(item);
  }
  petals.forEach(p => speck('petal',...p));
  for (let i=0; i<68; i++) {
    const x = Math.random()*100, y = Math.random()*100;
    if (x>14 && x<86 && y>15 && y<85) continue;
    speck(i%4 ? 'dust':'spark',x,y,i%4 ? 2+Math.random()*3 : 12+Math.random()*16);
  }
  [[10,42],[86,85],[35,17],[53,30],[6,89],[93,45]].forEach(([x,y])=>speck('spark',x,y,23));
}

// Confetti falls under gravity. Fireworks launch from the sides and leave fading trails.
const canvas = $('#sky');
const ctx = canvas.getContext('2d');
const palette = ['#d75279','#ffb29c','#ddb050','#f18ab6','#ffd87e','#bd70a2'];
let particles = [], launches = [], frame, lastTime;
function sizeSky() {
  const ratio = Math.min(2,devicePixelRatio);
  canvas.width = innerWidth * ratio;
  canvas.height = innerHeight * ratio;
  ctx.setTransform(ratio,0,0,ratio,0,0);
}
function scatter(x,y,count,confetti=false) {
  for (let i=0; i<count; i++) {
    const angle = 2*Math.PI*i/count;
    const speed = 55 + Math.random()*Math.min(215,innerWidth*.42);
    particles.push({
      x:confetti ? Math.random()*innerWidth : x,
      y:confetti ? -Math.random()*innerHeight*.45 : y,
      vx:Math.cos(angle)*speed, vy:confetti ? 40 + Math.random()*170 : Math.sin(angle)*speed,
      life:confetti ? 3.8 : .9+Math.random()*.9,
      color:palette[i % palette.length], confetti, spin:Math.random()*9
    });
  }
}
function draw(time) {
  const dt = Math.min(.04,(time-lastTime)/1000);
  lastTime = time;
  ctx.clearRect(0,0,innerWidth,innerHeight);
  for (const rocket of launches) {
    if (time < rocket.start) continue;
    const t = Math.min(1,(time-rocket.start)/670);
    const y = rocket.y + (innerHeight-rocket.y)*(1-t)**2;
    ctx.fillStyle = '#e99f44';
    ctx.fillRect(rocket.x,y,2,18*(1-t));
    if (t===1) scatter(rocket.x,rocket.y,65);
  }
  launches = launches.filter(rocket => time < rocket.start+670);
  particles = particles.filter(p => {
    p.life -= dt;
    if (p.life<=0 || p.y>innerHeight+20) return false;
    p.x += p.vx*dt;
    p.y += p.vy*dt;
    p.vx *= Math.exp(-1.4*dt);
    p.vy += (p.confetti ? 235 : 180-p.vy)*dt;
    ctx.save();
    ctx.globalAlpha = Math.min(1,p.life*1.65);
    ctx.translate(p.x,p.y);
    ctx.fillStyle = p.color;
    if (p.confetti) {
      ctx.rotate(p.spin*p.life);
      ctx.fillRect(-3,-6,6,12*Math.cos(p.life*5));
    } else {
      ctx.rotate(Math.atan2(p.vy,p.vx));
      ctx.fillRect(0,-1.5,3+Math.hypot(p.vx,p.vy)*.045,3);
    }
    ctx.restore();
    return true;
  });
  frame = launches.length || particles.length ? requestAnimationFrame(draw) : 0;
}
function animate() {
  if (frame) return;
  lastTime = performance.now();
  frame = requestAnimationFrame(draw);
}
function burstAt(node) {
  if (reduced.matches) return;
  const rect = node.getBoundingClientRect();
  scatter(rect.left+rect.width/2,rect.top+rect.height/2,24);
  animate();
}
function celebrate(id) {
  cancelAnimationFrame(frame);
  frame = 0;
  launches = [];
  particles = [];
  ctx.clearRect(0,0,innerWidth,innerHeight);
  if (reduced.matches) return;
  if (id==='birthday') scatter(0,0,100,true);
  else if (id==='final') {
    for(let i=0; i<9; i++) launches.push({
      start:performance.now()+i*540,
      x:innerWidth*(i%2 ? .72+Math.random()*.19 : .09+Math.random()*.19),
      y:innerHeight*(.12+Math.random()*.3)
    });
  } else return;
  animate();
}
atmosphere();
sizeSky();
window.addEventListener('resize',sizeSky);
show(0);
