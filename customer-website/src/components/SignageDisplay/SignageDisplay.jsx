import { useEffect, useState, useCallback, useRef } from 'react';
import { getMediaUrl } from '../../api/httpClient.js';
import { formatPrice } from '../../utils/formatPrice.js';
import './SignageDisplay.css';

const IMAGE_DURATION_MS = 8000;
const TRANSITION_MS = 600;
// Safety net: if a video never fires "ended" or "error" (corrupt file,
// stalled network), force the slideshow to advance anyway so an
// unattended, continuously-running display never freezes on one slide.
const VIDEO_SAFETY_TIMEOUT_MS = 60000;

/**
 * Finds the special that should play after `afterSpecial` in `list`,
 * wrapping to the start. Falls back to the first item if `afterSpecial`
 * is null/no longer in the list (e.g. it was deleted by a manager while
 * it was on screen).
 */
function findNext(list, afterSpecial) {
  if (list.length === 0) return null;
  const currentIndex = afterSpecial ? list.findIndex((special) => special.id === afterSpecial.id) : -1;
  const nextIndex = currentIndex === -1 ? 0 : (currentIndex + 1) % list.length;
  return list[nextIndex];
}

/**
 * Fullscreen, single-item-at-a-time digital signage player. Cycles
 * through `specials` forever: a video plays until it ends, an image (or
 * a special with no media) holds for IMAGE_DURATION_MS, then it
 * crossfades to the next one. Only the current and next media are ever
 * rendered, so memory use stays flat regardless of playlist length.
 *
 * `specials` may be refreshed by the parent (e.g. a periodic background
 * poll) at any time. To avoid interrupting a video mid-playback, the
 * currently displayed special is tracked by id in its own state rather
 * than derived directly from an index into `specials` — a live prop
 * update never yanks away what's on screen; the new data is only picked
 * up at the next natural transition.
 */
export function SignageDisplay({ specials }) {
  const specialsRef = useRef(specials);
  specialsRef.current = specials;

  const [activeSpecial, setActiveSpecial] = useState(() => specials[0] ?? null);
  const [cycleCount, setCycleCount] = useState(0);
  const [isTransitioning, setIsTransitioning] = useState(false);
  const advanceTimerRef = useRef(null);
  const safetyTimerRef = useRef(null);

  const clearTimers = useCallback(() => {
    if (advanceTimerRef.current) window.clearTimeout(advanceTimerRef.current);
    if (safetyTimerRef.current) window.clearTimeout(safetyTimerRef.current);
  }, []);

  const goToNext = useCallback(() => {
    clearTimers();
    setIsTransitioning(true);

    advanceTimerRef.current = window.setTimeout(() => {
      setActiveSpecial((prevActive) => findNext(specialsRef.current, prevActive));
      // Incremented on every advance, even when wrapping back to the same
      // special (a one-item playlist) — used in the media key below so a
      // single-special display still restarts its video instead of
      // sitting frozen on the last frame.
      setCycleCount((count) => count + 1);
      setIsTransitioning(false);
    }, TRANSITION_MS);
  }, [clearTimers]);

  useEffect(() => clearTimers, [clearTimers]);

  // Recovers if the playlist was empty on mount (or emptied mid-run) and
  // specials later appear via a background refresh.
  useEffect(() => {
    if (!activeSpecial && specials.length > 0) {
      setActiveSpecial(specials[0]);
    }
  }, [specials, activeSpecial]);

  const current = activeSpecial;
  const next = findNext(specials, current);

  const currentMediaUrl = current ? getMediaUrl(current.media_path) : null;
  const isCurrentVideo = Boolean(current?.media_type === 'video' && currentMediaUrl);
  const mediaKey = current ? `${current.id}-${cycleCount}` : null;

  // Holds images (and media-less specials) on screen for a fixed
  // duration before advancing. Videos advance via onEnded instead.
  useEffect(() => {
    if (!current || isCurrentVideo) return;

    const timer = window.setTimeout(goToNext, IMAGE_DURATION_MS);
    return () => window.clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mediaKey, isCurrentVideo]);

  // Safety net described above, scoped to the currently playing video.
  useEffect(() => {
    if (!isCurrentVideo) return;

    safetyTimerRef.current = window.setTimeout(goToNext, VIDEO_SAFETY_TIMEOUT_MS);
    return () => window.clearTimeout(safetyTimerRef.current);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mediaKey, isCurrentVideo]);

  if (!current) {
    return (
      <div className="signage signage--empty">
        <p>No specials available right now.</p>
      </div>
    );
  }

  const nextMediaUrl = next ? getMediaUrl(next.media_path) : null;
  const isNextVideo = next?.media_type === 'video' && nextMediaUrl;

  return (
    <div className="signage">
      <div className={`signage__media ${isTransitioning ? 'is-transitioning' : ''}`}>
        {currentMediaUrl ? (
          isCurrentVideo ? (
            <video
              key={mediaKey}
              className="signage__background"
              src={currentMediaUrl}
              autoPlay
              muted
              loop={false}
              playsInline
              onEnded={goToNext}
              onError={goToNext}
            />
          ) : (
            <img key={mediaKey} className="signage__background" src={currentMediaUrl} alt="" />
          )
        ) : (
          <div className="signage__background signage__background--fallback" />
        )}
      </div>

      <div className="signage__overlay" aria-hidden="true" />

      <div className={`signage__info ${isTransitioning ? 'is-transitioning' : ''}`}>
        <div className="signage__info-inner" key={mediaKey}>
          <span className="signage__badge">Today's Special</span>
          <h1 className="signage__title">{current.title}</h1>
          {current.dish_name && <p className="signage__dish">{current.dish_name}</p>}
          <span className="signage__price">{formatPrice(current.price)}</span>
          {current.description && <p className="signage__description">{current.description}</p>}
        </div>
      </div>

      {/* Preload only the next item in the playlist — never the whole
          set — so memory/network use stays flat no matter how many
          specials exist. */}
      {nextMediaUrl &&
        (isNextVideo ? (
          <video
            key={`preload-${next.id}`}
            className="signage__preloader"
            src={nextMediaUrl}
            preload="auto"
            muted
          />
        ) : (
          <img key={`preload-${next.id}`} className="signage__preloader" src={nextMediaUrl} alt="" />
        ))}
    </div>
  );
}
