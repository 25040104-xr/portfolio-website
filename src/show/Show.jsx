import { Suspense, lazy, useCallback, useEffect, useMemo, useRef, useState } from "react";
import content from "../data/content.json";
import profile from "../data/profile.json";
import { COPY } from "./copy.js";
import Logo from "./Logo.jsx";
import CaseStudy from "./CaseStudy.jsx";
import WorkSection from "./WorkSection.jsx";
import "./Show.css";
import "./Work.css";
import "./Opening.css";
import "./About.css";

// The 3D scene is loaded after the page, so the words never wait for it
const Scene = lazy(() => import("./Scene.jsx"));

const prefersReduced = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

function webglAvailable() {
  try {
    const c = document.createElement("canvas");
    return !!(c.getContext("webgl2") || c.getContext("webgl"));
  } catch {
    return false;
  }
}

const ACTS = ["Home", "Work", "About", "Contact"];
const OUTFITS = ["hello", "work", "hello", "contact"]; // the costume for each act
const real = (url) => url && !url.includes("yourname");

// The Home page lists every skill, the same list as About → Skills. Developer first, then Design.
const names = (list = []) => list.map((x) => x.name);
const HOME_SKILLS = {
  Development: [
    ...names(content.stack.stage),
    ...names(content.stack.backstage),
    ...names(content.stack.tools),
  ],
  Design: names(content.stack.design),
};

/* ---------------- About: who I am, in the order a recruiter needs it ---------------- */
function AboutPanel({ onContact }) {
  const [view, setView] = useState("profile");
  const a = content.about;
  const p = content.person;
  const s = content.stack;
  const groups = [
    ["Front-end", s.stage],
    ["Back-end", s.backstage],
    ["Tools", s.tools || []],
    ["Design", s.design || []],
  ];
  const tabs = [
    ["profile", "Profile"],
    ["skills", "Skills"],
    ["certs", "Certifications"],
    ["person", p.tab],
  ];

  return (
    <>
      <p className="act-label">ACT 3 · THE PERFORMER</p>
      <h2>{COPY.about.title}</h2>

      <div className="tabs" role="group" aria-label="About sections">
        {tabs.map(([id, label]) => (
          <button
            key={id}
            type="button"
            className={view === id ? "chip fill" : "chip"}
            aria-pressed={view === id}
            onClick={() => setView(id)}
          >
            {label}
          </button>
        ))}
      </div>

      {view === "profile" && (
        <>
          <div className="about-scroll">
            <p className="lead">{a.summary}</p>
            <dl className="facts-list">
              {a.facts.map((f) => (
                <div key={f.label}>
                  <dt>{f.label}</dt>
                  <dd>
                    {Array.isArray(f.value) ? (
                      <ul className="exp">
                        {f.value.map((v) =>
                          typeof v === "string" ? (
                            <li key={v}>{v}</li>
                          ) : (
                            <li key={v.role + (v.org || "")}>
                              <strong>{v.role}</strong>
                              {(v.org || v.when) && <em>{[v.org, v.when].filter(Boolean).join(" · ")}</em>}
                              {v.did && <span>{v.did}</span>}
                            </li>
                          )
                        )}
                      </ul>
                    ) : (
                      f.value
                    )}
                  </dd>
                </div>
              ))}
            </dl>
          </div>
          <div className="chips">
            {content.resume && (
              <a className="chip fill" href={content.resume} target="_blank" rel="noreferrer">
                Resume (PDF)
              </a>
            )}
            <button type="button" className="chip" onClick={onContact}>
              Contact me
            </button>
          </div>
        </>
      )}

      {view === "skills" && (
        <div className="about-scroll">
          {groups.map(([label, list]) => (
            <div key={label} className="skill-group">
              <span className="skill-label">{label}</span>
              <ul className="skill-uses">
                {list.map((x) => {
                  const where = [...(x.used || []), x.cert ? `Certificate: ${x.cert}` : null]
                    .filter(Boolean)
                    .join(" · ");
                  return (
                    <li key={x.name}>
                      <b>{x.name}</b>
                      {where && <span>{where}</span>}
                    </li>
                  );
                })}
              </ul>
            </div>
          ))}
        </div>
      )}

      {view === "certs" && (
        <ul className="certs about-scroll">
          {[...(content.certifications || [])]
            .sort((x, y) => (y.sort || "").localeCompare(x.sort || ""))
            .map((c) => (
              <li key={c.title}>
                <strong>{c.title}</strong>
                <em>{[c.issuer, c.date].filter(Boolean).join(" · ")}</em>
                {c.note && <p>{c.note}</p>}
                {(c.link || c.image) && (
                  <a className="chip" href={c.link || c.image} target="_blank" rel="noreferrer">
                    {c.link ? "View credential" : "View certificate"}
                  </a>
                )}
              </li>
            ))}
        </ul>
      )}

      {view === "person" && (
        <div className="about-scroll">
          <p className="lead">{p.lead}</p>
          <dl className="facts-list">
            {p.traits.map((t) => (
              <div key={t.label}>
                <dt>{t.label}</dt>
                <dd>{t.value}</dd>
              </div>
            ))}
          </dl>
        </div>
      )}
    </>
  );
}

