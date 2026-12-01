import { useEffect, useRef, useState } from "react";
import { profile, links, projects, experience, stackTree } from "../data";

const sections = ["about", "experience", "projects", "skills", "contact"];
const appNames = ["review", "game", "grader", "stats"];

const helpLines = [
  ["whoami", "who I am, in two lines"],
  ["experience", "where I've worked"],
  ["projects", "things I've built"],
  ["skills", "what I work with"],
  ["contact", "email and profiles"],
  ["resume", "download my resume"],
  ["open <app>", appNames.join(", ")],
  ["goto <section>", sections.join(", ")],
  ["clear", "clear the screen"],
];

// ek command chalao aur output lines lautao. Har line: { text, cls }
function run(input, { openApp }) {
  const [cmd, ...rest] = input.trim().split(/\s+/);
  const arg = (rest[0] || "").toLowerCase();
  const out = (text, cls = "text-slate-300") => ({ text, cls });

  switch (cmd.toLowerCase()) {
    case "help":
      return helpLines.map(([c, d]) => out(`${c.padEnd(16)}${d}`));
    case "whoami":
      return [out(`${profile.name}, ${profile.role}`, "text-fg"), out(profile.intro)];
    case "experience":
      return experience.map((j) => out(`${j.dates.padEnd(21)}${j.role}, ${j.org}`));
    case "projects":
      return projects.map((p) => out(`${p.title.padEnd(26)}${p.tags.slice(0, 3).join(", ")}`));
    case "skills":
      return stackTree.map((row, i) => out(`${i === stackTree.length - 1 ? "└── " : "├── "}${row.join(", ")}`));
    case "contact":
      return [out(profile.email, "text-accent"), ...links.map((l) => out(`${l.label.padEnd(16)}${l.href.replace("https://", "")}`))];
    case "resume":
      window.open(profile.resume, "_blank");
      return [out("Opening the resume PDF.", "text-accent")];
    case "open":
      if (appNames.includes(arg)) {
        openApp(arg);
        return [out(`Opened ${arg}.`, "text-accent")];
      }
      return [out(`Apps: ${appNames.join(", ")}`, "text-amber-200")];
    case "goto":
      if (sections.includes(arg)) {
        document.getElementById(arg)?.scrollIntoView({ behavior: "smooth" });
        return [out(`Scrolling to ${arg}.`, "text-accent")];
      }
      return [out(`Sections: ${sections.join(", ")}`, "text-amber-200")];
    case "sudo":
      return [out("You don't need sudo. Just email me:", "text-fg"), out(profile.email, "text-accent")];
    case "ls":
      return [out([...appNames, ...sections].join("  "))];
    case "":
      return [];
    default:
      return [out(`${cmd}: command not found. Type "help".`, "text-red-200")];
  }
}

const quick = ["help", "whoami", "projects", "contact"];

const Terminal = ({ openApp }) => {
  const [lines, setLines] = useState([{ text: 'Type "help" and press Enter, or tap a command below.', cls: "text-muted" }]);
  const [value, setValue] = useState("");
  const [history, setHistory] = useState([]);
  const [cursor, setCursor] = useState(-1);
  const inputRef = useRef(null);
  const scrollRef = useRef(null);

  useEffect(() => {
    const el = scrollRef.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [lines]);

  function submit(text) {
    const input = text.trim();
    if (input.toLowerCase() === "clear") {
      setLines([]);
    } else {
      setLines((l) => [...l, { text: input, prompt: true }, ...run(input, { openApp })]);
    }
    if (input) setHistory((h) => [input, ...h]);
    setCursor(-1);
    setValue("");
  }

  function onKeyDown(e) {
    if (e.key === "ArrowUp" || e.key === "ArrowDown") {
      e.preventDefault();
      const next = Math.max(-1, Math.min(history.length - 1, cursor + (e.key === "ArrowUp" ? 1 : -1)));
      setCursor(next);
      setValue(next === -1 ? "" : history[next]);
    }
  }

  return (
    <div className="bg-[#060a12] font-mono text-[12.5px] leading-6" onClick={() => inputRef.current?.focus({ preventScroll: true })}>
      <div ref={scrollRef} data-lenis-prevent className="h-[250px] overflow-y-auto px-4 pt-3">
        {lines.map((l, i) => (
          <p key={i} className={`whitespace-pre-wrap break-words ${l.prompt ? "text-fg" : l.cls}`}>
            {l.prompt && <span className="text-accent">$ </span>}
            {l.text}
          </p>
        ))}
      </div>
      <form
        className="flex items-center gap-2 px-4 py-2"
        onSubmit={(e) => {
          e.preventDefault();
          submit(value);
        }}
      >
        <span className="text-accent">$</span>
        <input
          ref={inputRef}
          value={value}
          onChange={(e) => setValue(e.target.value)}
          onKeyDown={onKeyDown}
          aria-label="Terminal command"
          autoCapitalize="none"
          autoComplete="off"
          spellCheck={false}
          style={{ outline: "none" }}
          className="min-w-0 flex-1 bg-transparent text-fg caret-accent outline-none placeholder:text-slate-600"
          placeholder="help"
        />
      </form>
      <div className="flex flex-wrap gap-1.5 border-t border-line px-4 py-2.5">
        {quick.map((c) => (
          <button
            key={c}
            type="button"
            onClick={() => submit(c)}
            className="rounded-md border border-line px-2 py-0.5 text-[11px] text-muted transition hover:border-accent/50 hover:text-accent"
          >
            {c}
          </button>
        ))}
      </div>
    </div>
  );
};

export default Terminal;
