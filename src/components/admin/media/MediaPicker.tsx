"use client";

import { useEffect, useRef, useState } from "react";
import type { MediaListItem } from "@/lib/media-types";

export default function MediaPicker({ onSelect, onClose }: { onSelect: (item: MediaListItem) => void; onClose: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [search, setSearch] = useState("");
  const [query, setQuery] = useState("");
  const [page, setPage] = useState(1);
  const [data, setData] = useState<{ items: MediaListItem[]; total: number }>({ items: [], total: 0 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  useEffect(() => { dialog.current?.showModal(); }, []);
  useEffect(() => {
    const controller = new AbortController();
    fetch(`/api/admin/media?type=IMAGE&page=${page}&search=${encodeURIComponent(query)}`, { signal: controller.signal, cache: "no-store" })
      .then(async response => { const result = await response.json(); if (!response.ok) throw new Error(result.message); return result; })
      .then(result => { setData(result); setError(""); })
      .catch(reason => { if (!controller.signal.aborted) setError(reason instanceof Error ? reason.message : "Media could not be loaded."); })
      .finally(() => { if (!controller.signal.aborted) setLoading(false); });
    return () => controller.abort();
  }, [query, page]);
  function changePage(next: number) { setLoading(true); setPage(next); }
  function runSearch() { setLoading(true); setQuery(search); setPage(1); if (query === search && page === 1) setLoading(false); }
  return <dialog ref={dialog} onCancel={onClose} className="fixed inset-0 m-auto max-h-[85vh] w-[calc(100%_-_32px)] max-w-[900px] overflow-y-auto border border-black/10 bg-[#f3f0ec] p-5 text-[#1d1d1b] backdrop:bg-black/50">
    <div className="mb-5 flex items-center justify-between"><h2 className="text-[20px] font-medium">Choose From Media</h2><button type="button" onClick={onClose} aria-label="Close media picker" className="border border-black/10 bg-white px-3 py-2">×</button></div>
    <div className="mb-5 flex gap-2">
      <input aria-label="Search media" value={search} onChange={event => setSearch(event.target.value)} onKeyDown={event => { if (event.key === "Enter") { event.preventDefault(); runSearch(); } }} placeholder="Search filename or alt text..." className="min-w-0 flex-1 border border-black/10 bg-white px-3 py-2 text-[12px]" />
      <button type="button" onClick={runSearch} className="bg-[#1d1d1b] px-4 py-2 text-[11px] text-white">Search</button>
    </div>
    {error && <p role="alert" className="mb-4 text-[12px] text-red-600">{error}</p>}
    {loading ? <p role="status">Loading media...</p> : <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">{data.items.map(item => <button type="button" key={item.id} onClick={() => onSelect(item)} className="overflow-hidden border border-black/10 bg-white text-left focus-visible:outline-2">
      <img src={item.url} alt={item.altText || item.originalName || item.filename} className="aspect-square w-full object-cover" /><span className="block truncate p-2 text-[11px]">{item.originalName || item.filename}</span>
    </button>)}</div>}
    {!loading && !data.items.length && <p className="py-8 text-center text-[12px]">No media found. Existing files are listed only after a new upload creates a Media record.</p>}
    <div className="mt-5 flex items-center justify-between text-[11px]"><button type="button" disabled={page <= 1 || loading} onClick={() => changePage(page - 1)} className="border border-black/10 bg-white px-3 py-2 disabled:opacity-40">Previous</button><span>Page {page} · {data.total} images</span><button type="button" disabled={page * 24 >= data.total || loading} onClick={() => changePage(page + 1)} className="border border-black/10 bg-white px-3 py-2 disabled:opacity-40">Next</button></div>
  </dialog>;
}
