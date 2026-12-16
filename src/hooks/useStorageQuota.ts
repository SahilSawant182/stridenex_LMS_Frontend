"use client";

import { useCallback, useEffect, useState } from "react";
import { getStorageQuotaStatus, StorageQuotaStatus } from "@/services/storage.services";

export function useStorageQuota() {
  const [quota, setQuota] = useState<StorageQuotaStatus | null>(null);
  const [loading, setLoading] = useState<boolean>(true);

  const refreshQuota = useCallback(async () => {
    try {
      const data = await getStorageQuotaStatus();
      setQuota(data);
      return data;
    } catch {
      // Fail open on network error so UI doesn't falsely lock out users; backend still enforces.
      return null;
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let cancelled = false;
    getStorageQuotaStatus()
      .then((data) => {
        if (!cancelled) setQuota(data);
      })
      .catch(() => {
        // Fail open on network error so UI doesn't falsely lock out users; backend still enforces.
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const isRestricted = Boolean(quota?.is_restricted);
  const canCreateCourse = !isRestricted || Boolean(quota?.can_create_course);
  const canUpload = !isRestricted || Boolean(quota?.can_upload);

  const checkFileAllowed = useCallback(
    (fileSizeBytes: number): { allowed: boolean; reason?: string } => {
      if (!quota || !quota.is_restricted) {
        return { allowed: true };
      }
      if ((quota.quota_gb ?? 0) <= 0) {
        return {
          allowed: false,
          reason:
            "Your current plan has 0 GB storage quota. Please upgrade your plan to upload files and media.",
        };
      }
      const quotaBytes = Math.round((quota.quota_gb || 0) * 1024 * 1024 * 1024);
      if (quota.used_bytes + fileSizeBytes > quotaBytes) {
        const incomingMb = (fileSizeBytes / (1024 * 1024)).toFixed(2);
        return {
          allowed: false,
          reason: `Storage quota exceeded (${quota.used_mb} MB used + ${incomingMb} MB file exceeds your ${quota.quota_gb} GB limit). Please upgrade your plan to upload more files.`,
        };
      }
      return { allowed: true };
    },
    [quota]
  );

  return {
    quota,
    loading,
    refreshQuota,
    isRestricted,
    canCreateCourse,
    canUpload,
    checkFileAllowed,
  };
}
