
import { useEffect, useRef, useState } from "react";

import {
  CloudUpload,
  ImageIcon,
  LoaderCircle,
  AlertCircle,
  CheckCircle2,
  Trash2,
} from "lucide-react";

import imageService from "../../services/imageService";

const MAX_FILE_SIZE = 5 * 1024 * 1024;

const ALLOWED_TYPES = [
  "image/jpeg",
  "image/png",
];

function validHttps(value) {
  try {
    const url = new URL(value);

    return (
      url.protocol === "https:" &&
      Boolean(url.hostname) &&
      !url.username &&
      !url.password
    );
  } catch {
    return false;
  }
}

export default function ImageUploadField({
  value = "",
  onChange,
  imageType,
  disabled = false,
  onUploadingChange,
}) {
  const inputRef = useRef(null);

  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [localPreview, setLocalPreview] = useState("");
  const [failedUrl, setFailedUrl] = useState("");

  useEffect(() => {
    return () => {
      if (localPreview) {
        URL.revokeObjectURL(localPreview);
      }
    };
  }, [localPreview]);

  const handleFile = async (event) => {
    const file = event.target.files?.[0];

    event.target.value = "";

    if (!file || uploading || disabled) return;

    setError("");
    setSuccess("");

    if (!ALLOWED_TYPES.includes(file.type)) {
      setError("Please select a JPEG or PNG image.");
      return;
    }

    if (file.size > MAX_FILE_SIZE) {
      setError("Image must not exceed 5 MB.");
      return;
    }

    setLocalPreview(URL.createObjectURL(file));

    setUploading(true);
    onUploadingChange?.(true);

    try {
      const response = await imageService.upload(
        file,
        imageType
      );

      if (!validHttps(response.imageUrl || "")) {
        throw new Error("Invalid upload response.");
      }

      setFailedUrl("");
      onChange(response.imageUrl);

      setSuccess("Image uploaded successfully.");
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Image upload failed. Please try again."
      );
    } finally {
      setLocalPreview("");
      setUploading(false);
      onUploadingChange?.(false);
    }
  };

  const handleRemove = () => {
    onChange("");
    setFailedUrl("");
    setSuccess("");
    setError("");
  };

  const previewUrl =
    localPreview ||
    (validHttps(value) ? value : "");

  return (
    <div className="space-y-3">

      {/* File Input */}
      <input
        ref={inputRef}
        type="file"
        accept="image/jpeg,image/png"
        onChange={handleFile}
        disabled={disabled || uploading}
        className="hidden"
      />

      {/* Image Preview */}
      <div
        className="relative flex min-h-44 items-center
          justify-center overflow-hidden rounded-xl
          border border-dashed border-coffee-light/50
          bg-cream/60"
      >
        {previewUrl && failedUrl !== previewUrl ? (
          <img
            key={previewUrl}
            src={previewUrl}
            alt="Selected image preview"
            referrerPolicy="no-referrer"
            onError={() => setFailedUrl(previewUrl)}
            className="h-48 w-full object-contain"
          />
        ) : (
          <div className="p-5 text-center">
            <ImageIcon
              size={34}
              strokeWidth={1.5}
              className="mx-auto text-coffee-light"
            />

            <p className="mt-2 text-xs text-muted">
              {failedUrl && failedUrl === previewUrl
                ? "Image could not be loaded"
                : "No image selected"}
            </p>
          </div>
        )}

        {uploading && (
          <div
            className="absolute inset-0 flex flex-col
              items-center justify-center gap-3
              bg-espresso/65 text-white"
          >
            <LoaderCircle
              size={28}
              className="animate-spin"
            />

            <p className="text-xs font-medium">
              Uploading image...
            </p>
          </div>
        )}
      </div>

      {/* Upload Controls */}
      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          disabled={disabled || uploading}
          onClick={() => inputRef.current?.click()}
          className="inline-flex flex-1 items-center
            justify-center gap-2 rounded-xl bg-coffee
            px-4 py-3 text-xs font-semibold
            text-white transition hover:bg-espresso
            disabled:opacity-50"
        >
          {uploading ? (
            <LoaderCircle
              size={17}
              className="animate-spin"
            />
          ) : (
            <CloudUpload size={18} />
          )}

          {uploading
            ? "Uploading..."
            : value
              ? "Replace Image"
              : "Choose Image"}
        </button>

        {value && (
          <button
            type="button"
            disabled={disabled || uploading}
            onClick={handleRemove}
            className="inline-flex items-center
              justify-center gap-2 rounded-xl
              border border-danger/20 px-4 py-3
              text-xs font-semibold text-danger
              hover:bg-danger/10 disabled:opacity-50"
          >
            <Trash2 size={16} />
            Remove
          </button>
        )}
      </div>

      <p className="text-[10px] text-muted">
        JPEG or PNG. Maximum file size: 5 MB.
      </p>

      {/* Manual Image URL */}
      <div className="flex items-center gap-3">
        <div className="h-px flex-1 bg-border" />

        <span className="text-[10px] text-muted">
          OR USE IMAGE URL
        </span>

        <div className="h-px flex-1 bg-border" />
      </div>

      <input
        type="url"
        aria-label="Image URL"
        value={value || ""}
        disabled={disabled || uploading}
        maxLength={2048}
        placeholder="https://..."
        onChange={(event) => {
          onChange(event.target.value);
          setError("");
          setSuccess("");
          setFailedUrl("");
        }}
        className="input-field"
      />

      {error && (
        <div
          role="alert"
          className="flex items-start gap-2
            rounded-lg bg-danger/10 p-3
            text-xs text-danger"
        >
          <AlertCircle
            size={17}
            className="shrink-0"
          />

          {error}
        </div>
      )}

      {success && (
        <div
          role="status"
          className="flex items-center gap-2
            rounded-lg bg-sage/20 p-3
            text-xs text-success"
        >
          <CheckCircle2 size={17} />

          {success}
        </div>
      )}
    </div>
  );
}
