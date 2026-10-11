import { randomUUID } from "node:crypto";
import { Storage, type File } from "@google-cloud/storage";

const sidecarEndpoint = "http://127.0.0.1:1106";
const storage = new Storage({
  credentials: {
    audience: "replit",
    subject_token_type: "access_token",
    token_url: `${sidecarEndpoint}/token`,
    type: "external_account",
    credential_source: {
      url: `${sidecarEndpoint}/credential`,
      format: { type: "json", subject_token_field_name: "access_token" },
    },
    universe_domain: "googleapis.com",
  },
  projectId: "",
});

function getPrivateObjectDir(): string {
  const objectDir = process.env.PRIVATE_OBJECT_DIR;
  if (!objectDir) throw new Error("PRIVATE_OBJECT_DIR is not configured.");
  return objectDir.replace(/\/+$/, "");
}

function parsePrivatePath(fullPath: string): { bucketName: string; objectName: string } {
  const [bucketName, ...objectParts] = fullPath.replace(/^\/+/, "").split("/");
  if (!bucketName || !objectParts.length) throw new Error("Invalid private object path.");
  return { bucketName, objectName: objectParts.join("/") };
}

export async function createNoteUploadUrl(): Promise<{ uploadURL: string; objectPath: string }> {
  const privateDir = getPrivateObjectDir();
  const fullPath = `${privateDir}/uploads/${randomUUID()}`;
  const { bucketName, objectName } = parsePrivatePath(fullPath);
  const response = await fetch(`${sidecarEndpoint}/object-storage/signed-object-url`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      bucket_name: bucketName,
      object_name: objectName,
      method: "PUT",
      expires_at: new Date(Date.now() + 15 * 60 * 1000).toISOString(),
    }),
    signal: AbortSignal.timeout(30_000),
  });
  if (!response.ok) throw new Error(`Could not create upload URL (${response.status}).`);
  const payload = await response.json() as { signed_url?: string };
  if (!payload.signed_url) throw new Error("The storage service did not return an upload URL.");
  const objectPath = `/objects/${fullPath.slice(privateDir.length).replace(/^\/+/, "")}`;
  return { uploadURL: payload.signed_url, objectPath };
}

export async function getNoteObjectFile(objectPath: string): Promise<File> {
  if (!objectPath.startsWith("/objects/")) throw new Error("Invalid object path.");
  const fullPath = `${getPrivateObjectDir()}/${objectPath.slice("/objects/".length)}`;
  const { bucketName, objectName } = parsePrivatePath(fullPath);
  const file = storage.bucket(bucketName).file(objectName);
  const [exists] = await file.exists();
  if (!exists) throw new Error("Attachment file not found.");
  return file;
}

export async function deleteNoteObject(objectPath: string): Promise<void> {
  const file = await getNoteObjectFile(objectPath);
  await file.delete({ ignoreNotFound: true });
}
