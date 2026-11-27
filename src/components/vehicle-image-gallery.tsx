"use client";

import { useEffect, useRef, useState } from "react";

export function VehicleImageGallery({
  vehicleName,
  images,
}: {
  vehicleName: string;
  images: string[];
}) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [zoomOpen, setZoomOpen] = useState(false);
  const dialogRef = useRef<HTMLDialogElement>(null);
  const activeImage = images[activeIndex] ?? images[0];

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (zoomOpen && !dialog.open) {
      dialog.showModal();
    } else if (!zoomOpen && dialog.open) {
      dialog.close();
    }
  }, [zoomOpen]);

  function moveImage(direction: number) {
    setActiveIndex((current) => (current + direction + images.length) % images.length);
  }

  function closeZoom() {
    setZoomOpen(false);
  }

  return (
    <div className="vehicle-gallery">
      <button
        type="button"
        className="vehicle-gallery__main"
        onClick={() => setZoomOpen(true)}
        aria-label={`Enlarge ${vehicleName} photo ${activeIndex + 1} of ${images.length}`}
      >
        <img
          src={activeImage}
          alt={`${vehicleName}, photo ${activeIndex + 1}`}
          fetchPriority="high"
        />
        <span className="vehicle-gallery__zoom-hint">Tap to zoom</span>
      </button>

      <div className="vehicle-gallery__counter" aria-live="polite">
        {activeIndex + 1} / {images.length}
      </div>

      {images.length > 1 ? (
        <div className="vehicle-gallery__thumbnails" aria-label="Vehicle photos">
          {images.map((image, index) => (
            <button
              type="button"
              className="vehicle-gallery__thumbnail"
              key={`${image}-${index}`}
              onClick={() => setActiveIndex(index)}
              aria-label={`Show photo ${index + 1} of ${images.length}`}
              aria-pressed={activeIndex === index}
            >
              <img src={image} alt="" loading="lazy" decoding="async" />
            </button>
          ))}
        </div>
      ) : null}

      <dialog
        ref={dialogRef}
        className="vehicle-gallery__dialog"
        aria-label={`${vehicleName} photo gallery`}
        onClose={() => setZoomOpen(false)}
        onCancel={(event) => {
          event.preventDefault();
          closeZoom();
        }}
        onClick={(event) => {
          if (event.target === event.currentTarget) closeZoom();
        }}
      >
        <div className="vehicle-gallery__lightbox">
          <button
            type="button"
            className="vehicle-gallery__close"
            onClick={closeZoom}
            aria-label="Close enlarged photo"
          >
            Close
          </button>
          {images.length > 1 ? (
            <button
              type="button"
              className="vehicle-gallery__nav vehicle-gallery__nav--previous"
              onClick={() => moveImage(-1)}
              aria-label="Previous photo"
            >
              <span aria-hidden="true">‹</span>
            </button>
          ) : null}
          <img
            className="vehicle-gallery__enlarged"
            src={activeImage}
            alt={`${vehicleName}, photo ${activeIndex + 1} of ${images.length}`}
          />
          {images.length > 1 ? (
            <button
              type="button"
              className="vehicle-gallery__nav vehicle-gallery__nav--next"
              onClick={() => moveImage(1)}
              aria-label="Next photo"
            >
              <span aria-hidden="true">›</span>
            </button>
          ) : null}
          <p className="vehicle-gallery__lightbox-count">
            {activeIndex + 1} / {images.length}
          </p>
        </div>
      </dialog>
    </div>
  );
}
