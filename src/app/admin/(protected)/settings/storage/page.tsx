"use client";

import { useEffect, useState } from "react";
import { loadStorageProvider, saveLocalStorageProvider, saveR2StorageProvider, testSavedR2Connection } from "./actions";

type Settings = Awaited<ReturnType<typeof loadStorageProvider>>;
const r2Fields = [
  { key: "accountId", label: "Cloudflare Account ID" },
  { key: "bucketName", label: "Bucket Name" },
  { key: "publicBaseUrl", label: "Public Base URL (HTTPS)" },
  { key: "accessKeyId", label: "R2 Access Key ID" },
  { key: "secretAccessKey", label: "R2 Secret Access Key" },
] as const;
const emptyR2 = { accountId: "", bucketName: "", publicBaseUrl: "", accessKeyId: "", secretAccessKey: "" };

export default function StorageSettingsPage() {
  const [saved, setSaved] = useState<Settings | null>(null);
  const [selection, setSelection] = useState<"LOCAL" | "R2" | null>(null);
  const [r2, setR2] = useState(emptyR2);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");

  useEffect(() => {
    let cancelled = false;
    loadStorageProvider().then(settings => {
      if (!cancelled) {
        setSaved(settings);
        setR2({ ...emptyR2, accountId: settings.accountId, bucketName: settings.bucketName, publicBaseUrl: settings.publicBaseUrl });
      }
    }).catch(() => {
      if (!cancelled) setMessage("Could not load the saved storage settings.");
    });
    return () => { cancelled = true; };
  }, []);

  const activeProvider = selection ?? saved?.provider;
  const canSave = !!saved && !saved.environmentManaged && (activeProvider === "LOCAL" || activeProvider === "R2") && !busy;

  async function saveProvider() {
    if (!canSave) return;
    setBusy(true);
    setMessage("");
    try {
      const result = activeProvider === "R2"
        ? await saveR2StorageProvider({ ...r2, provider: activeProvider })
        : await saveLocalStorageProvider();
      setMessage(result.message);
      if (result.success) {
        setR2(current => ({ ...current, accessKeyId: "", secretAccessKey: "" }));
        const settings = await loadStorageProvider();
        setSaved(settings);
        setSelection(null);
        setR2({ ...emptyR2, accountId: settings.accountId, bucketName: settings.bucketName, publicBaseUrl: settings.publicBaseUrl });
      }
    } catch {
      setMessage("Could not save or reload the storage settings.");
    } finally {
      setBusy(false);
    }
  }

  async function testConnection() {
    if (busy || !saved) return;
    setBusy(true);
    setMessage("");
    try {
      setMessage((await testSavedR2Connection()).message);
    } catch {
      setMessage("R2 connection test failed.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="pb-20">
      {/* HEADER */}
      <div className="mb-8 flex flex-col justify-between gap-5 lg:flex-row lg:items-end">
        <div>
          <p className="text-[11px] uppercase tracking-[0.18em] text-black/40">
            Settings
          </p>

          <h1 className="mt-2 text-[32px] font-medium tracking-[-0.03em] text-[#1d1d1b]">
            Storage Settings
          </h1>

          <p className="mt-2 max-w-2xl text-[13px] leading-6 text-black/45">
            Configure where website images and videos are stored. New uploads
            will use the selected active provider.
          </p>
        </div>

        <button
          type="button"
          disabled={!canSave}
          onClick={saveProvider}
          className="w-fit bg-[#1d1d1b] px-5 py-2.5 text-[11px] font-medium text-white disabled:opacity-50"
        >
          Save Storage Settings
        </button>
      </div>
      <p role={activeProvider === "R2" ? undefined : "status"} className="mb-3 text-[12px]">
        {(activeProvider !== "R2" && message) || (saved ? `Saved provider: ${saved.provider}` : "Loading saved provider…")}
      </p>

      <div className="space-y-6">
        {/* ACTIVE PROVIDER */}
        <section className="border border-black/5 bg-white">
          <SectionHeader
            title="Active Storage Provider"
            description="Choose the default provider for new media uploads."
          />

          <div className="grid gap-4 p-5 md:grid-cols-3">
            <ProviderCard
              title="Local Storage"
              description="Store media directly on the application server."
              active={activeProvider === "LOCAL"}
              onClick={saved && !saved.environmentManaged && !busy ? () => setSelection("LOCAL") : undefined}
            />

            <ProviderCard
              title="AWS S3"
              description="AWS S3 setup is not available on this screen."
              active={activeProvider === "S3"}
            />

            <ProviderCard
              title="Cloudflare R2"
              description="Configure Cloudflare R2 object storage."
              active={activeProvider === "R2"}
              onClick={saved && !saved.environmentManaged && !busy ? () => setSelection("R2") : undefined}
            />
          </div>
        </section>

        {/* LOCAL STORAGE */}
        <section className="border border-black/5 bg-white">
          <SectionHeader
            title="Local Storage"
            description="Settings used when media files are stored locally."
          />

          <div className="space-y-5 p-5">
            <div className="grid gap-5 md:grid-cols-2">
              <Field
                label="Media Base Folder"
                defaultValue="/uploads/media"
              />

              <Field
                label="Public Base URL"
                defaultValue="/uploads/media"
              />
            </div>

            <div className="grid gap-5 md:grid-cols-2">
              <Field
                label="Image Folder"
                defaultValue="/uploads/media/images"
              />

              <Field
                label="Video Folder"
                defaultValue="/uploads/media/videos"
              />
            </div>

            <ConnectionBox
              label="Local Storage"
              description="Verify that the application can read and write to the configured folder."
            />
          </div>
        </section>

        {/* AWS S3 */}
        <section className="border border-black/5 bg-white">
          <SectionHeader
            title="AWS S3"
            description="Amazon S3 credentials and bucket configuration."
          />

          <div className="space-y-5 p-5">
            <div className="grid gap-5 md:grid-cols-2">
              <Field
                label="AWS Access Key ID"
                placeholder="Enter access key"
              />

              <SecretField
                label="AWS Secret Access Key"
                placeholder="Enter secret key"
              />
            </div>

            <div className="grid gap-5 md:grid-cols-2">
              <Field
                label="AWS Region"
                placeholder="eu-central-1"
              />

              <Field
                label="Bucket Name"
                placeholder="nikos-media"
              />
            </div>

            <div className="grid gap-5 md:grid-cols-2">
              <Field
                label="Public Base URL"
                placeholder="https://bucket-name.s3.amazonaws.com"
              />

              <Field
                label="CDN / Custom Domain"
                placeholder="https://media.nikosarvanitidis.com"
              />
            </div>

            <Field
              label="Folder Prefix"
              defaultValue="nikos/"
            />

            <div className="grid gap-4 md:grid-cols-3">
              <SelectField
                label="Visibility"
                defaultValue="public"
                options={[
                  { label: "Public", value: "public" },
                  { label: "Private", value: "private" },
                ]}
              />

              <Field
                label="Signed URL Expiry"
                defaultValue="3600"
                suffix="seconds"
              />

              <ToggleField
                label="Use CDN"
                description="Serve media from CDN when configured."
              />
            </div>

            <ConnectionBox
              label="AWS S3"
              description="Test credentials and confirm access to the configured bucket."
            />
          </div>
        </section>

        {/* CLOUDFLARE R2 */}
        {activeProvider === "R2" && (
          <section className="border border-black/5 bg-white">
            <SectionHeader title="Cloudflare R2" description={saved?.environmentManaged ? "R2 is configured on the server. Contact your administrator to change these settings. Test Connection checks the active configuration." : "Save these settings to make R2 the active provider. Test Connection uses the saved values."} />
            <div className="space-y-5 p-5">
              <div className="grid gap-5 md:grid-cols-2">
                {r2Fields.map(({ key, label }) => {
                  const credential = key === "accessKeyId" || key === "secretAccessKey";
                  const configured = key === "accessKeyId" ? saved?.accessKeyConfigured : key === "secretAccessKey" && saved?.secretConfigured;
                  return (
                    <label key={key} className="block text-[11px] font-medium text-[#1d1d1b]">
                      {label}
                      <input type={credential ? "password" : key === "publicBaseUrl" ? "url" : "text"}
                        autoComplete={credential ? "new-password" : "off"} maxLength={2048}
                        disabled={busy || saved?.environmentManaged} value={r2[key]}
                        onChange={event => setR2({ ...r2, [key]: event.target.value })}
                        className="mt-2 w-full border border-black/10 bg-white px-4 py-3 text-[12px] outline-none focus:border-black/30" />
                      {credential && <span className="mt-1 block text-black/50">{configured ? (key === "accessKeyId" ? "Access key configured. Leave blank to keep it." : "Secret configured. Leave blank to keep it.") : "Not configured."}</span>}
                    </label>
                  );
                })}
              </div>
              <button type="button" disabled={busy || !saved} onClick={testConnection}
                className="border border-black/10 bg-white px-4 py-2.5 text-[11px] font-medium text-[#1d1d1b] disabled:opacity-50">
                Test Connection
              </button>
              {message && <p role="status" className="text-[12px]">{message}</p>}
            </div>
          </section>
        )}

        {/* IMAGE PROCESSING */}
        <section className="border border-black/5 bg-white">
          <SectionHeader
            title="Image Processing"
            description="Control automatic image optimization during upload."
          />

          <div className="p-5">
            <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
              <ToggleField
                label="Auto WebP Conversion"
                description="Automatically generate a WebP version."
                defaultChecked
              />

              <ToggleField
                label="Generate AVIF"
                description="Create AVIF copies when supported."
              />

              <ToggleField
                label="Generate Thumbnails"
                description="Create smaller thumbnail versions."
                defaultChecked
              />

              <ToggleField
                label="Preserve Original"
                description="Keep the originally uploaded image."
                defaultChecked
              />

              <ToggleField
                label="Strip Metadata"
                description="Remove unnecessary EXIF metadata."
                defaultChecked
              />

              <ToggleField
                label="Auto Optimize"
                description="Compress large images automatically."
                defaultChecked
              />
            </div>

            <div className="mt-6 grid gap-5 md:grid-cols-3">
              <Field
                label="Maximum Image Width"
                defaultValue="2400"
                suffix="px"
              />

              <Field
                label="Image Quality"
                defaultValue="85"
                suffix="%"
              />

              <SelectField
                label="Compression Level"
                defaultValue="medium"
                options={[
                  { label: "Low", value: "low" },
                  { label: "Medium", value: "medium" },
                  { label: "High", value: "high" },
                ]}
              />
            </div>
          </div>
        </section>

        {/* UPLOAD LIMITS */}
        <section className="border border-black/5 bg-white">
          <SectionHeader
            title="Upload Limits & Formats"
            description="Set file size limits and allowed media formats."
          />

          <div className="space-y-6 p-5">
            <div className="grid gap-5 md:grid-cols-2">
              <Field
                label="Maximum Image Upload Size"
                defaultValue="15"
                suffix="MB"
              />

              <Field
                label="Maximum Video Upload Size"
                defaultValue="500"
                suffix="MB"
              />
            </div>

            <div className="grid gap-5 md:grid-cols-2">
              <Field
                label="Allowed Image Formats"
                defaultValue="jpg, jpeg, png, webp, avif"
              />

              <Field
                label="Allowed Video Formats"
                defaultValue="mp4, webm, mov"
              />
            </div>
          </div>
        </section>

        {/* VIDEO SETTINGS */}
        <section className="border border-black/5 bg-white">
          <SectionHeader
            title="Video Settings"
            description="Configure how directly uploaded videos are handled."
          />

          <div className="space-y-5 p-5">
            <SelectField
              label="Default Video Storage Provider"
              defaultValue="active"
              options={[
                {
                  label: "Use Active Storage Provider",
                  value: "active",
                },
                {
                  label: "Local Storage",
                  value: "local",
                },
                {
                  label: "AWS S3",
                  value: "s3",
                },
                {
                  label: "Cloudflare R2",
                  value: "r2",
                },
              ]}
            />

            <div className="grid gap-4 md:grid-cols-3">
              <ToggleField
                label="Generate Video Thumbnail"
                description="Automatically generate a poster image."
                defaultChecked
              />

              <ToggleField
                label="Allow Direct Upload"
                description="Allow films to upload video files directly."
                defaultChecked
              />

              <ToggleField
                label="Allow External URLs"
                description="Allow YouTube and Vimeo links."
                defaultChecked
              />
            </div>
          </div>
        </section>

        {/* SECURITY */}
        <section className="border border-black/5 bg-white">
          <SectionHeader
            title="Credential Security"
            description="R2 credentials are encrypted before database storage."
          />

          <div className="p-5">
            <div className="border border-[#d8cbbf] bg-[#f5f0eb] p-5">
              <p className="text-[12px] font-medium text-[#1d1d1b]">
                Security Rule
              </p>

              <p className="mt-2 max-w-3xl text-[11px] leading-5 text-black/50">
                Saved R2 credentials aren't shown again. Leave their fields blank
                to keep the saved values.
              </p>
            </div>
          </div>
        </section>
      </div>

      {/* BOTTOM SAVE */}
      <div className="mt-6 flex flex-col justify-between gap-4 border border-black/5 bg-[#eee8e1] p-5 sm:flex-row sm:items-center">
        <div>
          <p className="text-[12px] font-medium text-[#1d1d1b]">
            Storage Configuration
          </p>

          <p className="mt-1 text-[10px] text-black/40">
            Save stores the selected LOCAL or R2 provider and its supported settings.
          </p>
        </div>

        <button
          type="button"
          disabled={!canSave}
          onClick={saveProvider}
          className="bg-[#1d1d1b] px-6 py-3 text-[11px] font-medium text-white disabled:opacity-50"
        >
          Save Storage Settings
        </button>
      </div>
    </div>
  );
}

function SectionHeader({
  title,
  description,
}: {
  title: string;
  description: string;
}) {
  return (
    <div className="border-b border-black/5 px-5 py-5">
      <h2 className="text-[18px] font-medium text-[#1d1d1b]">
        {title}
      </h2>

      <p className="mt-1 text-[11px] leading-5 text-black/40">
        {description}
      </p>
    </div>
  );
}

function ProviderCard({
  title,
  description,
  active,
  onClick,
}: {
  title: string;
  description: string;
  active: boolean;
  onClick?: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={!onClick}
      aria-pressed={active}
      className={`border p-5 text-left transition ${
        active
          ? "border-[#1d1d1b] bg-[#1d1d1b] text-white"
          : "border-black/10 bg-white text-[#1d1d1b] hover:border-black/30"
      }`}
    >
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-[14px] font-medium">{title}</p>

          <p
            className={`mt-2 text-[10px] leading-5 ${
              active ? "text-white/55" : "text-black/40"
            }`}
          >
            {description}
          </p>
        </div>

        <span
          className={`mt-1 h-3 w-3 rounded-full border ${
            active
              ? "border-white bg-white"
              : "border-black/20 bg-transparent"
          }`}
        />
      </div>
    </button>
  );
}

function Field({
  label,
  defaultValue,
  placeholder,
  suffix,
}: {
  label: string;
  defaultValue?: string;
  placeholder?: string;
  suffix?: string;
}) {
  return (
    <div>
      <label className="mb-2 block text-[11px] font-medium text-[#1d1d1b]">
        {label}
      </label>

      <div className="flex">
        <input
          type="text"
          defaultValue={defaultValue}
          placeholder={placeholder}
          className="min-w-0 flex-1 border border-black/10 bg-white px-4 py-3 text-[12px] outline-none focus:border-black/30"
        />

        {suffix && (
          <div className="flex items-center border border-l-0 border-black/10 bg-[#f3f0ec] px-3 text-[10px] text-black/40">
            {suffix}
          </div>
        )}
      </div>
    </div>
  );
}

function SecretField({
  label,
  placeholder,
}: {
  label: string;
  placeholder?: string;
}) {
  const [show, setShow] = useState(false);

  return (
    <div>
      <label className="mb-2 block text-[11px] font-medium text-[#1d1d1b]">
        {label}
      </label>

      <div className="flex">
        <input
          type={show ? "text" : "password"}
          placeholder={placeholder}
          className="min-w-0 flex-1 border border-black/10 bg-white px-4 py-3 text-[12px] outline-none focus:border-black/30"
        />

        <button
          type="button"
          onClick={() => setShow(!show)}
          className="border border-l-0 border-black/10 bg-[#f3f0ec] px-4 text-[10px]"
        >
          {show ? "Hide" : "Show"}
        </button>
      </div>

      <p className="mt-2 text-[9px] text-black/30">
        Sensitive credentials will be encrypted during backend integration.
      </p>
    </div>
  );
}

function SelectField({
  label,
  defaultValue,
  options,
}: {
  label: string;
  defaultValue: string;
  options: Array<{
    label: string;
    value: string;
  }>;
}) {
  return (
    <div>
      <label className="mb-2 block text-[11px] font-medium text-[#1d1d1b]">
        {label}
      </label>

      <select
        defaultValue={defaultValue}
        className="w-full border border-black/10 bg-white px-4 py-3 text-[12px] outline-none focus:border-black/30"
      >
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
    </div>
  );
}

function ToggleField({
  label,
  description,
  defaultChecked = false,
}: {
  label: string;
  description: string;
  defaultChecked?: boolean;
}) {
  return (
    <label className="flex cursor-pointer items-start justify-between gap-4 border border-black/5 bg-[#f8f6f3] p-4">
      <div>
        <p className="text-[11px] font-medium text-[#1d1d1b]">
          {label}
        </p>

        <p className="mt-1 text-[10px] leading-5 text-black/40">
          {description}
        </p>
      </div>

      <input
        type="checkbox"
        defaultChecked={defaultChecked}
        className="mt-1"
      />
    </label>
  );
}

function ConnectionBox({
  label,
  description,
}: {
  label: string;
  description: string;
}) {
  return (
    <div className="flex flex-col justify-between gap-4 border border-black/5 bg-[#f8f6f3] p-4 sm:flex-row sm:items-center">
      <div>
        <p className="text-[11px] font-medium text-[#1d1d1b]">
          Test {label} Connection
        </p>

        <p className="mt-1 text-[10px] leading-5 text-black/40">
          {description}
        </p>
      </div>

      <button
        type="button"
        className="w-fit border border-black/10 bg-white px-4 py-2.5 text-[11px] font-medium text-[#1d1d1b]"
      >
        Test Connection
      </button>
    </div>
  );
}
