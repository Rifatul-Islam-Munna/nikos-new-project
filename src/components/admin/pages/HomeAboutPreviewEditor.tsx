"use client";

import { useState, useTransition } from "react";

import AdminImageUploader from "@/components/admin/media/AdminImageUploader";

import {
  saveHomeAboutPreview,
  type AdminAboutPreviewContent,
} from "@/app/admin/(protected)/pages/home/actions";

type Props = {
  initialData: AdminAboutPreviewContent;
};

export default function HomeAboutPreviewEditor({
  initialData,
}: Props) {
  const [data, setData] =
    useState<AdminAboutPreviewContent>(initialData);

  const [message, setMessage] =
    useState<string>("");

  const [isPending, startTransition] =
    useTransition();

  function updateField<
    K extends keyof AdminAboutPreviewContent
  >(
    key: K,
    value: AdminAboutPreviewContent[K]
  ) {
    setData((current) => ({
      ...current,
      [key]: value,
    }));
  }

  function handleSave() {
    setMessage("");

    startTransition(async () => {
      const result =
        await saveHomeAboutPreview(data);

      setMessage(result.message);
    });
  }

  return (
    <section className="overflow-hidden border border-black/10 bg-white">
      {/* HEADER */}
      <div className="flex flex-col justify-between gap-4 border-b border-black/5 px-5 py-5 md:flex-row md:items-center">
        <div className="flex items-start gap-4">
          <span className="text-[11px] text-black/30">
            04
          </span>

          <div>
            <h2 className="text-[17px] font-medium text-[#1d1d1b]">
              About Preview
            </h2>

            <p className="mt-1 text-[11px] leading-5 text-black/40">
              Manage the homepage introduction
              about Nikos.
            </p>
          </div>
        </div>

        <label className="flex items-center gap-2 text-[11px] text-black/50">
          <input
            type="checkbox"
            defaultChecked
          />

          Show Section
        </label>
      </div>

      {/* CONTENT */}
      <div className="space-y-6 p-5">
        <div className="grid gap-5 lg:grid-cols-2">
          {/* EYEBROW */}
          <div>
            <label className="mb-2 block text-[11px] font-medium text-[#1d1d1b]">
              Small Heading
            </label>

            <input
              type="text"
              value={data.eyebrow}
              onChange={(e) =>
                updateField(
                  "eyebrow",
                  e.target.value
                )
              }
              className="w-full border border-black/10 bg-white px-4 py-3 text-[12px] outline-none transition focus:border-black/30"
            />
          </div>

          {/* BUTTON TEXT */}
          <div>
            <label className="mb-2 block text-[11px] font-medium text-[#1d1d1b]">
              Button Text
            </label>

            <input
              type="text"
              value={data.buttonText}
              onChange={(e) =>
                updateField(
                  "buttonText",
                  e.target.value
                )
              }
              className="w-full border border-black/10 bg-white px-4 py-3 text-[12px] outline-none transition focus:border-black/30"
            />
          </div>

          {/* HEADING LINE 1 */}
          <div>
            <label className="mb-2 block text-[11px] font-medium text-[#1d1d1b]">
              Heading Line 1
            </label>

            <input
              type="text"
              value={data.headingLine1}
              onChange={(e) =>
                updateField(
                  "headingLine1",
                  e.target.value
                )
              }
              className="w-full border border-black/10 bg-white px-4 py-3 text-[12px] outline-none transition focus:border-black/30"
            />
          </div>

          {/* HEADING LINE 2 */}
          <div>
            <label className="mb-2 block text-[11px] font-medium text-[#1d1d1b]">
              Heading Line 2
            </label>

            <input
              type="text"
              value={data.headingLine2}
              onChange={(e) =>
                updateField(
                  "headingLine2",
                  e.target.value
                )
              }
              className="w-full border border-black/10 bg-white px-4 py-3 text-[12px] outline-none transition focus:border-black/30"
            />
          </div>
        </div>

        {/* DESCRIPTION */}
        <div>
          <label className="mb-2 block text-[11px] font-medium text-[#1d1d1b]">
            Description
          </label>

          <textarea
            rows={5}
            value={data.description}
            onChange={(e) =>
              updateField(
                "description",
                e.target.value
              )
            }
            className="w-full resize-y border border-black/10 bg-white px-4 py-3 text-[12px] leading-6 outline-none transition focus:border-black/30"
          />
        </div>

        {/* BUTTON URL */}
        <div>
          <label className="mb-2 block text-[11px] font-medium text-[#1d1d1b]">
            Button URL
          </label>

          <input
            type="text"
            value={data.buttonUrl}
            onChange={(e) =>
              updateField(
                "buttonUrl",
                e.target.value
              )
            }
            placeholder="/about"
            className="w-full border border-black/10 bg-white px-4 py-3 text-[12px] outline-none transition focus:border-black/30"
          />
        </div>

        {/* IMAGE */}
        <AdminImageUploader
          label="About Preview Image"
          value={data.image}
          altValue={data.imageAlt}
          folder="home/about-preview"
          recommendedSize="1600 × 900 px"
          ratio="16:9"
          onChange={(url) =>
            updateField(
              "image",
              url
            )
          }
          onAltChange={(alt) =>
            updateField(
              "imageAlt",
              alt
            )
          }
        />

        {/* SAVE */}
        <div className="flex flex-col gap-3 border-t border-black/5 pt-5 sm:flex-row sm:items-center sm:justify-between">
          <div>
            {message && (
              <p className="text-[11px] text-black/50">
                {message}
              </p>
            )}
          </div>

          <button
            type="button"
            onClick={handleSave}
            disabled={isPending}
            className="bg-[#1d1d1b] px-5 py-2.5 text-[11px] font-medium text-white disabled:cursor-not-allowed disabled:opacity-50"
          >
            {isPending
              ? "Saving..."
              : "Save About Preview"}
          </button>
        </div>
      </div>
    </section>
  );
}