/* Battle Draw v1.0.0 — sfx.js (Procedural Web Audio SFX) */
(() => {
  const BD = window.BattleDraw;
  let actx = null;

  function playSfx(tp) {
    if (!BD.state.sfxOn) return;
    try {
      if (!actx) actx = new (window.AudioContext || window.webkitAudioContext)();
      if (actx.state === 'suspended') actx.resume();
      const t = actx.currentTime, o = actx.createOscillator(), g = actx.createGain();
      o.connect(g); g.connect(actx.destination);
      const [w, f0, f1, d, v] = ({
        boom: ['sawtooth', 110, 28, .22, .11],
        zap: ['triangle', 540, 150, .1, .05],
        totem: ['sine', 520, 1180, .28, .12],
        sonic: ['sawtooth', 220, 55, .28, .1],
        pop: ['sine', 340, 620, .05, .04]
      })[tp] || ['sine', 340, 620, .05, .04];
      o.type = w;
      o.frequency.setValueAtTime(f0, t);
      o.frequency.exponentialRampToValueAtTime(f1, t + d);
      g.gain.setValueAtTime(v, t);
      g.gain.exponentialRampToValueAtTime(.001, t + d);
      o.start(t);
      o.stop(t + d + .01);
    } catch (_) {}
  }

  BD.sfx = { play: playSfx };
})();
