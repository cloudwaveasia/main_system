import type { LucideIcon } from "lucide-react";
import { Plus } from "lucide-react";

// Map URL paths to page titles
export const pageTitles: Record<string, string> = {
  "/dashboard": "Dashboard",
  "/users": "Users",
  "/users/new": "Add New User",
  "/employees": "Employees",
  "/employees/new": "Add New Employee",
  "/employees/": "Employee",
  "/settings": "Settings",
  "/access-denied": "Access Denied",
} as const;

export function getPageTitle(pathname: string): string {
  // Check exact match first
  if (pageTitles[pathname]) {
    return pageTitles[pathname];
  }

  // Check prefix match (e.g., /users/123/edit -> Users)
  for (const [path, title] of Object.entries(pageTitles)) {
    if (path !== "/dashboard" && pathname.startsWith(`${path}/`)) {
      return title;
    }
  }

  // Default fallback - capitalize last segment
  const segments = pathname.split("/").filter(Boolean);
  if (segments.length > 0) {
    const last = segments[segments.length - 1];
    return last.charAt(0).toUpperCase() + last.slice(1);
  }

  return "Dashboard";
}

// Page-specific header actions
export type PageAction = {
  label: string;
  icon: LucideIcon;
  onClick?: () => void;
  href?: string;
  variant?: "default" | "outline" | "destructive" | "secondary" | "ghost" | "link";
};

export function getPageActions(pathname: string): PageAction[] {
  if (pathname === "/users") {
    return [
      {
        label: "Add New User",
        icon: Plus,
        href: "/users/new",
        variant: "default" as const,
      },
    ];
  }
  if (pathname === "/employees") {
    return [
      {
        label: "Add New Employee",
        icon: Plus,
        href: "/employees/new",
        variant: "default" as const,
      },
    ];
  }

  // For employee edit/view pages, show back to list
  if (pathname.startsWith("/employees/") && pathname !== "/employees/new") {
    return [
      {
        label: "Back to Employees",
        icon: Plus,
        href: "/employees",
        variant: "outline" as const,
      },
    ];
  }

  return [];
}
