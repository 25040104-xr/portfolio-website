import { useState } from "react";

const reducedMotion = () =>
  typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/* A short video of a project: /previews/<slug>.mp4
   - On a card: muted, looping, plays by itself (no controls), the thumbnail is the poster.
   - In a case study: with controls.
   If the file does not exist, or the visitor asked for reduced motion, nothing is drawn here
   and the caller shows the still image instead. */
export default function Preview({ slug, poster, controls = false, className = "" }) {
  const [failed, setFailed] = useState(false);
  const [reduced] = useState(reducedMotion);

  // A card never moves with reduced motion. A case study still offers the video, with controls and no autoplay.
  if (failed || (reduced && !controls)) return null;

  return (
    <video
      className={className}
      poster={poster}
      muted={!controls}
      loop={!controls}
      autoPlay={!controls && !reduced}
      controls={controls}
      playsInline
      preload={controls ? "metadata" : "auto"}
      aria-label={controls ? "Demo video" : undefined}
      aria-hidden={controls ? undefined : "true"}
      onError={() => setFailed(true)}
    >
      <source src={`/previews/${slug}.mp4`} type="video/mp4" onError={() => setFailed(true)} />
    </video>
  );
}