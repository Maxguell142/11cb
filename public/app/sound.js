(function () {
  window.APP = window.APP || {};

  let audioCtx = null;
  let muted = false;

  function ensureCtx() {
    if (!audioCtx) {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      if (Ctx) audioCtx = new Ctx();
    }
    if (audioCtx && audioCtx.state === 'suspended') {
      audioCtx.resume().catch(() => {});
    }
    return audioCtx;
  }

  function playTone(freq, duration, type, delay, gainVal) {
    if (muted) return;
    const ctx = ensureCtx();
    if (!ctx) return;
    const now = ctx.currentTime + (delay || 0);
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type || 'sine';
    osc.frequency.setValueAtTime(freq, now);
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.exponentialRampToValueAtTime(gainVal || 0.14, now + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  window.APP.sound = {
    isMuted: () => muted,
    setMuted: (val) => { muted = !!val; },
    click: () => playTone(520, 0.06, 'triangle', 0, 0.08),
    success: () => {
      playTone(523.25, 0.12, 'triangle', 0, 0.14);
      playTone(659.25, 0.12, 'triangle', 0.08, 0.14);
      playTone(783.99, 0.22, 'triangle', 0.16, 0.16);
    },
    wrong: () => {
      playTone(260, 0.14, 'sine', 0, 0.12);
      playTone(210, 0.18, 'sine', 0.11, 0.1);
    },
    fanfare: () => {
      playTone(523.25, 0.14, 'triangle', 0, 0.15);
      playTone(659.25, 0.14, 'triangle', 0.1, 0.15);
      playTone(783.99, 0.14, 'triangle', 0.2, 0.15);
      playTone(1046.5, 0.35, 'triangle', 0.3, 0.18);
    }
  };

  window.APP.launchConfetti = function () {
    const canvas = document.getElementById('confetti-canvas');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;

    const colors = ['#6c5ce7', '#f59e0b', '#10b981', '#ec4899', '#3b82f6', '#fde047'];
    const particles = Array.from({ length: 95 }, () => ({
      x: Math.random() * canvas.width,
      y: -20 - Math.random() * 140,
      w: 8 + Math.random() * 7,
      h: 6 + Math.random() * 6,
      vx: (Math.random() - 0.5) * 5,
      vy: 3 + Math.random() * 5,
      rot: Math.random() * Math.PI * 2,
      vr: (Math.random() - 0.5) * 0.2,
      color: colors[Math.floor(Math.random() * colors.length)]
    }));

    let frame = 0;
    function tick() {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      particles.forEach((p) => {
        p.x += p.vx;
        p.y += p.vy;
        p.vy += 0.08;
        p.rot += p.vr;
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rot);
        ctx.fillStyle = p.color;
        ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
        ctx.restore();
      });
      frame++;
      if (frame < 130) {
        requestAnimationFrame(tick);
      } else {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
      }
    }
    requestAnimationFrame(tick);
  };
})();
