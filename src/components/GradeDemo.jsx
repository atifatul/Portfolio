import { useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { FiArrowRight, FiCheck, FiRotateCcw, FiX } from "react-icons/fi";
import { gradeDemos } from "../data";
import { ease } from "./ease";

const GradeDemo = () => {
  const [index, setIndex] = useState(0);
  const { label, task, code, message, rubric } = gradeDemos[index];
  const [picks, setPicks] = useState({});
  const [shown, setShown] = useState(false);

  const allPicked = rubric.every((_, i) => picks[i] !== undefined);
  const matched = rubric.filter((r, i) => picks[i] === r.pass).length;
  const total = rubric.reduce((s, r) => s + r.weight, 0);
  const earned = rubric.reduce((s, r) => s + (r.pass ? r.weight : 0), 0);

  function pick(i, value) {
    if (!shown) setPicks((p) => ({ ...p, [i]: value }));
  }
  function reset() {
    setPicks({});
    setShown(false);
  }
  function go(i) {
    setIndex(i);
    reset();
  }

  return (
    <div>
      <div className="mb-5 flex gap-2" role="tablist" aria-label="Examples">
        {gradeDemos.map((d, i) => (
          <button
            key={d.name}
            type="button"
            role="tab"
            aria-selected={i === index}
            onClick={() => go(i)}
            className={`rounded-lg border px-3 py-1.5 font-mono text-xs transition ${
              i === index ? "border-accent/60 bg-accent/10 text-accent" : "border-line text-muted hover:text-fg"
            }`}
          >
            {d.name}
          </button>
        ))}
      </div>

      <p className="text-[15px] leading-relaxed text-slate-300">
        <span className="font-mono text-xs uppercase tracking-wider text-accent">Task given to the model</span>
        <br />
        {task}
      </p>

      <div className="mt-4 overflow-hidden rounded-2xl border border-line bg-bg/70">
        <div className="flex items-center gap-2 border-b border-line px-4 py-2 font-mono text-xs text-muted">
          <span className="h-2 w-2 rounded-full bg-accent-2" aria-hidden /> {label}
        </div>
        <pre className="overflow-x-auto px-4 py-3 font-mono text-[13px] leading-relaxed text-slate-300">
          <code>{code}</code>
        </pre>
        <p className="border-t border-line px-4 py-3 text-sm italic leading-relaxed text-muted">&ldquo;{message}&rdquo;</p>
      </div>

      <p className="mt-5 font-mono text-xs uppercase tracking-wider text-accent">Your turn: pass or fail?</p>
      <ul className="mt-3 space-y-2.5">
        {rubric.map((r, i) => {
          const right = shown && picks[i] === r.pass;
          return (
            <li key={`${index}-${i}`} className="rounded-xl border border-line bg-white/[0.02] p-3">
              <div className="flex items-center gap-3">
                <span className="flex-1 text-sm leading-snug text-slate-200">
                  {r.text} <span className="font-mono text-xs text-muted">+{r.weight}</span>
                </span>
                <div className="flex shrink-0 gap-1.5">
                  {[true, false].map((v) => {
                    const on = picks[i] === v;
                    return (
                      <button
                        key={String(v)}
                        type="button"
                        onClick={() => pick(i, v)}
                        aria-pressed={on}
                        aria-label={`${v ? "Pass" : "Fail"}: ${r.text}`}
                        disabled={shown}
                        className={`flex h-8 w-8 items-center justify-center rounded-lg border transition ${
                          on
                            ? v
                              ? "border-accent bg-accent text-bg"
                              : "border-danger bg-danger text-bg"
                            : "border-line text-muted hover:border-slate-400 hover:text-fg"
                        } ${shown ? "cursor-default" : ""}`}
                      >
                        {v ? <FiCheck aria-hidden /> : <FiX aria-hidden />}
                      </button>
                    );
                  })}
                </div>
              </div>
              <AnimatePresence>
                {shown && (
                  <motion.p
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: "auto" }}
                    transition={{ duration: 0.4, delay: i * 0.08, ease }}
                    className="overflow-hidden text-sm leading-relaxed text-muted"
                  >
                    <span className="block pt-2.5">
                      <span className={`font-mono text-xs ${r.pass ? "text-accent" : "text-danger"}`}>
                        {r.pass ? "PASS" : "FAIL"}
                      </span>{" "}
                      {r.why}{" "}
                      <span className={right ? "text-accent" : "text-slate-500"}>
                        {right ? "Same as mine." : "I marked this one differently."}
                      </span>
                    </span>
                  </motion.p>
                )}
              </AnimatePresence>
            </li>
          );
        })}
      </ul>

      <div className="mt-5 flex flex-wrap items-center gap-4">
        {!shown ? (
          <button
            type="button"
            onClick={() => setShown(true)}
            disabled={!allPicked}
            className="rounded-xl bg-accent px-5 py-2.5 font-medium text-bg transition enabled:shadow-[0_10px_40px_-10px_rgb(52_211_153/0.7)] enabled:hover:-translate-y-0.5 disabled:cursor-not-allowed disabled:opacity-40"
          >
            Compare with my grading
          </button>
        ) : (
          <>
            <p className="text-[15px] text-slate-200">
              You matched <span className="font-semibold text-accent">{matched} of {rubric.length}</span>. The model
              scored{" "}
              <span className="font-mono text-fg">
                {earned}/{total}
              </span>
              .
            </p>
            <button
              type="button"
              onClick={reset}
              className="inline-flex items-center gap-2 rounded-xl border border-line px-4 py-2 text-sm text-muted transition hover:border-accent/50 hover:text-fg"
            >
              <FiRotateCcw aria-hidden /> Try again
            </button>
            <button
              type="button"
              onClick={() => go((index + 1) % gradeDemos.length)}
              className="inline-flex items-center gap-2 rounded-xl border border-accent/40 px-4 py-2 text-sm text-accent transition hover:bg-accent/10"
            >
              Next example <FiArrowRight aria-hidden />
            </button>
          </>
        )}
        {!shown && !allPicked && <span className="text-sm text-muted">Mark all four first.</span>}
      </div>
    </div>
  );
};

export default GradeDemo;
