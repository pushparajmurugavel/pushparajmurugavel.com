"use client";

import { useEffect, useState } from "react";

export default function StoryPreviewButton() {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!open) return;
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", closeOnEscape);
    return () => window.removeEventListener("keydown", closeOnEscape);
  }, [open]);

  return (
    <>
      <button
        type="button"
        className="theme-button theme-button-outline"
        onClick={() => setOpen(true)}
      >
        Story Preview
      </button>
      {open && (
        <div className="story-preview-backdrop" onMouseDown={(event) => {
          if (event.target === event.currentTarget) setOpen(false);
        }}>
          <section
            className="story-preview-dialog"
            role="dialog"
            aria-modal="true"
            aria-labelledby="story-preview-title"
          >
            <button
              type="button"
              className="story-preview-close"
              aria-label="Close story preview"
              onClick={() => setOpen(false)}
            >
              ×
            </button>
            <p className="eyebrow eyebrow-blue">Story Preview</p>
            <h2 id="story-preview-title">Where the Miles Melt Away</h2>
            <p>
              Sai is an English teacher and traveller who loves exploring new
              places. A wrong train, a rainy evening and an unexpected encounter
              bring Aadhirai into his life. What begins as an ordinary meeting
              becomes a journey of friendship, love and self-discovery.
            </p>
            <p>
              Can two people travelling different paths find a common
              destination? And are some connections meant to last—or simply to
              change us?
            </p>
          </section>
        </div>
      )}
    </>
  );
}
