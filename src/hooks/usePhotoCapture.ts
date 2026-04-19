import { useState, useCallback, useRef } from "react";
import { createClient } from "@/lib/supabase/client";
import type { RemoteData } from "@/types/state";
import type { Photo } from "@/types/database";

interface CapturedPhoto {
  file: File;
  previewUrl: string;
  hash: string;
  fieldKey: string;
  timestamp: string;
}

interface UploadedPhoto extends Photo {
  previewUrl: string;
}

type CaptureState = RemoteData<CapturedPhoto>;
type UploadState = RemoteData<UploadedPhoto>;

async function computeSHA256(file: File): Promise<string> {
  const buffer = await file.arrayBuffer();
  const hashBuffer = await crypto.subtle.digest("SHA-256", buffer);
  const hashArray = Array.from(new Uint8Array(hashBuffer));
  return hashArray.map((b) => b.toString(16).padStart(2, "0")).join("");
}

export function usePhotoCapture(inspectionId: string, userId: string) {
  const [captureState, setCaptureState] = useState<CaptureState>({ status: "idle" });
  const [uploadState, setUploadState] = useState<UploadState>({ status: "idle" });
  const [photos, setPhotos] = useState<UploadedPhoto[]>([]);
  const abortControllerRef = useRef<AbortController | null>(null);

  const capturePhoto = useCallback(async (file: File, fieldKey: string) => {
    setCaptureState({ status: "loading" });
    try {
      if (!file.type.startsWith("image/")) {
        setCaptureState({
          status: "error",
          error: {
            code: "ERR_INVALID_FILE_TYPE",
            message: "Only image files are accepted.",
            timestamp: new Date().toISOString(),
          },
        });
        return null;
      }
      const MAX_SIZE = 10 * 1024 * 1024;
      if (file.size > MAX_SIZE) {
        setCaptureState({
          status: "error",
          error: {
            code: "ERR_FILE_TOO_LARGE",
            message: "Photo must be under 10MB.",
            timestamp: new Date().toISOString(),
          },
        });
        return null;
      }
      const hash = await computeSHA256(file);
      const previewUrl = URL.createObjectURL(file);
      const timestamp = new Date().toISOString();
      const captured: CapturedPhoto = { file, previewUrl, hash, fieldKey, timestamp };
      setCaptureState({ status: "success", data: captured });
      return captured;
    } catch (error) {
      setCaptureState({
        status: "error",
        error: {
          code: "ERR_CAPTURE_FAILED",
          message: error instanceof Error ? error.message : "Failed to process photo.",
          timestamp: new Date().toISOString(),
        },
      });
      return null;
    }
  }, []);

  const uploadPhoto = useCallback(
    async (captured: CapturedPhoto) => {
      if (abortControllerRef.current) {
        abortControllerRef.current.abort();
      }
      const controller = new AbortController();
      abortControllerRef.current = controller;
      setUploadState({ status: "loading" });
      try {
        const supabase = createClient();
        const fileName = `${Date.now()}_${captured.file.name}`;
        const storagePath = `${userId}/${inspectionId}/${captured.fieldKey}/${fileName}`;
        const { error: uploadError } = await supabase.storage
          .from("inspection-photos")
          .upload(storagePath, captured.file, { cacheControl: "3600", upsert: false });
        if (uploadError) {
          setUploadState({
            status: "error",
            error: {
              code: "ERR_UPLOAD_FAILED",
              message: uploadError.message,
              timestamp: new Date().toISOString(),
            },
          });
          return null;
        }
        if (controller.signal.aborted) return null;
        const { data: photoRecord, error: dbError } = await supabase
          .from("photos")
          .insert({
            inspection_id: inspectionId,
            field_key: captured.fieldKey,
            storage_path: storagePath,
            hash: captured.hash,
            uploaded_by: userId,
            timestamp: captured.timestamp,
          })
          .select()
          .single();
        if (dbError || !photoRecord) {
          setUploadState({
            status: "error",
            error: {
              code: "ERR_DB_INSERT_FAILED",
              message: dbError?.message ?? "Failed to save photo record.",
              timestamp: new Date().toISOString(),
            },
          });
          return null;
        }
        const uploaded: UploadedPhoto = { ...photoRecord, previewUrl: captured.previewUrl };
        setPhotos((prev) => [...prev, uploaded]);
        setUploadState({ status: "success", data: uploaded });
        return uploaded;
      } catch (error) {
        if (error instanceof DOMException && error.name === "AbortError") {
          setUploadState({ status: "idle" });
          return null;
        }
        setUploadState({
          status: "error",
          error: {
            code: "ERR_UPLOAD_UNEXPECTED",
            message: error instanceof Error ? error.message : "Unexpected error.",
            timestamp: new Date().toISOString(),
          },
        });
        return null;
      } finally {
        abortControllerRef.current = null;
      }
    },
    [inspectionId, userId]
  );

  const removePhoto = useCallback(async (photoId: string, storagePath: string) => {
    const supabase = createClient();
    await supabase.storage.from("inspection-photos").remove([storagePath]);
    await supabase.from("photos").delete().eq("id", photoId);
    setPhotos((prev) => prev.filter((p) => p.id !== photoId));
  }, []);

  return { captureState, uploadState, photos, capturePhoto, uploadPhoto, removePhoto };
}
