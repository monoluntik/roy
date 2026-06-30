import { put } from "@vercel/blob";

export async function uploadFile(file: File, pathPrefix: string): Promise<string> {
  const ext = file.name.split(".").pop() || "bin";
  const pathname = `${pathPrefix}/${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`;

  const blob = await put(pathname, file, { access: "public" });
  return blob.url;
}
