"use server";
import prisma from "@/lib/prisma";
import { getCurrentAdmin } from "@/lib/admin-auth";
import { revalidatePath } from "next/cache";
import { emailFieldDefaults, validateEmailFields, type EmailFields } from "@/lib/email-settings-fields";
import { encryptEmailPassword } from "@/lib/email-password";
import { sendTestEmail, verifySmtpConnection } from "@/lib/email";

export async function saveEmailSettings(fields:EmailFields,password:string) {
  if(!(await getCurrentAdmin()))return {success:false,message:"Unauthorized."};
  if(typeof password!=="string" || password.length>4096 || /[\r\n\0]/.test(password)) return {success:false,message:"Invalid password input."};
  try {
    const current=await prisma.emailSetting.findUnique({where:{id:"email"},select:{smtpPasswordEncrypted:true}});
    const error=validateEmailFields(fields,!!password || !!current?.smtpPasswordEncrypted);
    if(error)return {success:false,message:error};
    let encrypted:string|undefined;
    if(password) {try {encrypted=encryptEmailPassword(password);}catch{return {success:false,message:"Configure the server SMTP encryption key before replacing the password."};}}
    const {smtpPort,...rest}=Object.fromEntries(Object.keys(emailFieldDefaults).map(key=>[key,fields[key as keyof EmailFields]])) as EmailFields;
    const data={...rest,smtpPort:Number(smtpPort),...(encrypted ? {smtpPasswordEncrypted:encrypted}:{})};
    await prisma.emailSetting.upsert({where:{id:"email"},update:data,create:{id:"email",...data}});
    revalidatePath("/admin/settings/email");
    return {success:true,message:"Email settings saved successfully."};
  }catch{return {success:false,message:"Could not save email settings."};}
}
export async function testEmailSettings(recipient:string) {
  if(!(await getCurrentAdmin()))return {success:false,message:"Unauthorized."};
  return sendTestEmail(recipient);
}
export async function testSmtpConnection() {
  if(!(await getCurrentAdmin()))return {success:false,message:"Unauthorized."};
  return verifySmtpConnection();
}
