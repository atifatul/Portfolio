import { useRef } from "react";
import { motion } from "motion/react";
import { FiArrowRight, FiDownload, FiMapPin } from "react-icons/fi";
import { profile, links, buildWords } from "../data";
import { BrandIcon, Magnetic } from "./ui";
import NeuralBg from "./NeuralBg";
import Scramble from "./Scramble";
import { ease } from "./ease";
import Desktop from "./Desktop";

const fadeUp = (delay) => ({
  initial: { opacity: 0, y: 24 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.6, delay, ease },
});

const Hero = () => {
  const words = profile.name.split(" ");
  const ref = useRef(null);

  return (
    <section id="top" ref={ref} className="relative overflow-hidden">
      <NeuralBg />
      <div className="blob -left-48 -top-48 bg-accent/20" aria-hidden />
      <div className="blob -right-48 top-48 bg-accent-2/15 [animation-delay:-9s]" aria-hidden />

      <div className="relative mx-auto grid min-h-[100svh] max-w-[1400px] grid-cols-1 items-stretch gap-12 px-5 pb-16 pt-28 xl:grid-cols-[0.8fr_1fr] xl:gap-8 xl:px-8 xl:pb-5 xl:pt-24">
        <div className="flex min-w-0 flex-col justify-center">
          <motion.a
            href="#contact"
            {...fadeUp(0)}
            className="inline-flex items-center gap-2.5 self-start rounded-full border border-accent/30 bg-accent/10 px-3.5 py-1.5 text-sm text-accent transition hover:bg-accent/15"
          >
            <span className="relative flex h-2 w-2">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-accent opacity-75" />
              <span className="relative inline-flex h-2 w-2 rounded-full bg-accent" />
            </span>
            {profile.status}
          </motion.a>

          <h1 className="mt-5 font-display text-[33vw] font-extrabold uppercase leading-[0.84] tracking-tight [font-stretch:75%] sm:whitespace-nowrap sm:text-[min(14.6vw,13.2rem)] xl:text-[min(15.4vw,23svh,14rem)]">
            {words.map((w, i) => (
              <motion.span
                key={w}
                className={`mr-[0.2em] inline-block last:mr-0 ${i === words.length - 1 ? "text-shine xl:block" : ""}`}
                initial={{ opacity: 0, y: 40, filter: "blur(10px)" }}
                animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                transition={{ duration: 0.75, delay: 0.12 + i * 0.12, ease }}
              >
                {w}
              </motion.span>
            ))}
          </h1>

          <motion.p {...fadeUp(0.5)} className="mt-6 font-display text-2xl font-semibold sm:text-3xl xl:mt-5 xl:text-[1.7rem]">
            Software Developer &amp; AI Trainer
          </motion.p>

          <motion.p {...fadeUp(0.56)} className="mt-4 font-mono text-[15px] text-slate-300">
            <span className="text-accent">&gt;</span> I build <Scramble words={buildWords} className="text-accent-2" />
            <span className="caret ml-1" aria-hidden />
          </motion.p>

          <motion.p {...fadeUp(0.66)} className="mt-4 max-w-xl text-lg leading-relaxed text-muted xl:text-[1.05rem]">
            {profile.intro}
          </motion.p>

          <motion.div {...fadeUp(0.74)} className="mt-7 flex flex-wrap gap-3">
            <Magnetic>
              <a
                href="#projects"
                className="group inline-flex items-center gap-2 rounded-xl bg-accent px-5 py-3 font-medium text-bg shadow-[0_10px_40px_-10px_rgb(52_211_153/0.7)] transition hover:-translate-y-0.5"
              >
                See my work <FiArrowRight className="transition group-hover:translate-x-0.5" aria-hidden />
              </a>
            </Magnetic>
            <Magnetic>
              <a
                href={profile.resume}
                download
                className="inline-flex items-center gap-2 rounded-xl border border-line bg-white/[0.03] px-5 py-3 font-medium text-fg transition hover:-translate-y-0.5 hover:border-accent/50"
              >
                Download resume <FiDownload aria-hidden />
              </a>
            </Magnetic>
          </motion.div>

          <motion.div {...fadeUp(0.86)} className="mt-7 flex flex-wrap items-center gap-x-5 gap-y-3 text-muted">
            {links.map((l) => (
              <a
                key={l.label}
                href={l.href}
                target="_blank"
                rel="noreferrer"
                aria-label={l.label}
                className="transition hover:-translate-y-0.5 hover:text-accent"
              >
                <BrandIcon name={l.icon} className="h-5 w-5" />
              </a>
            ))}
            <span className="h-4 w-px bg-line" aria-hidden />
            <span className="flex items-center gap-1.5 text-sm">
              <FiMapPin aria-hidden /> {profile.location}
            </span>
          </motion.div>
        </div>

        <Desktop constraints={ref} />
      </div>
    </section>
  );
};

export default Hero;
