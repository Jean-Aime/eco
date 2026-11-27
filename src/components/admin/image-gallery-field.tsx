"use client";

import { useState } from "react";
import { AdminImageField } from "@/components/admin/image-field";

type GalleryImage = {
  id: number;
  url: string;
};

const MAX_GALLERY_IMAGES = 12;

export function AdminImageGalleryField({ initialValues = [] }: { initialValues?: string[] }) {
  const [images, setImages] = useState<GalleryImage[]>(() =>
    initialValues.slice(0, MAX_GALLERY_IMAGES).map((url, id) => ({ id, url })),
  );
  const [nextId, setNextId] = useState(images.length);

  function addImage() {
    if (images.length >= MAX_GALLERY_IMAGES) return;
    setImages((current) => [...current, { id: nextId, url: "" }]);
    setNextId((current) => current + 1);
  }

  return (
    <div className="adm-image-gallery">
      <div>
        <p className="adm-image-gallery__title">Additional vehicle photos</p>
        <p className="adm-image-gallery__hint">
          Add up to {MAX_GALLERY_IMAGES} photos to the vehicle detail gallery.
        </p>
      </div>
      {images.map((image, index) => (
        <AdminImageField
          key={image.id}
          name="galleryImages"
          label={`Gallery photo ${index + 1}`}
          initialValue={image.url}
          onRemove={() =>
            setImages((current) => current.filter((item) => item.id !== image.id))
          }
        />
      ))}
      <button
        type="button"
        className="adm-btn adm-btn--quiet"
        onClick={addImage}
        disabled={images.length >= MAX_GALLERY_IMAGES}
      >
        Add gallery photo
      </button>
    </div>
  );
}
