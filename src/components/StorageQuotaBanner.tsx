"use client";

import React from "react";
import { HardDrive, Lock, ArrowUpRight, X, AlertTriangle } from "lucide-react";
import {
  formatStorageSize,
  getStorageUpgradeUrl,
  isOrgMemberAccount,
  StorageQuotaStatus,
} from "@/services/storage.services";

interface StorageQuotaBannerProps {
  quota: StorageQuotaStatus | null;
  compact?: boolean;
  className?: string;
}

export function StorageQuotaBanner({ quota, compact = false, className = "" }: StorageQuotaBannerProps) {
  if (!quota || !quota.is_restricted) return null;

  const isZeroQuota = (quota.quota_gb ?? 0) <= 0;
  const isFull = !quota.can_upload;
  const isWarning = !isFull && quota.percent_used >= 80;
  const isMember = isOrgMemberAccount();
  const upgradeUrl = getStorageUpgradeUrl();

  const barColor = isFull
    ? "bg-red-600"
    : isWarning
    ? "bg-amber-500"
    : "bg-indigo-600";

  const containerStyle = isFull
    ? "bg-red-50/90 border-red-200 text-red-950"
    : isWarning
    ? "bg-amber-50/90 border-amber-200 text-amber-950"
    : "bg-white border-slate-200/80 text-slate-900";

  if (compact) {
    return (
      <div className={`rounded-xl border px-4 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${containerStyle} ${className}`}>
        <div className="flex items-center gap-3 min-w-0">
          <div className={`w-9 h-9 rounded-lg flex items-center justify-center shrink-0 ${isFull ? "bg-red-100 text-red-600" : "bg-indigo-50 text-indigo-600"}`}>
            <HardDrive className="w-4 h-4" />
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="text-xs font-bold">
                {isZeroQuota
                  ? "Storage Quota: 0 GB (Uploads & Course Creation Locked)"
                  : `Storage: ${formatStorageSize(quota.used_mb)} / ${quota.quota_gb} GB (${quota.percent_used}%)`}
              </span>
            </div>
            {!isZeroQuota && (
              <div className="w-48 max-w-full h-1.5 bg-slate-200 rounded-full overflow-hidden mt-1.5">
                <div
                  className={`h-full rounded-full transition-all ${barColor}`}
                  style={{ width: `${Math.min(100, quota.percent_used)}%` }}
                />
              </div>
            )}
          </div>
        </div>

        {(isFull || isWarning) && !isMember && (
          <a
            href={upgradeUrl}
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold transition shrink-0 self-start sm:self-center"
          >
            <span>Upgrade Plan</span>
            <ArrowUpRight className="w-3.5 h-3.5" />
          </a>
        )}
      </div>
    );
  }

  return (
    <div className={`rounded-2xl border p-4 sm:p-5 shadow-xs ${containerStyle} ${className}`}>
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-start gap-3.5">
          <div className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${isFull ? "bg-red-100 text-red-600" : isWarning ? "bg-amber-100 text-amber-600" : "bg-indigo-50 text-indigo-600"}`}>
            {isFull ? <AlertTriangle className="w-5 h-5" /> : <HardDrive className="w-5 h-5" />}
          </div>
          <div>
            <h3 className="text-sm font-bold">
              {isZeroQuota
                ? "No Storage Quota on Current Plan (0 GB)"
                : isFull
                ? "Storage Quota Full"
                : "Organization File Storage"}
            </h3>
            <p className="text-xs opacity-80 mt-0.5 leading-relaxed">
              {isZeroQuota
                ? isMember
                  ? "Your organization's current plan has 0 GB storage. Ask your administrator to upgrade the plan to create courses or upload files."
                  : "Your current plan has 0 GB storage. Upgrade your plan to create courses, upload videos, and attach files."
                : `${formatStorageSize(quota.used_mb)} used of ${quota.quota_gb} GB (${formatStorageSize(quota.remaining_mb)} remaining)`}
            </p>
            {!isZeroQuota && (
              <div className="w-64 max-w-full h-2 bg-slate-200/80 rounded-full overflow-hidden mt-2.5">
                <div
                  className={`h-full rounded-full transition-all ${barColor}`}
                  style={{ width: `${Math.min(100, quota.percent_used)}%` }}
                />
              </div>
            )}
          </div>
        </div>

        {(isFull || isWarning) && !isMember && (
          <a
            href={upgradeUrl}
            className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold shadow-sm transition shrink-0"
          >
            <span>Upgrade Plan</span>
            <ArrowUpRight className="w-4 h-4" />
          </a>
        )}
      </div>
    </div>
  );
}

interface StorageUpgradeModalProps {
  open: boolean;
  onClose: () => void;
  quota?: StorageQuotaStatus | null;
  customMessage?: string;
}

export function StorageUpgradeModal({
  open,
  onClose,
  quota,
  customMessage,
}: StorageUpgradeModalProps) {
  if (!open) return null;

  const isMember = isOrgMemberAccount();
  const upgradeUrl = getStorageUpgradeUrl();
  const isZero = (quota?.quota_gb ?? 0) <= 0;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-xs p-4">
      <div className="bg-white rounded-2xl border border-slate-200 shadow-xl max-w-md w-full p-6 relative animate-in fade-in zoom-in-95 duration-150">
        <button
          type="button"
          onClick={onClose}
          className="absolute top-4 right-4 p-1.5 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition cursor-pointer"
          aria-label="Close"
        >
          <X className="w-4 h-4" />
        </button>

        <div className="w-12 h-12 rounded-2xl bg-red-50 text-red-600 flex items-center justify-center mb-4">
          <Lock className="w-6 h-6" />
        </div>

        <h3 className="text-lg font-extrabold text-slate-900">
          {isZero ? "Storage Plan Required" : "Storage Quota Exceeded"}
        </h3>

        <p className="text-sm text-slate-600 mt-2 leading-relaxed">
          {customMessage ||
            (isZero
              ? isMember
                ? "Your organization's current plan has 0 GB storage quota. Please ask your organization administrator to upgrade the plan to create courses or upload files."
                : "Your current plan has 0 GB storage quota. You can still browse Learner LMS and Instructor views, but you need to upgrade your plan to create courses or upload files."
              : isMember
              ? `Your organization has reached its ${quota?.quota_gb} GB storage limit (${formatStorageSize(quota?.used_mb)} used). Please ask your administrator to upgrade the plan.`
              : `You have reached your ${quota?.quota_gb} GB storage limit (${formatStorageSize(quota?.used_mb)} used). Upgrade your plan to get more storage.`)}
        </p>

        {quota && (quota.quota_gb ?? 0) > 0 && (
          <div className="mt-4 p-3 rounded-xl bg-slate-50 border border-slate-200/80">
            <div className="flex justify-between text-xs font-semibold text-slate-700 mb-1.5">
              <span>Used: {formatStorageSize(quota.used_mb)}</span>
              <span>Limit: {quota.quota_gb} GB</span>
            </div>
            <div className="w-full h-2 bg-slate-200 rounded-full overflow-hidden">
              <div
                className="h-full bg-red-600 rounded-full"
                style={{ width: `${Math.min(100, quota.percent_used)}%` }}
              />
            </div>
          </div>
        )}

        <div className="mt-6 flex items-center justify-end gap-2.5">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-xl border border-slate-200 text-slate-700 text-xs font-bold hover:bg-slate-50 transition cursor-pointer"
          >
            Close
          </button>
          {!isMember && (
            <a
              href={upgradeUrl}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold shadow-sm transition"
            >
              <span>Upgrade Plan</span>
              <ArrowUpRight className="w-4 h-4" />
            </a>
          )}
        </div>
      </div>
    </div>
  );
}
