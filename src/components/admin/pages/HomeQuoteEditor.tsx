"use client";

import {
  useState,
  useTransition,
} from "react";

import AdminImageUploader from "@/components/admin/media/AdminImageUploader";

import {
  saveHomeQuote,
  type AdminQuoteContent,
} from "@/app/admin/(protected)/pages/home/actions";

type Props = {
  initialData: AdminQuoteContent;
};

export default function HomeQuoteEditor({
  initialData,
}: Props) {
  const [data, setData] =
    useState<AdminQuoteContent>(initialData);

  const [message, setMessage] =
    useState("");

  const [isPending, startTransition] =
    useTransition();

  const updateField = <
    K extends keyof AdminQuoteContent,
  >(
    key: K,
    value: AdminQuoteContent[K]
  ) => {
    setData((current) => ({
      ...current,
      [key]: value,
    }));
  };

  const handleSave = () => {
    setMessage("");

    startTransition(async () => {
      const result = await saveHomeQuote(data);

      setMessage(result.message);
    });
  };

  return (
    <section className="border border-black/5 bg-white">
      {/* HEADER */}
      <div className="flex flex-col justify-between gap-4 border-b border-black/5 px-5 py-5 md:flex-row md:items-center">
        <div className="flex items-start gap-4">
          <span className="text-[11px] text-black/30">
            03
          </span>

          <div>
            <h2 className="text-[17px] font-medium text-[#1d1d1b]">
              Quote Banner
            </h2>

            <p className="mt-1 text-[11px] leading-5 text-black/40">
              Manage the homepage quote and background image.
            </p>
          </div>
        </div>
      </div>

      <div className="space-y-7 p-5">
        {/* QUOTE */}
        <div>
          <label className="mb-2 block text-[11px] font-medium text-[#1d1d1b]">
            Quote
          </label>

          <textarea
            rows={5}
            value={data.quote}
            onChange={(event) =>
              updateField(
                "quote",
                event.target.value
              )
            }
            className="w-full resize-y border border-black/10 bg-white px-4 py-3 text-[12px] leading-6 outline-none transition focus:border-black/30"
          />
        </div>

        {/* IMAGE UPLOADER */}
        <AdminImageUploader
          label="Quote Background Image"
          value={data.backgroundImage}
          altValue={data.backgroundImageAlt}
          folder="home/quote"
          recommendedSize="1920 × 900 px"
          ratio="21:10"
          onChange={(url) =>
            updateField(
              "backgroundImage",
              url
            )
          }
          onAltChange={(alt) =>
            updateField(
              "backgroundImageAlt",
              alt
            )
          }
        />

        {/* SAVE */}
        <div className="flex flex-col justify-between gap-4 border-t border-black/5 pt-6 sm:flex-row sm:items-center">
          <div>
            {message && (
              <p
                className={`text-[11px] ${
                  message
                    .toLowerCase()
                    .includes("success")
                    ? "text-green-700"
                    : "text-red-600"
                }`}
              >
                {message}
              </p>
            )}
          </div>

          <button
            type="button"
            disabled={isPending}
            onClick={handleSave}
            className="bg-[#1d1d1b] px-6 py-3 text-[11px] font-medium text-white disabled:opacity-50"
          >
            {isPending
              ? "Saving..."
              : "Save Quote Banner"}
          </button>
        </div>
      </div>
    </section>
  );
}