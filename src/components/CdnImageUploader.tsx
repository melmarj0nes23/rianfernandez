import React, { useRef, useState } from "react";
import { useAuth } from "@clerk/react";
import {
  uploadImageToGitHubCDN,
  formatBytes,
} from "@/lib/imageCompression";

interface CdnImageUploaderProps {
  label: string;
  value: string;
  onChange: (url: string) => void;
  slugHint?: string;
}

export default function CdnImageUploader({
  label,
  value,
  onChange,
  slugHint = "atelier",
}: CdnImageUploaderProps) {
  const fileRef = useRef<HTMLInputElement>(null);
  const { getToken } = useAuth();
  const [uploading, setUploading] = useState(false);
  const [status, setStatus] = useState("");
  const [error, setError] = useState("");

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploading(true);
    setError("");
    setStatus("Compressing & uploading...");

    try {
      const token = await getToken();
      const result = await uploadImageToGitHubCDN(file, token, slugHint);
      onChange(result.url);
      setStatus(
        `${formatBytes(result.originalSize)} → ${formatBytes(
          result.compressedSize
        )} ✓`
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : "Upload failed.");
      setStatus("");
    } finally {
      setUploading(false);
      if (fileRef.current) fileRef.current.value = "";
    }
  };

  return (
    <div className="rounded-md border border-[#161412]/15 bg-[#FFFFFF] p-3.5">
      <div className="flex items-start gap-3.5">
        <img
          src={value || "/images/hero-couture.jpg"}
          alt={label}
          className="h-20 w-16 shrink-0 rounded border border-[#161412]/10 bg-[#F6F5F3] object-cover"
        />

        <div className="min-w-0 flex-1 space-y-2">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-xs font-medium text-[#161412]">
              {label}
            </span>
            <button
              type="button"
              disabled={uploading}
              onClick={() => fileRef.current?.click()}
              className="shrink-0 rounded border border-[#161412]/25 bg-[#F6F5F3] px-3 py-1.5 text-xs font-medium text-[#161412] transition-colors hover:border-[#161412] hover:bg-[#EAE7E1] disabled:opacity-50"
            >
              {uploading ? "Uploading..." : "Upload Photo"}
            </button>
          </div>

          <input
            type="text"
            value={value}
            onChange={(e) => onChange(e.target.value)}
            placeholder="https://cdn.rian-fernandez.com/..."
            className="w-full rounded border border-[#161412]/20 bg-[#FAFAFA] px-2.5 py-1.5 text-xs text-[#161412] outline-none focus:border-[#161412] focus:bg-[#FFFFFF]"
          />

          {status && (
            <p className="text-xs text-[#7D633A]">{status}</p>
          )}
          {error && <p className="text-xs text-[#9E3B33]">{error}</p>}
        </div>
      </div>

      {/* iOS/iPhone compatible file input: no capture attribute so Photo Library + Camera + Files all work */}
      <input
        ref={fileRef}
        type="file"
        accept="image/*,.heic,.heif"
        onChange={handleFileChange}
        className="sr-only"
      />
    </div>
  );
}
