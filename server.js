
const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const path = require('path');

const app = express();
const server = http.createServer(app);
const io = new Server(server);

const PORT = process.env.PORT || 3000;

app.use(express.static(path.join(__dirname, 'public')));

const players = {};
const COLORS = ['#ef4444', '#3b82f6', '#22c55e', '#eab308', '#a855f7'];

io.on('connection', (socket) => {
  const color = COLORS[Object.keys(players).length % COLORS.length];

  players[socket.id] = {
    id: socket.id,
    name: 'Player',
    x: 400,
    y: 300,
    angle: 0,
    speed: 0,
    color
  };

  socket.on('input', (input) => {
    const p = players[socket.id];
    if (!p || !input) return;

    if (input.up) p.speed += 0.25;
    if (input.down) p.speed -= 0.175;

    p.speed *= 0.96;

    if (Math.abs(p.speed) > 0.2) {
      if (input.left) p.angle -= 0.06;
      if (input.right) p.angle += 0.06;
    }

    p.x += Math.cos(p.angle) * p.speed;
    p.y += Math.sin(p.angle) * p.speed;

    p.x = Math.max(20, Math.min(780, p.x));
    p.y = Math.max(20, Math.min(580, p.y));
  });

  socket.on('disconnect', () => {
    delete players[socket.id];
  });
});

setInterval(() => {
  io.emit('state', players);
}, 1000 / 30);

server.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
