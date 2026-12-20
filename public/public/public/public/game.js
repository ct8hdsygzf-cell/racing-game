
const socket = io();
const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const status = document.getElementById('status');

const input = {
  up: false,
  down: false,
  left: false,
  right: false
};

let players = {};

socket.on('connect', () => {
  status.textContent = '🟢 Онлайн';
});

socket.on('disconnect', () => {
  status.textContent = '🔴 Відключено';
});

socket.on('state', data => {
  players = data;
  status.textContent = `🏎️ Гравців онлайн: ${Object.keys(players).length}`;
});

const keys = {
  ArrowUp: 'up',
  KeyW: 'up',
  ArrowDown: 'down',
  KeyS: 'down',
  ArrowLeft: 'left',
  KeyA: 'left',
  ArrowRight: 'right',
  KeyD: 'right'
};

window.addEventListener('keydown', e => {
  if (keys[e.code]) {
    input[keys[e.code]] = true;
    e.preventDefault();
  }
});

window.addEventListener('keyup', e => {
  if (keys[e.code]) {
    input[keys[e.code]] = false;
    e.preventDefault();
  }
});

window.addEventListener('blur', () => {
  Object.keys(input).forEach(k => input[k] = false);
});

for (const dir of ['up', 'down', 'left', 'right']) {
  const btn = document.getElementById(dir);

  btn.addEventListener('pointerdown', e => {
    e.preventDefault();
    input[dir] = true;
    btn.setPointerCapture(e.pointerId);
  });

  const stop = e => {
    e.preventDefault();
    input[dir] = false;
  };

  btn.addEventListener('pointerup', stop);
  btn.addEventListener('pointercancel', stop);
  btn.addEventListener('lostpointercapture', stop);
}

setInterval(() => {
  if (socket.connected) socket.emit('input', input);
}, 1000 / 30);

function drawTrack() {
  ctx.fillStyle = '#267344';
  ctx.fillRect(0, 0, 800, 600);

  ctx.fillStyle = '#444';
  ctx.fillRect(100, 60, 600, 480);

  ctx.fillStyle = '#267344';
  ctx.fillRect(180, 140, 440, 320);

  ctx.strokeStyle = '#fff';
  ctx.lineWidth = 4;
  ctx.setLineDash([20, 15]);
  ctx.strokeRect(140, 100, 520, 400);
  ctx.setLineDash([]);

  ctx.fillStyle = '#fff';
  ctx.fillRect(390, 60, 20, 80);
}

function drawCar(p) {
  ctx.save();
  ctx.translate(p.x, p.y);
  ctx.rotate(p.angle);

  ctx.fillStyle = '#111';
  ctx.fillRect(-20, -13, 40, 26);

  ctx.fillStyle = p.color;
  ctx.fillRect(-18, -10, 36, 20);

  ctx.fillStyle = '#dbeafe';
  ctx.fillRect(4, -8, 10, 16);

  ctx.fillStyle = '#fef08a';
  ctx.fillRect(15, -7, 3, 5);
  ctx.fillRect(15, 2, 3, 5);

  ctx.restore();

  ctx.fillStyle = '#fff';
  ctx.font = '13px Arial';
  ctx.textAlign = 'center';
  ctx.fillText(p.name || 'Player', p.x, p.y - 22);
}

function render() {
  drawTrack();

  for (const id in players) {
    drawCar(players[id]);
  }

  requestAnimationFrame(render);
}

render();
