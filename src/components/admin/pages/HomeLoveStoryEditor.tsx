"use client";

import {
  useState,
  useTransition,
} from "react";

import AdminImageUploader from "@/components/admin/media/AdminImageUploader";

import {
  saveHomeLoveStory,
  type AdminLoveStoryContent,
} from "@/app/admin/(protected)/pages/home/actions";

type Props = {
  initialData: AdminLoveStoryContent;
};

export default function HomeLoveStoryEditor({
  initialData,
}: Props) {
  const [data, setData] =
    useState<AdminLoveStoryContent>(
      initialData
    );

  const [
    isPending,
    startTransition,
  ] = useTransition();

  const [message, setMessage] =
    useState("");

  const updateField = <
    K extends keyof AdminLoveStoryContent,
  >(
    key: K,
    value: AdminLoveStoryContent[K]
  ) => {
    setData((current) => ({
      ...current,
      [key]: value,
    }));
  };

  const handleSave = () => {
    setMessage("");

    startTransition(async () => {
      const result =
        await saveHomeLoveStory(
          data
        );

      setMessage(
        result.message
      );
    });
  };

  return (
    <section className="border border-black/5 bg-white">
      {/* HEADER */}
      <div className="flex flex-col justify-between gap-4 border-b border-black/5 px-5 py-5 md:flex-row md:items-center">
        <div className="flex items-start gap-4">
          <span className="text-[11px] text-black/30">
            02
          </span>

          <div>
            <h2 className="text-[17px] font-medium text-[#1d1d1b]">
              Love Story Section
            </h2>

            <p className="mt-1 text-[11px] leading-5 text-black/40">
              Manage homepage story
              content, images and links.
            </p>
          </div>
        </div>
      </div>

      <div className="space-y-8 p-5">
        {/* TEXT CONTENT */}
        <div className="space-y-5">
          <div>
            <label className="mb-2 block text-[11px] font-medium">
              Small Label /
              Eyebrow
            </label>

            <input
              type="text"
              value={data.eyebrow}
              onChange={(event) =>
                updateField(
                  "eyebrow",
                  event.target.value
                )
              }
              className="w-full border border-black/10 bg-white px-4 py-3 text-[12px] outline-none"
            />
          </div>

          <div className="grid gap-5 md:grid-cols-2">
            <div>
              <label className="mb-2 block text-[11px] font-medium">
                Heading Line 1
              </label>

              <input
                type="text"
                value={
                  data.headingLine1
                }
                onChange={(event) =>
                  updateField(
                    "headingLine1",
                    event.target
                      .value
                  )
                }
                className="w-full border border-black/10 bg-white px-4 py-3 text-[12px] outline-none"
              />
            </div>

            <div>
              <label className="mb-2 block text-[11px] font-medium">
                Heading Line 2
              </label>

              <input
                type="text"
                value={
                  data.headingLine2
                }
                onChange={(event) =>
                  updateField(
                    "headingLine2",
                    event.target
                      .value
                  )
                }
                className="w-full border border-black/10 bg-white px-4 py-3 text-[12px] outline-none"
              />
            </div>
          </div>

          <div className="grid gap-5 md:grid-cols-2">
            <div>
              <label className="mb-2 block text-[11px] font-medium">
                Heading Line 3
                Prefix
              </label>

              <input
                type="text"
                value={
                  data.headingLine3Prefix
                }
                onChange={(event) =>
                  updateField(
                    "headingLine3Prefix",
                    event.target
                      .value
                  )
                }
                className="w-full border border-black/10 bg-white px-4 py-3 text-[12px] outline-none"
              />
            </div>

            <div>
              <label className="mb-2 block text-[11px] font-medium">
                Heading Accent
                Text
              </label>

              <input
                type="text"
                value={
                  data.headingLine3Accent
                }
                onChange={(event) =>
                  updateField(
                    "headingLine3Accent",
                    event.target
                      .value
                  )
                }
                className="w-full border border-black/10 bg-white px-4 py-3 text-[12px] outline-none"
              />
            </div>
          </div>

          <div>
            <label className="mb-2 block text-[11px] font-medium">
              Description
            </label>

            <textarea
              rows={5}
              value={
                data.description
              }
              onChange={(event) =>
                updateField(
                  "description",
                  event.target.value
                )
              }
              className="w-full resize-y border border-black/10 bg-white px-4 py-3 text-[12px] leading-6 outline-none"
            />
          </div>

          <div className="grid gap-5 md:grid-cols-2">
            <div>
              <label className="mb-2 block text-[11px] font-medium">
                Button Text
              </label>

              <input
                type="text"
                value={
                  data.buttonText
                }
                onChange={(event) =>
                  updateField(
                    "buttonText",
                    event.target
                      .value
                  )
                }
                className="w-full border border-black/10 bg-white px-4 py-3 text-[12px] outline-none"
              />
            </div>

            <div>
              <label className="mb-2 block text-[11px] font-medium">
                Button URL
              </label>

              <input
                type="text"
                value={
                  data.buttonUrl
                }
                onChange={(event) =>
                  updateField(
                    "buttonUrl",
                    event.target
                      .value
                  )
                }
                className="w-full border border-black/10 bg-white px-4 py-3 text-[12px] outline-none"
              />
            </div>
          </div>
        </div>

        {/* MAIN IMAGE */}
        <div className="border-t border-black/5 pt-7">
          <h3 className="mb-5 text-[14px] font-medium">
            Main Story
          </h3>

          <div className="grid gap-6 lg:grid-cols-[320px_1fr]">
            <AdminImageUploader
              label="Main Story Image"
              value={
                data.mainImage
              }
              altValue={
                data.mainImageAlt
              }
              folder="home/love-story"
              recommendedSize="1200 × 1600 px"
              ratio="3:4"
              onChange={(url) =>
                updateField(
                  "mainImage",
                  url
                )
              }
              onAltChange={(alt) =>
                updateField(
                  "mainImageAlt",
                  alt
                )
              }
            />

            <div className="space-y-5">
              <div>
                <label className="mb-2 block text-[11px] font-medium">
                  Story Title
                </label>

                <input
                  type="text"
                  value={
                    data.mainTitle
                  }
                  onChange={(
                    event
                  ) =>
                    updateField(
                      "mainTitle",
                      event.target
                        .value
                    )
                  }
                  className="w-full border border-black/10 bg-white px-4 py-3 text-[12px] outline-none"
                />
              </div>

              <div>
                <label className="mb-2 block text-[11px] font-medium">
                  Location
                </label>

                <input
                  type="text"
                  value={
                    data.mainLocation
                  }
                  onChange={(
                    event
                  ) =>
                    updateField(
                      "mainLocation",
                      event.target
                        .value
                    )
                  }
                  className="w-full border border-black/10 bg-white px-4 py-3 text-[12px] outline-none"
                />
              </div>

              <div>
                <label className="mb-2 block text-[11px] font-medium">
                  Story URL
                </label>

                <input
                  type="text"
                  value={
                    data.mainLink
                  }
                  onChange={(
                    event
                  ) =>
                    updateField(
                      "mainLink",
                      event.target
                        .value
                    )
                  }
                  placeholder="/stories/story-slug"
                  className="w-full border border-black/10 bg-white px-4 py-3 text-[12px] outline-none"
                />
              </div>
            </div>
          </div>
        </div>

        {/* TOP IMAGE */}
        <div className="border-t border-black/5 pt-7">
          <h3 className="mb-5 text-[14px] font-medium">
            Top Story
          </h3>

          <div className="grid gap-6 lg:grid-cols-[320px_1fr]">
            <AdminImageUploader
              label="Top Story Image"
              value={data.topImage}
              altValue={
                data.topImageAlt
              }
              folder="home/love-story"
              recommendedSize="1000 × 1200 px"
              ratio="5:6"
              onChange={(url) =>
                updateField(
                  "topImage",
                  url
                )
              }
              onAltChange={(alt) =>
                updateField(
                  "topImageAlt",
                  alt
                )
              }
            />

            <div className="space-y-5">
              <div>
                <label className="mb-2 block text-[11px] font-medium">
                  Story Title
                </label>

                <input
                  type="text"
                  value={
                    data.topTitle
                  }
                  onChange={(
                    event
                  ) =>
                    updateField(
                      "topTitle",
                      event.target
                        .value
                    )
                  }
                  className="w-full border border-black/10 bg-white px-4 py-3 text-[12px] outline-none"
                />
              </div>

              <div>
                <label className="mb-2 block text-[11px] font-medium">
                  Location
                </label>

                <input
                  type="text"
                  value={
                    data.topLocation
                  }
                  onChange={(
                    event
                  ) =>
                    updateField(
                      "topLocation",
                      event.target
                        .value
                    )
                  }
                  className="w-full border border-black/10 bg-white px-4 py-3 text-[12px] outline-none"
                />
              </div>

              <div>
                <label className="mb-2 block text-[11px] font-medium">
                  Story URL
                </label>

                <input
                  type="text"
                  value={data.topLink}
                  onChange={(
                    event
                  ) =>
                    updateField(
                      "topLink",
                      event.target
                        .value
                    )
                  }
                  placeholder="/stories/story-slug"
                  className="w-full border border-black/10 bg-white px-4 py-3 text-[12px] outline-none"
                />
              </div>
            </div>
          </div>
        </div>

        {/* BOTTOM IMAGE */}
        <div className="border-t border-black/5 pt-7">
          <h3 className="mb-5 text-[14px] font-medium">
            Bottom Story
          </h3>

          <div className="grid gap-6 lg:grid-cols-[320px_1fr]">
            <AdminImageUploader
              label="Bottom Story Image"
              value={
                data.bottomImage
              }
              altValue={
                data.bottomImageAlt
              }
              folder="home/love-story"
              recommendedSize="1000 × 1200 px"
              ratio="5:6"
              onChange={(url) =>
                updateField(
                  "bottomImage",
                  url
                )
              }
              onAltChange={(alt) =>
                updateField(
                  "bottomImageAlt",
                  alt
                )
              }
            />

            <div className="space-y-5">
              <div>
                <label className="mb-2 block text-[11px] font-medium">
                  Story Title
                </label>

                <input
                  type="text"
                  value={
                    data.bottomTitle
                  }
                  onChange={(
                    event
                  ) =>
                    updateField(
                      "bottomTitle",
                      event.target
                        .value
                    )
                  }
                  className="w-full border border-black/10 bg-white px-4 py-3 text-[12px] outline-none"
                />
              </div>

              <div>
                <label className="mb-2 block text-[11px] font-medium">
                  Location
                </label>

                <input
                  type="text"
                  value={
                    data.bottomLocation
                  }
                  onChange={(
                    event
                  ) =>
                    updateField(
                      "bottomLocation",
                      event.target
                        .value
                    )
                  }
                  className="w-full border border-black/10 bg-white px-4 py-3 text-[12px] outline-none"
                />
              </div>

              <div>
                <label className="mb-2 block text-[11px] font-medium">
                  Story URL
                </label>

                <input
                  type="text"
                  value={
                    data.bottomLink
                  }
                  onChange={(
                    event
                  ) =>
                    updateField(
                      "bottomLink",
                      event.target
                        .value
                    )
                  }
                  placeholder="/stories/story-slug"
                  className="w-full border border-black/10 bg-white px-4 py-3 text-[12px] outline-none"
                />
              </div>
            </div>
          </div>
        </div>

        {/* SAVE */}
        <div className="flex flex-col justify-between gap-4 border-t border-black/5 pt-6 sm:flex-row sm:items-center">
          <div>
            {message && (
              <p
                className={`text-[11px] ${
                  message
                    .toLowerCase()
                    .includes(
                      "success"
                    )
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
            onClick={
              handleSave
            }
            className="bg-[#1d1d1b] px-6 py-3 text-[11px] font-medium text-white disabled:opacity-50"
          >
            {isPending
              ? "Saving..."
              : "Save Love Story"}
          </button>
        </div>
      </div>
    </section>
  );
}