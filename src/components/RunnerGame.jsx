import { useEffect, useRef, useState } from "react";
import { FiHeart, FiPlay, FiRotateCcw } from "react-icons/fi";

// Mere Phaser wale "Runner Game: Spell ATIF" ka chhota canvas version.
// Phaser yahan load nahi hota, taaki site halki rahe.
const W = 640;
const H = 260;
const GROUND = 214;
const WORD = ["A", "T", "I", "F"];
const HEIGHTS = [GROUND - 20, GROUND - 78, GROUND - 132]; // zameen par, ek jump, do jump
const C = { accent: "#34d399", accent2: "#22d3ee", danger: "#f87171", fg: "#e6edf6", muted: "#64748b", line: "rgba(148,163,184,0.18)" };

const BEST_KEY = "spell-atif-best";
function readBest() {
  try {
    return Number(localStorage.getItem(BEST_KEY)) || 0;
  } catch {
    return 0;
  }
}

function newGame() {
  return { y: GROUND, vy: 0, jumps: 0, letters: [], spawnIn: 50, speed: 3.4, next: 0, hearts: 3, words: 0, flash: 0, glow: 0, t: 0 };
}

const RunnerGame = ({ compact }) => {
  const canvasRef = useRef(null);
  const game = useRef(newGame());
  const statusRef = useRef("idle"); // idle | playing | over
  const [status, setStatus] = useState("idle");
  const [hud, setHud] = useState({ next: 0, hearts: 3, words: 0 });
  const [best, setBest] = useState(readBest);
  const [newBest, setNewBest] = useState(false);

  // sabse achha score browser mein save rehta hai
  useEffect(() => {
    if (hud.words <= best) return;
    setBest(hud.words);
    setNewBest(true);
    try {
      localStorage.setItem(BEST_KEY, String(hud.words));
    } catch {
      // private mode mein save na ho to bhi game chalta rahe
    }
  }, [hud.words, best]);

  function start() {
    game.current = newGame();
    statusRef.current = "playing";
    setStatus("playing");
    setHud({ next: 0, hearts: 3, words: 0 });
    setNewBest(false);
    canvasRef.current?.focus({ preventScroll: true });
  }

  function jump() {
    if (statusRef.current !== "playing") return start();
    const g = game.current;
    if (g.jumps < 2) {
      g.vy = g.jumps === 0 ? -9.6 : -8.4;
      g.jumps += 1;
    }
  }

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas.getContext("2d");
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = W * dpr;
    canvas.height = H * dpr;
    ctx.scale(dpr, dpr);

    let raf = 0;
    let visible = true;
    let last = performance.now();
    const io = new IntersectionObserver(([e]) => (visible = e.isIntersecting));
    io.observe(canvas);

    function step(g, dt) {
      g.t += dt;
      g.vy += 0.52 * dt;
      g.y += g.vy * dt;
      if (g.y >= GROUND) {
        g.y = GROUND;
        g.vy = 0;
        g.jumps = 0;
      }
      g.flash = Math.max(0, g.flash - dt);
      g.glow = Math.max(0, g.glow - dt);

      g.spawnIn -= dt;
      if (g.spawnIn <= 0) {
        // aadhe letters wahi jo chahiye, baaki galat wale jinse bachna hai
        const want = WORD[g.next];
        const ch = Math.random() < 0.5 ? want : WORD[Math.floor(Math.random() * 4)];
        g.letters.push({ x: W + 20, y: HEIGHTS[Math.floor(Math.random() * 3)], ch });
        g.spawnIn = 62 + Math.random() * 46;
      }

      for (const l of g.letters) l.x -= g.speed * dt;
      g.letters = g.letters.filter((l) => {
        if (l.x < -30) return false;
        const hit = Math.abs(l.x - 96) < 26 && Math.abs(l.y - (g.y - 18)) < 30;
        if (!hit) return true;
        if (l.ch === WORD[g.next]) {
          g.next += 1;
          g.glow = 14;
          if (g.next === 4) {
            g.next = 0;
            g.words += 1;
            g.speed += 0.5;
          }
        } else {
          g.hearts -= 1;
          g.flash = 22;
        }
        setHud({ next: g.next, hearts: g.hearts, words: g.words });
        if (g.hearts <= 0) {
          statusRef.current = "over";
          setStatus("over");
        }
        return false;
      });
    }

    function draw(g) {
      ctx.clearRect(0, 0, W, H);

      // peeche chalte hue dots
      ctx.fillStyle = "rgba(148,163,184,0.25)";
      for (let i = 0; i < 26; i++) {
        const x = (((i * 97 - g.t * (0.4 + (i % 3) * 0.25)) % (W + 40)) + W + 40) % (W + 40) - 20;
        ctx.fillRect(x, 24 + ((i * 53) % 150), 2, 2);
      }

      // zameen
      ctx.strokeStyle = C.line;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(0, GROUND + 18.5);
      ctx.lineTo(W, GROUND + 18.5);
      ctx.stroke();
      ctx.strokeStyle = "rgba(52,211,153,0.35)";
      for (let i = 0; i < 12; i++) {
        const x = (((i * 60 - g.t * g.speed) % (W + 60)) + W + 60) % (W + 60) - 30;
        ctx.beginPath();
        ctx.moveTo(x, GROUND + 26);
        ctx.lineTo(x - 18, GROUND + 26);
        ctx.stroke();
      }

      // letters
      ctx.font = "700 22px 'JetBrains Mono', monospace";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      for (const l of g.letters) {
        const good = l.ch === WORD[g.next];
        const bob = Math.sin((g.t + l.x) / 14) * 3;
        ctx.shadowColor = good ? C.accent : "transparent";
        ctx.shadowBlur = good ? 16 : 0;
        ctx.strokeStyle = good ? C.accent : C.muted;
        ctx.fillStyle = good ? "rgba(52,211,153,0.14)" : "rgba(148,163,184,0.08)";
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.roundRect(l.x - 17, l.y - 17 + bob, 34, 34, 9);
        ctx.fill();
        ctx.stroke();
        ctx.shadowBlur = 0;
        ctx.fillStyle = good ? C.accent : "#94a3b8";
        ctx.fillText(l.ch, l.x, l.y + 1 + bob);
      }

      // player
      const hurt = g.flash > 0 && Math.floor(g.flash / 3) % 2 === 0;
      const col = hurt ? C.danger : C.accent;
      const squash = g.y < GROUND ? 1 : 1 + Math.sin(g.t / 5) * 0.04;
      ctx.shadowColor = col;
      ctx.shadowBlur = g.glow > 0 ? 28 : 14;
      ctx.fillStyle = col;
      ctx.beginPath();
      ctx.roundRect(96 - 16, g.y - 18 - 16 * squash + 18 * (1 - squash) + 16, 32, 34 * squash, 9);
      ctx.fill();
      ctx.shadowBlur = 0;
      ctx.fillStyle = "#070b14";
      ctx.fillRect(100, g.y - 10, 5, 7);
      ctx.fillRect(108, g.y - 10, 3, 7);
    }

    function loop(now) {
      raf = requestAnimationFrame(loop);
      const dt = Math.min((now - last) / 16.67, 2.5);
      last = now;
      if (!visible) return;
      const g = game.current;
      if (statusRef.current === "playing") step(g, dt);
      else g.t += dt * 0.5;
      draw(g);
    }
    raf = requestAnimationFrame(loop);

    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
    };
  }, []);

  function onKeyDown(e) {
    if (e.code === "Space" || e.code === "ArrowUp") {
      e.preventDefault();
      jump();
    }
  }

  return (
    <div>
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2" aria-label={`Letters collected: ${hud.next} of 4`}>
          {WORD.map((ch, i) => (
            <span
              key={ch}
              className={`flex h-9 w-9 items-center justify-center rounded-lg border font-mono text-sm font-bold transition ${
                i < hud.next
                  ? "border-accent bg-accent text-bg"
                  : i === hud.next && status === "playing"
                    ? "border-accent/60 text-accent"
                    : "border-line text-muted"
              }`}
            >
              {ch}
            </span>
          ))}
        </div>
        <div className="flex items-center gap-4 font-mono text-sm text-muted">
          <span>
            words <span className="text-fg">{hud.words}</span>
          </span>
          <span>
            best <span className={newBest ? "text-accent" : "text-fg"}>{best}</span>
          </span>
          <span className="flex items-center gap-1" aria-label={`${hud.hearts} lives left`}>
            {[0, 1, 2].map((i) => (
              <FiHeart key={i} className={i < hud.hearts ? "fill-danger text-danger" : "text-line"} aria-hidden />
            ))}
          </span>
        </div>
      </div>

      <div className="relative overflow-hidden rounded-2xl border border-line bg-bg/70">
        <canvas
          ref={canvasRef}
          tabIndex={0}
          role="img"
          aria-label="Runner game. Press Space to jump and collect the letters A, T, I, F in order."
          onKeyDown={onKeyDown}
          onPointerDown={jump}
          className="block aspect-[640/260] w-full cursor-pointer touch-manipulation select-none outline-none"
        />
        {status !== "playing" && (
          <button
            type="button"
            onClick={start}
            className="absolute inset-0 flex flex-col items-center justify-center gap-3 bg-bg/70 backdrop-blur-[2px]"
          >
            {status === "over" && (
              <span className="font-display text-xl font-semibold">
                You spelled ATIF {hud.words} {hud.words === 1 ? "time" : "times"}
                {newBest && <span className="text-accent"> · new best</span>}
              </span>
            )}
            <span className="inline-flex items-center gap-2 rounded-xl bg-accent px-5 py-2.5 font-medium text-bg shadow-[0_10px_40px_-10px_rgb(52_211_153/0.7)]">
              {status === "over" ? <FiRotateCcw aria-hidden /> : <FiPlay aria-hidden />}
              {status === "over" ? "Play again" : "Play"}
            </span>
          </button>
        )}
      </div>

      <p className={`text-sm leading-relaxed text-muted ${compact ? "mt-3" : "mt-4"}`}>
        <span className="font-mono text-slate-300">Space</span>
        {compact
          ? " or click to jump. Grab A, T, I, F in order."
          : ", click or tap to jump. Tap again in the air for a second jump. Grab the letters in order and stay away from the wrong ones."}
      </p>
    </div>
  );
};

export default RunnerGame;
