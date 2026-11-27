"use client";

import { useEffect, useId, useRef, useState, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { usePathname, useRouter, useSearchParams } from "next/navigation";

export function AdminModal({
  triggerLabel,
  title,
  description,
  children,
  triggerClassName = "adm-btn adm-btn--primary",
  defaultOpen = false,
  closeHref,
  size = "default",
  stateKey,
}: {
  triggerLabel: string;
  title: string;
  description?: string;
  children: ReactNode;
  triggerClassName?: string;
  defaultOpen?: boolean;
  closeHref?: string;
  size?: "default" | "large";
  stateKey?: string;
}) {
  const [open, setOpen] = useState(defaultOpen);
  const [portalRoot, setPortalRoot] = useState<HTMLElement | null>(null);
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const searchQuery = searchParams.toString();
  const panelRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const submittedSearchRef = useRef<string | null>(null);
  const stateRef = useRef({ defaultOpen, stateKey });
  const headingId = useId();
  const descriptionId = useId();

  function closeModal() {
    submittedSearchRef.current = null;
    setOpen(false);
    if (closeHref) router.replace(closeHref);
  }

  function openModal() {
    const params = new URLSearchParams(searchQuery);
    params.delete("saved");
    params.delete("deleted");
    const nextQuery = params.toString();
    if (nextQuery !== searchQuery) {
      router.replace(nextQuery ? `${pathname}?${nextQuery}` : pathname, { scroll: false });
    }
    submittedSearchRef.current = null;
    setOpen(true);
  }

  useEffect(() => {
    setPortalRoot(document.body);
  }, []);

  useEffect(() => {
    const submittedSearch = submittedSearchRef.current;
    if (submittedSearch === null || submittedSearch === searchQuery) return;

    const params = new URLSearchParams(searchQuery);
    if (params.has("saved") || params.has("deleted")) {
      submittedSearchRef.current = null;
      setOpen(false);
    } else if (params.has("error")) {
      submittedSearchRef.current = null;
    }
  }, [searchQuery]);

  useEffect(() => {
    const defaultOpenChanged = stateRef.current.defaultOpen !== defaultOpen;
    const stateKeyChanged = stateRef.current.stateKey !== stateKey;
    if (!defaultOpenChanged && !stateKeyChanged) {
      return;
    }
    stateRef.current = { defaultOpen, stateKey };
    if (open && !defaultOpenChanged) return;
    setOpen(defaultOpen);
  }, [defaultOpen, open, stateKey]);

  useEffect(() => {
    if (!open || !portalRoot) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const focusable = panelRef.current?.querySelector<HTMLElement>(
      'button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), a[href], [tabindex]:not([tabindex="-1"])',
    );
    focusable?.focus();

    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        event.preventDefault();
        closeModal();
        return;
      }

      if (event.key !== "Tab" || !panelRef.current) return;
      const items = Array.from(
        panelRef.current.querySelectorAll<HTMLElement>(
          'button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), a[href], [tabindex]:not([tabindex="-1"])',
        ),
      );
      if (!items.length) return;
      const first = items[0];
      const last = items[items.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    }

    window.addEventListener("keydown", onKeyDown);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      document.body.style.overflow = previousOverflow;
      triggerRef.current?.focus();
    };
  }, [open, closeHref, router, portalRoot]);

  return (
    <>
      <button
        ref={triggerRef}
        type="button"
        className={triggerClassName}
        aria-haspopup="dialog"
        aria-expanded={open}
        onClick={openModal}
      >
        {triggerLabel}
      </button>
      {open && portalRoot ? createPortal((
        <div
          className={`adm-modal${size === "large" ? " adm-modal--large" : ""}`}
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) closeModal();
          }}
        >
          <div
            ref={panelRef}
            className={`adm-modal__panel${size === "large" ? " adm-modal__panel--large" : ""}`}
            role="dialog"
            aria-modal="true"
            aria-labelledby={headingId}
            aria-describedby={description ? descriptionId : undefined}
          >
            <header className="adm-modal__head">
              <div>
                <h2 id={headingId} className="adm-modal__title">
                  {title}
                </h2>
                {description ? (
                  <p id={descriptionId} className="adm-modal__description">
                    {description}
                  </p>
                ) : null}
              </div>
              <button
                type="button"
                className="adm-modal__close"
                aria-label="Close dialog"
                onClick={closeModal}
              >
                ×
              </button>
            </header>
            <div
              className={`adm-modal__body${size === "large" ? " adm-modal__body--large" : ""}`}
              onSubmitCapture={(event) => {
                if (event.target instanceof HTMLFormElement) {
                  submittedSearchRef.current = searchQuery;
                }
              }}
            >
              {children}
            </div>
          </div>
        </div>
      ), portalRoot) : null}
    </>
  );
}
