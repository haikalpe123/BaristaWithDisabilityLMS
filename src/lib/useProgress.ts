import { useMemo, useSyncExternalStore } from "react";
import {
  emptyProgress,
  getProgressSnapshot,
  parseProgress,
  subscribeProgress,
  type Progress,
} from "./progress";

/**
 * Progres belajar di perangkat ini, dan otomatis diperbarui saat berubah.
 * `ready` bernilai `false` selama halaman baru dimuat (progres belum terbaca).
 */
export function useProgress(): Progress & { ready: boolean } {
  const snapshot = useSyncExternalStore(subscribeProgress, getProgressSnapshot, () => null);
  return useMemo(
    () =>
      snapshot === null
        ? { ...emptyProgress(), ready: false }
        : { ...parseProgress(snapshot), ready: true },
    [snapshot],
  );
}

export { moduleStatus, modulesInProgress, type ModuleStatus } from "./moduleStatus";
export { formatDate } from "./format";
