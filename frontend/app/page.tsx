import Link from "next/link";
import HeroFlight from "@/components/HeroFlight";
import Navbar from "@/components/Navbar";
import Reveal from "@/components/Reveal";

const WAYPOINTS = [
  ["Check in", "Upload your resume as a PDF."],
  ["Set the destination", "Paste the description of the job you want."],
  ["Take off", "See how far you are, what's missing and how to close the gap."],
];

const TOOLS = [
  ["Skill gap", "What you already have, and what to learn next."],
  ["Estimated ATS score", "Our own guide, not an employer's system."],
  ["Resume health", "Missing sections, contact details and length."],
  ["Resume tailoring", "Sharper wording built from what you've done."],
  ["Cover letter", "A short first draft for you to make your own."],
  ["Interview prep", "Likely questions, with answer outlines."],
];

const TICKER = ["Python", "React", "FastAPI", "SQL", "Java", "TypeScript", "Docker", "Node.js", "PostgreSQL", "Git"];

export default function Landing() {
  return (
    <>
      <Navbar />
      <main className="flex-1">
        <section className="sky relative text-white">
          <div className="stars absolute inset-x-0 top-0 h-2/3" aria-hidden="true" />
          <div className="relative pt-16 text-center">
            <div className="shell">
              <h1 className="mx-auto max-w-4xl text-5xl font-bold leading-[1.02] sm:text-7xl">
                See how far your resume will take you
              </h1>
              <p className="mx-auto mt-5 max-w-lg text-lg text-white/80">
                Check it against a real job before you send it.
              </p>
              <Link href="/login?new=1" className="btn mt-8">Check my resume</Link>
            </div>
            <HeroFlight />
          </div>
        </section>

        <section id="how" className="shell scroll-mt-20 pb-20 pt-44">
          <h2 className="text-4xl font-bold">Three stops to your answer</h2>
          <Reveal>
            <ol className="relative mt-12 grid gap-10 md:grid-cols-3">
              <li aria-hidden="true" className="absolute inset-x-0 top-[18px] hidden md:block">
                <div className="perforation route-line" />
                <span className="route-plane">
                  <svg viewBox="0 0 24 24" className="h-7 w-7 rotate-90 fill-altitude">
                    <path d="M21 16v-2l-8-5V3.5a1.5 1.5 0 0 0-3 0V9l-8 5v2l8-2.5V19l-2 1.5V22l3.5-1 3.5 1v-1.5L13 19v-5.5z" />
                  </svg>
                </span>
              </li>
              {WAYPOINTS.map(([title, text], i) => (
                <li key={title} className="stop relative" style={{ "--i": i } as React.CSSProperties}>
                  <span className="step stop-dot ring-8 ring-cloud">{i + 1}</span>
                  <div className="stop-text">
                    <h3 className="mt-5 text-2xl font-semibold">{title}</h3>
                    <p className="mt-2 max-w-xs text-night/70">{text}</p>
                  </div>
                </li>
              ))}
            </ol>
          </Reveal>
        </section>

        <div className="ticker" aria-hidden="true">
          {/* The list appears twice so the loop has no gap. */}
          <div>
            {[...TICKER, ...TICKER].map((skill, i) => (
              <span key={i}>✈ {skill}</span>
            ))}
          </div>
        </div>

        <section id="features" className="scroll-mt-16 bg-night py-20 text-white">
          <div className="shell grid gap-12 lg:grid-cols-[1fr_2fr]">
            <div>
              <h2 className="text-4xl font-bold">Your instruments on board</h2>
              <div className="radar mt-10" aria-hidden="true">
                <span className="sweep" />
                <span className="blip" style={{ top: "28%", left: "62%" }} />
                <span className="blip" style={{ top: "64%", left: "30%", animationDelay: "1.3s" }} />
                <span className="blip" style={{ top: "70%", left: "68%", animationDelay: "2.4s" }} />
              </div>
            </div>
            <Reveal>
              <dl className="grid gap-4 sm:grid-cols-2">
                {TOOLS.map(([title, text], i) => (
                  <div key={title} className="instrument relative rounded-2xl px-5 py-5" style={{ "--i": i } as React.CSSProperties}>
                    <dt className="font-display text-xl font-semibold text-beacon">{title}</dt>
                    <dd className="mt-1 text-white/70">{text}</dd>
                  </div>
                ))}
              </dl>
            </Reveal>
          </div>
        </section>

        <section className="shell py-20 text-center">
          <h2 className="text-4xl font-bold">Ready when you are</h2>
          <Link href="/login?new=1" className="btn mt-6">Check my resume</Link>
        </section>
      </main>
      <footer className="bg-night py-6 text-center text-sm text-white/60">
        <p className="shell">Your resume text is stored by this app and sent to an AI service (Groq) for analysis.</p>
      </footer>
    </>
  );
}
