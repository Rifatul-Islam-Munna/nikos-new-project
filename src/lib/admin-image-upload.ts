type UploadResult = { success?: boolean; mode?: "server" | "R2"; url?: string; ticket?: string; uploadUrl?: string; message?: string };

async function appUpload(path: string, body: FormData | Record<string, unknown>) {
  const json = !(body instanceof FormData);
  const response = await fetch(path, {
    method: "POST",
    ...(json ? { headers: { "Content-Type": "application/json" } } : {}),
    body: json ? JSON.stringify(body) : body,
  });
  const result = await response.json().catch(() => null) as UploadResult | null;
  if (!response.ok || !result?.success) throw new Error(result?.message || "Image upload failed.");
  return result;
}

export async function uploadAdminImage(file: File, folder: string): Promise<string> {
  const path = "/api/admin/upload";
  const start = await appUpload(path, { name: file.name, mimeType: file.type, size: file.size, folder });
  let result: UploadResult;
  if (start.mode === "server") {
    const form = new FormData();
    form.append("file", file);
    form.append("folder", folder);
    result = await appUpload(path, form);
  } else if (start.mode === "R2" && start.uploadUrl && start.ticket) {
    try {
      const response = await fetch(start.uploadUrl, {
        method: "PUT", credentials: "omit", redirect: "error",
        headers: { "Content-Type": file.type, "If-None-Match": "*" }, body: file,
      });
      if (!response.ok) throw new Error();
    } catch {
      throw new Error("Direct image upload failed. Check the R2 bucket settings and try again.");
    }
    const finalize = () => appUpload(path + "/finalize", { ticket: start.ticket });
    try {
      result = await finalize();
    } catch {
      // Reuse the same ticket rather than upload a second object.
      result = await finalize();
    }
  } else {
    throw new Error("Image upload could not be started.");
  }
  if (!result.url) throw new Error("Uploaded image URL was not returned.");
  return result.url;
}
