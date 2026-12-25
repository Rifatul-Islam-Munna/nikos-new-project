"use server";
import prisma from "@/lib/prisma";
import { getCurrentAdmin } from "@/lib/admin-auth";
import { revalidatePath } from "next/cache";
import { globalSeoFields, seoUrl, type GlobalSeoFields } from "@/lib/global-seo-fields";

export async function saveGlobalSeo(data: GlobalSeoFields) {
  if (!(await getCurrentAdmin())) return {success:false,message:"Unauthorized."};
  if (!data || Object.entries(globalSeoFields).some(([key,value]) => typeof data[key as keyof GlobalSeoFields] !== typeof value || (typeof value === "string" && String(data[key as keyof GlobalSeoFields]).length > 10000))) return {success:false,message:"Invalid SEO fields."};
  if (data.canonicalDomain) {
    const url = seoUrl(data.canonicalDomain);
    if (!url || !data.canonicalDomain.startsWith("https://")) return {success:false,message:"Use a valid HTTPS canonical domain."};
    const parsed = new URL(url);
    if (parsed.search || parsed.pathname !== "/" || data.canonicalDomain.includes("#")) return {success:false,message:"Canonical domain must be an HTTPS origin without a path, query or fragment."};
  }
  if (data.defaultOgImageUrl && !seoUrl(data.defaultOgImageUrl,undefined,true)) return {success:false,message:"Use a local image path or valid http(s) image URL."};
  if (!["summary","summary_large_image"].includes(data.twitterCard)) return {success:false,message:"Invalid Twitter card."};
  if (data.titleTemplate && (data.titleTemplate.match(/%s/g)?.length !== 1 || data.titleTemplate.length > 300)) return {success:false,message:"Title template must contain exactly one %s."};
  if ([data.twitterSite,data.twitterCreator].some(value => value && !/^@[A-Za-z0-9_]{1,15}$/.test(value))) return {success:false,message:"Use a valid @Twitter handle."};
  const fields = Object.fromEntries(Object.keys(globalSeoFields).map(key=>[key,data[key as keyof GlobalSeoFields]])) as GlobalSeoFields;
  await prisma.globalSeoSetting.upsert({where:{id:"global"},update:fields,create:{id:"global",...fields}});
  revalidatePath("/","layout"); revalidatePath("/admin/settings/seo");
  return {success:true,message:"SEO settings saved successfully."};
}
