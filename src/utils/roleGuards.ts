const INSTRUCTOR_OR_PRIVILEGED_ROLES = [
  "instructor",
  "course creator",
  "moderator",
  "administrator",
  "system manager",
  "partner",
  "industry",
  "college",
  "mentor",
  "company admin",
  "lms admin",
  "instructor admin",
  "admin instructor",
  "teacher",
];

function parseRoles(raw: string | null): string[] {
  if (!raw) return [];
  try {
    const parsed = raw.startsWith("[") ? JSON.parse(raw) : raw;
    if (Array.isArray(parsed)) {
      return parsed.map((r) => String(r || "").trim()).filter(Boolean);
    }
  } catch {}
  return raw
    .split(",")
    .map((r) => r.trim())
    .filter(Boolean);
}

/**
 * Returns true ONLY when LMS is running inside the mobile app WebView
 * (window.ReactNativeWebView or ?source=mobile / ?from=mobile persisted in sessionStorage).
 */
export function isMobileLmsWebView(): boolean {
  if (typeof window === "undefined") return false;
  try {
    const params = new URLSearchParams(window.location.search);
    if (params.get("source") === "mobile" || params.get("from") === "mobile") {
      try {
        sessionStorage.setItem("lms_mobile_session", "true");
      } catch {}
      return true;
    }
    try {
      if (sessionStorage.getItem("lms_mobile_session") === "true") {
        return true;
      }
    } catch {}
    if (Boolean((window as unknown as { ReactNativeWebView?: unknown }).ReactNativeWebView)) {
      return true;
    }
  } catch {}
  return false;
}

/**
 * Mobile-only check: returns true when the mobile WebView session belongs to a Student
 * or Learner Member who must stay in Learner-only view with no Instructor toggle.
 * Always returns false on web so web behavior remains unchanged.
 */
export function isStrictMobileStudentSession(): boolean {
  if (!isMobileLmsWebView()) return false;
  try {
    let op: Record<string, unknown> | null = null;
    try {
      const rawOp = localStorage.getItem("operational_profile");
      if (rawOp) {
        op = JSON.parse(rawOp) as Record<string, unknown>;
      } else {
        const match = document.cookie.match(/(?:^|;\s*)operational_profile=([^;]+)/);
        if (match) op = JSON.parse(decodeURIComponent(match[1])) as Record<string, unknown>;
      }
    } catch {}

    const cookieTier = (document.cookie.match(/(?:^|;\s*)tier=([^;]+)/)?.[1] || "").toLowerCase().trim();
    const cookieMemberType = (document.cookie.match(/(?:^|;\s*)member_type=([^;]+)/)?.[1] || "").toLowerCase().trim();
    const cookieRoleMatch = document.cookie.match(/(?:^|;\s*)user_role=([^;]+)/);
    const cookieUserRole = (cookieRoleMatch ? decodeURIComponent(cookieRoleMatch[1]) : "").toLowerCase().trim();

    const tier = String(localStorage.getItem("tier") || cookieTier || op?.tier || "").toLowerCase().trim();
    const memberType = String(localStorage.getItem("member_type") || cookieMemberType || op?.member_type || "").toLowerCase().trim();
    const role = String(localStorage.getItem("role") || cookieUserRole || op?.role || op?.user_role || op?.org_type || "").toLowerCase().trim();

    if (
      tier === "learner_member" ||
      memberType === "member" ||
      tier === "student" ||
      role === "student" ||
      cookieUserRole === "student"
    ) {
      return true;
    }

    if (
      tier !== "instructor_member" &&
      memberType !== "instructor" &&
      tier !== "owner" &&
      memberType !== "owner" &&
      tier !== "admin_member" &&
      memberType !== "admin"
    ) {
      const roles = parseRoles(localStorage.getItem("roles") || localStorage.getItem("lms_saved_instructor_roles"));
      if (roles.length > 0) {
        const hasStudentRole = roles.some((r) => r.toLowerCase().includes("student"));
        const hasPrivilegedRole = roles.some((r) => {
          const lower = r.toLowerCase();
          return INSTRUCTOR_OR_PRIVILEGED_ROLES.some((priv) => lower.includes(priv));
        });
        if (hasStudentRole && !hasPrivilegedRole) {
          return true;
        }
      }
    }
  } catch {}
  return false;
}

/**
 * Forces browser storage and cookies into strict Learner-only mode (mobile student sessions).
 */
export function enforceMobileLearnerOnlySessionFlags(): void {
  if (typeof window === "undefined") return;
  localStorage.setItem("can_switch_view", "false");
  localStorage.setItem("isInstructor", "false");
  localStorage.setItem("lms_active_view_mode", "learner");
  if (typeof document !== "undefined") {
    document.cookie = "can_switch_view=false; path=/; max-age=86400";
    document.cookie = "lms_active_view_mode=learner; path=/; max-age=86400";
  }
}
