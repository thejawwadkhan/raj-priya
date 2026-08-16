/* ============ Preloader ============ */
window.addEventListener('load', () => {
  const pre = document.getElementById('preloader');
  setTimeout(() => pre.classList.add('hide'), 700);
});

/* ============ Ambient glitter background ============ */
(function ambientGlitter(){
  const canvas = document.getElementById('glitter-canvas');
  const ctx = canvas.getContext('2d');
  let w, h, particles;

  function resize(){
    w = canvas.width = window.innerWidth;
    h = canvas.height = document.documentElement.scrollHeight;
  }

  function makeParticles(){
    const count = Math.floor((w * h) / 90000);
    particles = Array.from({ length: count }, () => ({
      x: Math.random() * w,
      y: Math.random() * h,
      r: Math.random() * 1.6 + 0.4,
      speed: Math.random() * 0.3 + 0.05,
      drift: (Math.random() - 0.5) * 0.3,
      twinkle: Math.random() * Math.PI * 2
    }));
  }

  function draw(){
    ctx.clearRect(0, 0, w, h);
    particles.forEach(p => {
      p.twinkle += 0.04;
      const alpha = 0.4 + Math.sin(p.twinkle) * 0.4;
      ctx.beginPath();
      ctx.fillStyle = `rgba(212,175,55,${Math.max(alpha,0)})`;
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fill();
      p.y -= p.speed;
      p.x += p.drift;
      if (p.y < -10) p.y = h + 10;
      if (p.x < -10) p.x = w + 10;
      if (p.x > w + 10) p.x = -10;
    });
    requestAnimationFrame(draw);
  }

  window.addEventListener('resize', () => { resize(); makeParticles(); });
  resize();
  makeParticles();
  draw();
})();

