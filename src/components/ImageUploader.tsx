"use client";

import { useState } from "react";
import { getAdminToken } from "@/lib/adminToken";

type Props = {
  value: string;
  onChange: (url: string) => void;
};

export default function ImageUploader({ value, onChange }: Props) {
  const [file, setFile] = useState<File | null>(null);
  const [status, setStatus] = useState("");
  const [uploading, setUploading] = useState(false);

  async function upload() {
    const token = getAdminToken();
    if (!token) {
      setStatus("Admin token missing. Save it in sidebar first.");
      return;
    }
    if (!file) {
      setStatus("Pick an image first.");
      return;
    }

    setUploading(true);
    setStatus("Uploading...");

    const fd = new FormData();
    fd.append("file", file);

    const res = await fetch("/api/admin/upload", {
      method: "POST",
      headers: {
        "x-admin-token": token,
      },
      body: fd,
    });

    const text = await res.text();
    if (!res.ok) {
      setUploading(false);
      setStatus(`Upload failed ${res.status}: ${text || "Empty response"}`);
      return;
    }

    let json: any = null;
    try {
      json = text ? JSON.parse(text) : null;
    } catch {
      json = null;
    }

    const url = json?.publicUrl;
    if (!url) {
      setUploading(false);
      setStatus("Upload response missing publicUrl");
      return;
    }

    onChange(url);
    setUploading(false);
    setStatus("Uploaded ✅");
  }

  function clear() {
    setFile(null);
    onChange("");
    setStatus("");
  }

  return (
    <div className="space-y-2">
      <label className="text-sm">Product Image</label>

      <input
        className="w-full border rounded-lg p-2"
        type="file"
        accept="image/png,image/jpeg,image/webp"
        onChange={(e) => setFile(e.target.files?.[0] ?? null)}
      />

      <div className="flex gap-2">
        <button
          type="button"
          onClick={upload}
          disabled={uploading}
          className="border rounded-lg px-4 py-2"
        >
          {uploading ? "Uploading..." : "Upload Image"}
        </button>

        <button type="button" onClick={clear} className="border rounded-lg px-4 py-2">
          Clear
        </button>
      </div>

      {value ? (
        <div className="flex items-center gap-3">
          <img src={value} alt="preview" className="h-16 w-16 rounded-lg object-cover border" />
          <div className="text-xs break-all opacity-70">{value}</div>
        </div>
      ) : (
        <div className="text-xs opacity-60">Upload will generate a URL and preview here.</div>
      )}

      {status ? <div className="text-xs opacity-70">{status}</div> : null}
    </div>
  );
}
