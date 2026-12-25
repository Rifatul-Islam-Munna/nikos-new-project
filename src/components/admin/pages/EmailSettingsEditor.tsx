"use client";

import { createContext, useContext, useState } from "react";
import { saveEmailSettings, testEmailSettings, testSmtpConnection } from "@/app/admin/(protected)/settings/email/actions";
import { type EmailFields, type EmailEditorData } from "@/lib/email-settings-fields";
const fieldKeys:Record<string,keyof EmailFields>={"SMTP Host":"smtpHost","SMTP Port":"smtpPort","Encryption":"smtpEncryption","Authentication":"smtpAuthentication","SMTP Username":"smtpUsername","From Name":"fromName","From Email":"fromEmail","Reply-To Name":"replyToName","Reply-To Email":"replyToEmail","Notification Email":"notificationEmail","Email Subject":"adminSubject","Admin Notification Template":"adminTemplate"};
const EmailContext=createContext<{fields:EmailFields;set:(key:keyof EmailFields,value:string|boolean)=>void;recipient:string;setRecipient:(value:string)=>void}|null>(null);
function useField(label:string){const context=useContext(EmailContext)!;const key=fieldKeys[label];return {id:key||"test-recipient",value:label==="Test Email Address"?context.recipient:key==="smtpAuthentication"?(context.fields.smtpAuthentication?"yes":"no"):String(context.fields[key]),onChange:(event:React.ChangeEvent<HTMLInputElement|HTMLTextAreaElement|HTMLSelectElement>)=>label==="Test Email Address"?context.setRecipient(event.target.value):context.set(key,key==="smtpAuthentication"?event.target.value==="yes":event.target.value)};}


