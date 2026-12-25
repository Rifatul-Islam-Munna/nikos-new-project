import "server-only";
import nodemailer, { type SendMailOptions } from "nodemailer";
import prisma from "@/lib/prisma";
import { decryptEmailPassword, emailEncryptionReady } from "@/lib/email-password";
import { emailFieldDefaults, validEmail, validateEmailFields, type EmailFields, type EmailEditorData } from "@/lib/email-settings-fields";
import type { Inquiry } from "@/generated/prisma/client";

function normalizeFields(row:Record<string,unknown>|null):EmailFields {
  return Object.fromEntries(Object.entries(emailFieldDefaults).map(([key,fallback])=>[key,key==="smtpPort" ? String(row?.smtpPort ?? fallback) : typeof row?.[key]===typeof fallback ? row?.[key] : fallback])) as EmailFields;
}
export async function getEmailEditorData():Promise<EmailEditorData> {
  const row=await prisma.emailSetting.findUnique({where:{id:"email"}});
  return {fields:normalizeFields(row),passwordStored:!!row?.smtpPasswordEncrypted,encryptionReady:emailEncryptionReady()};
}
type MailResult = {success:boolean;message:string;skipped?:boolean};
const safeError=(error:unknown):MailResult=>({success:false,message:(error as {code?:string})?.code==="EAUTH" ? "SMTP authentication failed." : "SMTP delivery failed. Check the saved configuration and server connectivity."});
const headerText=(value:string)=>value.replace(/[\r\n\0]/g," ").slice(0,500);

async function savedTransport(notification=false) {
  const row=await prisma.emailSetting.findUnique({where:{id:"email"}});
  if (!row?.smtpEnabled || (notification && !row.adminNotificationsEnabled)) return null;
  const fields=normalizeFields(row);
  const validation=validateEmailFields(fields,!!row.smtpPasswordEncrypted);
  if(validation) throw new Error("Invalid SMTP configuration.");
  const transporter=nodemailer.createTransport({host:fields.smtpHost,port:Number(fields.smtpPort),
    secure:fields.smtpEncryption==="ssl",requireTLS:fields.smtpEncryption==="tls",ignoreTLS:fields.smtpEncryption==="none",
    ...(fields.smtpAuthentication ? {auth:{user:fields.smtpUsername,pass:decryptEmailPassword(row.smtpPasswordEncrypted!)}}:{}),
    connectionTimeout:10000,greetingTimeout:10000,socketTimeout:15000,dnsTimeout:10000,
    logger:false,debug:false,disableFileAccess:true,disableUrlAccess:true,
  });
  return {fields,transporter};
}
async function deliver(createMessage:(fields:EmailFields)=>SendMailOptions,notification=false):Promise<MailResult> {
  try {
    const saved=await savedTransport(notification);
    if(!saved) return {success:false,skipped:true,message:"SMTP or inquiry notifications are disabled."};
    const {fields,transporter}=saved;
    try {
      const result=await transporter.sendMail({from:{name:fields.fromName,address:fields.fromEmail},
        ...(fields.replyToEmail ? {replyTo:{name:fields.replyToName,address:fields.replyToEmail}}:{}),
        ...createMessage(fields),disableFileAccess:true,disableUrlAccess:true});
      if (!result.accepted?.length || result.rejected?.length) return {success:false,message:"SMTP did not accept the recipient."};
      return {success:true,message:"Email accepted by the SMTP server."};
    } finally {transporter.close();}
  } catch(error) {return safeError(error);}
}
export async function sendTestEmail(recipient:string):Promise<MailResult> {
  if(typeof recipient!=="string" || !validEmail(recipient)) return {success:false,message:"Enter a valid test recipient."};
  return deliver(()=>({to:recipient,subject:"TEST - Nikos Photography SMTP verification",text:"This is a clearly identified SMTP test email from the website Email Settings. No customer inquiry was created."}));
}
export async function verifySmtpConnection():Promise<MailResult> {
  try {
    const saved=await savedTransport();
    if(!saved) return {success:false,skipped:true,message:"SMTP is disabled."};
    try {await saved.transporter.verify();return {success:true,message:"SMTP connection and authentication verified. No email was sent."};}
    finally {saved.transporter.close();}
  } catch(error) {return safeError(error);}
}
export async function notifyContactInquiry(inquiry:Inquiry):Promise<MailResult> {
  if(!validEmail(inquiry.email)) return {success:false,message:"Invalid inquiry reply address."};
  const values:Record<string,string>={name:inquiry.name,email:inquiry.email,phone:inquiry.phone||"—",event_type:inquiry.eventType||"—",event_date:inquiry.eventDate?.toISOString().slice(0,10)||"—",location:inquiry.location||"—",message:inquiry.message,submitted_at:inquiry.submittedAt.toISOString()};
  const render=(template:string)=>template.replace(/\{\{(\w+)\}\}/g,(token,key)=>values[key]??token);
  return deliver(fields=>({to:fields.notificationEmail,replyTo:{name:headerText(inquiry.name),address:inquiry.email},
    subject:headerText(render(fields.adminSubject || emailFieldDefaults.adminSubject)),
    text:render(fields.adminTemplate || emailFieldDefaults.adminTemplate),
  }),true);
}
