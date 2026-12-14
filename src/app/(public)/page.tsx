import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { Apple, ArrowDown, ArrowDownRight, Asterisk, Footprints, Shapes, Workflow } from "lucide-react";
import ActivityExperiment from "@/features/discovery-lab/components/ActivityExperiment";
import DiscoveryLabPreview from "@/components/public/DiscoveryLabPreview";
import { activities } from "@/features/discovery-lab/content/activities";
import s from "@/features/discovery-lab/lab.module.css";

export const metadata: Metadata = {
  title: "Discovery Lab | SomaSpark",
  description: "Play with patterns, try a number machine and explore how examples help a sorter. Four hands-on activities for learners and caregivers.",
};

const icons = { discover: Shapes, explore: Footprints, build: Workflow, create: Apple };

const pathways = [
  { stage: "Under 3", title: "First discoveries", body: "Caregiver-led shared physical play away from the screen: pointing, tracing and taking turns together.", path: "discover" },
  { stage: "Explorer · Ages 5–7", title: "Pattern play", body: "Short wins that feel like discovery, with simple patterns and first ideas about how rules work.", path: "explore" },
  { stage: "Builder · Ages 8–10", title: "Instructions and rules", body: "Robot missions, loops and game logic, where giving clear steps helps a learner see cause and effect.", path: "build" },
  { stage: "Creator · Ages 11–14", title: "Make and test ideas", body: "Designing examples, testing rules and improving something tangible instead of only watching.", path: "create" },
] as const;

const domains = [
  { title: "Mathematics", body: "Spotting repeating patterns and number rules that can be traced, counted and tested by hand." },
  { title: "Computational thinking", body: "Breaking a goal into clear steps, putting them in an order, and noticing what changes when the order changes." },
  { title: "Coding", body: "Choosing instructions, running them, and fixing the result when the machine does something unexpected." },
  { title: "AI literacy", body: "Choosing examples so a simple rule recognises new things, and noticing what such a rule can miss." },
] as const;

