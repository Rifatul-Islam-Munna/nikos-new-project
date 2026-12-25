"use client";
import AdminImageUploader from "@/components/admin/media/AdminImageUploader";
import { useState, useTransition } from "react";
import {
  saveHomeHero,
  type AdminHeroContent,
  type AdminHeroSlide,
} from "@/app/admin/(protected)/pages/home/actions";

type Props = {
  initialData: AdminHeroContent;
};

function createNewSlide(): AdminHeroSlide {
  return {
    image: "/images/home/hero.jpg",
    imageAlt: "",
    eyebrow: "Destination Wedding Photographer",
    titleLine1: "Nikos",
    titleLine2: "Arvanitidis",
    locationText: "Based in Greece",
    buttonText: "View The Stories",
    buttonUrl: "/stories",
    enabled: true,
  };
}

export default function HomeHeroSliderEditor({
  initialData,
}: Props) {
  const [data, setData] =
    useState<AdminHeroContent>(initialData);

  const [message, setMessage] =
    useState<string>("");

  const [isPending, startTransition] =
    useTransition();

  const updateSetting = <
    K extends keyof AdminHeroContent,
  >(
    key: K,
    value: AdminHeroContent[K]
  ) => {
    setData((current) => ({
      ...current,
      [key]: value,
    }));
  };

  const updateSlide = (
    index: number,
    field: keyof AdminHeroSlide,
    value: string | boolean
  ) => {
    setData((current) => ({
      ...current,

      slides: current.slides.map(
        (slide, slideIndex) =>
          slideIndex === index
            ? {
                ...slide,
                [field]: value,
              }
            : slide
      ),
    }));
  };

  const addSlide = () => {
    setData((current) => ({
      ...current,
      slides: [
        ...current.slides,
        createNewSlide(),
      ],
    }));
  };

  const removeSlide = (index: number) => {
    if (data.slides.length === 1) {
      setMessage(
        "Hero slider must contain at least one slide."
      );

      return;
    }

    setData((current) => ({
      ...current,
      slides: current.slides.filter(
        (_, slideIndex) =>
          slideIndex !== index
      ),
    }));
  };

  const moveSlide = (
    index: number,
    direction: "up" | "down"
  ) => {
    const targetIndex =
      direction === "up"
        ? index - 1
        : index + 1;

    if (
      targetIndex < 0 ||
      targetIndex >= data.slides.length
    ) {
      return;
    }

    setData((current) => {
      const slides = [...current.slides];

      [slides[index], slides[targetIndex]] = [
        slides[targetIndex],
        slides[index],
      ];

      return {
        ...current,
        slides,
      };
    });
  };

  const handleSave = () => {
    setMessage("");

    startTransition(async () => {
      const result =
        await saveHomeHero(data);

      setMessage(result.message);
    });
  };

  return (
    <section className="border border-black/5 bg-white">
      {/* HEADER */}
      <div className="flex flex-col justify-between gap-4 border-b border-black/5 px-5 py-5 md:flex-row md:items-center">
        <div className="flex items-start gap-4">
          <span className="text-[11px] text-black/30">
            01
          </span>

          <div>
            <h2 className="text-[17px] font-medium text-[#1d1d1b]">
              Hero Slider
            </h2>

            <p className="mt-1 text-[11px] leading-5 text-black/40">
              Manage homepage hero slides,
              content and slider settings.
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={addSlide}
          className="border border-black/10 bg-[#1d1d1b] px-4 py-2.5 text-[11px] font-medium text-white"
        >
          + Add Slide
        </button>
      </div>

      {/* SLIDER SETTINGS */}
      <div className="border-b border-black/5 bg-[#f8f6f3] p-5">
        <p className="mb-4 text-[12px] font-medium text-[#1d1d1b]">
          Slider Settings
        </p>

        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          <label className="flex items-center gap-2 border border-black/5 bg-white p-4 text-[11px]">
            <input
              type="checkbox"
              checked={data.autoplay}
              onChange={(event) =>
                updateSetting(
                  "autoplay",
                  event.target.checked
                )
              }
            />

            Autoplay
          </label>

          <label className="flex items-center gap-2 border border-black/5 bg-white p-4 text-[11px]">
            <input
              type="checkbox"
              checked={data.showArrows}
              onChange={(event) =>
                updateSetting(
                  "showArrows",
                  event.target.checked
                )
              }
            />

            Show Arrows
          </label>

          <label className="flex items-center gap-2 border border-black/5 bg-white p-4 text-[11px]">
            <input
              type="checkbox"
              checked={data.showDots}
              onChange={(event) =>
                updateSetting(
                  "showDots",
                  event.target.checked
                )
              }
            />

            Show Dots
          </label>

          <div>
            <label className="mb-2 block text-[11px] font-medium">
              Autoplay Delay
            </label>

            <input
              type="number"
              min={1000}
              step={500}
              value={data.autoplayDelay}
              onChange={(event) =>
                updateSetting(
                  "autoplayDelay",
                  Number(event.target.value)
                )
              }
              className="w-full border border-black/10 bg-white px-4 py-3 text-[12px] outline-none"
            />

            <p className="mt-1 text-[10px] text-black/35">
              Milliseconds. 6000 = 6 seconds.
            </p>
          </div>
        </div>

        <div className="mt-4">
          <label className="mb-2 block text-[11px] font-medium">
            Scroll Text
          </label>

          <input
            type="text"
            value={data.scrollText}
            onChange={(event) =>
              updateSetting(
                "scrollText",
                event.target.value
              )
            }
            className="w-full border border-black/10 bg-white px-4 py-3 text-[12px] outline-none md:max-w-xl"
          />
        </div>
      </div>

      {/* SLIDES */}
      <div className="space-y-5 p-5">
        {data.slides.map(
          (slide, index) => (
            <div
              key={index}
              className="border border-black/10"
            >
              {/* SLIDE HEADER */}
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-black/5 bg-[#eeeae5] px-4 py-3">
                <div className="flex items-center gap-3">
                  <span className="text-[12px] font-medium">
                    Slide {index + 1}
                  </span>

                  <label className="flex items-center gap-2 text-[10px] text-black/50">
                    <input
                      type="checkbox"
                      checked={
                        slide.enabled !== false
                      }
                      onChange={(event) =>
                        updateSlide(
                          index,
                          "enabled",
                          event.target.checked
                        )
                      }
                    />

                    Enabled
                  </label>
                </div>

                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    disabled={index === 0}
                    onClick={() =>
                      moveSlide(index, "up")
                    }
                    className="border border-black/10 bg-white px-3 py-1.5 text-[10px] disabled:opacity-30"
                  >
                    ↑ Move Up
                  </button>

                  <button
                    type="button"
                    disabled={
                      index ===
                      data.slides.length - 1
                    }
                    onClick={() =>
                      moveSlide(index, "down")
                    }
                    className="border border-black/10 bg-white px-3 py-1.5 text-[10px] disabled:opacity-30"
                  >
                    ↓ Move Down
                  </button>

                  <button
                    type="button"
                    onClick={() =>
                      removeSlide(index)
                    }
                    className="border border-red-200 bg-white px-3 py-1.5 text-[10px] text-red-600"
                  >
                    Delete
                  </button>
                </div>
              </div>

              <div className="grid gap-6 p-5 lg:grid-cols-[280px_1fr]">
                {/* IMAGE */}
                  <AdminImageUploader
                    label={`Slide ${index + 1} Image`}
                    value={slide.image}
                    altValue={slide.imageAlt ?? ""}
                    folder="home/hero"
                    recommendedSize="1920 × 1080 px"
                    onChange={(url) =>
                      updateSlide(index, "image", url)
                    }
                    onAltChange={(alt) =>
                      updateSlide(index, "imageAlt", alt)
                    }
                  />

                {/* CONTENT */}
                <div className="space-y-4">
                  <div>
                    <label className="mb-2 block text-[11px] font-medium">
                      Eyebrow
                    </label>

                    <input
                      type="text"
                      value={
                        slide.eyebrow ?? ""
                      }
                      onChange={(event) =>
                        updateSlide(
                          index,
                          "eyebrow",
                          event.target.value
                        )
                      }
                      className="w-full border border-black/10 px-4 py-3 text-[12px] outline-none"
                    />
                  </div>

                  <div className="grid gap-4 md:grid-cols-2">
                    <div>
                      <label className="mb-2 block text-[11px] font-medium">
                        Heading Line 1
                      </label>

                      <input
                        type="text"
                        value={
                          slide.titleLine1 ??
                          ""
                        }
                        onChange={(event) =>
                          updateSlide(
                            index,
                            "titleLine1",
                            event.target.value
                          )
                        }
                        className="w-full border border-black/10 px-4 py-3 text-[12px] outline-none"
                      />
                    </div>

                    <div>
                      <label className="mb-2 block text-[11px] font-medium">
                        Heading Line 2
                      </label>

                      <input
                        type="text"
                        value={
                          slide.titleLine2 ??
                          ""
                        }
                        onChange={(event) =>
                          updateSlide(
                            index,
                            "titleLine2",
                            event.target.value
                          )
                        }
                        className="w-full border border-black/10 px-4 py-3 text-[12px] outline-none"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="mb-2 block text-[11px] font-medium">
                      Location Text
                    </label>

                    <input
                      type="text"
                      value={
                        slide.locationText ??
                        ""
                      }
                      onChange={(event) =>
                        updateSlide(
                          index,
                          "locationText",
                          event.target.value
                        )
                      }
                      className="w-full border border-black/10 px-4 py-3 text-[12px] outline-none"
                    />
                  </div>

                  <div className="grid gap-4 md:grid-cols-2">
                    <div>
                      <label className="mb-2 block text-[11px] font-medium">
                        Button Text
                      </label>

                      <input
                        type="text"
                        value={
                          slide.buttonText ??
                          ""
                        }
                        onChange={(event) =>
                          updateSlide(
                            index,
                            "buttonText",
                            event.target.value
                          )
                        }
                        className="w-full border border-black/10 px-4 py-3 text-[12px] outline-none"
                      />
                    </div>

                    <div>
                      <label className="mb-2 block text-[11px] font-medium">
                        Button URL
                      </label>

                      <input
                        type="text"
                        value={
                          slide.buttonUrl ?? ""
                        }
                        onChange={(event) =>
                          updateSlide(
                            index,
                            "buttonUrl",
                            event.target.value
                          )
                        }
                        className="w-full border border-black/10 px-4 py-3 text-[12px] outline-none"
                      />
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )
        )}

        {/* SAVE */}
        <div className="flex flex-col justify-between gap-3 border-t border-black/5 pt-5 sm:flex-row sm:items-center">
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
              : "Save Hero Slider"}
          </button>
        </div>
      </div>
    </section>
  );
}