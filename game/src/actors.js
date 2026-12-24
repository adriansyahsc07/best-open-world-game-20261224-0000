// Actors: the traveller you play, the Vale Runner buggy you can drive anywhere,
// named villagers who wander their home landmark, and deer in the meadows.

export function drawTraveller(ctx, x, y, angle, walkPhase, moving, scale = 1) {
  ctx.save(); ctx.translate(x, y); ctx.scale(scale, scale);
  ctx.fillStyle = 'rgba(30,50,30,0.32)';
  ctx.beginPath(); ctx.ellipse(4, 30, 26, 9, 0, 0, 6.29); ctx.fill();
  const swing = moving ? Math.sin(walkPhase) * 13 : 0;
  ctx.strokeStyle = '#33415c'; ctx.lineWidth = 11; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(-7, 8); ctx.lineTo(-7 + swing, 30); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(8, 8); ctx.lineTo(8 - swing, 30); ctx.stroke();
  ctx.strokeStyle = '#e4572e'; ctx.lineWidth = 10;
  ctx.beginPath(); ctx.moveTo(-15, -22); ctx.lineTo(-24 - swing * 0.7, 4); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(16, -22); ctx.lineTo(25 + swing * 0.7, 4); ctx.stroke();
  // Teal explorer coat, gold belt, red scarf: readable at screenshot size.
  ctx.fillStyle = '#17877b';
  ctx.beginPath(); ctx.roundRect(-19, -34, 38, 48, 13); ctx.fill();
  ctx.fillStyle = '#0f6a60'; ctx.fillRect(-19, -6, 38, 20);
  ctx.fillStyle = '#ffd166'; ctx.fillRect(-19, -10, 38, 7);
  ctx.fillStyle = '#8a5a33'; ctx.beginPath(); ctx.roundRect(10, -28, 17, 30, 6); ctx.fill(); // satchel
  ctx.fillStyle = '#f2c29b'; ctx.beginPath(); ctx.arc(0, -50, 17, 0, 6.29); ctx.fill();
  ctx.fillStyle = '#e4572e';
  ctx.beginPath(); ctx.arc(0, -55, 18, Math.PI * 0.95, Math.PI * 2.05); ctx.fill();
  ctx.fillRect(-19, -58, 38, 7);
  const fx = Math.cos(angle), fy = Math.sin(angle);
  ctx.fillStyle = '#263238';
  ctx.beginPath(); ctx.arc(fx * 6 - 6, -49 + fy * 3, 2.6, 0, 6.29); ctx.fill();
  ctx.beginPath(); ctx.arc(fx * 6 + 6, -49 + fy * 3, 2.6, 0, 6.29); ctx.fill();
  ctx.strokeStyle = '#e4572e'; ctx.lineWidth = 7;
  ctx.beginPath(); ctx.moveTo(-12, -36); ctx.quadraticCurveTo(-30 - swing, -22, -36 - swing * 1.4, -8); ctx.stroke();
  ctx.restore();
}

export function drawBuggy(ctx, x, y, angle, speed, t, occupied) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(angle);
  ctx.fillStyle = 'rgba(30,50,30,0.32)';
  ctx.beginPath(); ctx.ellipse(4, 12, 74, 34, 0, 0, 6.29); ctx.fill();
  if (Math.abs(speed) > 60) { // dust trail sells the crossing
    for (let i = 1; i <= 5; i++) {
      ctx.fillStyle = `rgba(220,190,140,${0.30 - i * 0.05})`;
      ctx.beginPath(); ctx.arc(-66 - i * 26, Math.sin(t * 9 + i) * 9, 13 + i * 6, 0, 6.29); ctx.fill();
    }
  }
  for (const [wx, wy] of [[-44, -34], [44, -34], [-44, 34], [44, 34]]) {
    ctx.fillStyle = '#263238'; ctx.beginPath(); ctx.arc(wx, wy, 19, 0, 6.29); ctx.fill();
    ctx.fillStyle = '#cfd8dc'; ctx.beginPath(); ctx.arc(wx, wy, 8, 0, 6.29); ctx.fill();
  }
  const body = ctx.createLinearGradient(-64, 0, 64, 0);
  body.addColorStop(0, '#c7512c'); body.addColorStop(0.55, '#e4572e'); body.addColorStop(1, '#f4843c');
  ctx.fillStyle = body;
  ctx.beginPath(); ctx.roundRect(-64, -34, 128, 68, 22); ctx.fill();
  ctx.fillStyle = '#ffd166'; ctx.fillRect(-64, -7, 128, 14);
  ctx.fillStyle = '#263238'; ctx.beginPath(); ctx.roundRect(-30, -27, 52, 54, 14); ctx.fill(); // open cockpit
  ctx.fillStyle = '#bdeffb'; ctx.beginPath(); ctx.roundRect(24, -27, 18, 54, 8); ctx.fill();   // windscreen
  ctx.fillStyle = '#fff3b0';
  ctx.beginPath(); ctx.arc(62, -20, 8, 0, 6.29); ctx.fill();
  ctx.beginPath(); ctx.arc(62, 20, 8, 0, 6.29); ctx.fill();
  if (occupied) {
    ctx.fillStyle = '#f2c29b'; ctx.beginPath(); ctx.arc(-8, 0, 14, 0, 6.29); ctx.fill();
    ctx.fillStyle = '#e4572e'; ctx.beginPath(); ctx.arc(-10, -3, 15, Math.PI * 0.9, Math.PI * 2.1); ctx.fill();
    ctx.fillStyle = '#17877b'; ctx.beginPath(); ctx.roundRect(-24, -13, 24, 26, 8); ctx.fill();
  }
  ctx.restore();
}

