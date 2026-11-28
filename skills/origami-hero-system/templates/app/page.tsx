import OrigamiHero from "./components/origami-hero";
import HeroTextReveal from "./components/hero-text-reveal";
import { GitHubIcon } from "./components/icons";

function AutomationIcon() {
  return (
    <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="m12 3 9 5-9 5-9-5 9-5Z" />
      <path d="m3 12 9 5 9-5" />
      <path d="m3 16 9 5 9-5" />
    </svg>
  );
}

function CodeIcon() {
  return (
    <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="m8 7-5 5 5 5" />
      <path d="m16 7 5 5 5-5" />
      <path d="m14 4-4 16" />
    </svg>
  );
}

function ShieldIcon() {
  return (
    <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M12 2.5 4.5 5.5v6c0 4.7 3.1 8.6 7.5 10 4.4-1.4 7.5-5.3 7.5-10v-6L12 2.5Z" />
      <path d="m9 12 2 2 4-4" />
    </svg>
  );
}

const principles = [
  {
    icon: <AutomationIcon />,
    title: "Automation that works",
    text: "An assistant should do more than answer questions. We're exploring software that can carry out everyday tasks across the services you already use, right from your phone.",
  },
  {
    icon: <CodeIcon />,
    title: "Software you can make your own",
    text: "Change what you see. Change how it works. We want everyone to have the freedom to customize their software without needing to become a power user first.",
  },
  {
    icon: <ShieldIcon />,
    title: "Control over the code you run",
    text: "The software running your life should be software you can understand and control. Personal ownership and security are central to what we're building.",
  },
];

export default function Home() {
  return (
    <>
      <main id="main" className="flex flex-1 flex-col">
        <section className="hero" aria-labelledby="hero-heading">
          <OrigamiHero />

          <div className="hero-shell">
            <HeroTextReveal />
          </div>
        </section>

        <section
          id="genesis"
          aria-labelledby="genesis-heading"
          className="shell pb-20 pt-16 sm:pb-24 sm:pt-16"
        >
          <div className="project-story section-reveal section-reveal--a">
            <div>
              <p className="eyebrow">OUR FIRST PROJECT</p>
              <span className="project-index">01 / PROJECT</span>
              <h2 id="genesis-heading" className="section-title mt-3">
                <span className="section-title__marker">Genesis</span>
              </h2>
              <p className="mt-3 text-sm text-muted">A big step toward truly personal computing.</p>
              <p className="project-tagline">Build your own Android experience.</p>
              <a
                className="repo-link mt-4"
                href="https://github.com/nirvanacp/genesis"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="nirvanacp/genesis on GitHub (opens in a new tab)"
              >
                <GitHubIcon />
                <span>nirvanacp/genesis</span>
              </a>
            </div>
            <div className="project-story__detail">
              <p className="section-lead">
                Genesis lets you build custom Android apps over websites you already use. Your
                accounts and familiar site features stay intact as you shape the experience.
              </p>
              <p className="mt-4 text-sm text-muted">
                Start with one site or combine several into a shared workflow, with your own screens,
                navigation and saved data.
              </p>
            </div>
          </div>
        </section>

        <section id="idea" aria-labelledby="principles-heading" className="shell pb-24 sm:pb-28">
          <div className="section-reveal section-reveal--b">
            <h2 id="principles-heading" className="section-title">
              <span className="section-title__marker">What we&apos;re after</span>
            </h2>
            <p className="section-lead">Useful work. Software you can change. Code you can inspect.</p>
            <ul className="principles-grid">
              {principles.map((principle) => (
                <li key={principle.title}>
                  <span className="principle-icon">{principle.icon}</span>
                  <h3>{principle.title}</h3>
                  <p>{principle.text}</p>
                </li>
              ))}
            </ul>
          </div>
        </section>
      </main>
    </>
  );
}