/* ---------------- Contact: your turn at the microphone ---------------- */
function ContactPanel() {
  const [form, setForm] = useState({ name: "", email: "", message: "", extra_note: "" });
  const [status, setStatus] = useState("idle"); // idle | sending | sent | error
  const set = (e) => setForm((f) => ({ ...f, [e.target.name]: e.target.value }));

  async function submit(e) {
    e.preventDefault();
    setStatus("sending");
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      if (!res.ok) throw new Error("request failed");
      setStatus("sent");
      setForm({ name: "", email: "", message: "", extra_note: "" });
    } catch {
      setStatus("error");
    }
  }

  const links = (
    <div className="chips">
      {profile.email && (
        <a className="chip" href={`mailto:${profile.email}`}>
          Email
        </a>
      )}
      {real(profile.github) && (
        <a className="chip" href={profile.github} target="_blank" rel="noreferrer">
          GitHub
        </a>
      )}
      {real(profile.linkedin) && (
        <a className="chip" href={profile.linkedin} target="_blank" rel="noreferrer">
          LinkedIn
        </a>
      )}
    </div>
  );

  if (status === "sent") {
    return (
      <>
        <h2>Thank you.</h2>
        <p role="status">{COPY.contact.thanks}</p>
        <div className="chips">
          <button type="button" className="chip fill" onClick={() => setStatus("idle")}>
            Send another
          </button>
        </div>
        {links}
      </>
    );
  }

  return (
    <>
      <p className="act-label">ACT 4 · STAGE DOOR</p>
      <h2>{COPY.contact.title}</h2>
      <p>{COPY.contact.note}</p>
      <form onSubmit={submit}>
        {/* Honeypot: hidden from people, bots fill it in */}
        <input
          type="text"
          name="extra_note"
          value={form.extra_note}
          onChange={set}
          className="hp"
          tabIndex={-1}
          autoComplete="off"
          aria-hidden="true"
        />
        <label className="field">
          <span>Name</span>
          <input name="name" value={form.name} onChange={set} autoComplete="name" required />
        </label>
        <label className="field">
          <span>Email</span>
          <input name="email" type="email" value={form.email} onChange={set} autoComplete="email" required />
        </label>
        <label className="field">
          <span>Message</span>
          <textarea name="message" rows="3" value={form.message} onChange={set} required />
        </label>
        <div className="chips">
          <button type="submit" className="chip fill" disabled={status === "sending"}>
            {status === "sending" ? "Sending..." : "Send"}
          </button>
        </div>
        {status === "error" && (
          <p className="msg" role="alert">
            {COPY.contact.error}
          </p>
        )}
      </form>
      {links}
      <p className="backstage-note">This form runs backstage: server → database → a Telegram ping to me.</p>
    </>
  );
}

