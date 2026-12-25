export const emailFieldDefaults = {
  smtpEnabled:false, smtpHost:"", smtpPort:"587", smtpEncryption:"tls", smtpAuthentication:true,
  smtpUsername:"", fromName:"Nikos Arvanitidis Photography", fromEmail:"", replyToName:"", replyToEmail:"",
  adminNotificationsEnabled:true, notificationEmail:"", adminSubject:"New Website Inquiry - {{name}}",
  adminTemplate:"You have received a new inquiry from the website.\n\nName: {{name}}\nEmail: {{email}}\nPhone: {{phone}}\nEvent Type: {{event_type}}\nEvent Date: {{event_date}}\nLocation: {{location}}\n\nMessage:\n{{message}}\n\nSubmitted:\n{{submitted_at}}",
};
export type EmailFields = typeof emailFieldDefaults;
export type EmailEditorData = {fields:EmailFields;passwordStored:boolean;encryptionReady:boolean};
export function validEmail(value: string) {
  return value.length <= 254 && /^[A-Za-z0-9.!#$%&'*+/=?^_`{|}~-]+@[A-Za-z0-9](?:[A-Za-z0-9.-]*[A-Za-z0-9])?\.[A-Za-z]{2,}$/.test(value) && !/[\r\n\0]/.test(value);
}
export function validateEmailFields(value: EmailFields, passwordAvailable: boolean): string | null {
  if (!value || Object.entries(emailFieldDefaults).some(([key,fallback])=>typeof value[key as keyof EmailFields]!==typeof fallback || (typeof fallback==="string" && (String(value[key as keyof EmailFields]).length>20000 || String(value[key as keyof EmailFields]).includes("\0"))))) return "Invalid email settings.";
  if (!/^\d+$/.test(value.smtpPort) || Number(value.smtpPort)<1 || Number(value.smtpPort)>65535) return "Enter an SMTP port between 1 and 65535.";
  if (!["tls","ssl","none"].includes(value.smtpEncryption)) return "Choose a supported SMTP encryption mode.";
  if (value.smtpHost && (!/^[a-z\d.-]+$/i.test(value.smtpHost) || value.smtpHost.length>253)) return "Enter a valid SMTP hostname or IPv4 address.";
  for (const email of [value.fromEmail,value.replyToEmail,value.notificationEmail]) if (email && !validEmail(email)) return "Enter valid sender, reply-to and notification email addresses.";
  if ([value.fromName,value.replyToName,value.smtpUsername,value.adminSubject].some(text=>/[\r\n]/.test(text) || text.length>500)) return "Names, username and subject must be single-line values under 500 characters.";
  if (value.smtpEnabled && (!value.smtpHost || !validEmail(value.fromEmail))) return "SMTP requires a host and valid From Email.";
  if (value.smtpEnabled && value.smtpAuthentication && (!value.smtpUsername || !passwordAvailable)) return "SMTP authentication requires a username and stored or new password.";
  if (value.smtpAuthentication && value.smtpEncryption==="none") return "Use TLS or SSL when sending SMTP credentials.";
  if (value.smtpEnabled && value.adminNotificationsEnabled && !validEmail(value.notificationEmail)) return "Enter a notification email before enabling notifications.";
  return null;
}
