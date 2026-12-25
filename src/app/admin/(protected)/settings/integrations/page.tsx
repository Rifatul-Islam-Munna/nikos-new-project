"use client";

import { useState } from "react";
import WhatsAppSettingsEditor from "@/components/admin/pages/WhatsAppSettingsEditor";

export default function IntegrationsSettingsPage() {
  const [gaEnabled, setGaEnabled] = useState(true);
  const [gtmEnabled, setGtmEnabled] = useState(false);
  const [metaEnabled, setMetaEnabled] = useState(false);
  const [recaptchaEnabled, setRecaptchaEnabled] = useState(false);
  const [mapsEnabled, setMapsEnabled] = useState(false);

  return (
    <div className="pb-20">
      {/* HEADER */}
      <div className="mb-8 flex flex-col justify-between gap-5 lg:flex-row lg:items-end">
        <div>
          <p className="text-[11px] uppercase tracking-[0.18em] text-black/40">
            Settings
          </p>

          <h1 className="mt-2 text-[32px] font-medium tracking-[-0.03em] text-[#1d1d1b]">
            Integrations
          </h1>

          <p className="mt-2 max-w-3xl text-[13px] leading-6 text-black/45">
            Manage analytics, tracking pixels, spam protection, maps, social
            integrations and custom scripts.
          </p>
        </div>

        <button
          type="button"
          className="bg-[#1d1d1b] px-5 py-2.5 text-[11px] font-medium text-white"
        >
          Save Integrations
        </button>
      </div>

      <div className="space-y-6">
        {/* GOOGLE ANALYTICS */}
        <section className="border border-black/5 bg-white">
          <SectionHeader
            title="Google Analytics"
            description="Connect GA4 for visitor and traffic tracking."
          />

          <div className="space-y-5 p-5">
            <ToggleField
              label="Enable Google Analytics"
              description="Load Google Analytics tracking on the public website."
              checked={gaEnabled}
              onChange={setGaEnabled}
            />

            <Field
              label="GA4 Measurement ID"
              defaultValue="G-XXXXXXXXXX"
              placeholder="G-XXXXXXXXXX"
            />

            <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
              <ToggleField
                label="Track Page Views"
                description="Send route and page-view events."
                checked
              />

              <ToggleField
                label="Track Contact Submissions"
                description="Track successful inquiry submissions as conversions."
                checked
              />

              <ToggleField
                label="Track Chat Starts"
                description="Track visitor live-chat starts."
                checked
              />

              <ToggleField
                label="Track Portfolio Views"
                description="Track portfolio detail views."
                checked
              />

              <ToggleField
                label="Track Story Views"
                description="Track wedding story detail views."
                checked
              />

              <ToggleField
                label="Track Film Plays"
                description="Track video play interactions."
                checked
              />
            </div>

            <button
              type="button"
              className="border border-black/10 bg-white px-4 py-2.5 text-[10px]"
            >
              Test Google Analytics
            </button>
          </div>
        </section>

        {/* GTM */}
        <section className="border border-black/5 bg-white">
          <SectionHeader
            title="Google Tag Manager"
            description="Optionally manage scripts and marketing tags through GTM."
          />

          <div className="space-y-5 p-5">
            <ToggleField
              label="Enable Google Tag Manager"
              description="Load GTM container on the website."
              checked={gtmEnabled}
              onChange={setGtmEnabled}
            />

            <Field
              label="Container ID"
              defaultValue="GTM-XXXXXXX"
              placeholder="GTM-XXXXXXX"
            />

            <ToggleField
              label="Use GTM For Analytics"
              description="Avoid loading standalone GA script when analytics is managed through GTM."
            />

            <button
              type="button"
              className="border border-black/10 bg-white px-4 py-2.5 text-[10px]"
            >
              Test GTM
            </button>
          </div>
        </section>

        {/* META PIXEL */}
        <section className="border border-black/5 bg-white">
          <SectionHeader
            title="Meta Pixel"
            description="Connect Facebook / Instagram advertising conversion tracking."
          />

          <div className="space-y-5 p-5">
            <ToggleField
              label="Enable Meta Pixel"
              description="Load Meta Pixel on public website pages."
              checked={metaEnabled}
              onChange={setMetaEnabled}
            />

            <Field
              label="Pixel ID"
              placeholder="123456789012345"
            />

            <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
              <ToggleField
                label="PageView"
                description="Send PageView events."
                checked
              />

              <ToggleField
                label="Lead"
                description="Send Lead event on contact form submission."
                checked
              />

              <ToggleField
                label="Contact"
                description="Send Contact event for inquiry or chat actions."
                checked
              />

              <ToggleField
                label="ViewContent"
                description="Track portfolio, story, film and blog detail views."
                checked
              />
            </div>

            <button
              type="button"
              className="border border-black/10 bg-white px-4 py-2.5 text-[10px]"
            >
              Test Meta Pixel
            </button>
          </div>
        </section>

        {/* SEARCH CONSOLE */}
        <section className="border border-black/5 bg-white">
          <SectionHeader
            title="Search Engine Verification"
            description="Verification tokens for search engine webmaster tools."
          />

          <div className="grid gap-5 p-5 md:grid-cols-2">
            <Field
              label="Google Search Console Verification"
              placeholder="google-site-verification token"
            />

            <Field
              label="Bing Webmaster Verification"
              placeholder="Bing verification code"
            />

            <Field
              label="Yandex Verification"
              placeholder="Yandex verification code"
            />

            <Field
              label="Pinterest Verification"
              placeholder="Pinterest verification code"
            />
          </div>
        </section>

        {/* RECAPTCHA */}
        <section className="border border-black/5 bg-white">
          <SectionHeader
            title="Google reCAPTCHA"
            description="Protect Contact and Live Chat forms from spam and automated abuse."
          />

          <div className="space-y-5 p-5">
            <ToggleField
              label="Enable reCAPTCHA"
              description="Protect public forms using Google reCAPTCHA."
              checked={recaptchaEnabled}
              onChange={setRecaptchaEnabled}
            />

            <SelectField
              label="reCAPTCHA Version"
              defaultValue="v3"
              options={[
                { label: "reCAPTCHA v3", value: "v3" },
                { label: "reCAPTCHA v2 Checkbox", value: "v2" },
              ]}
            />

            <div className="grid gap-5 md:grid-cols-2">
              <Field
                label="Site Key"
                placeholder="Public site key"
              />

              <SecretField
                label="Secret Key"
                placeholder="Private secret key"
              />
            </div>

            <Field
              label="Minimum Score"
              defaultValue="0.5"
              placeholder="0.5"
            />

            <div className="grid gap-4 md:grid-cols-2">
              <ToggleField
                label="Protect Contact Form"
                description="Apply spam protection to public Contact form."
                checked
              />

              <ToggleField
                label="Protect Live Chat"
                description="Validate new live-chat sessions."
                checked
              />
            </div>

            <button
              type="button"
              className="border border-black/10 bg-white px-4 py-2.5 text-[10px]"
            >
              Test reCAPTCHA
            </button>
          </div>
        </section>

        {/* GOOGLE MAPS */}
        <section className="border border-black/5 bg-white">
          <SectionHeader
            title="Google Maps"
            description="Use Google Maps or Places services on Contact and location-related sections."
          />

          <div className="space-y-5 p-5">
            <ToggleField
              label="Enable Google Maps"
              description="Enable Google Maps integration."
              checked={mapsEnabled}
              onChange={setMapsEnabled}
            />

            <SecretField
              label="Google Maps API Key"
              placeholder="Google Maps API key"
            />

            <div className="grid gap-5 md:grid-cols-2">
              <Field
                label="Default Latitude"
                placeholder="40.6401"
              />

              <Field
                label="Default Longitude"
                placeholder="22.9444"
              />
            </div>

            <Field
              label="Default Map Address"
              defaultValue="El. Venizelou 23, Thessaloniki"
            />

            <ToggleField
              label="Enable Places Autocomplete"
              description="Use Google Places autocomplete for location fields."
            />

            <button
              type="button"
              className="border border-black/10 bg-white px-4 py-2.5 text-[10px]"
            >
              Test Maps API
            </button>
          </div>
        </section>

        <WhatsAppSettingsEditor />

        {/* SOCIAL */}
        <section className="border border-black/5 bg-white">
          <SectionHeader
            title="Social Integrations"
            description="Social profile and content integration options."
          />

          <div className="space-y-5 p-5">
            <div className="grid gap-5 md:grid-cols-2">
              <Field
                label="Facebook Page URL"
                defaultValue="https://www.facebook.com/arvnick"
              />

              <Field
                label="Instagram Profile URL"
                defaultValue="https://www.instagram.com/arvnick/"
              />
            </div>

            <Field
              label="Instagram Username"
              defaultValue="arvnick"
            />

            <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
              <ToggleField
                label="Instagram Feed"
                description="Allow Instagram feed integration in future sections."
              />

              <ToggleField
                label="Facebook Page Widget"
                description="Allow Facebook page widget integration."
              />

              <ToggleField
                label="Social Share Buttons"
                description="Enable social sharing on blog and content pages."
                checked
              />
            </div>
          </div>
        </section>

        {/* CUSTOM SCRIPTS */}
        <section className="border border-black/5 bg-white">
          <SectionHeader
            title="Custom Scripts"
            description="Advanced custom code injection for trusted tracking or verification scripts."
          />

          <div className="space-y-5 p-5">
            <TextArea
              label="Head Scripts"
              rows={8}
              placeholder="<script>...</script>"
            />

            <TextArea
              label="After Opening Body"
              rows={8}
              placeholder="<noscript>...</noscript>"
            />

            <TextArea
              label="Before Closing Body"
              rows={8}
              placeholder="<script>...</script>"
            />

            <div className="border border-amber-200 bg-amber-50 p-4">
              <p className="text-[11px] font-medium text-amber-900">
                Advanced Setting
              </p>

              <p className="mt-2 text-[10px] leading-5 text-amber-900/60">
                Only trusted scripts should be inserted here. Invalid or
                malicious code could affect website performance, security or
                layout.
              </p>
            </div>
          </div>
        </section>

        {/* COOKIE / CONSENT */}
        <section className="border border-black/5 bg-white">
          <SectionHeader
            title="Tracking Consent"
            description="Prepare analytics and marketing scripts for cookie consent control."
          />

          <div className="grid gap-4 p-5 md:grid-cols-2">
            <ToggleField
              label="Require Analytics Consent"
              description="Do not load analytics until visitor consent is granted."
            />

            <ToggleField
              label="Require Marketing Consent"
              description="Do not load Meta Pixel or marketing scripts before consent."
            />

            <ToggleField
              label="Remember Consent"
              description="Store visitor consent preference."
              checked
            />

            <ToggleField
              label="Allow Essential Scripts"
              description="Always allow scripts required for core website functionality."
              checked
            />
          </div>
        </section>

        {/* SECURITY */}
        <section className="border border-black/5 bg-[#eee8e1] p-5">
          <p className="text-[11px] font-medium text-[#1d1d1b]">
            Integration Security
          </p>

          <p className="mt-2 max-w-4xl text-[11px] leading-5 text-black/45">
            API secrets and private integration credentials are currently UI
            placeholders. During backend integration, sensitive keys will be
            encrypted or stored securely server-side and will never be exposed
            in frontend source code.
          </p>
        </section>
      </div>

      {/* SAVE */}
      <div className="mt-6 flex flex-col justify-between gap-4 border border-black/5 bg-white p-5 sm:flex-row sm:items-center">
        <div>
          <p className="text-[12px] font-medium text-[#1d1d1b]">
            Integration Configuration
          </p>

          <p className="mt-1 text-[10px] text-black/40">
            Save tracking, API and third-party integration preferences.
          </p>
        </div>

        <button
          type="button"
          className="bg-[#1d1d1b] px-6 py-3 text-[11px] font-medium text-white"
        >
          Save Integrations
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

function Field({
  label,
  defaultValue,
  placeholder,
}: {
  label: string;
  defaultValue?: string;
  placeholder?: string;
}) {
  return (
    <div>
      <label className="mb-2 block text-[11px] font-medium text-[#1d1d1b]">
        {label}
      </label>

      <input
        type="text"
        defaultValue={defaultValue}
        placeholder={placeholder}
        className="w-full border border-black/10 bg-white px-4 py-3 text-[12px] outline-none focus:border-black/30"
      />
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
          onClick={() => setShow((current) => !current)}
          className="border border-l-0 border-black/10 bg-[#f8f6f3] px-4 text-[10px]"
        >
          {show ? "Hide" : "Show"}
        </button>
      </div>
    </div>
  );
}

function TextArea({
  label,
  defaultValue,
  placeholder,
  rows = 4,
}: {
  label: string;
  defaultValue?: string;
  placeholder?: string;
  rows?: number;
}) {
  return (
    <div>
      <label className="mb-2 block text-[11px] font-medium text-[#1d1d1b]">
        {label}
      </label>

      <textarea
        rows={rows}
        defaultValue={defaultValue}
        placeholder={placeholder}
        className="w-full resize-y border border-black/10 bg-white px-4 py-3 text-[12px] leading-6 outline-none focus:border-black/30"
      />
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
        className="w-full border border-black/10 bg-white px-4 py-3 text-[12px] outline-none"
      >
        {options.map((option) => (
          <option
            key={option.value}
            value={option.value}
          >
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
  checked = false,
  onChange,
}: {
  label: string;
  description: string;
  checked?: boolean;
  onChange?: (checked: boolean) => void;
}) {
  const [internalChecked, setInternalChecked] = useState(checked);

  const active = onChange ? checked : internalChecked;

  const changeValue = (value: boolean) => {
    if (onChange) {
      onChange(value);
    } else {
      setInternalChecked(value);
    }
  };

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
        checked={active}
        onChange={(event) =>
          changeValue(event.target.checked)
        }
        className="mt-1"
      />
    </label>
  );
}