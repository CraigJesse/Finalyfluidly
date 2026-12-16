/** Progress bar: one dot per step, joined by lines. */
export default function Stepper({ total, current }) {
  return (
    <div className="stepper" aria-hidden="true">
      {Array.from({ length: total }, (_, i) => (
        <span key={i} style={{ display: "contents" }}>
          <span className={"step-dot" + (i <= current ? " done" : "")} />
          {i < total - 1 && <span className={"step-line" + (i < current ? " done" : "")} />}
        </span>
      ))}
    </div>
  );
}
