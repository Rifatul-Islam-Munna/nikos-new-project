import { NextResponse } from "next/server";
import { getCurrentAdmin } from "@/lib/admin-auth";
import { storageSettings, uploadImage } from "@/lib/storage";
import { issueR2Upload } from "@/lib/storage/r2-upload";
import { StorageValidationError } from "@/lib/storage/validation";

export const runtime = "nodejs";
export async function POST(request: Request) {
  try {
    const admin = await getCurrentAdmin();
    if (!admin) return NextResponse.json({ success: false, message: "Unauthorized." }, { status: 401 });
    const settings = await storageSettings();
    if (request.headers.get("content-type")?.split(";")[0] === "application/json") {
      const ticket = settings?.activeProvider === "R2" ? await issueR2Upload(admin.id, settings, request) : null;
      return NextResponse.json({ success: true, mode: ticket ? "R2" : "server", ...ticket }, { headers: { "Cache-Control": "no-store" } });
    }
    if (settings?.activeProvider === "R2") {
      return NextResponse.json({ success: false, message: "Storage changed to R2. Retry the upload to use the direct upload flow." }, { status: 409 });
    }
    const length = request.headers.get("content-length");
    if (length && Number(length) > 101 * 1024 * 1024) return NextResponse.json({ success: false, message: "Upload is too large." }, { status: 413 });
    if (!request.body) throw new StorageValidationError("No file uploaded.");
    const reader = request.body.getReader();
    const chunks: Uint8Array<ArrayBuffer>[] = [];
    let received = 0;
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      received += value.byteLength;
      if (received > 101 * 1024 * 1024) {
        await reader.cancel();
        return NextResponse.json({ success: false, message: "Upload is too large." }, { status: 413 });
      }
      chunks.push(new Uint8Array(value));
    }
    const data = await new Response(new Blob(chunks), { headers: { "Content-Type": request.headers.get("content-type") ?? "" } }).formData();
    const file = data.get("file");
    if (!(file instanceof File)) throw new StorageValidationError("No file uploaded.");
    const media = await uploadImage(file, String(data.get("folder") ?? "general"), settings);
    return NextResponse.json({ success: true, url: media.url, mediaId: media.id });
  } catch (error) {
    return NextResponse.json({ success: false, message: error instanceof StorageValidationError ? error.message : "Image upload failed. Check Storage Settings and try again." }, { status: error instanceof StorageValidationError ? 400 : 500 });
  }
}