export function drawVillager(ctx, npc, t) {
  const bob = Math.sin(t * 4 + npc.phase) * 3;
  ctx.save(); ctx.translate(npc.x, npc.y + bob);
  ctx.fillStyle = 'rgba(30,50,30,0.28)';
  ctx.beginPath(); ctx.ellipse(3, 26, 20, 7, 0, 0, 6.29); ctx.fill();
  ctx.fillStyle = npc.color;
  ctx.beginPath(); ctx.roundRect(-14, -26, 28, 42, 11); ctx.fill();
  ctx.fillStyle = '#f2c29b'; ctx.beginPath(); ctx.arc(0, -40, 13.5, 0, 6.29); ctx.fill();
  ctx.fillStyle = '#4a3220'; ctx.beginPath(); ctx.arc(0, -45, 14, Math.PI, 0); ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.beginPath(); ctx.arc(15, -62 + Math.sin(t * 2.6 + npc.phase) * 3, 10, 0, 6.29); ctx.fill();
  ctx.fillStyle = '#17877b'; ctx.font = '700 15px system-ui'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText('!', 15, -61 + Math.sin(t * 2.6 + npc.phase) * 3);
  ctx.restore();
  ctx.font = '600 21px system-ui, sans-serif';
  const w = ctx.measureText(npc.name).width + 20;
  ctx.fillStyle = 'rgba(20,42,36,0.72)';
  ctx.beginPath(); ctx.roundRect(npc.x - w / 2, npc.y + 30, w, 32, 9); ctx.fill();
  ctx.fillStyle = '#ffffff'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText(npc.name, npc.x, npc.y + 47);
}

export function drawDeer(ctx, deer, t) {
  const hop = Math.abs(Math.sin(t * 5 + deer.phase)) * 7;
  ctx.save(); ctx.translate(deer.x, deer.y - hop); ctx.scale(deer.dir, 1);
  ctx.fillStyle = 'rgba(30,50,30,0.25)';
  ctx.beginPath(); ctx.ellipse(0, 24 + hop, 34, 8, 0, 0, 6.29); ctx.fill();
  ctx.strokeStyle = '#8a5a33'; ctx.lineWidth = 6; ctx.lineCap = 'round';
  for (const lx of [-20, -11, 15, 24]) { ctx.beginPath(); ctx.moveTo(lx, 8); ctx.lineTo(lx + Math.sin(t * 5 + deer.phase + lx) * 6, 27); ctx.stroke(); }
  ctx.fillStyle = '#b07a45';
  ctx.beginPath(); ctx.ellipse(0, 0, 36, 19, 0, 0, 6.29); ctx.fill();
  ctx.fillStyle = '#ffffff';
  for (const [sx, sy] of [[-14, -6], [2, 3], [14, -8]]) { ctx.beginPath(); ctx.arc(sx, sy, 4.5, 0, 6.29); ctx.fill(); }
  ctx.strokeStyle = '#b07a45'; ctx.lineWidth = 13;
  ctx.beginPath(); ctx.moveTo(28, -8); ctx.lineTo(46, -30); ctx.stroke();
  ctx.fillStyle = '#c08a52'; ctx.beginPath(); ctx.ellipse(52, -34, 15, 10, 0.3, 0, 6.29); ctx.fill();
  ctx.strokeStyle = '#6e4525'; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(46, -42); ctx.lineTo(38, -62); ctx.moveTo(42, -52); ctx.lineTo(30, -58); ctx.stroke();
  ctx.restore();
}
