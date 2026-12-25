"use client";

import { uploadAdminImage } from "@/lib/admin-image-upload";

import { useEffect, useRef, useState } from "react";
import type { MediaListItem } from "@/lib/media-types";

type MediaType = "image" | "video";
type StorageProvider = "Local" | "AWS S3" | "Cloudflare R2";
type MediaItem = { id: string; name: string; type: MediaType; url: string; size: string; dimensions?: string; provider: StorageProvider; uploadedAt: string; alt?: string; caption: string; usedIn?: string[] };
const providers: Array<"All" | StorageProvider> = [
  "All",
  "Local",
  "AWS S3",
  "Cloudflare R2",
];

export default function AdminMediaPage() {
  const [search, setSearch] = useState("");
  const [typeFilter, setTypeFilter] = useState<"all" | MediaType>("all");
  const [providerFilter, setProviderFilter] =
    useState<(typeof providers)[number]>("All");
  const [selectedItem, setSelectedItem] = useState<MediaItem | null>(null);

  const [filteredItems, setItems] = useState<MediaItem[]>([]);
  const [total, setTotal] = useState(0);
  const [summary, setSummary] = useState({ total: 0, images: 0, videos: 0, activeProvider: "LOCAL" });
  const [page, setPage] = useState(1);
  const [version, setVersion] = useState(0);
  const [status, setStatus] = useState("");
  const [busy, setBusy] = useState(false);
  const uploadInput = useRef<HTMLInputElement>(null);
  useEffect(() => {
    const controller = new AbortController();
    const timer = setTimeout(() => {
      const provider = { All: "", Local: "LOCAL", "AWS S3": "S3", "Cloudflare R2": "R2" }[providerFilter];
      fetch("/api/admin/media?page=" + page + "&search=" + encodeURIComponent(search) + "&type=" + (typeFilter === "all" ? "" : typeFilter.toUpperCase()) + "&provider=" + provider, { signal: controller.signal, cache: "no-store" })
        .then(async response => { const data = await response.json(); if (!response.ok) throw new Error(data.message); return data; })
        .then(data => { setTotal(data.total); setSummary(data.summary); setItems(data.items.map((item: MediaListItem) => ({
          id: item.id, name: item.originalName || item.filename, type: item.mediaType === "VIDEO" ? "video" : "image", url: item.url,
          size: item.fileSize == null ? "Unknown" : (item.fileSize / 1024 / 1024).toFixed(2) + " MB",
          dimensions: item.width && item.height ? item.width + " × " + item.height : undefined,
          provider: { LOCAL: "Local", S3: "AWS S3", R2: "Cloudflare R2" }[item.storageProvider],
          uploadedAt: new Date(item.createdAt).toLocaleDateString(), alt: item.altText || "", caption: item.caption || "",
        }))); })
        .catch(error => { if (!controller.signal.aborted) setStatus(error.message || "Media could not be loaded."); });
    }, 250);
    return () => { clearTimeout(timer); controller.abort(); };
  }, [search, typeFilter, providerFilter, page, version]);
  async function upload(file?: File) {
    if (!file) return;
    setBusy(true); setStatus("");
    try {
      await uploadAdminImage(file, "media");
      setPage(1); setVersion(value => value + 1); setStatus("Image uploaded successfully.");
    } catch (error) { setStatus(error instanceof Error ? error.message : "Upload failed."); }
    finally { setBusy(false); if (uploadInput.current) uploadInput.current.value = ""; }
  }
  async function saveMetadata() {
    if (!selectedItem) return;
    setBusy(true);
    try {
      const response = await fetch("/api/admin/media", { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ id: selectedItem.id, altText: selectedItem.alt || "", caption: selectedItem.caption }) });
      const data = await response.json(); if (!response.ok) throw new Error(data.message);
      setVersion(value => value + 1); setStatus("Media metadata saved.");
    } catch (error) { setStatus(error instanceof Error ? error.message : "Save failed."); }
    finally { setBusy(false); }
  }

  return (
    <div className="pb-20">
      <input ref={uploadInput} type="file" accept="image/jpeg,image/png,image/webp,image/avif" className="hidden" onChange={event => void upload(event.target.files?.[0])} />
      {status && <p role="status" className="mb-5 text-[12px]">{status}</p>}
      {/* HEADER */}
      <div className="mb-8 flex flex-col justify-between gap-5 lg:flex-row lg:items-end">
        <div>
          <p className="text-[11px] uppercase tracking-[0.18em] text-black/40">
            Media
          </p>

          <h1 className="mt-2 text-[32px] font-medium tracking-[-0.03em] text-[#1d1d1b]">
            Media Library
          </h1>

          <p className="mt-2 max-w-2xl text-[13px] leading-6 text-black/45">
            Manage website images, videos, file information and storage
            providers from one central library.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            disabled
            title="Direct video uploads are outside this phase"
            className="border border-black/10 bg-white px-4 py-2.5 text-[11px] font-medium text-[#1d1d1b]"
          >
            Video URLs managed in Films
          </button>

          <button
            type="button" disabled={busy} onClick={() => uploadInput.current?.click()}
            className="bg-[#1d1d1b] px-5 py-2.5 text-[11px] font-medium text-white"
          >
            Upload Media
          </button>
        </div>
      </div>

      {/* STORAGE SUMMARY */}
      <div className="mb-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <SummaryCard
          label="Total Media"
          value={String(summary.total)}
          description="Images & videos"
        />

        <SummaryCard
          label="Images"
          value={String(summary.images)}
          description="Uploaded images"
        />

        <SummaryCard
          label="Videos"
          value={String(summary.videos)}
          description="Uploaded videos"
        />

        <SummaryCard
          label="Active Storage"
          value={summary.activeProvider}
          description="Current upload provider"
        />
      </div>

      {/* UPLOAD AREA */}
      <section className="mb-6 border border-dashed border-black/15 bg-white p-8 text-center">
        <div className="mx-auto flex h-12 w-12 items-center justify-center border border-black/10 bg-[#f3f0ec]">
          <svg
            viewBox="0 0 24 24"
            className="h-5 w-5 fill-none stroke-current stroke-[1.7]"
          >
            <path d="M12 16V4" />
            <path d="M8 8l4-4 4 4" />
            <path d="M4 14v5h16v-5" />
          </svg>
        </div>

        <h2 className="mt-4 text-[15px] font-medium text-[#1d1d1b]">
          Upload images
        </h2>

        <p className="mx-auto mt-2 max-w-xl text-[11px] leading-5 text-black/40">
          Choose an image from your computer. New uploads use the active provider from Storage Settings.
        </p>

        <div className="mt-4 flex flex-wrap justify-center gap-2">
          <button
            type="button" disabled={busy} onClick={() => uploadInput.current?.click()}
            className="bg-[#1d1d1b] px-4 py-2 text-[11px] text-white"
          >
            Choose Files
          </button>

          <button
            type="button"
            className="border border-black/10 bg-white px-4 py-2 text-[11px]"
          >
            Storage Settings
          </button>
        </div>
      </section>

      {/* FILTERS */}
      <section className="mb-5 border border-black/5 bg-white p-4">
        <div className="grid gap-4 lg:grid-cols-[1fr_auto_auto]">
          <div>
            <label className="mb-2 block text-[10px] uppercase tracking-[0.12em] text-black/35">
              Search Media
            </label>

            <input
              type="text"
              value={search}
              onChange={(event) => { setSearch(event.target.value); setPage(1); }}
              placeholder="Search filename..."
              className="w-full border border-black/10 bg-white px-4 py-3 text-[12px] outline-none focus:border-black/30"
            />
          </div>

          <div>
            <label className="mb-2 block text-[10px] uppercase tracking-[0.12em] text-black/35">
              File Type
            </label>

            <select
              value={typeFilter}
              onChange={(event) =>
                setTypeFilter(
                  event.target.value as "all" | MediaType
                )
              }
              className="min-w-[150px] border border-black/10 bg-white px-4 py-3 text-[12px] outline-none"
            >
              <option value="all">All Types</option>
              <option value="image">Images</option>
              <option value="video">Videos</option>
            </select>
          </div>

          <div>
            <label className="mb-2 block text-[10px] uppercase tracking-[0.12em] text-black/35">
              Storage
            </label>

            <select
              value={providerFilter}
              onChange={(event) =>
                setProviderFilter(
                  event.target.value as (typeof providers)[number]
                )
              }
              className="min-w-[180px] border border-black/10 bg-white px-4 py-3 text-[12px] outline-none"
            >
              {providers.map((provider) => (
                <option key={provider} value={provider}>
                  {provider}
                </option>
              ))}
            </select>
          </div>
        </div>
      </section>

      {/* MEDIA GRID */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {filteredItems.map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => setSelectedItem(item)}
            className="group overflow-hidden border border-black/5 bg-white text-left transition hover:border-black/20"
          >
            <div className="relative aspect-[4/3] overflow-hidden bg-[#eeeae5]">
              {item.type === "image" ? (
                <img
                  src={item.url}
                  alt={item.alt || item.name}
                  className="h-full w-full object-cover transition duration-300 group-hover:scale-[1.02]"
                />
              ) : (
                <div className="flex h-full w-full items-center justify-center bg-[#1d1d1b] text-white">
                  <div className="text-center">
                    <div className="mx-auto flex h-12 w-12 items-center justify-center border border-white/25">
                      ▶
                    </div>

                    <p className="mt-3 text-[10px] uppercase tracking-[0.14em] text-white/55">
                      Video
                    </p>
                  </div>
                </div>
              )}

              <span className="absolute left-3 top-3 bg-white px-2 py-1 text-[9px] uppercase tracking-[0.08em] text-black/60">
                {item.type}
              </span>
            </div>

            <div className="p-4">
              <p className="truncate text-[12px] font-medium text-[#1d1d1b]">
                {item.name}
              </p>

              <div className="mt-2 flex items-center justify-between gap-2">
                <span className="text-[10px] text-black/35">
                  {item.size}
                </span>

                <span className="border border-black/5 bg-[#f3f0ec] px-2 py-1 text-[9px] text-black/45">
                  {item.provider}
                </span>
              </div>

              {item.dimensions && (
                <p className="mt-2 text-[10px] text-black/30">
                  {item.dimensions}
                </p>
              )}
            </div>
          </button>
        ))}
      </div>

      <div className="mt-5 flex justify-between text-[11px]"><button type="button" disabled={page <= 1} onClick={() => setPage(value => value - 1)}>Previous</button><span>Page {page} · {total} matching assets</span><button type="button" disabled={page * 24 >= total} onClick={() => setPage(value => value + 1)}>Next</button></div>
      {/* EMPTY */}
      {filteredItems.length === 0 && (
        <div className="mt-5 border border-black/5 bg-white p-10 text-center">
          <p className="text-[13px] font-medium text-[#1d1d1b]">
            No media found
          </p>

          <p className="mt-2 text-[11px] text-black/40">
            Try changing the search or filter options.
          </p>
        </div>
      )}

      {/* MEDIA DETAILS */}
      {selectedItem && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/50 p-4">
          <div className="max-h-[90vh] w-full max-w-4xl overflow-y-auto bg-[#f3f0ec]">
            <div className="flex items-center justify-between border-b border-black/5 bg-white px-5 py-4">
              <div>
                <p className="text-[10px] uppercase tracking-[0.15em] text-black/35">
                  Media Details
                </p>

                <h3 className="mt-1 text-[16px] font-medium">
                  {selectedItem.name}
                </h3>
              </div>

              <button
                type="button"
                onClick={() => setSelectedItem(null)}
                className="flex h-9 w-9 items-center justify-center border border-black/10 bg-white"
              >
                ×
              </button>
            </div>

            <div className="grid gap-6 p-5 lg:grid-cols-[1.2fr_1fr]">
              <div>
                <div className="overflow-hidden border border-black/5 bg-white">
                  {selectedItem.type === "image" ? (
                    <img
                      src={selectedItem.url}
                      alt={selectedItem.alt || ""}
                      className="max-h-[520px] w-full object-contain"
                    />
                  ) : (
                    <div className="flex min-h-[380px] items-center justify-center bg-[#1d1d1b] text-white">
                      Video Preview
                    </div>
                  )}
                </div>
              </div>

              <div className="space-y-5">
                {status && <p role="status" className="text-[12px]">{status}</p>}
                <DetailRow label="Filename" value={selectedItem.name} />
                <DetailRow label="File Type" value={selectedItem.type} />
                <DetailRow label="File Size" value={selectedItem.size} />

                {selectedItem.dimensions && (
                  <DetailRow
                    label="Dimensions"
                    value={selectedItem.dimensions}
                  />
                )}

                <DetailRow
                  label="Storage Provider"
                  value={selectedItem.provider}
                />

                <DetailRow
                  label="Uploaded"
                  value={selectedItem.uploadedAt}
                />

                <div>
                  <label className="mb-2 block text-[11px] font-medium">
                    Alt Text
                  </label>

                  <input
                    type="text"
                    value={selectedItem.alt || ""} onChange={event => setSelectedItem({ ...selectedItem, alt: event.target.value })}
                    className="w-full border border-black/10 bg-white px-4 py-3 text-[12px] outline-none"
                  />
                </div>

                <div>
                  <p className="mb-2 text-[11px] font-medium">
                    Reference Safety
                  </p>

                  {selectedItem.usedIn?.length ? (
                    <div className="space-y-2">
                      {selectedItem.usedIn.map((used) => (
                        <div
                          key={used}
                          className="border border-black/5 bg-white px-3 py-2 text-[10px] text-black/55"
                        >
                          {used}
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="text-[10px] text-black/35">
                      Usage has not been verified. Deletion is disabled until reference protection is available.
                    </p>
                  )}
                </div>

                <label className="block text-[11px]">Caption<textarea value={selectedItem.caption} onChange={event => setSelectedItem({ ...selectedItem, caption: event.target.value })} className="mt-2 w-full border border-black/10 bg-white px-4 py-3 text-[12px]" /></label>
                <div className="flex flex-wrap gap-2 border-t border-black/5 pt-5">
                  <button
                    type="button" disabled={busy} onClick={() => void saveMetadata()}
                    className="bg-[#1d1d1b] px-4 py-2.5 text-[11px] text-white"
                  >
                    Save Changes
                  </button>

                  <button
                    type="button" onClick={() => { void navigator.clipboard.writeText(selectedItem.url).then(() => setStatus("URL copied."), () => setStatus("Copy failed.")); }}
                    className="border border-black/10 bg-white px-4 py-2.5 text-[11px]"
                  >
                    Copy URL
                  </button>

                  <button
                    type="button" disabled title="Deletion is disabled until reference protection is implemented"
                    className="border border-red-200 bg-white px-4 py-2.5 text-[11px] text-red-600"
                  >
                    Delete Media
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function SummaryCard({
  label,
  value,
  description,
}: {
  label: string;
  value: string;
  description: string;
}) {
  return (
    <div className="border border-black/5 bg-white p-5">
      <p className="text-[10px] uppercase tracking-[0.14em] text-black/35">
        {label}
      </p>

      <p className="mt-3 text-[24px] font-medium tracking-[-0.03em] text-[#1d1d1b]">
        {value}
      </p>

      <p className="mt-1 text-[10px] text-black/35">
        {description}
      </p>
    </div>
  );
}

function DetailRow({
  label,
  value,
}: {
  label: string;
  value: string;
}) {
  return (
    <div className="border-b border-black/5 pb-3">
      <p className="text-[10px] uppercase tracking-[0.1em] text-black/30">
        {label}
      </p>

      <p className="mt-1 break-all text-[11px] text-[#1d1d1b]">
        {value}
      </p>
    </div>
  );
}
