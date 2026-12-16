import { useEffect, useRef, useState } from 'react';

/* REVEAL COMPONENT (JSX + CSS in one file) */

const css = `
  .reveal {
    opacity: 0;
    transition: opacity 0.8s ease,
      transform 0.8s cubic-bezier(0.22, 1, 0.36, 1);
    transition-delay: var(--reveal-delay, 0ms);
  }
  .reveal-up { transform: translateY(48px); }
  .reveal-down { transform: translateY(-48px); }

  /* Final state once the element is on screen */
  .reveal.visible {
    opacity: 1;
    transform: none;
  }
`;

function Reveal({ children, direction = 'up', delay = 0, className = '' }) {
  const ref = useRef(null);
  const [visible, setVisible] = useState(false);

  // Watches the element and flips "visible" once 15% of it is on screen
  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setVisible(true);
          observer.disconnect(); // animate only once
        }
      },
      { threshold: 0.05 }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <>
      <style href="fluidly-reveal" precedence="default">
        {css}
      </style>
      <div
        ref={ref}
        className={`reveal reveal-${direction} ${visible ? 'visible' : ''} ${className}`}
        style={{ '--reveal-delay': `${delay}ms` }}
      >
        {children}
      </div>
    </>
  );
}

export default Reveal;