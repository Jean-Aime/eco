"use client";

import { useId, useState } from "react";

type AdminImageFieldProps = {
  initialValue?: string;
  name?: string;
  label?: string;
  onRemove?: () => void;
};

export function AdminImageField({
  initialValue = "",
  name = "imageUrl",
  label = "Image URL",
  onRemove,
}: AdminImageFieldProps) {
  const id = useId();
  const [imageUrl, setImageUrl] = useState(initialValue);
  const [uploading, setUploading] = useState(false);
  const [message, setMessage] = useState("");

  async function upload(file: File | undefined) {
    if (!file) return;
    setUploading(true);
    setMessage("");

    try {
      const body = new FormData();
      body.set("file", file);
      const response = await fetch("/api/admin/media", { method: "POST", body });
      const result = (await response.json()) as { url?: string; error?: string };
      if (!response.ok || !result.url) {
        setMessage(result.error || "The image could not be uploaded.");
        return;
      }

      setImageUrl(result.url);
      setMessage("Image uploaded.");
    } catch {
      setMessage("Upload failed. Check your connection and try again.");
    } finally {
      setUploading(false);
    }
  }

  return (
    <div className="adm-image-field">
      <label htmlFor={`${id}-url`}>{label}</label>
      <input
        id={`${id}-url`}
        className="adm-input"
        type="text"
        value={imageUrl}
        onChange={(event) => {
          setImageUrl(event.target.value);
          setMessage("");
        }}
        placeholder="https://example.com/image.jpg"
        maxLength={1000}
        autoComplete="url"
      />
      <input type="hidden" name={name} value={imageUrl} />

      <label className="adm-image-field__upload" htmlFor={`${id}-file`}>
        {uploading ? "Uploading…" : "Or upload from this device"}
      </label>
      <input
        id={`${id}-file`}
        className="adm-image-field__file"
        type="file"
        accept="image/jpeg,image/png,image/gif,image/webp,image/avif,image/bmp"
        disabled={uploading}
        onChange={(event) => {
          void upload(event.currentTarget.files?.[0]);
          event.currentTarget.value = "";
        }}
      />
      <p className="adm-image-field__hint">
        JPEG, PNG, GIF, WebP, AVIF or BMP; maximum 8 MB. External HTTP(S) image links are also
        supported.
      </p>
      {message ? (
        <p className="adm-image-field__message" role="status" aria-live="polite">
          {message}
        </p>
      ) : null}
      {onRemove ? (
        <button type="button" className="adm-btn adm-btn--quiet" onClick={onRemove}>
          Remove photo
        </button>
      ) : null}
      {imageUrl ? (
        <div className="adm-image-field__preview">
          <img src={imageUrl} alt="Selected image preview" />
        </div>
      ) : null}
    </div>
  );
}
