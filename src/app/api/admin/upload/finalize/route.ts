import { getCurrentAdmin } from "@/lib/admin-auth";
import { finalizeR2Upload, uploadJson } from "@/lib/storage/r2-upload";
import { StorageValidationError } from "@/lib/storage/validation";

export const runtime = "nodejs";

export async function POST(request: Request) {
  try {
    const admin = await getCurrentAdmin();
    if (!admin) return Response.json({ success: false, message: "Unauthorized." }, { status: 401 });
    const { ticket } = await uploadJson(request);
    return Response.json({ success: true, ...await finalizeR2Upload(admin.id, ticket) });
  } catch (error) {
    const invalid = error instanceof StorageValidationError;
    return Response.json({
      success: false,
      message: invalid ? error.message : "Unable to verify or save the uploaded image. Retry finalization.",
    }, { status: invalid ? 400 : 503 });
  }
}
