import React, { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { base44 } from "@/api/base44Client";
import PageHeader from "@/components/shared/PageHeader";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useTenantContext } from "@/hooks/useTenantId";
import { RefreshCw, CheckCircle2, AlertCircle, XCircle, User, Database, Shield } from "lucide-react";

function StatusIcon({ ok, warn }) {
  if (ok) return <CheckCircle2 className="w-4 h-4 text-green-500 flex-shrink-0" />;
  if (warn) return <AlertCircle className="w-4 h-4 text-yellow-500 flex-shrink-0" />;
  return <XCircle className="w-4 h-4 text-red-500 flex-shrink-0" />;
}

function DiagRow({ label, value, ok, warn, detail }) {
  return (
    <div className="flex items-start gap-3 py-2.5 border-b last:border-0">
      <StatusIcon ok={ok} warn={warn} />
      <div className="flex-1 min-w-0">
        <div className="flex items-center justify-between gap-2">
          <span className="text-sm font-medium">{label}</span>
          <span className="font-mono text-xs text-muted-foreground truncate max-w-[240px]">{value}</span>
        </div>
        {detail && <p className="text-xs text-muted-foreground mt-0.5">{detail}</p>}
      </div>
    </div>
  );
}

export default function TenantDiagnostics() {
  const [refreshKey, setRefreshKey] = useState(0);
  const { tenantId, currentUser, userLoading, isSuperAdmin } = useTenantContext();

  const { data: allMeters = [], isLoading: loadingMeters, refetch: refetchMeters } = useQuery({
    queryKey: ["diag-meters", refreshKey],
    queryFn: () => base44.entities.Meter.list("-created_date", 200),
    enabled: !userLoading,
  });

  const { data: tenants = [], isLoading: loadingTenants } = useQuery({
    queryKey: ["diag-tenants", refreshKey],
    queryFn: () => base44.entities.Tenant.list(),
    enabled: !userLoading,
  });

  const { data: customers = [] } = useQuery({
    queryKey: ["diag-customers", refreshKey],
    queryFn: () => base44.entities.Customer.list("-created_date", 200),
    enabled: !userLoading,
  });

  const { data: transformers = [] } = useQuery({
    queryKey: ["diag-transformers", refreshKey],
    queryFn: () => base44.entities.Transformer.list(),
    enabled: !userLoading,
  });

  const { data: feeders = [] } = useQuery({
    queryKey: ["diag-feeders", refreshKey],
    queryFn: () => base44.entities.Feeder.list(),
    enabled: !userLoading,
  });

  const { data: poles = [] } = useQuery({
    queryKey: ["diag-poles", refreshKey],
    queryFn: () => base44.entities.Pole.list(),
    enabled: !userLoading,
  });

  const { data: regions = [] } = useQuery({
    queryKey: ["diag-regions", refreshKey],
    queryFn: () => base44.entities.Region.list(),
    enabled: !userLoading,
  });

  const tenantIds = new Set(tenants.map(t => t.id));

  // Analyze meters
  const metersWithNullTenant = allMeters.filter(m => !m.tenant_id);
  const metersWithWrongTenant = allMeters.filter(m => m.tenant_id && m.tenant_id !== tenantId && !isSuperAdmin);
  const metersMatchingTenant = allMeters.filter(m => m.tenant_id === tenantId);
  const metersWithOrphanTenant = allMeters.filter(m => m.tenant_id && !tenantIds.has(m.tenant_id));

  const handleRefresh = () => setRefreshKey(k => k + 1);

  return (
    <div className="space-y-6">
      <PageHeader
        title="Tenant & RLS Diagnostics"
        description="Live diagnostic tool for verifying tenant isolation, RLS filtering, and data persistence"
        actions={
          <Button onClick={handleRefresh} variant="outline">
            <RefreshCw className="w-4 h-4 mr-2" /> Refresh All
          </Button>
        }
      />

      {/* Current User */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-sm flex items-center gap-2"><User className="w-4 h-4" /> Current Authenticated User</CardTitle>
        </CardHeader>
        <CardContent className="space-y-0">
          {userLoading ? (
            <p className="text-sm text-muted-foreground">Loading user...</p>
          ) : (
            <>
              <DiagRow label="User ID" value={currentUser?.id || "NULL"} ok={!!currentUser?.id} detail="Unique user identifier" />
              <DiagRow label="Full Name" value={currentUser?.full_name || "Not set"} ok={!!currentUser?.full_name} warn={!currentUser?.full_name} />
              <DiagRow label="Email" value={currentUser?.email || "NULL"} ok={!!currentUser?.email} />
              <DiagRow label="Role" value={currentUser?.role || "NULL"} ok={!!currentUser?.role}
                detail={currentUser?.role === "super_admin" ? "Super admin — can see all tenant data" : "Tenant-scoped user"} />
              <DiagRow
                label="tenant_id (user.data.tenant_id)"
                value={tenantId || "NULL ⚠️"}
                ok={!!tenantId}
                detail={tenantId ? "Used to scope all entity reads/writes via RLS" : "CRITICAL: No tenant_id — all creates will fail RLS validation"}
              />
              <DiagRow
                label="tenant_id maps to real Tenant record"
                value={tenantId ? (tenantIds.has(tenantId) ? "YES — Tenant found" : "NO — Orphaned tenant_id!") : "N/A"}
                ok={tenantId && tenantIds.has(tenantId)}
                warn={!tenantId}
                detail={tenantId && !tenantIds.has(tenantId) ? "The tenant_id in user.data does not match any Tenant record ID. Records will save but RLS joins may behave unexpectedly." : ""}
              />
            </>
          )}
        </CardContent>
      </Card>

      {/* RLS Visibility Check */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-sm flex items-center gap-2"><Shield className="w-4 h-4" /> RLS Visibility — Meter Collection</CardTitle>
        </CardHeader>
        <CardContent className="space-y-0">
          {loadingMeters ? (
            <p className="text-sm text-muted-foreground">Running query...</p>
          ) : (
            <>
              <DiagRow
                label="Total Meter records returned by RLS"
                value={`${allMeters.length} records`}
                ok={allMeters.length > 0}
                warn={allMeters.length === 0}
                detail="This is what the frontend actually sees after RLS filtering. If 0 but you expect data, records have a different tenant_id."
              />
              <DiagRow
                label="Meters matching current tenant_id"
                value={`${metersMatchingTenant.length} / ${allMeters.length}`}
                ok={metersMatchingTenant.length === allMeters.length}
                warn={metersMatchingTenant.length < allMeters.length}
                detail={isSuperAdmin ? "Super admin sees all tenants" : "Should equal total if RLS is working correctly"}
              />
              <DiagRow
                label="Meters with NULL tenant_id"
                value={`${metersWithNullTenant.length} records`}
                ok={metersWithNullTenant.length === 0}
                detail="Records saved without tenant_id will be invisible to tenant users"
              />
              {!isSuperAdmin && (
                <DiagRow
                  label="Meters with mismatched tenant_id"
                  value={`${metersWithWrongTenant.length} records`}
                  ok={metersWithWrongTenant.length === 0}
                  detail="These records belong to another tenant and shouldn't be visible to you"
                />
              )}
              <DiagRow
                label="Meters with orphaned tenant_id (no Tenant record)"
                value={`${metersWithOrphanTenant.length} records`}
                ok={metersWithOrphanTenant.length === 0}
                warn={metersWithOrphanTenant.length > 0}
                detail="tenant_id exists but doesn't map to a Tenant record"
              />
            </>
          )}
        </CardContent>
      </Card>

      {/* Collection Summary */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-sm flex items-center gap-2"><Database className="w-4 h-4" /> Visible Records per Collection</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
            {[
              { label: "Meters", count: allMeters.length, loading: loadingMeters },
              { label: "Customers", count: customers.length },
              { label: "Transformers", count: transformers.length },
              { label: "Feeders", count: feeders.length },
              { label: "Poles", count: poles.length },
              { label: "Regions", count: regions.length },
              { label: "Tenants", count: tenants.length, loading: loadingTenants },
            ].map(({ label, count, loading }) => (
              <div key={label} className="border rounded-lg p-3 text-center">
                <div className="text-xl font-bold font-mono">{loading ? "..." : count}</div>
                <div className="text-xs text-muted-foreground">{label}</div>
                <Badge variant={count > 0 ? "default" : "secondary"} className="text-[10px] mt-1">
                  {count > 0 ? "has data" : "empty"}
                </Badge>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Meter tenant_id Breakdown */}
      {allMeters.length > 0 && (
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm">Meter Records — tenant_id Breakdown (first 20)</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <table className="w-full text-xs font-mono">
                <thead>
                  <tr className="border-b">
                    <th className="text-left py-2 pr-4">Record ID</th>
                    <th className="text-left py-2 pr-4">meter_number</th>
                    <th className="text-left py-2 pr-4">tenant_id on record</th>
                    <th className="text-left py-2">Match?</th>
                  </tr>
                </thead>
                <tbody>
                  {allMeters.slice(0, 20).map(m => {
                    const match = m.tenant_id === tenantId;
                    const isNull = !m.tenant_id;
                    return (
                      <tr key={m.id} className="border-b hover:bg-muted/30">
                        <td className="py-1.5 pr-4 text-muted-foreground">{m.id?.slice(0, 12)}...</td>
                        <td className="py-1.5 pr-4 font-semibold">{m.meter_number}</td>
                        <td className={`py-1.5 pr-4 ${isNull ? "text-red-500" : match ? "text-green-600" : "text-yellow-600"}`}>
                          {m.tenant_id || "NULL"}
                        </td>
                        <td className="py-1.5">
                          {isNull ? <span className="text-red-500">⚠ NULL</span>
                            : match ? <span className="text-green-600">✓ Match</span>
                            : isSuperAdmin ? <span className="text-blue-500">≠ (super_admin)</span>
                            : <span className="text-red-500">✗ Mismatch</span>}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
            <p className="text-xs text-muted-foreground mt-2">
              Your tenant_id: <span className="font-mono font-semibold">{tenantId || "NULL"}</span>
            </p>
          </CardContent>
        </Card>
      )}

      {/* Diagnosis Summary */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-sm">Diagnosis Summary</CardTitle>
        </CardHeader>
        <CardContent className="space-y-2 text-sm">
          {!tenantId && !isSuperAdmin && (
            <div className="flex gap-2 p-3 rounded-lg bg-red-50 border border-red-200 text-red-700">
              <XCircle className="w-4 h-4 flex-shrink-0 mt-0.5" />
              <div><strong>CRITICAL:</strong> Your user account has no tenant_id set in user.data. All entity creates will fail RLS validation. An admin must set your tenant_id.</div>
            </div>
          )}
          {tenantId && !tenantIds.has(tenantId) && !loadingTenants && (
            <div className="flex gap-2 p-3 rounded-lg bg-yellow-50 border border-yellow-200 text-yellow-700">
              <AlertCircle className="w-4 h-4 flex-shrink-0 mt-0.5" />
              <div><strong>WARNING:</strong> Your tenant_id ({tenantId}) does not match any Tenant record. Records will save but the Tenant lookup may fail.</div>
            </div>
          )}
          {metersWithNullTenant.length > 0 && (
            <div className="flex gap-2 p-3 rounded-lg bg-red-50 border border-red-200 text-red-700">
              <XCircle className="w-4 h-4 flex-shrink-0 mt-0.5" />
              <div><strong>{metersWithNullTenant.length} Meter records have NULL tenant_id.</strong> These were saved before the tenant_id fix was applied. They will be invisible to tenant-scoped users. Data needs to be re-imported or updated.</div>
            </div>
          )}
          {tenantId && allMeters.length > 0 && metersMatchingTenant.length === allMeters.length && (
            <div className="flex gap-2 p-3 rounded-lg bg-green-50 border border-green-200 text-green-700">
              <CheckCircle2 className="w-4 h-4 flex-shrink-0 mt-0.5" />
              <div>All visible Meter records have matching tenant_id. RLS is working correctly for Meters.</div>
            </div>
          )}
          {tenantId && allMeters.length === 0 && !loadingMeters && (
            <div className="flex gap-2 p-3 rounded-lg bg-yellow-50 border border-yellow-200 text-yellow-700">
              <AlertCircle className="w-4 h-4 flex-shrink-0 mt-0.5" />
              <div>No Meter records visible. Either no meters have been registered yet, or all existing meters were saved with a different tenant_id and are being blocked by RLS.</div>
            </div>
          )}
          {isSuperAdmin && (
            <div className="flex gap-2 p-3 rounded-lg bg-blue-50 border border-blue-200 text-blue-700">
              <Shield className="w-4 h-4 flex-shrink-0 mt-0.5" />
              <div>You are a <strong>super_admin</strong>. You can see all tenant data. tenant_id matching checks are bypassed for your role.</div>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}