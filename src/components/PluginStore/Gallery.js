import React, { useEffect, useRef, useState } from 'react';
import { Icon } from './shared';
import styles from './styles.module.css';

export default function Gallery({ shots }) {
  const [open, setOpen] = useState(null);
  const dialog = useRef(null);
  const shot = open === null ? null : shots[open];
  const many = shots.length > 1;
  const move = (by) => setOpen((i) => (i === null ? i : (i + by + shots.length) % shots.length));

  useEffect(() => {
    if (open !== null && !dialog.current.open) dialog.current.showModal();
  }, [open]);

  return (
    <>
      <ul className={styles.gallery}>
        {shots.map((s, i) => (
          <li key={s.src}>
            {/* A plain link to the picture when there's no JavaScript. */}
            <a
              href={s.src}
              onClick={(event) => {
                if (event.metaKey || event.ctrlKey || event.shiftKey) return;
                event.preventDefault();
                setOpen(i);
              }}>
              <img src={s.src} alt={s.alt} width={s.width} height={s.height} loading="lazy" />
            </a>
          </li>
        ))}
      </ul>
      <dialog
        ref={dialog}
        className={styles.lightbox}
        aria-label="Screenshot"
        onClose={() => setOpen(null)}
        onClick={(event) => event.target === dialog.current && dialog.current.close()}
        onKeyDown={(event) => {
          if (many && event.key === 'ArrowRight') move(1);
          if (many && event.key === 'ArrowLeft') move(-1);
        }}>
        {shot && (
          <figure>
            <img src={shot.src} alt={shot.alt} width={shot.width} height={shot.height} />
            <figcaption>
              <span aria-live="polite">
                {many && <strong>{`${open + 1} of ${shots.length} `}</strong>}
                {shot.alt}
              </span>
              <span className={styles.lightboxButtons}>
                {many && (
                  <>
                    <button type="button" onClick={() => move(-1)} aria-label="Previous screenshot">
                      <Icon name="ph-arrow-left" weight="bold" />
                    </button>
                    <button type="button" onClick={() => move(1)} aria-label="Next screenshot">
                      <Icon name="ph-arrow-right" weight="bold" />
                    </button>
                  </>
                )}
                <button type="button" onClick={() => dialog.current.close()} aria-label="Close">
                  <Icon name="ph-x" weight="bold" />
                </button>
              </span>
            </figcaption>
          </figure>
        )}
      </dialog>
    </>
  );
}
