import { apiService } from "./api.services";

export interface StorageQuotaStatus {
  is_restricted: boolean;
  org_type: string | null;
  org_name: string | null;
  admin_email?: string | null;
  quota_gb: number | null;
  quota_mb: number | null;
  used_bytes: number;
  used_mb: number;
  remaining_mb: number | null;
  percent_used: number;
  can_upload: boolean;
  can_create_course: boolean;
}

export const getStorageQuotaStatus = async (user?: string): Promise<StorageQuotaStatus> => {
  const res = await apiService.get(
    "method/stridenex_app.storage_quota.get_storage_quota_status",
    user ? { params: { user } } : undefined
  );
  const payload = res?.message ?? res?.data ?? res;
  return payload as StorageQuotaStatus;
};

export const getStorageUpgradeUrl = (): string => {
  if (typeof window === "undefined") return "/billing/pricing";
  const userRole = (localStorage.getItem("userRole") || "").toLowerCase().trim();
  const rolesStr = (
    localStorage.getItem("roles") ||
    localStorage.getItem("lms_saved_instructor_roles") ||
    ""
  ).toLowerCase();

  if (userRole === "mentor" || rolesStr.includes("mentor")) {
    return "/mentor/dashboard/plans";
  }
  if (userRole === "college" || rolesStr.includes("college")) {
    return "/college/dashboard/plans";
  }
  if (userRole === "industry" || rolesStr.includes("industry")) {
    return "/industry/dashboard/plans";
  }
  if (userRole === "student" || rolesStr.includes("student")) {
    return "/student/dashboard/plans";
  }
  return "/billing/pricing";
};

export const isOrgMemberAccount = (): boolean => {
  if (typeof window === "undefined") return false;
  try {
    const raw = localStorage.getItem("operational_profile");
    const op = raw ? JSON.parse(raw) : null;
    const tier = op?.tier || localStorage.getItem("tier") || "";
    const memberType = op?.member_type || localStorage.getItem("member_type") || "";
    return (
      tier === "instructor_member" ||
      tier === "learner_member" ||
      memberType === "Member" ||
      memberType === "Instructor" ||
      tier.includes("_member")
    );
  } catch {
    return false;
  }
};

export const formatStorageSize = (mb: number | null | undefined): string => {
  if (mb === null || mb === undefined || isNaN(mb)) return "0 MB";
  if (mb >= 1024) {
    return `${(mb / 1024).toFixed(2)} GB`;
  }
  return `${Number(mb).toFixed(2)} MB`;
};
