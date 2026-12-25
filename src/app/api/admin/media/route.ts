import { NextResponse } from "next/server";
import { getCurrentAdmin } from "@/lib/admin-auth";
import prisma from "@/lib/prisma";
import type { Prisma } from "@/generated/prisma/client";
import { storageSettings } from "@/lib/storage";

export const runtime = "nodejs";
export async function GET(request: Request) {
  if (!(await getCurrentAdmin())) return NextResponse.json({ message: "Unauthorized." }, { status: 401 });
  try {
    const params = new URL(request.url).searchParams;
    const page = Math.max(1, Math.min(10000, Number(params.get("page")) || 1)) | 0;
    const search = (params.get("search") ?? "").trim().slice(0, 200);
    const type = params.get("type"), provider = params.get("provider");
    const where: Prisma.MediaWhereInput = {
      ...(search ? { OR: [{ filename: { contains: search, mode: "insensitive" } }, { originalName: { contains: search, mode: "insensitive" } }, { altText: { contains: search, mode: "insensitive" } }] } : {}),
      ...(type === "IMAGE" || type === "VIDEO" || type === "OTHER" ? { mediaType: type } : {}),
      ...(provider === "LOCAL" || provider === "S3" || provider === "R2" ? { storageProvider: provider } : {}),
    };
    const [items, total, allCount, imageCount, videoCount, settings] = await Promise.all([
      prisma.media.findMany({ where, orderBy: [{ createdAt: "desc" }, { id: "desc" }], skip: (page - 1) * 24, take: 24,
        select: { id: true, filename: true, originalName: true, url: true, mediaType: true, storageProvider: true, mimeType: true, fileSize: true, width: true, height: true, altText: true, caption: true, createdAt: true } }),
      prisma.media.count({ where }),
      prisma.media.count(), prisma.media.count({ where: { mediaType: "IMAGE" } }), prisma.media.count({ where: { mediaType: "VIDEO" } }),
      storageSettings(),
    ]);
    return NextResponse.json({ items, total, page, pageSize: 24, summary: { total: allCount, images: imageCount, videos: videoCount, activeProvider: settings?.activeProvider ?? "LOCAL" } }, { headers: { "Cache-Control": "no-store" } });
  } catch { return NextResponse.json({ message: "Media could not be loaded." }, { status: 500 }); }
}
export async function PATCH(request: Request) {
  if (!(await getCurrentAdmin())) return NextResponse.json({ message: "Unauthorized." }, { status: 401 });
  try {
    const body = await request.json();
    if (typeof body.id !== "string" || typeof body.altText !== "string" || typeof body.caption !== "string" || body.altText.length > 1000 || body.caption.length > 5000) return NextResponse.json({ message: "Invalid media metadata." }, { status: 400 });
    await prisma.media.update({ where: { id: body.id }, data: { altText: body.altText, caption: body.caption } });
    return NextResponse.json({ success: true });
  } catch { return NextResponse.json({ message: "Media metadata could not be saved." }, { status: 400 }); }
}