/* ============ Falling petals ============ */
(function petalRain(){
  const canvas = document.getElementById('petal-canvas');
  const ctx = canvas.getContext('2d');
  let w, h, petals;
  const colors = ['#F4A100', '#E67E22', '#D4AF37', '#C0392B'];

  function resize(){
    w = canvas.width = window.innerWidth;
    h = canvas.height = window.innerHeight;
  }

  function newPetal(startY){
    return {
      x: Math.random() * w,
      y: startY,
      size: Math.random() * 8 + 8,
      fallSpeed: Math.random() * 0.9 + 0.5,
      swaySpeed: Math.random() * 0.015 + 0.005,
      swayOffset: Math.random() * Math.PI * 2,
      rotation: Math.random() * Math.PI,
      rotationSpeed: (Math.random() - 0.5) * 0.03,
      color: colors[Math.floor(Math.random() * colors.length)]
    };
  }

  function makePetals(){
    const count = Math.max(18, Math.floor(w / 60));
    petals = Array.from({ length: count }, () => newPetal(Math.random() * h));
  }

  function drawPetal(p){
    ctx.save();
    ctx.translate(p.x, p.y);
    ctx.rotate(p.rotation);
    ctx.fillStyle = p.color;
    ctx.beginPath();
    ctx.ellipse(0, 0, p.size * 0.55, p.size, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  function tick(){
    ctx.clearRect(0, 0, w, h);
    petals.forEach(p => {
      p.y += p.fallSpeed;
      p.swayOffset += p.swaySpeed;
      p.x += Math.sin(p.swayOffset) * 0.6;
      p.rotation += p.rotationSpeed;
      drawPetal(p);
      if (p.y > h + 20) Object.assign(p, newPetal(-20));
    });
    requestAnimationFrame(tick);
  }

  window.addEventListener('resize', () => { resize(); makePetals(); });
  resize();
  makePetals();
  tick();
})();

/* ============ Confetti-style glitter burst (used on scratch reveal) ============ */
function glitterBurst(x, y){
  const canvas = document.getElementById('glitter-canvas');
  const ctx = canvas.getContext('2d');
  const colors = ['#D4AF37', '#F3D976', '#FFF8EA', '#7A1226'];
  const bursts = Array.from({ length: 60 }, () => ({
    x, y,
    vx: (Math.random() - 0.5) * 8,
    vy: (Math.random() - 0.5) * 8 - 2,
    r: Math.random() * 3 + 1.5,
    color: colors[Math.floor(Math.random() * colors.length)],
    life: 60
  }));

  function frame(){
    bursts.forEach(b => {
      if (b.life <= 0) return;
      ctx.beginPath();
      ctx.fillStyle = b.color;
      ctx.globalAlpha = b.life / 60;
      ctx.arc(b.x, b.y, b.r, 0, Math.PI * 2);
      ctx.fill();
      ctx.globalAlpha = 1;
      b.x += b.vx;
      b.y += b.vy;
      b.vy += 0.15;
      b.life -= 1;
    });
    if (bursts.some(b => b.life > 0)) requestAnimationFrame(frame);
  }
  frame();
}

/* ============ Music toggle ============ */
const musicBtn = document.getElementById('music-toggle');
const bgMusic = document.getElementById('bg-music');
const musicLabel = document.getElementById('music-label');
musicBtn.addEventListener('click', () => {
  if (bgMusic.paused) {
    bgMusic.play().catch(() => {});
    musicBtn.classList.add('playing');
    musicLabel.textContent = 'Playing';
  } else {
    bgMusic.pause();
    musicBtn.classList.remove('playing');
    musicLabel.textContent = 'Music';
  }
});

/* ============ Scratch card: reveals fully once 10% is scratched ============ */
(function scratchCard(){
  const canvas = document.getElementById('scratch-canvas');
  const ctx = canvas.getContext('2d');
  const wrap = document.querySelector('.scratch-arch');
  const resetBtn = document.getElementById('scratch-reset');
  const REVEAL_THRESHOLD = 0.10; // 10%
  let scratching = false;
  let revealed = false;

  function sizeCanvas(){
    const rect = wrap.getBoundingClientRect();
    canvas.width = rect.width;
    canvas.height = rect.height;
    paintScratchLayer();
  }

  function paintScratchLayer(){
    revealed = false;
    canvas.style.opacity = '1';
    canvas.style.pointerEvents = 'auto';
    const g = ctx.createLinearGradient(0, 0, canvas.width, canvas.height);
    g.addColorStop(0, '#e8c766');
    g.addColorStop(0.5, '#C9A227');
    g.addColorStop(1, '#8f6d10');
    ctx.globalCompositeOperation = 'source-over';
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    ctx.fillStyle = 'rgba(255,255,255,0.85)';
    ctx.font = '600 16px Jost, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('✦ Scratch Here ✦', canvas.width / 2, canvas.height / 2);
  }

  function getPos(e){
    const rect = canvas.getBoundingClientRect();
    const point = e.touches ? e.touches[0] : e;
    return { x: point.clientX - rect.left, y: point.clientY - rect.top };
  }

  function scratchAt(x, y){
    ctx.globalCompositeOperation = 'destination-out';
    ctx.beginPath();
    ctx.arc(x, y, 26, 0, Math.PI * 2);
    ctx.fill();
  }

  function getScratchedRatio(){
    const data = ctx.getImageData(0, 0, canvas.width, canvas.height).data;
    let cleared = 0;
    const step = 4 * 6; // sample every 6th pixel for performance
    let sampled = 0;
    for (let i = 3; i < data.length; i += step) {
      sampled++;
      if (data[i] === 0) cleared++;
    }
    return cleared / sampled;
  }

  function checkReveal(){
    if (revealed) return;
    if (getScratchedRatio() >= REVEAL_THRESHOLD) {
      revealed = true;
      const rect = canvas.getBoundingClientRect();
      canvas.style.transition = 'opacity .8s ease';
      canvas.style.opacity = '0';
      canvas.style.pointerEvents = 'none';
      glitterBurst(rect.left + rect.width / 2 + window.scrollX, rect.top + rect.height / 2 + window.scrollY);
    }
  }

  function start(e){
    scratching = true;
    const p = getPos(e);
    scratchAt(p.x, p.y);
  }
  function move(e){
    if (!scratching || revealed) return;
    e.preventDefault();
    const p = getPos(e);
    scratchAt(p.x, p.y);
    checkReveal();
  }
  function end(){ scratching = false; }

  canvas.addEventListener('mousedown', start);
  canvas.addEventListener('mousemove', move);
  window.addEventListener('mouseup', end);
  canvas.addEventListener('touchstart', start, { passive: true });
  canvas.addEventListener('touchmove', move, { passive: false });
  canvas.addEventListener('touchend', end);

  resetBtn.addEventListener('click', () => {
    canvas.style.transition = 'none';
    paintScratchLayer();
  });

  window.addEventListener('resize', sizeCanvas);
  sizeCanvas();
})();
