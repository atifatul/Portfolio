import { useEffect, useState } from "react";
import { AnimatePresence, motion, useDragControls } from "motion/react";
import { FiAward, FiBarChart2, FiCheckSquare, FiDownload, FiEdit3, FiPlay, FiTerminal, FiX } from "react-icons/fi";
import { FaGithub } from "react-icons/fa";
import { profile, stats, links } from "../data";
import { ease } from "./ease";
import CodeCard from "./CodeCard";
import RunnerGame from "./RunnerGame";
import GradeDemo from "./GradeDemo";
import Terminal from "./Terminal";

function StatsApp() {
  return (
    <div className="p-4">
      <p className="font-display text-6xl font-extrabold leading-none text-fg [font-stretch:78%]">
        {stats.hours.value}
        {stats.hours.suffix}
      </p>
      <p className="mt-1.5 text-sm text-muted">{stats.hours.label}</p>
      <p className="mt-3 flex items-center gap-2 text-xs font-medium text-[var(--tint)]">
        <FiAward aria-hidden /> Promoted to reviewer on Outlier
      </p>
    </div>
  );
}

const pad = "p-4 sm:p-5";

// har app ek window hai. left/top desktop area ke hisaab se hain.
const apps = [
  { id: "review", title: "review", label: "Review", icon: FiCheckSquare, tint: "#34d399", w: 430, left: "0%", top: "5%", Body: CodeCard },
  { id: "game", title: "spell-atif", label: "Game", icon: FiPlay, tint: "#a78bfa", w: 400, left: "44%", top: "43%", Body: RunnerGame, pad },
  { id: "grader", title: "grade-the-model", label: "Grader", icon: FiEdit3, tint: "#fbbf24", w: 450, left: "12%", top: "3%", Body: GradeDemo, pad, scroll: true },
  { id: "terminal", title: "terminal", label: "Terminal", icon: FiTerminal, tint: "#22d3ee", w: 440, left: "20%", top: "20%", Body: Terminal },
  { id: "stats", title: "stats", label: "Stats", icon: FiBarChart2, tint: "#f472b6", w: 218, left: "68%", top: "0%", Body: StatsApp },
];

const github = links.find((l) => l.icon === "github");
const desktopQuery = "(min-width: 1280px) and (pointer: fine)";

function useIsDesktop() {
  const [is, setIs] = useState(() => window.matchMedia(desktopQuery).matches);
  useEffect(() => {
    const mq = window.matchMedia(desktopQuery);
    const onChange = () => setIs(mq.matches);
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);
  return is;
}

function Win({ app, z, focused, floating, constraints, onFocus, onClose, openApp }) {
  const controls = useDragControls();
  const { Body, icon: Icon } = app;

  return (
    <motion.div
      drag={floating}
      dragControls={controls}
      dragListener={false}
      dragMomentum={false}
      dragElastic={0.06}
      dragConstraints={constraints}
      onPointerDownCapture={onFocus}
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.9 }}
      transition={{ duration: 0.25, ease }}
      style={{ "--tint": app.tint, ...(floating ? { zIndex: z, width: app.w, left: app.left, top: app.top } : {}) }}
      className={`overflow-hidden rounded-2xl border bg-surface/95 backdrop-blur-xl transition-[box-shadow,border-color] duration-300 ${
        floating ? "absolute" : "relative w-full"
      } ${
        focused
          ? "border-[color-mix(in_srgb,var(--tint)_45%,transparent)] shadow-[0_30px_80px_-20px_rgb(0_0_0/0.85),0_0_60px_-30px_var(--tint)]"
          : "border-line shadow-[0_20px_50px_-25px_rgb(0_0_0/0.8)]"
      }`}
      role="group"
      aria-label={`${app.label} window`}
    >
      <div
        onPointerDown={(e) => floating && controls.start(e)}
        className={`flex items-center gap-2.5 border-b border-line bg-white/[0.03] py-2 pl-3.5 pr-2 ${
          floating ? "cursor-grab touch-none select-none active:cursor-grabbing" : ""
        }`}
      >
        <Icon className="shrink-0 text-[var(--tint)]" aria-hidden />
        <span className="font-mono text-xs text-fg">{app.title}</span>
        {floating && (
          <button
            type="button"
            onPointerDown={(e) => e.stopPropagation()}
            onClick={onClose}
            aria-label={`Close ${app.label}`}
            className="ml-auto flex h-6 w-6 items-center justify-center rounded-md text-muted transition hover:bg-white/10 hover:text-fg"
          >
            <FiX aria-hidden />
          </button>
        )}
      </div>
      <div
        {...(app.scroll && floating ? { "data-lenis-prevent": true } : {})}
        className={`${app.pad || ""} ${app.scroll && floating ? "max-h-[min(60svh,470px)] overflow-y-auto" : ""}`}
      >
        <Body openApp={openApp} compact={floating} />
      </div>
    </motion.div>
  );
}

const dockBtn =
  "group relative flex shrink-0 items-center justify-center gap-2 rounded-xl border border-transparent text-sm transition hover:-translate-y-0.5 hover:bg-white/[0.07]";

