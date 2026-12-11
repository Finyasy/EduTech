import s from "../lab.module.css";

/** A static shape pattern that previews the Discover activity. */
export default function PatternBoard() {
  return (
    <>
      <div role="img" aria-label="Circle, triangle, circle, triangle — what comes next?">
        <div className={s.trail} aria-hidden="true">
          <span><i className={s.circle} />Circle</span>
          <span><i className={s.triangle} />Triangle</span>
          <span><i className={s.circle} />Circle</span>
          <span><i className={s.triangle} />Triangle</span>
          <span><span className={s.heroQuestion}>?</span>You choose</span>
        </div>
      </div>
      <p className={s.heroPatternText}>Look for the pattern — what comes next?</p>
    </>
  );
}
