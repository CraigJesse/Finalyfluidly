import { useEffect, useRef, useState } from 'react';
import Reveal from '../components/Reveal';

const photos = import.meta.glob('../assets/image/team-*.{jpg,png}', { eager: true, import: 'default' });
const photo = (file) => photos[`../assets/image/${file}`];

/* ==== ABOUT US ==== */

const css = `
  .ab { padding-block: var(--space-md) var(--space-xl); }
  .ab-title {
    text-align: center; color: var(--color-primary); text-wrap: balance;
    font-size: clamp(2.6rem, 6.5vw, 5.5rem);
  }

  /* ---------- Story timeline ---------- */
  .ab-story { position: relative; margin-top: var(--space-sm); padding-bottom: 150px; }
  .ab-line {
    position: absolute; top: 0; left: calc(50% - 4px); width: 8px;
    border-radius: var(--radius-pill); background: var(--color-primary);
    transition: height 0.35s ease-out;
  }
  .ab-drop {
    position: absolute; left: 50%; width: 34px; margin-top: 6px;
    transform: translateX(-50%); fill: var(--color-primary); transition: top 0.35s ease-out;
  }
  .ab-item {
    width: calc(50% - 40px); text-align: right; padding-block: var(--space-md);
    opacity: 0; transform: translateY(32px);
    transition: opacity 0.7s ease, transform 0.7s ease;
  }
  .ab-item.right { margin-left: auto; text-align: left; }
  .ab-item.show { opacity: 1; transform: none; }
  .ab-item h2 {
    color: var(--color-primary); text-wrap: balance;
    font-size: clamp(1.7rem, 3.4vw, 3rem); margin-bottom: var(--space-sm);
  }
  .ab-item p { max-width: 420px; margin-left: auto; font-size: clamp(1rem, 1.4vw, 1.2rem); }
  .ab-item.right p { margin-left: 0; }

  /* ---------- Team ---------- */
  .ab-team { margin-top: var(--space-xl); }
  .ab-team .ab-title { max-width: 11em; margin-inline: auto; margin-bottom: var(--space-lg); }
  .ab-row {
    display: flex; flex-wrap: wrap; justify-content: center;
    gap: clamp(16px, 3.6vw, 48px); margin-bottom: var(--space-md);
  }
  .ab-cell { width: clamp(150px, 18vw, 210px); }
  .ab-card {
    height: 100%; min-height: 260px; padding: var(--space-sm); text-align: center;
    background: var(--color-white); border-radius: var(--radius-md); box-shadow: var(--shadow-sm);
    transition: transform var(--transition), box-shadow var(--transition);
  }
  .ab-card:hover { transform: translateY(-8px); box-shadow: var(--shadow-md); }
  .ab-photo {
    width: 76%; aspect-ratio: 1; border-radius: 50%; overflow: hidden;
    background: #d9d9d9; margin: 0 auto var(--space-sm);
  }
  .ab-photo img { width: 100%; height: 100%; object-fit: cover; }
  .ab-card h3 { font-family: var(--font-sub); font-weight: 700; font-size: 1.1rem; line-height: 1.25; }
  .ab-card p { font-family: var(--font-sub); font-style: italic; font-size: 0.8rem; margin-top: 6px; }

  /* ---------- Mobile: line on the left ---------- */
  @media (max-width: 700px) {
    .ab-line { left: 10px; width: 6px; }
    .ab-drop { left: 13px; width: 34px; }
    .ab-story { padding-bottom: 70px; }
    .ab-item, .ab-item.right { width: auto; margin: 0; padding-left: 44px; text-align: left; }
    .ab-item p { margin-left: 0; }
  }
`;

