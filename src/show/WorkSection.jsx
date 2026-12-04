import projects from "../data/projects.json";
import { WORK_ORDER, WORK_INFO } from "../data/workCards.js";
import Preview from "./Preview.jsx";

const GROUPS = [
  ["code", "CODE"],
  ["design", "DESIGN"],
];

// The projects of one side, in the order of workCards.js (anything not listed there comes last)
const cardsOf = (cat) => {
  const listed = (WORK_ORDER[cat] || []).map((slug) => projects.find((p) => p.slug === slug)).filter(Boolean);
  const rest = projects.filter((p) => p.category === cat && !listed.includes(p));
  return [...listed, ...rest];
};

/* Act 2: Work. Every project is a card that says what it is, so nothing hides behind a hover.
   Code and Design are both on the page, so there is no filter. */
export default function WorkSection({ active, onOpen, onNext }) {
  return (
    <section className={active ? "act work-act in" : "act work-act"} aria-label="Work">
      <div className="work-wrap">
        <p className="act-label work-label">ACT 2 · NOW SHOWING</p>

        {GROUPS.map(([id, title]) => (
          <div className="wgroup" key={id}>
            <h3 className="wtitle">{title}</h3>
            <ul className="wgrid">
              {cardsOf(id).map((p) => {
                const info = WORK_INFO[p.slug] || {};
                return (
                  <li key={p.slug}>
                    <button type="button" className="wcard" onClick={() => onOpen(p.slug)}>
                      <span className="wshot">
                        {p.thumb && <img src={p.thumb} alt="" loading="lazy" />}
                        {/* an optional looping preview: /previews/<slug>.mp4. Without the file, the image stays. */}
                        <Preview slug={p.slug} poster={p.thumb} className="wvideo" />
                      </span>
                      <span className="wbody">
                        <span className="whead">
                          <strong>{p.title}</strong>
                          {info.who && <em>{info.who}</em>}
                        </span>
                        <span className="wline">{info.line || p.summary}</span>
                        <span className="wtags">
                          {(p.tags || []).slice(0, 3).map((t) => (
                            <i key={t}>{t}</i>
                          ))}
                        </span>
                        <span className="wgo">Read case study →</span>
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </div>

      <button type="button" className="cue" onClick={onNext}>
        Next act: About ↓
      </button>
    </section>
  );
}