// hero ka chhota desktop: khiskne wali windows aur neeche dock
const Desktop = ({ constraints }) => {
  const floating = useIsDesktop();
  // khuli windows, peeche se aage ke order mein (aakhri wali sabse upar)
  const [open, setOpen] = useState(() => (floating ? ["stats", "review", "game"] : ["review"]));
  const [mode, setMode] = useState(floating);

  if (mode !== floating) {
    setMode(floating);
    setOpen(floating ? ["stats", "review", "game"] : ["review"]);
  }

  const top = open[open.length - 1];

  function focus(id) {
    setOpen((o) => (o[o.length - 1] === id ? o : [...o.filter((x) => x !== id), id]));
  }
  function close(id) {
    setOpen((o) => o.filter((x) => x !== id));
  }
  function openApp(id) {
    if (floating) focus(id);
    else setOpen([id]);
  }
  function toggle(id) {
    if (!floating) return setOpen([id]);
    if (open.includes(id) && top === id) close(id);
    else focus(id);
  }

  const dock = (
    <div
      className={`flex items-center gap-1 rounded-2xl border border-line bg-surface/80 p-1.5 backdrop-blur-xl ${
        floating ? "" : "max-w-full overflow-x-auto"
      }`}
      role="toolbar"
      aria-label="Apps"
    >
      {apps.map((a) => {
        const Icon = a.icon;
        const isOpen = open.includes(a.id);
        return (
          <button
            key={a.id}
            type="button"
            onClick={() => toggle(a.id)}
            aria-pressed={isOpen}
            aria-label={floating ? a.label : undefined}
            style={{ "--tint": a.tint }}
            className={`${dockBtn} ${floating ? "h-11 w-11" : "h-10 px-3"} ${
              isOpen && (floating ? top === a.id : true) ? "border-line bg-white/[0.07]" : ""
            }`}
          >
            <Icon className="text-lg text-[var(--tint)]" aria-hidden />
            {!floating && <span className={isOpen ? "text-fg" : "text-muted"}>{a.label}</span>}
            {floating && (
              <>
                <span className="pointer-events-none absolute -top-8 rounded-md border border-line bg-bg px-2 py-0.5 font-mono text-[11px] text-fg opacity-0 transition group-hover:opacity-100 group-focus-visible:opacity-100">
                  {a.label}
                </span>
                <span
                  className={`absolute -bottom-0.5 h-1 w-1 rounded-full bg-[var(--tint)] transition ${isOpen ? "opacity-100" : "opacity-0"}`}
                  aria-hidden
                />
              </>
            )}
          </button>
        );
      })}
      {floating && (
        <>
          <span className="mx-1 h-6 w-px bg-line" aria-hidden />
          <a href={profile.resume} download aria-label="Download resume" className={`${dockBtn} h-11 w-11 text-fg`}>
            <FiDownload className="text-lg" aria-hidden />
            <span className="pointer-events-none absolute -top-8 rounded-md border border-line bg-bg px-2 py-0.5 font-mono text-[11px] opacity-0 transition group-hover:opacity-100">
              Resume
            </span>
          </a>
          <a href={github.href} target="_blank" rel="noreferrer" aria-label="GitHub" className={`${dockBtn} h-11 w-11 text-fg`}>
            <FaGithub className="text-lg" aria-hidden />
            <span className="pointer-events-none absolute -top-8 rounded-md border border-line bg-bg px-2 py-0.5 font-mono text-[11px] opacity-0 transition group-hover:opacity-100">
              GitHub
            </span>
          </a>
        </>
      )}
    </div>
  );

  if (!floating) {
    const app = apps.find((a) => a.id === top) || apps[0];
    return (
      <motion.div initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, delay: 0.5, ease }} className="mx-auto w-full min-w-0 max-w-xl">
        <p className="mb-3 text-sm text-muted">Try it: a game I made, and what grading an AI model's answer looks like.</p>
        <div className="mb-3 flex min-w-0">{dock}</div>
        <AnimatePresence mode="wait" initial={false}>
          <Win key={app.id} app={app} floating={false} focused openApp={openApp} />
        </AnimatePresence>
      </motion.div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.6, delay: 0.45 }}
      className="flex min-h-[600px] flex-col"
    >
      <div className="relative flex-1">
        <AnimatePresence>
          {open.map((id, i) => {
            const app = apps.find((a) => a.id === id);
            return (
              <Win
                key={id}
                app={app}
                z={10 + i}
                focused={id === top}
                floating
                constraints={constraints}
                onFocus={() => focus(id)}
                onClose={() => close(id)}
                openApp={openApp}
              />
            );
          })}
        </AnimatePresence>
      </div>
      <div className="relative z-40 flex flex-col items-center gap-2 pt-3">
        {dock}
        <p className="font-mono text-[11px] text-muted">Drag the windows around. The dock opens the rest.</p>
      </div>
    </motion.div>
  );
};

export default Desktop;
