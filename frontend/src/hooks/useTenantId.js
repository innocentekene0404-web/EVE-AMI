import { useQuery } from "@tanstack/react-query";
import { base44 } from "@/api/base44Client";

/**
 * Fetches the current user and exposes tenant context.
 * Returns { tenantId, currentUser, userLoading, isSuperAdmin }
 * 
 * IMPORTANT: Always wait for userLoading === false before using tenantId
 * in create/update/import calls to avoid null tenant_id writes.
 */
export function useTenantContext() {
  const { data: currentUser, isLoading: userLoading } = useQuery({
    queryKey: ["current-user"],
    queryFn: () => base44.auth.me(),
    staleTime: 1000 * 60 * 5,
  });

 console.log("CURRENT USER =", currentUser);

const tenantId =
  currentUser?.tenant_id ||
  currentUser?.data?.tenant_id ||
  null;

const isSuperAdmin =
  currentUser?.role === "super_admin" ||
  currentUser?.data?.role === "super_admin";

  return { tenantId, currentUser, userLoading, isSuperAdmin };
}

/**
 * Simple hook — just returns tenantId string or null.
 * Prefer useTenantContext() when you need loading state.
 */
export function useTenantId() {
  const { tenantId } = useTenantContext();
  return tenantId;
}

/**
 * Builds a safe payload with tenant_id guaranteed.
 * Throws a clear error if tenant_id is not yet available.
 */
export function buildTenantPayload(data, tenantId, context = "record") {
  if (!tenantId) {
    const msg = `Cannot save ${context}: tenant_id not loaded. Please wait and try again.`;
    console.error(`[TenantGuard] ${msg}`);
    throw new Error(msg);
  }
  const payload = { ...data, tenant_id: tenantId };
  console.log(`[TenantGuard] Building payload for ${context}:`, { tenant_id: tenantId, ...payload });
  return payload;
}

/**
 * Injects tenant_id into each row of an import batch.
 * Logs every row and its assigned tenant_id.
 */
export function injectTenantIdIntoRows(rows, tenantId, entityName = "record") {
  if (!tenantId) {
    const msg = `Cannot import ${entityName}: tenant_id not loaded.`;
    console.error(`[TenantGuard] ${msg}`);
    throw new Error(msg);
  }
  console.log(`[TenantGuard] Injecting tenant_id="${tenantId}" into ${rows.length} ${entityName} rows`);
  return rows.map(row => ({ ...row, tenant_id: tenantId }));
}