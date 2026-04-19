"use client";

import { useCallback } from "react";
import { useSession } from "@/lib/auth-client";

/**
 * Hook to check if user has a specific permission
 */
export function usePermission(permission: string) {
  const { data: session } = useSession();
  
  const hasPermission = useCallback(() => {
    if (!session?.user) return false;
    // This will be populated after we fetch permissions
    return false; // Placeholder - will be implemented with API call
  }, [session]);
  
  return { hasPermission, isLoading: !session };
}

/**
 * Hook to check if user has a specific role
 */
export function useRole(role: string) {
  const { data: session } = useSession();
  
  const hasRole = useCallback(() => {
    if (!session?.user) return false;
    // This will be populated after we fetch roles
    return false; // Placeholder
  }, [session]);
  
  return { hasRole, isLoading: !session };
}

/**
 * Hook to get current user's roles
 */
export function useUserRoles() {
  const { data: session } = useSession();
  return { roles: [], isLoading: !session };
}

/**
 * Hook to get current user's permissions
 */
export function useUserPermissions() {
  const { data: session } = useSession();
  return { permissions: [], isLoading: !session };
}