export default function HomePage() {
  return (
    <div className={s.home}>
      <a className={s.skip} href="#main">Skip to activities</a>
      <header className={s.header}>
        <div className={s.bar}>
          <Link href="/" className={s.brand} prefetch={false}><Asterisk aria-hidden="true" />SomaSpark</Link>
          <nav aria-label="Main navigation">
            <a href="#pathways">Pathways</a>
            <a href="#lab-preview">Discovery Lab</a>
            <Link href="/courses" prefetch={false}>Course library</Link>
            <Link href="/teach" prefetch={false}>For teachers</Link>
            <Link className={s.signIn} href="/sign-in" prefetch={false}>Sign in</Link>
          </nav>
        </div>
      </header>
      <main id="main" tabIndex={-1} className={s.main}>
        <section className={s.hero} aria-labelledby="hero-title">
          <div className={s.heroText}>
            <h1 id="hero-title">Small discoveries. Extraordinary possibilities.</h1>
            <p>SomaSpark helps children explore mathematics, computational thinking, coding and AI literacy by noticing, making and explaining — through play, not memorisation.</p>
            <a className={s.button} href="#activities">Choose an activity <ArrowDown aria-hidden="true" size={18} /></a>
          </div>
          <Image src="/images/hero-kids.jpg" width={1200} height={800} className={s.heroImage} priority sizes="(max-width: 768px) 100vw, 1000px" alt="Children laughing around a laptop under a tree" />
        </section>

        <section id="pathways" tabIndex={-1} aria-labelledby="pathways-title" className={s.landingSection}>
          <div className={s.splitGrid}>
            <div>
              <p className={s.kicker}>Pathways</p>
              <h2 id="pathways-title">Start where curiosity leads</h2>
              <p className={s.sectionIntro}>These stages are readiness-based starting points, not rigid eligibility. Choose any path, return to a simpler example whenever it helps, and move on when a learner is ready.</p>
              <ul className={s.pathwayGrid}>
                {pathways.map((pathway) => (
                  <li key={pathway.stage}>
                    <a href="#activities" data-path={pathway.path} className={s.pathwayCard}>
                      <span className={s.cardStage}>{pathway.stage}</span>
                      <span className={s.cardTitle}>{pathway.title}</span>
                      <span className={s.cardBody}>{pathway.body}</span>
                      <span className={s.cardAction} aria-hidden="true">See the activities ↓</span>
                    </a>
                  </li>
                ))}
              </ul>
            </div>
            <Image src="/images/mat-kids.jpg" width={800} height={1200} className={s.sectionImage} sizes="(max-width: 768px) 100vw, 50vw" alt="Two children sharing a tablet against a woven mat" />
          </div>
        </section>

        <section id="domains" tabIndex={-1} aria-labelledby="domains-title" className={s.landingSection}>
          <p className={s.kicker}>Domains</p>
          <h2 id="domains-title">What learners explore</h2>
          <p className={s.sectionIntro}>Four connected domains, each met through something a child can do, see and explain — not just watch or memorise.</p>
          <ul className={s.domainGrid}>
            {domains.map((domain) => (
              <li key={domain.title} className={s.domainCard}>
                <h3>{domain.title}</h3>
                <p>{domain.body}</p>
              </li>
            ))}
          </ul>
        </section>

        <section id="how-learning-happens" tabIndex={-1} aria-labelledby="how-title" className={s.landingSection}>
          <p className={s.kicker}>How it works</p>
          <h2 id="how-title">How learning happens</h2>
          <div className={s.howGrid}>
            <div className={s.howPanel}>
              <h3>Live today in the Discovery Lab</h3>
              <ul>
                <li>Choose, create or predict something, then see what follows.</li>
                <li>Feedback explains the reasoning and invites another try.</li>
                <li>Change an answer at any time, or start again from a clean slate.</li>
                <li>Take each idea away from the screen with a paper-and-play extension.</li>
              </ul>
            </div>
            <div className={s.howPanel}>
              <h3>Being explored next</h3>
              <ul>
                <li>More hands-on activities built on the same typed contracts.</li>
                <li>Private learner portfolios, only after identity, ownership and consent are designed.</li>
                <li>Bounded AI assistance for educators, evaluated before any learner-facing pilot.</li>
              </ul>
              <p>These are plans under review, not features available today.</p>
            </div>
          </div>
        </section>

        <section id="lab-preview" tabIndex={-1} aria-labelledby="lab-preview-title" className={s.landingSection}>
          <p className={s.kicker}>Hands-on</p>
          <h2 id="lab-preview-title">Discovery Lab</h2>
          <p className={s.sectionIntro}>Four short activities below. Choose one, try an answer, and take the idea into physical play together.</p>
          <DiscoveryLabPreview />
        </section>

        <section id="guidance" tabIndex={-1} aria-labelledby="guidance-title" className={s.landingSection}>
          <div className={s.splitGrid}>
            <Image src="/images/caregiver-kids.jpg" width={1200} height={800} className={s.sectionImage} sizes="(max-width: 768px) 100vw, 50vw" alt="Caregiver and child smiling together with a laptop" />
            <div>
              <p className={s.kicker}>Guidance</p>
              <h2 id="guidance-title">For parents, caregivers and educators</h2>
              <div className={s.howGrid}>
                <div className={s.howPanel}>
                  <h3>Play together</h3>
                  <p>Sit beside the learner, talk through predictions, and follow their lead. For children under three, a caregiver leads the paper-and-pointing game away from the screen.</p>
                </div>
                <div className={s.howPanel}>
                  <h3>Private by design</h3>
                  <p>The Discovery Lab needs no account and no database. Attempts stay in browser memory only, nothing is saved or sent, and wrong answers are a normal part of trying.</p>
                </div>
              </div>
              <p className={s.sectionIntro}>Educators can plan around the same activities with classroom materials. <Link href="/courses" prefetch={false} className={s.textLink}>Browse courses</Link> in the course library.</p>
            </div>
          </div>
        </section>
        <section id="activities" aria-labelledby="activities-title" tabIndex={-1} className={s.directory}>
          <h2 id="activities-title">Pick your starting point</h2>
          <p>Follow your curiosity. Each activity is open to try without signing in.</p>
          <nav aria-label="Discovery pathways" className={s.paths}>
            {activities.map(activity => {
              const Icon = icons[activity.id];
              return (
                <a key={activity.id} href={`#${activity.id}`} data-path={activity.id}>
                  <span className={s.tile}><Icon aria-hidden="true" size={26} /></span>
                  <span><strong className={s.pathName}>{activity.id}</strong><span>{activity.title}</span></span>
                  <ArrowDownRight aria-hidden="true" size={19} />
                </a>
              );
            })}
          </nav>
        </section>
        {activities.map(activity => (
          <section key={activity.id} data-path={activity.id} id={activity.id} tabIndex={-1}
            aria-labelledby={`${activity.id}-title`} className={s.station}>
            <div className={s.brief}>
              <p className={s.kicker}>{activity.id}</p>
              <h2 id={`${activity.id}-title`}>{activity.title}</h2>
              <p>{activity.objective}</p>
              <p id={`${activity.id}-instruction`}>{activity.instruction}</p>
              {activity.id === "discover" && <p>For children under three, a caregiver can lead the paper-and-pointing game below, away from the screen.</p>}
              <details><summary>Try it away from the screen</summary><p>{activity.extension}</p></details>
            </div>
            <ActivityExperiment activity={activity} />
          </section>
        ))}
        <section id="invitation" tabIndex={-1} aria-labelledby="invitation-title" className={`${s.landingSection} ${s.invitation}`}>
          <Image src="/images/community-kids.jpg" width={1200} height={600} className={s.bannerImage} sizes="100vw" alt="Children gathered around a laptop outside a traditional homestead" />
          <p className={s.kicker}>Begin</p>
          <h2 id="invitation-title">Start with a small discovery</h2>
          <p className={s.sectionIntro}>Pick any activity, make a prediction together, and see what happens. There is no score to protect and no wrong way to begin.</p>
          <a className={s.button} href="#discover">Start with Discover <ArrowDown aria-hidden="true" size={18} /></a>
        </section>
      </main>
      <footer className={s.footer}><span>SomaSpark Discovery Lab</span><a href="#activities">Back to activities ↑</a></footer>
    </div>
  );
}
