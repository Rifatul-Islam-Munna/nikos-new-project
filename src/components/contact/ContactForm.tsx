"use client";

import { useRef, useState } from "react";

import { submitContact } from "@/app/(website)/contact/actions";
import { defaultContactForm, defaultContactBehaviour, defaultContactEventTypes } from "@/lib/contact-page-defaults";
export default function ContactForm({ content = defaultContactForm, behaviour = defaultContactBehaviour, eventTypes = defaultContactEventTypes }: { content?: typeof defaultContactForm; behaviour?: typeof defaultContactBehaviour; eventTypes?: string[] }) {
  const [submitted, setSubmitted] = useState(false);
  const [pending, setPending] = useState(false);
  const [message, setMessage] = useState("");
  const locked = useRef(false);
  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (locked.current) return;
    locked.current = true; setPending(true); setMessage("");
    try { const result = await submitContact(new FormData(e.currentTarget)); setSubmitted(result.success); setMessage(result.message); if (!result.success) locked.current = false; }
    catch { locked.current = false; setMessage(behaviour.errorMessage); }
    finally { setPending(false); }
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="grid gap-x-6 gap-y-7 sm:grid-cols-2"
    >
      <div className="hidden" aria-hidden="true"><label htmlFor="contact-website">Website</label><input id="contact-website" name="website" tabIndex={-1} autoComplete="off" /></div>
      {/* NAME */}
      <div>
        <label
          htmlFor="name"
          className="mb-3 block text-[8px] font-medium uppercase tracking-[0.22em] text-[var(--text-muted)]"
        >
          {content.name}
        </label>

        <input
          id="name"
          name="name"
          maxLength={160}
          type="text"
          required
          className="w-full border-0 border-b border-[var(--border)] bg-transparent px-0 py-3 text-[12px] outline-none transition-colors focus:border-[var(--text)]"
        />
      </div>

      {/* EMAIL */}
      <div>
        <label
          htmlFor="email"
          className="mb-3 block text-[8px] font-medium uppercase tracking-[0.22em] text-[var(--text-muted)]"
        >
          {content.email}
        </label>

        <input
          id="email"
          name="email"
          maxLength={254}
          type="email"
          required
          className="w-full border-0 border-b border-[var(--border)] bg-transparent px-0 py-3 text-[12px] outline-none transition-colors focus:border-[var(--text)]"
        />
      </div>

      {/* PHONE */}
      <div>
        <label
          htmlFor="phone"
          className="mb-3 block text-[8px] font-medium uppercase tracking-[0.22em] text-[var(--text-muted)]"
        >
          {content.phone}
        </label>

        <input
          id="phone"
          name="phone"
          maxLength={60}
          type="tel"
          className="w-full border-0 border-b border-[var(--border)] bg-transparent px-0 py-3 text-[12px] outline-none transition-colors focus:border-[var(--text)]"
        />
      </div>

      {/* EVENT DATE */}
      <div>
        <label
          htmlFor="eventDate"
          className="mb-3 block text-[8px] font-medium uppercase tracking-[0.22em] text-[var(--text-muted)]"
        >
          {content.eventDate}
        </label>

        <input
          id="eventDate"
          name="eventDate"
          type="date"
          className="w-full border-0 border-b border-[var(--border)] bg-transparent px-0 py-3 text-[12px] outline-none transition-colors focus:border-[var(--text)]"
        />
      </div>

      {/* LOCATION */}
      <div>
        <label
          htmlFor="location"
          className="mb-3 block text-[8px] font-medium uppercase tracking-[0.22em] text-[var(--text-muted)]"
        >
          {content.location}
        </label>

        <input
          id="location"
          name="location"
          maxLength={300}
          type="text"
          className="w-full border-0 border-b border-[var(--border)] bg-transparent px-0 py-3 text-[12px] outline-none transition-colors focus:border-[var(--text)]"
        />
      </div>

      {/* TYPE */}
      <div>
        <label
          htmlFor="eventType"
          className="mb-3 block text-[8px] font-medium uppercase tracking-[0.22em] text-[var(--text-muted)]"
        >
          {content.eventType}
        </label>

        <select
          id="eventType"
          name="eventType"
          defaultValue=""
          className="w-full border-0 border-b border-[var(--border)] bg-transparent px-0 py-3 text-[12px] outline-none transition-colors focus:border-[var(--text)]"
        >
          <option value="" disabled>{content.selectLabel}</option>
          {eventTypes.map(value => <option key={value} value={value}>{value}</option>)}
        </select>
      </div>

      {/* MESSAGE */}
      <div className="sm:col-span-2">
        <label
          htmlFor="message"
          className="mb-3 block text-[8px] font-medium uppercase tracking-[0.22em] text-[var(--text-muted)]"
        >
          {content.message}
        </label>

        <textarea
          id="message"
          name="message"
          maxLength={10000}
          required
          rows={5}
          className="w-full resize-none border-0 border-b border-[var(--border)] bg-transparent px-0 py-3 text-[12px] leading-[1.7] outline-none transition-colors focus:border-[var(--text)]"
        />
      </div>

      {/* SUBMIT */}
      <div className="sm:col-span-2">
        <button
          type="submit" disabled={pending || submitted} aria-busy={pending}
          className="inline-flex min-h-[44px] items-center border border-[var(--text)] px-7 text-[8px] font-medium uppercase tracking-[0.22em] transition-colors duration-300 hover:bg-[var(--text)] hover:text-[var(--background)]"
        >
          {pending ? content.pendingText : content.buttonText}
          <span className="ml-5">→</span>
        </button>

        {message && (
          <p role={submitted ? "status" : "alert"} className="mt-5 text-[10px] leading-[1.7] text-[var(--text-muted)]">
            {message}
          </p>
        )}
      </div>
    </form>
  );
}