export default function EmailSettingsEditor({initial}:{initial:EmailEditorData}) {
  const [fields,setFields]=useState(initial.fields);
  const [password,setPassword]=useState("");
  const [showPassword,setShowPassword]=useState(false);
  const [passwordStored,setPasswordStored]=useState(initial.passwordStored);
  const [recipient,setRecipient]=useState(initial.fields.notificationEmail || initial.fields.fromEmail);
  const [message,setMessage]=useState("");
  const [pending,setPending]=useState(false);
  const set=(key:keyof EmailFields,value:string|boolean)=>setFields(current=>({...current,[key]:value}));
  async function run(kind:"save"|"connection"|"send") {
    setPending(true);setMessage("");
    try {const result=kind==="save"?await saveEmailSettings(fields,password):kind==="connection"?await testSmtpConnection():await testEmailSettings(recipient);setMessage(result.message);if(kind==="save"&&result.success){if(password)setPasswordStored(true);setPassword("");setShowPassword(false);}}
    catch {setMessage("The email action could not be completed.");} finally {setPending(false);}
  }
  return (
    <EmailContext.Provider value={{fields,set,recipient,setRecipient}}><div className="pb-20">
      {message && <p role="status" className="mb-4 text-sm">{message}</p>}
      {/* HEADER */}
      <div className="mb-8 flex flex-col justify-between gap-5 lg:flex-row lg:items-end">
        <div>
          <p className="text-[11px] uppercase tracking-[0.18em] text-black/40">
            Settings
          </p>

          <h1 className="mt-2 text-[32px] font-medium tracking-[-0.03em] text-[#1d1d1b]">
            Email Settings
          </h1>

          <p className="mt-2 max-w-3xl text-[13px] leading-6 text-black/45">
            Configure SMTP delivery, contact inquiry notifications and website email sender information.
          </p>
        </div>

        <button
          type="button" disabled={pending} onClick={()=>run("save")}
          className="bg-[#1d1d1b] px-5 py-2.5 text-[11px] font-medium text-white"
        >
          Save Settings
        </button>
      </div>

      <div className="space-y-6">
        {/* SMTP */}
        <section className="border border-black/5 bg-white">
          <SectionHeader
            title="SMTP Configuration"
            description="Configure the mail server used by the website."
          />

          <div className="space-y-5 p-5">
            <ToggleField
              label="Enable SMTP"
              description="Use SMTP for contact forms, system emails and notifications."
              checked={fields.smtpEnabled}
              onChange={value=>set("smtpEnabled",value)}
            />

            <div className="grid gap-5 md:grid-cols-2">
              <Field
                label="SMTP Host"
                placeholder="smtp.example.com"
              />

              <Field
                label="SMTP Port"
                placeholder="587"
              />
            </div>

            <div className="grid gap-5 md:grid-cols-2">
              <SelectField
                label="Encryption"
                options={[
                  { label: "TLS", value: "tls" },
                  { label: "SSL", value: "ssl" },
                  { label: "None", value: "none" },
                ]}
              />

              <SelectField
                label="Authentication"
                options={[
                  { label: "Yes", value: "yes" },
                  { label: "No", value: "no" },
                ]}
              />
            </div>

            <Field
              label="SMTP Username"
              placeholder="mail@example.com"
            />

            <div>
              <label htmlFor="smtp-password" className="mb-2 block text-[11px] font-medium text-[#1d1d1b]">
                SMTP Password
              </label>

              <div className="flex">
                <input
                  type={showPassword ? "text" : "password"}
                  id="smtp-password" value={password} onChange={event=>setPassword(event.target.value)} autoComplete="new-password" placeholder={passwordStored?"Stored password retained when blank":"Enter a new SMTP password"}
                  className="min-w-0 flex-1 border border-black/10 bg-white px-4 py-3 text-[12px] outline-none focus:border-black/30"
                />

                <button
                  type="button"
                  onClick={() => setShowPassword((current) => !current)}
                  className="border border-l-0 border-black/10 bg-[#f8f6f3] px-4 text-[10px]"
                >
                  {showPassword ? "Hide" : "Show"}
                </button>
              </div>

              <p className="mt-2 text-[9px] leading-4 text-black/30">
                {initial.encryptionReady ? "New passwords are encrypted server-side. Leave blank to preserve the stored password." : "Server encryption key is not configured. Configure SMTP_ENCRYPTION_KEY before entering a password."}
              </p>
            </div>

            <div className="border border-black/5 bg-[#f8f6f3] p-4">
              <p className="text-[11px] font-medium text-[#1d1d1b]">
                Connection Test
              </p>

              <p className="mt-1 text-[10px] leading-5 text-black/40">
                Check whether the SMTP credentials can connect successfully.
              </p>

              <button
                type="button" disabled={pending} onClick={()=>run("connection")}
                className="mt-4 border border-black/10 bg-white px-4 py-2.5 text-[10px]"
              >
                Test SMTP Connection
              </button>
            </div>
          </div>
        </section>

        {/* SENDER */}
        <section className="border border-black/5 bg-white">
          <SectionHeader
            title="Sender Information"
            description="Default sender identity for website emails."
          />

          <div className="grid gap-5 p-5 md:grid-cols-2">
            <Field
              label="From Name"
            />

            <Field
              label="From Email"
              placeholder="info@example.com"
            />

            <Field
              label="Reply-To Name"
            />

            <Field
              label="Reply-To Email"
            />
          </div>
        </section>

        {/* ADMIN NOTIFICATION */}
        <section className="border border-black/5 bg-white">
          <SectionHeader
            title="Contact Inquiry Notifications"
            description="Notify the site owner whenever a visitor submits the Contact form."
          />

          <div className="space-y-5 p-5">
            <ToggleField
              label="Enable Admin Notifications"
              description="Send an email whenever a new inquiry is submitted."
              checked={fields.adminNotificationsEnabled}
              onChange={value=>set("adminNotificationsEnabled",value)}
            />

            <Field
              label="Notification Email"
              placeholder="admin@example.com"
            />

            <Field
              label="Email Subject"
            />

            <TemplateHelp />

            <TextArea
              label="Admin Notification Template"
              rows={12}
            />
          </div>
        </section>

        {/* TEST EMAIL */}
        <section className="border border-black/5 bg-white">
          <SectionHeader
            title="Send Test Email"
            description="Send one test message using the saved SMTP configuration. Save changes first."
          />

          <div className="p-5">
            <div className="grid gap-5 lg:grid-cols-[1fr_auto] lg:items-end">
              <Field
                label="Test Email Address"
                placeholder="you@example.com"
              />

              <button
                type="button" disabled={pending} onClick={()=>run("send")}
                className="h-[45px] bg-[#1d1d1b] px-6 text-[11px] font-medium text-white"
              >
                Send Test Email
              </button>
            </div>
          </div>
        </section>

        {/* SECURITY */}
        <section className="border border-black/5 bg-[#eee8e1] p-5">
          <p className="text-[11px] font-medium text-[#1d1d1b]">
            Credential Security
          </p>

          <p className="mt-2 max-w-4xl text-[11px] leading-5 text-black/45">
            Stored SMTP passwords are never returned to this editor. New passwords use AES-256-GCM with a separate server encryption key. Blank passwords preserve the stored value. Test messages use saved settings; inquiry auto-replies and chat emails are outside this phase.
          </p>
        </section>
      </div>

      {/* BOTTOM SAVE */}
      <div className="mt-6 flex flex-col justify-between gap-4 border border-black/5 bg-white p-5 sm:flex-row sm:items-center">
        <div>
          <p className="text-[12px] font-medium text-[#1d1d1b]">
            Email Configuration
          </p>

          <p className="mt-1 text-[10px] text-black/40">
            Save SMTP and notification preferences.
          </p>
        </div>

        <button
          type="button" disabled={pending} onClick={()=>run("save")}
          className="bg-[#1d1d1b] px-6 py-3 text-[11px] font-medium text-white"
        >
          Save Email Settings
        </button>
      </div>
    </div></EmailContext.Provider>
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
  placeholder,
}: {
  label: string;
  placeholder?: string;
}) {
  const binding=useField(label);
  return (
    <div>
      <label htmlFor={binding.id} className="mb-2 block text-[11px] font-medium text-[#1d1d1b]">
        {label}
      </label>

      <input
        type="text"
        {...binding}
        placeholder={placeholder}
        className="w-full border border-black/10 bg-white px-4 py-3 text-[12px] outline-none focus:border-black/30"
      />
    </div>
  );
}

