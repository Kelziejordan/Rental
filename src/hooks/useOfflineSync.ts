import { useState, useEffect, useCallback, useRef } from "react";
import { createClient } from "@/lib/supabase/client";
import { useInspectionStore } from "@/stores/inspection.store";
import type { Inspection } from "@/types/database";
import type { SyncState } from "@/types/state";

const OFFLINE_QUEUE_KEY = "argus_offline_queue";
const SYNC_INTERVAL_MS = 30000;

function loadQueueFromStorage(): Inspection[] {
  try {
    const raw = localStorage.getItem(OFFLINE_QUEUE_KEY);
    if (!raw) return [];
    return JSON.parse(raw) as Inspection[];
  } catch {
    return [];
  }
}

function saveQueueToStorage(queue: Inspection[]): void {
  try {
    localStorage.setItem(OFFLINE_QUEUE_KEY, JSON.stringify(queue));
  } catch {
    console.warn("[OfflineSync] Failed to save queue to localStorage");
  }
}

export function useOfflineSync() {
  const [isOnline, setIsOnline] = useState(
    typeof navigator !== "undefined" ? navigator.onLine : true
  );
  const [syncState, setSyncState] = useState<SyncState>({ status: "synced" });

  const { addToOfflineQueue, removeFromOfflineQueue, offlineQueue } =
    useInspectionStore();

  const syncIntervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const abortControllerRef = useRef<AbortController | null>(null);

  const triggerSync = useCallback(async () => {
    const queue = loadQueueFromStorage();
    if (queue.length === 0) {
      setSyncState({ status: "synced" });
      return;
    }
    if (!isOnline) {
      setSyncState({ status: "pending", count: queue.length });
      return;
    }
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
    }
    const controller = new AbortController();
    abortControllerRef.current = controller;
    setSyncState({ status: "syncing" });

    const supabase = createClient();
    const remainingQueue = [...queue];

    for (const inspection of queue) {
      if (controller.signal.aborted) break;
      try {
        const { error } = await supabase
          .from("inspections")
          .upsert(inspection, { onConflict: "id" });
        if (!error) {
          const idx = remainingQueue.findIndex((i) => i.id === inspection.id);
          if (idx !== -1) remainingQueue.splice(idx, 1);
          removeFromOfflineQueue(inspection.id);
        }
      } catch {
        console.warn(`[OfflineSync] Failed to sync inspection ${inspection.id}`);
      }
    }

    saveQueueToStorage(remainingQueue);
    if (remainingQueue.length === 0) {
      setSyncState({ status: "synced" });
    } else {
      setSyncState({
        status: "error",
        error: {
          code: "ERR_SYNC_PARTIAL",
          message: `${remainingQueue.length} inspection(s) failed to sync`,
          timestamp: new Date().toISOString(),
        },
      });
    }
    abortControllerRef.current = null;
  }, [isOnline, removeFromOfflineQueue]);

  useEffect(() => {
    function handleOnline() {
      setIsOnline(true);
      triggerSync();
    }
    function handleOffline() {
      setIsOnline(false);
      setSyncState({ status: "synced" });
    }
    window.addEventListener("online", handleOnline);
    window.addEventListener("offline", handleOffline);
    return () => {
      window.removeEventListener("online", handleOnline);
      window.removeEventListener("offline", handleOffline);
    };
  }, [triggerSync]);

  useEffect(() => {
    const stored = loadQueueFromStorage();
    stored.forEach((inspection) => addToOfflineQueue(inspection));
  }, [addToOfflineQueue]);

  useEffect(() => {
    if (isOnline) {
      syncIntervalRef.current = setInterval(triggerSync, SYNC_INTERVAL_MS);
    } else {
      if (syncIntervalRef.current) clearInterval(syncIntervalRef.current);
    }
    return () => {
      if (syncIntervalRef.current) clearInterval(syncIntervalRef.current);
    };
  }, [isOnline, triggerSync]);

  const saveInspectionOffline = useCallback(
    (inspection: Inspection) => {
      const currentQueue = loadQueueFromStorage();
      const updated = [...currentQueue, inspection];
      saveQueueToStorage(updated);
      addToOfflineQueue(inspection);
      setSyncState({ status: "pending", count: updated.length });
    },
    [addToOfflineQueue]
  );

  useEffect(() => {
    return () => {
      if (abortControllerRef.current) {
        abortControllerRef.current.abort();
      }
    };
  }, []);

  return {
    isOnline,
    syncState,
    saveInspectionOffline,
    triggerSync,
    queueCount: offlineQueue.length,
  };
}