const story = [
  {
    title: 'Who We Are?',
    text: "Fluidly is a web-based blood donation platform built to connect voluntary donors, patients, and partner blood banks in one streamlined digital ecosystem. When every minute matters, finding compatible blood shouldn't require posting urgent pleas on social media and waiting anxiously for uncertain replies.",
  },
  {
    title: 'What We Do?',
    text: 'Our platform eliminates that delay by letting patients and organizations check real-time blood bank availability, match with compatible blood types, submit requests, and track order progress from start to fulfillment. For donors, Fluidly turns every act of generosity into a clear, rewarding experience with visibility into past and upcoming donation activities, blood compatibility, and a tier-based credit system that can be used toward future requests.',
  },
  {
    title: 'Empowering Blood Banks & Communities',
    text: 'At the same time, we equip blood banks with centralized tools to monitor stock inventories, maintain verified donor records, and review patient requests without manual bottlenecks. By bridging the gap between communities and blood banks, Fluidly makes giving and accessing life-saving blood faster, simpler, and more reliable for everyone.',
  },
];

// Add a photo by importing it and setting "photo" on the member
const teamRows = [
  [
    { name: 'Charlotte De Vera', role: 'Frontend Developer and Designer', photo: photo('team-charlotte.jpg') },
    { name: 'Sarah Michelle Mirasol', role: 'Frontend Developer and Designer', photo: photo('team-sarah.jpg') },
  ],
  [
    { name: 'Craig Silverio', role: 'Backend Developer', photo: photo('team-craig.png') },
    { name: 'Sean Carlo Democer', role: 'Backend Developer', photo: photo('team-sean.jpg') },
    { name: 'Justine Kyle Go', role: 'Project Manager & TechDoc', photo: photo('team-justine.jpg') },
  ],
];

function About() {
  const storyRef = useRef(null);
  const items = useRef([]);
  const [tip, setTip] = useState(0); // where the drop is, in px from the top of the story
  const [shown, setShown] = useState(1); // how many story sections are visible

  useEffect(() => {
    window.scrollTo(0, 0); // always start at the first section

    function update() {
      const box = storyRef.current;
      const first = items.current[0];
      if (!box || !first) return;

      const start = first.offsetHeight; // drop rests under section 1
      const end = box.offsetHeight - parseFloat(getComputedStyle(box).paddingBottom);
      // moves with the scroll, but stays inside the screen
      const follow = Math.min(
        start + window.scrollY * 1.6,
        window.innerHeight * 0.82 - box.getBoundingClientRect().top
      );
      const next = Math.min(end, Math.max(start, follow));
      setTip(next);

      // a section appears once the drop reaches it, then stays
      const reached = items.current.filter((el) => el.offsetTop < next - 20 || el === first).length;
      setShown((prev) => Math.max(prev, reached));
    }

    update();
    window.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', update);
    return () => {
      window.removeEventListener('scroll', update);
      window.removeEventListener('resize', update);
    };
  }, []);

  return (
    <div className="ab">
      <style href="fluidly-about" precedence="default">{css}</style>

      <div className="container">
        <h1 className="ab-title">Our story</h1>

        <div className="ab-story" ref={storyRef}>
          <div className="ab-line" style={{ height: tip }} aria-hidden="true" />
          {story.map((s, i) => (
            <section
              key={s.title}
              ref={(el) => { items.current[i] = el; }}
              className={`ab-item ${i % 2 ? 'right' : ''} ${i < shown ? 'show' : ''}`}
            >
              <h2>{s.title}</h2>
              <p>{s.text}</p>
            </section>
          ))}
          <svg className="ab-drop" style={{ top: tip }} viewBox="0 0 78 114" aria-hidden="true">
            <path d="M39 0C55 27 78 50 78 75a39 39 0 0 1-78 0C0 50 23 27 39 0Z" />
          </svg>
        </div>

        <section className="ab-team">
          <Reveal><h2 className="ab-title">The team behind the idea</h2></Reveal>
          {teamRows.map((row, r) => (
            <div className="ab-row" key={r}>
              {row.map((m, i) => (
                <Reveal key={m.name} className="ab-cell" delay={i * 100}>
                  <div className="ab-card">
                    <div className="ab-photo">{m.photo && <img src={m.photo} alt={m.name} />}</div>
                    <h3>{m.name}</h3>
                    <p>{m.role}</p>
                  </div>
                </Reveal>
              ))}
            </div>
          ))}
        </section>
      </div>
    </div>
  );
}

export default About;