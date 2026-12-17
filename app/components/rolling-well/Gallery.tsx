"use client";
/* eslint-disable @next/next/no-img-element */
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import raw from "../../content/rw-gallery.json";
import { asset } from "./assets";
import { useReveal } from "./useReveal";

// Paths in gallery.json are relative to /public/rolling-well/gallery/.
// Run `pnpm gallery` to generate the file from the photos/videos in /gallery-originals.
export type GalleryItem = {
  type: "photo" | "video";
  src?: string;       // photo or self-hosted video file
  thumb?: string;     // thumbnail (photos get one automatically)
  poster?: string;    // optional still image for a video
  embedUrl?: string;  // YouTube/Vimeo embed URL, e.g. https://www.youtube.com/embed/VIDEO_ID
  alt?: string;
  caption?: string;
};

const items = raw as unknown as GalleryItem[];
const PAGE_SIZE = 24;

const fileUrl = (p?: string) => (p ? asset(`gallery/${p}`) : undefined);
const thumbUrl = (i: GalleryItem) =>
  fileUrl(i.thumb) ?? (i.type === "photo" ? fileUrl(i.src) : undefined) ?? fileUrl(i.poster);

function PlayBadge() {
  return (
    <span className="absolute inset-0 flex items-center justify-center pointer-events-none" aria-hidden="true">
      <span className="w-14 h-14 rounded-full bg-black/60 backdrop-blur-sm border border-white/30 flex items-center justify-center">
        <svg className="w-6 h-6 text-white ml-0.5" viewBox="0 0 24 24" fill="currentColor"><path d="M8 5v14l11-7z" /></svg>
      </span>
    </span>
  );
}

function Tile({ item, onOpen }: { item: GalleryItem; onOpen: () => void }) {
  const thumb = thumbUrl(item);
  const label = item.alt || item.caption || (item.type === "video" ? "Play video" : "Open photo");
  return (
    <button
      onClick={onOpen}
      aria-label={label}
      className="group relative block w-full aspect-[4/3] overflow-hidden rounded-xl bg-black/40 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#29abe2]"
      style={{ border: "1px solid rgba(255,255,255,0.10)" }}
    >
      {thumb ? (
        <img src={thumb} alt={item.alt ?? ""} loading="lazy" decoding="async" className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105" />
      ) : item.type === "video" && item.src ? (
        <video src={`${fileUrl(item.src)}#t=0.1`} preload="metadata" muted playsInline className="h-full w-full object-cover" />
      ) : (
        <span className="absolute inset-0" style={{ background: "linear-gradient(135deg,#1a1208,#3a2c1a)" }} />
      )}
      {item.type === "video" && <PlayBadge />}
      {item.caption && (
        <span className="absolute inset-x-0 bottom-0 px-3 py-2 text-left text-xs font-medium text-white opacity-0 group-hover:opacity-100 transition-opacity" style={{ background: "linear-gradient(to top, rgba(0,0,0,0.75), transparent)" }}>
          {item.caption}
        </span>
      )}
    </button>
  );
}

