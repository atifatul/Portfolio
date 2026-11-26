import { FiCpu, FiPlay } from "react-icons/fi";
import { Reveal, Section, SectionHeading, SpotCard } from "./ui";
import RunnerGame from "./RunnerGame";
import GradeDemo from "./GradeDemo";

const Card = ({ icon, label, title, note, children }) => {
  const Icon = icon;
  return (
  <SpotCard className="h-full rounded-3xl border border-line bg-surface/70 p-6 sm:p-8">
    <p className="flex items-center gap-2 font-mono text-xs uppercase tracking-wider text-accent">
      <Icon aria-hidden /> {label}
    </p>
    <h3 className="mt-3 font-display text-2xl font-semibold">{title}</h3>
    <p className="mb-6 mt-2 text-[15px] leading-relaxed text-muted">{note}</p>
    {children}
  </SpotCard>
  );
};

const Play = () => (
  <Section id="play">
    <SectionHeading
      index="00"
      kicker="try it"
      title="Don't just read. Try it."
      sub="One game I made, and one minute of what grading an AI model's answer looks like."
    />

    <div className="grid items-start gap-6 lg:grid-cols-2">
      <Reveal>
        <Card
          icon={FiPlay}
          label="the developer side"
          title="Spell ATIF"
          note="A small canvas version of my runner game. The original is built with Phaser inside React, and its code is in the Projects section."
        >
          <RunnerGame />
        </Card>
      </Reveal>
      <Reveal delay={0.1}>
        <Card
          icon={FiCpu}
          label="the AI trainer side"
          title="Grade the model"
          note="A made-up example of the kind of check I do. Read the answer, mark each rubric line, then see how I'd grade it."
        >
          <GradeDemo />
        </Card>
      </Reveal>
    </div>
  </Section>
);

export default Play;