/* ---------------- The show ---------------- */
export default function Show() {
  const reduced = useMemo(prefersReduced, []);
  const gl = useMemo(webglAvailable, []);
  const [sceneReady, setSceneReady] = useState(false); // the stage has been built: fade it in
  const [open, setOpen] = useState(false); // the curtain has been tapped
  const [instant, setInstant] = useState(false); // the visitor skipped the opening
  const [ready, setReady] = useState(false); // I have risen: the bubble can appear
  const [act, setAct] = useState(0);
  const [outfit, setOutfit] = useState("hello");
  const [blackout, setBlackout] = useState(false);
  const [openSlug, setOpenSlug] = useState(null); // the case study that is open
  const scrollRef = useRef(null);
  const progress = useRef(0);

  const openCurtain = useCallback(() => setOpen(true), []);
  // Skip the opening: the curtain is open at once, and I am already on the stage
  const skipIntro = useCallback(() => {
    setInstant(true);
    setOpen(true);
  }, []);
  // If nobody clicks, the curtain rises by itself, so that no one is stopped at the door.
  // A click (or Enter, or Space) opens it sooner. With reduced motion it opens almost at once.
  useEffect(() => {
    if (!sceneReady || open) return undefined;
    const t = setTimeout(openCurtain, reduced ? 600 : 2500);
    return () => clearTimeout(t);
  }, [sceneReady, open, reduced, openCurtain]);

  // Enter or Space opens the curtain. When a button has the focus (Skip, say), the button keeps its own key.
  useEffect(() => {
    if (open) return undefined;
    const onKey = (e) => {
      if ((e.key === "Enter" || e.key === " ") && !(e.target instanceof HTMLButtonElement)) {
        e.preventDefault();
        openCurtain();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, openCurtain]);

  const onSceneReady = useCallback(() => {
    setTimeout(() => setSceneReady(true), 250);
  }, []);
  const closeCase = useCallback(() => setOpenSlug(null), []);

  // The bubble appears once the curtain has opened and I have risen
  useEffect(() => {
    if (!open) return undefined;
    const t = setTimeout(() => setReady(true), reduced ? 0 : instant ? 500 : 1200);
    return () => clearTimeout(t);
  }, [open, reduced, instant]);

  // Scrolling moves the camera: tell the scene how far along the show we are
  useEffect(() => {
    const el = scrollRef.current;
    if (!el) return undefined;
    let raf = 0;
    const onScroll = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        const p = el.scrollTop / (el.clientHeight || 1);
        progress.current = p;
        const a = Math.round(p);
        setAct((cur) => (cur === a ? cur : a));
      });
    };
    el.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      el.removeEventListener("scroll", onScroll);
      cancelAnimationFrame(raf);
    };
  }, []);

  // A change of act is a quick change of costume, done in a blackout
  useEffect(() => {
    const want = OUTFITS[act] || "hello";
    if (want === outfit) {
      setBlackout(false);
      return undefined;
    }
    if (reduced) {
      setOutfit(want);
      return undefined;
    }
    setBlackout(true);
    const t1 = setTimeout(() => setOutfit(want), 280);
    const t2 = setTimeout(() => setBlackout(false), 620);
    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [act]);

  // The tab title follows the show: a small playful touch that still names me and the page
  useEffect(() => {
    const titles = ["Opening", "Now Showing", "The Performer", "Stage Door"];
    document.title = `Khoo Xin Rui · ${titles[act] || "Portfolio"}`;
  }, [act]);

  const go = useCallback(
    (n) => {
      const el = scrollRef.current;
      if (!el) return;
      el.scrollTo({ top: n * el.clientHeight, behavior: reduced ? "auto" : "smooth" });
    },
    [reduced]
  );

  // No 3D on this device: the words and the links are still all here
  if (!gl) {
    return (
      <div className="show-fallback">
        <h1>Khoo Xin Rui</h1>
        <p>Developer and designer. Diploma in Information Technology, Republic Polytechnic.</p>
        {COPY.hello.lines.map((l) => (
          <p key={l}>{l}</p>
        ))}
        {Object.entries(HOME_SKILLS).map(([group, list]) => (
          <p key={group}>
            {group}: {list.join(", ")}
          </p>
        ))}
        <p>
          {profile.email && <a href={`mailto:${profile.email}`}>Email</a>}
          {real(profile.github) && (
            <>
              {" · "}
              <a href={profile.github}>GitHub</a>
            </>
          )}
          {real(profile.linkedin) && (
            <>
              {" · "}
              <a href={profile.linkedin}>LinkedIn</a>
            </>
          )}
        </p>
      </div>
    );
  }

  return (
    <div className="show">
      <h1 className="sr-only">Khoo Xin Rui, developer and designer</h1>

      <div className={sceneReady ? "show-canvas ready" : "show-canvas"} aria-hidden="true">
        <Suspense fallback={null}>
          <Scene
            open={open}
            progressRef={progress}
            outfit={outfit}
            blackout={blackout}
            reduced={reduced || instant}
            onOpen={openCurtain}
            onReady={onSceneReady}
          />
        </Suspense>
      </div>

      <header className={open ? "show-nav on" : "show-nav"}>
        <button type="button" className="brand" onClick={() => go(0)} aria-label="Khoo Xin Rui, back to the start">
          <Logo size={40} />
        </button>
        <span className="avail">{COPY.available}</span>
        <nav aria-label="Acts">
          {ACTS.map((a, i) => (
            <button
              key={a}
              type="button"
              className={act === i ? "on" : ""}
              aria-current={act === i ? "true" : undefined}
              onClick={() => go(i)}
            >
              {a}
            </button>
          ))}
        </nav>
      </header>

      {/* The first thing to read, shown at once, before the 3D stage has loaded behind it */}
      <p className={open ? "show-tagline gone" : "show-tagline"} aria-hidden={open}>
        {COPY.tagline[0]} <span>{COPY.tagline[1]}</span>
      </p>

      {!open && (
        <>
          <button type="button" className="show-prompt" onClick={openCurtain}>
            {COPY.prompt}
          </button>
          <button type="button" className="show-skip" onClick={skipIntro}>
            {COPY.skip}
          </button>
        </>
      )}

      <main ref={scrollRef} className={open ? "show-scroll on" : "show-scroll"}>
        {/* Act 1: Home */}
        <section className="act" aria-label="Home">
          <div className={ready ? "panel side tail in" : "panel side tail"}>
            <p className="act-label">ACT 1 · OPENING</p>
            <h2>{COPY.hello.title}</h2>
            {COPY.hello.lines.map((l) => (
              <p key={l}>{l}</p>
            ))}
            <div className="skillrows">
              {Object.entries(HOME_SKILLS).map(([group, list]) => (
                <div className="skillrow" key={group}>
                  <b>{group}</b>
                  <ul>
                    {list.map((s) => (
                      <li key={s}>{s}</li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
            <div className="chips">
              <button type="button" className="chip fill" onClick={() => go(1)}>
                See my work
              </button>
              {content.resume && (
                <a className="chip" href={content.resume} target="_blank" rel="noreferrer">
                  Resume (PDF)
                </a>
              )}
            </div>
          </div>
          {ready && (
            <button type="button" className="cue" onClick={() => go(1)}>
              Next act: Work ↓
            </button>
          )}
        </section>

        {/* Act 2: Work (its own file: WorkSection.jsx) */}
        <WorkSection active={act === 1} onOpen={setOpenSlug} onNext={() => go(2)} />

        {/* Act 3: About */}
        <section className="act" aria-label="About">
          <div className={act === 2 ? "panel side in" : "panel side"}>
            <AboutPanel onContact={() => go(3)} />
          </div>
          <button type="button" className="cue" onClick={() => go(3)}>
            Next act: Contact ↓
          </button>
        </section>

        {/* Act 4: Contact */}
        <section className="act" aria-label="Contact">
          <div className={act === 3 ? "panel side in" : "panel side"}>
            <ContactPanel />
          </div>
        </section>
      </main>

      {openSlug && <CaseStudy slug={openSlug} onClose={closeCase} onOpen={setOpenSlug} />}
    </div>
  );
}