function Lightbox({ list, index, onClose, onIndex }: { list: GalleryItem[]; index: number; onClose: () => void; onIndex: (i: number) => void }) {
  const item = list[index];
  const closeRef = useRef<HTMLButtonElement>(null);

  // Lock page scroll and restore focus to whatever opened the viewer
  useEffect(() => {
    const opener = document.activeElement as HTMLElement | null;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    closeRef.current?.focus();
    return () => {
      document.body.style.overflow = prevOverflow;
      opener?.focus?.();
    };
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      else if (e.key === "ArrowRight" && list.length > 1) onIndex((index + 1) % list.length);
      else if (e.key === "ArrowLeft" && list.length > 1) onIndex((index - 1 + list.length) % list.length);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [index, list.length, onClose, onIndex]);

  const navBtn = "absolute top-1/2 -translate-y-1/2 w-11 h-11 rounded-full bg-white/10 hover:bg-white/25 text-white flex items-center justify-center transition-colors";

  return (
    <div role="dialog" aria-modal="true" aria-label="Media viewer" className="fixed inset-0 z-[2000] flex flex-col" style={{ background: "rgba(0,0,0,0.92)" }} onClick={onClose}>
      <div className="flex items-center justify-between px-4 py-3 text-white/80 text-sm" onClick={(e) => e.stopPropagation()}>
        <span aria-live="polite">{index + 1} / {list.length}</span>
        <button ref={closeRef} onClick={onClose} aria-label="Close viewer" className="w-10 h-10 rounded-full hover:bg-white/15 flex items-center justify-center text-white">
          <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18" strokeLinecap="round" /></svg>
        </button>
      </div>

      <div className="relative flex-1 min-h-0 flex items-center justify-center px-4 sm:px-16 pb-2">
        <div className="flex items-center justify-center max-w-full max-h-full" onClick={(e) => e.stopPropagation()}>
          {item.embedUrl ? (
            <iframe key={item.embedUrl} src={item.embedUrl} title={item.alt || item.caption || "Event video"} className="aspect-video rounded-lg" style={{ width: "min(92vw, 1100px)" }} allow="autoplay; fullscreen; picture-in-picture" allowFullScreen />
          ) : item.type === "video" ? (
            <video key={item.src} src={fileUrl(item.src)} poster={fileUrl(item.poster)} controls autoPlay playsInline className="max-w-full rounded-lg" style={{ maxHeight: "78vh" }} />
          ) : (
            <img key={item.src} src={fileUrl(item.src)} alt={item.alt ?? ""} className="max-w-full object-contain rounded-lg" style={{ maxHeight: "78vh" }} />
          )}
        </div>
        {list.length > 1 && (
          <>
            <button aria-label="Previous" className={`${navBtn} left-2 sm:left-4`} onClick={(e) => { e.stopPropagation(); onIndex((index - 1 + list.length) % list.length); }}>
              <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24"><path d="M15 18l-6-6 6-6" strokeLinecap="round" strokeLinejoin="round" /></svg>
            </button>
            <button aria-label="Next" className={`${navBtn} right-2 sm:right-4`} onClick={(e) => { e.stopPropagation(); onIndex((index + 1) % list.length); }}>
              <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24"><path d="M9 18l6-6-6-6" strokeLinecap="round" strokeLinejoin="round" /></svg>
            </button>
          </>
        )}
      </div>

      <div className="px-6 pb-5 min-h-[2.5rem] text-center text-sm text-white/80" onClick={(e) => e.stopPropagation()}>
        {item.caption}
      </div>
    </div>
  );
}

type Filter = "all" | "photo" | "video";

export default function Gallery() {
  const [filter, setFilter] = useState<Filter>("all");
  const [visible, setVisible] = useState(PAGE_SIZE);
  const [active, setActive] = useState<number | null>(null);
  const ref = useReveal<HTMLElement>();

  const photoCount = items.filter((i) => i.type === "photo").length;
  // const videoCount = items.filter((i) => i.type === "video").length;
  const promoVideo = {
    "type": "video",
    "src": "rw-event-promo_v1.1_uhd_2m11s_28112026.mp4",
    "alt": "Video from Rolling Well 2026",
    "caption": ""
  } as GalleryItem;
  const list = useMemo(() => (filter === "all" ? items : items.filter((i) => i.type === filter)), [filter]);
  const close = useCallback(() => setActive(null), []);

  const chips: { key: Filter; label: string; count: number }[] = [
    // { key: "all", label: "All", count: items.length },
    { key: "photo", label: "Photos", count: photoCount },
    // { key: "video", label: "Videos", count: videoCount },
  ];

  return (
    <section id="gallery" ref={ref} className="py-24 px-6 section-dark topo-bg-dark">
      <div className="max-w-6xl mx-auto">
        <div className="rw-section-label reveal mb-5">Gallery</div>
          <div className="mb-10">
            <h2 className="reveal reveal-delay-1 font-display font-black" style={{ fontSize: "clamp(2rem, 4.5vw, 3.2rem)", lineHeight: 1.1, color: "#f0e8d0" }}>
              Promo Video
            </h2>
            <div className="grid gap-6 p-6 items-center justify-center">
              <video key={promoVideo.src} src={fileUrl(promoVideo.src)} poster={fileUrl(promoVideo.poster)} controls autoPlay playsInline className="max-w-full rounded-lg" style={{ maxHeight: "78vh" }} />
            </div>
          </div>
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-10">
          <h2 className="reveal reveal-delay-1 font-display font-black" style={{ fontSize: "clamp(2rem, 4.5vw, 3.2rem)", lineHeight: 1.1, color: "#f0e8d0" }}>
            Photos<br />
            <span style={{ color: "#29abe2" }}>from the event</span>
          </h2>

          {photoCount > 0 && (
            <div className="reveal flex gap-2" role="group" aria-label="Filter gallery">
              {chips.map(({ key, label, count }) => {
                const on = filter === key;
                return (
                  <div
                    key={key}
                    className="font-body text-sm font-semibold px-4 py-2 rounded-full transition-colors"
                    style={{ background: on ? "#29abe2" : "rgba(255,255,255,0.08)", color: on ? "white" : "#d0c4a0", border: on ? "1.5px solid #29abe2" : "1.5px solid rgba(255,255,255,0.15)" }}
                  >
                    {label} <span className="opacity-70">{count}</span>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {items.length === 0 ? (
          <div className="reveal rounded-2xl px-6 py-14 text-center" style={{ border: "1.5px dashed rgba(240,232,208,0.25)" }}>
            <p className="font-body text-sm" style={{ color: "#c8b890" }}>Photos from the event will appear here.</p>
          </div>
        ) : (
          <>
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
              {list.slice(0, visible).map((item, i) => (
                <Tile key={`${item.src ?? item.embedUrl}-${i}`} item={item} onOpen={() => setActive(i)} />
              ))}
            </div>
            {visible < list.length && (
              <div className="mt-8 text-center">
                <button onClick={() => setVisible((v) => v + PAGE_SIZE)} className="rw-btn-outline" style={{ color: "#29abe2" }}>
                  Show more ({list.length - visible} remaining)
                </button>
              </div>
            )}
          </>
        )}
      </div>

      {active !== null && list[active] && typeof document !== "undefined" &&
        createPortal(
          <Lightbox list={list} index={active} onClose={close} onIndex={setActive} />,
          document.body,
        )}
    </section>
  );
}