function TextArea({
  label,
  rows = 4,
}: {
  label: string;
  rows?: number;
}) {
  const binding=useField(label);
  return (
    <div>
      <label htmlFor={binding.id} className="mb-2 block text-[11px] font-medium text-[#1d1d1b]">
        {label}
      </label>

      <textarea
        rows={rows}
        {...binding}
        className="w-full resize-y border border-black/10 bg-white px-4 py-3 text-[12px] leading-6 outline-none focus:border-black/30"
      />
    </div>
  );
}

function SelectField({
  label,
  options,
}: {
  label: string;
  options: Array<{
    label: string;
    value: string;
  }>;
}) {
  const binding=useField(label);
  return (
    <div>
      <label htmlFor={binding.id} className="mb-2 block text-[11px] font-medium text-[#1d1d1b]">
        {label}
      </label>

      <select
        {...binding}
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

  const handleChange = (value: boolean) => {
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
          handleChange(event.target.checked)
        }
        className="mt-1"
      />
    </label>
  );
}

function TemplateHelp() {
  return (
    <div className="border border-black/5 bg-[#f8f6f3] p-4">
      <p className="text-[10px] font-medium text-[#1d1d1b]">
        Available Template Variables
      </p>

      <div className="mt-3 flex flex-wrap gap-2">
        {[
          "{{name}}",
          "{{email}}",
          "{{phone}}",
          "{{event_type}}",
          "{{event_date}}",
          "{{location}}",
          "{{message}}",
          "{{submitted_at}}",
        ].map((item) => (
          <code
            key={item}
            className="border border-black/5 bg-white px-2 py-1 text-[9px] text-black/50"
          >
            {item}
          </code>
        ))}
      </div>
    </div>
  );
}