import React from "react";
import { useQuery } from "@tanstack/react-query";
import { base44 } from "@/api/base44Client";
import PageHeader from "@/components/shared/PageHeader";
import DataTable from "@/components/shared/DataTable";
import StatusBadge from "@/components/shared/StatusBadge";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { UserPlus } from "lucide-react";
import { format } from "date-fns";

const roleColors = {
  super_admin: "bg-primary/10 text-primary border-primary/20",
  admin: "bg-info/10 text-info border-info/20",
  manager: "bg-warning/10 text-warning border-warning/20",
  installer: "bg-primary/10 text-primary border-primary/20",
  analyst: "bg-muted text-muted-foreground",
  customer_support: "bg-muted text-muted-foreground",
  viewer: "bg-muted text-muted-foreground",
};

export default function UserManagement() {
  const { data: users = [], isLoading } = useQuery({
    queryKey: ["users"],
    queryFn: () => base44.entities.User.list("-created_date"),
    initialData: [],
  });

  const columns = [
    { header: "User", render: (row) => (
      <div>
        <p className="font-medium text-sm">{row.full_name || "—"}</p>
        <p className="text-xs text-muted-foreground">{row.email}</p>
      </div>
    )},
    { header: "Role", render: (row) => (
      <Badge variant="outline" className={`text-xs capitalize border ${roleColors[row.role] || "bg-muted text-muted-foreground"}`}>
        {row.role?.replace(/_/g, " ")}
      </Badge>
    )},
    { header: "Department", render: (row) => <span className="text-sm">{row.department || "—"}</span> },
    { header: "Phone", render: (row) => <span className="text-sm">{row.phone || "—"}</span> },
    { header: "Joined", render: (row) => (
      <span className="text-xs text-muted-foreground">
        {row.created_date ? format(new Date(row.created_date), "MMM d, yyyy") : "—"}
      </span>
    )},
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title="User Management"
        description="Manage platform users and roles"
        actions={
          <Button className="gap-2">
            <UserPlus className="w-4 h-4" /> Invite User
          </Button>
        }
      />
      <DataTable columns={columns} data={users} isLoading={isLoading} emptyMessage="No users found" />
    </div>
  );
}