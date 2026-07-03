import React from "react";
import { Link, useLocation } from "react-router-dom";
import { cn } from "@/lib/utils";
import { X, Zap,
  LayoutDashboard, Users, Gauge, Wrench, Map,
  BarChart3, AlertTriangle, Shield, FileText,
  Code2, UserCog, Bell, ClipboardList, Settings,
  Activity, TrendingDown, Radio, Terminal, Layers, Cpu,
  FolderArchive, ClipboardCheck, TreePine, Scale,
  Building2, Server, Network, Waves, AreaChart
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";

const allNavItems = [
  { label: "Master Dashboard", icon: LayoutDashboard, path: "/" },
  { label: "NOC Monitor", icon: Activity, path: "/noc" },
  { label: "Revenue Protection", icon: TrendingDown, path: "/revenue" },
  { label: "Network Hierarchy", icon: Network, path: "/network-hierarchy" },
  { label: "Feeders", icon: Radio, path: "/feeders" },
  { label: "Transformers", icon: Zap, path: "/transformers" },
  { label: "Poles", icon: TreePine, path: "/poles" },
  { label: "Concentrators", icon: Server, path: "/concentrators" },
  { label: "GIS & Mapping", icon: Map, path: "/gis" },
  { label: "Meter Archive", icon: Gauge, path: "/meter-management" },
  { label: "AMI Commands", icon: Terminal, path: "/ami-commands" },
  { label: "Events & Alarms", icon: Bell, path: "/events-alarms" },
  { label: "Load Profile", icon: AreaChart, path: "/load-profile" },
  { label: "Firmware", icon: Cpu, path: "/firmware" },
  { label: "Customers", icon: Users, path: "/customers" },
  { label: "Installations", icon: Wrench, path: "/installations" },
  { label: "Work Orders", icon: ClipboardCheck, path: "/work-orders" },
  { label: "Consumption", icon: BarChart3, path: "/consumption" },
  { label: "Energy Loss", icon: AlertTriangle, path: "/energy-loss" },
  { label: "TX Loss Analysis", icon: Waves, path: "/transformer-loss" },
  { label: "Bypass Detection", icon: Shield, path: "/bypass" },
  { label: "Reconciliation", icon: Scale, path: "/reconciliation" },
  { label: "Reports", icon: FileText, path: "/reports" },
  { label: "Utility Accounts", icon: Building2, path: "/utility-management" },
  { label: "User Management", icon: UserCog, path: "/users" },
  { label: "Basic Parameters", icon: Layers, path: "/parameters" },
  { label: "API Center", icon: Code2, path: "/api-center" },
  { label: "Audit Logs", icon: ClipboardList, path: "/audit-logs" },
  { label: "Settings", icon: Settings, path: "/settings" },
];

export default function MobileSidebar({ open, onClose }) {
  const location = useLocation();
  if (!open) return null;

  return (
    <>
      <div className="fixed inset-0 bg-black/50 z-40 md:hidden" onClick={onClose} />
      <aside className="fixed left-0 top-0 h-screen w-[280px] z-50 md:hidden bg-sidebar text-sidebar-foreground border-r border-sidebar-border flex flex-col">
        <div className="flex items-center justify-between px-4 h-16 border-b border-sidebar-border flex-shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-lg bg-sidebar-primary flex items-center justify-center">
              <Zap className="w-5 h-5 text-sidebar-primary-foreground" />
            </div>
            <div>
              <h1 className="text-sm font-bold text-sidebar-primary-foreground">EVE Electric</h1>
              <p className="text-[10px] text-sidebar-foreground/60 font-medium tracking-widest uppercase">AMI Platform</p>
            </div>
          </div>
          <Button variant="ghost" size="icon" onClick={onClose} className="text-sidebar-foreground">
            <X className="w-5 h-5" />
          </Button>
        </div>
        <ScrollArea className="flex-1 py-3">
          <nav className="space-y-0.5 px-2">
            {allNavItems.map(item => {
              const isActive = location.pathname === item.path ||
                (item.path !== "/" && location.pathname.startsWith(item.path));
              const Icon = item.icon;
              return (
                <Link
                  key={item.path}
                  to={item.path}
                  onClick={onClose}
                  className={cn(
                    "flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all",
                    isActive
                      ? "bg-sidebar-primary text-sidebar-primary-foreground"
                      : "text-sidebar-foreground/70 hover:text-sidebar-foreground hover:bg-sidebar-accent"
                  )}
                >
                  <Icon className="w-[18px] h-[18px]" />
                  <span>{item.label}</span>
                </Link>
              );
            })}
          </nav>
        </ScrollArea>
      </aside>
    </>
  );
}