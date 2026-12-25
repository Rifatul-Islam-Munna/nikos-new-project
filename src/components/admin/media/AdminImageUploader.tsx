"use client";

import { uploadAdminImage } from "@/lib/admin-image-upload";

import MediaPicker from "./MediaPicker";

import {
  ChangeEvent,
  useRef,
  useState,
} from "react";

type AdminImageUploaderProps = {
  label: string;

  value: string;
  altValue?: string;

  folder?: string;

  recommendedSize?: string;
  ratio?: string;

  onChange: (url: string) => void;
  onAltChange?: (alt: string) => void;
};

export default function AdminImageUploader({
  label,
  value,
  altValue = "",
  folder = "general",
  recommendedSize,
  ratio,
  onChange,
  onAltChange,
}: AdminImageUploaderProps) {
  const fileInputRef =
    useRef<HTMLInputElement>(null);

  const [uploading, setUploading] =
    useState(false);

  const [message, setMessage] =
    useState("");

  const [error, setError] =
    useState("");
  const [pickerOpen, setPickerOpen] = useState(false);

  const handleUpload = async (
    event: ChangeEvent<HTMLInputElement>
  ) => {
    const file =
      event.target.files?.[0];

    if (!file) {
      return;
    }

    setUploading(true);
    setMessage("");
    setError("");

    try {
      onChange(await uploadAdminImage(file, folder));

      setMessage(
        "Image uploaded successfully."
      );
    } catch (uploadError) {

      if (
        uploadError instanceof
        Error
      ) {
        setError(
          uploadError.message
        );
      } else {
        setError(
          "Image upload failed."
        );
      }
    } finally {
      setUploading(false);

      if (
        fileInputRef.current
      ) {
        fileInputRef.current.value =
          "";
      }
    }
  };

  const handleRemove = () => {
    onChange("");

    setMessage("");
    setError("");
  };

  return (
    <div>
      {/* LABEL */}
      <label className="mb-2 block text-[11px] font-medium text-[#1d1d1b]">
        {label}
      </label>

      {/* IMAGE PREVIEW */}
      <div className="overflow-hidden border border-black/10 bg-[#eeeae5]">
        {value ? (
          <img
            src={value}
            alt={
              altValue ||
              label
            }
            className="h-[200px] w-full object-cover"
          />
        ) : (
          <div className="flex h-[200px] w-full items-center justify-center">
            <span className="text-[11px] text-black/35">
              No image selected
            </span>
          </div>
        )}
      </div>

      {/* IMAGE INFORMATION */}
      <div className="mt-3 border border-black/5 bg-[#f8f6f3] p-3">
        {recommendedSize && (
          <p className="text-[10px] leading-5 text-black/45">
            Recommended Size:
            <span className="ml-1 font-medium text-[#1d1d1b]">
              {
                recommendedSize
              }
            </span>
          </p>
        )}

        {ratio && (
          <p className="text-[10px] leading-5 text-black/45">
            Recommended Ratio:
            <span className="ml-1 font-medium text-[#1d1d1b]">
              {ratio}
            </span>
          </p>
        )}

        {value && (
          <p className="mt-1 break-all text-[9px] leading-4 text-black/30">
            Current:
            {" "}
            {value}
          </p>
        )}
      </div>

      {/* HIDDEN FILE INPUT */}
      <input
        ref={
          fileInputRef
        }
        type="file"
        accept="image/jpeg,image/jpg,image/png,image/webp,image/avif"
        onChange={
          handleUpload
        }
        className="hidden"
      />

      {/* BUTTONS */}
      <div className="mt-3 flex flex-wrap gap-2">
        <button
          type="button"
          disabled={
            uploading
          }
          onClick={() =>
            fileInputRef.current?.click()
          }
          className="border border-black/10 bg-[#1d1d1b] px-4 py-2 text-[11px] font-medium text-white transition hover:bg-black disabled:cursor-not-allowed disabled:opacity-50"
        >
          {uploading
            ? "Uploading..."
            : "Upload Image"}
        </button>

        <button
          type="button"
          onClick={() =>
            fileInputRef.current?.click()
          }
          disabled={
            uploading
          }
          className="border border-black/10 bg-white px-4 py-2 text-[11px] text-[#1d1d1b] transition hover:bg-[#f8f6f3] disabled:opacity-50"
        >
          Replace Image
        </button>

        <button
          type="button"
          onClick={() => setPickerOpen(true)}
          disabled={uploading}
          className="border border-black/10 bg-white px-4 py-2 text-[11px] text-[#1d1d1b] disabled:opacity-50"
        >
          Choose From Media
        </button>

        {value && (
          <button
            type="button"
            onClick={
              handleRemove
            }
            className="border border-red-200 bg-white px-4 py-2 text-[11px] text-red-600 transition hover:bg-red-50"
          >
            Remove
          </button>
        )}
      </div>

      {pickerOpen && <MediaPicker onClose={() => setPickerOpen(false)} onSelect={item => {
        onChange(item.url);
        if (!altValue && item.altText) onAltChange?.(item.altText);
        setPickerOpen(false); setError(""); setMessage("Existing media selected. Save the editor to apply changes.");
      }} />}

      {/* STATUS */}
      {message && (
        <p className="mt-3 text-[10px] font-medium text-green-700">
          {message}
        </p>
      )}

      {error && (
        <p className="mt-3 text-[10px] font-medium text-red-600">
          {error}
        </p>
      )}

      {/* IMAGE URL */}
      <div className="mt-4">
        <label className="mb-2 block text-[11px] font-medium text-[#1d1d1b]">
          Image URL
        </label>

        <input
          type="text"
          value={
            value
          }
          onChange={(
            event
          ) =>
            onChange(
              event.target
                .value
            )
          }
          placeholder="/uploads/example.jpg"
          className="w-full border border-black/10 bg-white px-4 py-3 text-[12px] outline-none transition focus:border-black/30"
        />
      </div>

      {/* ALT TEXT */}
      <div className="mt-4">
        <label className="mb-2 block text-[11px] font-medium text-[#1d1d1b]">
          Image Alt Text
        </label>

        <input
          type="text"
          value={
            altValue
          }
          onChange={(
            event
          ) =>
            onAltChange?.(
              event.target
                .value
            )
          }
          placeholder="Describe this image for SEO and accessibility"
          className="w-full border border-black/10 bg-white px-4 py-3 text-[12px] outline-none transition focus:border-black/30"
        />
      </div>
    </div>
  );
}
