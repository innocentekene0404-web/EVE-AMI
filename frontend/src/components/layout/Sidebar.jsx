import React, { useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { cn } from "@/lib/utils";
import {
  LayoutDashboard, Users, Gauge, Wrench, Map,
  BarChart3, AlertTriangle, Shield, FileText,
  Code2, UserCog, Bell, ClipboardList, Settings,
  ChevronLeft, ChevronRight, Zap, LogOut, Activity,
  Server, Cpu, Layers, Radio, TrendingDown,
  Terminal, FolderArchive, ClipboardCheck, TreePine,
  Scale, Building2, GitBranch, Waves, Network, AreaChart
} from "lucide-react";
import { base44 } from "@/api/base44Client";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { TooltipProvider, Tooltip, TooltipTrigger, TooltipContent } from "@/components/ui/tooltip";
import SidebarSection from "./SidebarSection";

const navSections = [
  {
    label: "Overview",
    items: [
      { label: "Master Dashboard", icon: LayoutDashboard, path: "/" },
      { label: "NOC Monitor", icon: Activity, path: "/noc" },
      { label: "Revenue Protection", icon: TrendingDown, path: "/revenue" },
    ]
  },
  {
    label: "Network",
    items: [
      { label: "Network Hierarchy", icon: Network, path: "/network-hierarchy" },
      { label: "Feeders", icon: Radio, path: "/feeders" },
      { label: "Transformers", icon: Zap, path: "/transformers" },
      { label: "Poles", icon: TreePine, path: "/poles" },
      { label: "Concentrators", icon: Server, path: "/concentrators" },
      { label: "GIS & Mapping", icon: Map, path: "/gis" },
    ]
  },
  {
    label: "Meters",
    items: [
      { label: "Meter Archive", icon: Gauge, path: "/meter-management" },
      { label: "AMI Commands", icon: Terminal, path: "/ami-commands" },
      { label: "Events & Alarms", icon: Bell, path: "/events-alarms" },
      { label: "Load Profile", icon: AreaChart, path: "/load-profile" },
      { label: "Firmware", icon: Cpu, path: "/firmware" },
    ]
  },
  {
    label: "Customer Ops",
    items: [
      { label: "Customers", icon: Users, path: "/customers" },
      { label: "Installations", icon: Wrench, path: "/installations" },
      { label: "Work Orders", icon: ClipboardCheck, path: "/work-orders" },
    ]
  },
  {
    label: "Analytics",
    items: [
      { label: "Consumption", icon: BarChart3, path: "/consumption" },
      { label: "Energy Loss", icon: AlertTriangle, path: "/energy-loss" },
      { label: "TX Loss Analysis", icon: Waves, path: "/transformer-loss" },
      { label: "Bypass Detection", icon: Shield, path: "/bypass" },
      { label: "Reconciliation", icon: Scale, path: "/reconciliation" },
      { label: "Reports", icon: FileText, path: "/reports" },
    ]
  },
  {
    label: "Administration",
    items: [
      { label: "Utility Accounts", icon: Building2, path: "/utility-management" },
      { label: "User Management", icon: UserCog, path: "/users" },
      { label: "Basic Parameters", icon: Layers, path: "/parameters" },
      { label: "API Center", icon: Code2, path: "/api-center" },
      { label: "Audit Logs", icon: ClipboardList, path: "/audit-logs" },
      { label: "Settings", icon: Settings, path: "/settings" },
    ]
  },
];

export default function Sidebar() {
  const [collapsed, setCollapsed] = useState(false);
  const location = useLocation();

  return (
    <TooltipProvider delayDuration={0}>
      <aside
        className={cn(
          "fixed left-0 top-0 h-screen z-40 flex flex-col transition-all duration-300 ease-in-out",
          "bg-sidebar text-sidebar-foreground border-r border-sidebar-border",
          collapsed ? "w-[68px]" : "w-[260px]"
        )}
      >
        {/* Brand */}
        <div className="flex items-center gap-3 px-4 h-16 border-b border-sidebar-border flex-shrink-0">
          <div className="w-9 h-9 rounded-lg bg-sidebar-primary flex items-center justify-center flex-shrink-0">
            <Zap className="w-5 h-5 text-sidebar-primary-foreground" />
          </div>
          {!collapsed && (
            <div className="overflow-hidden">
              <h1 className="text-sm font-bold tracking-tight text-sidebar-primary-foreground truncate">EVE Electric</h1>
              <p className="text-[10px] text-sidebar-foreground/60 font-medium tracking-widest uppercase">AMI Platform</p>
            </div>
          )}
        </div>

        {/* Navigation */}
        <ScrollArea className="flex-1 py-3">
          <nav className="space-y-3 px-2">
            {collapsed ? (
              // Collapsed: show all items as icon tooltips
              <div className="space-y-0.5">
                {navSections.flatMap(s => s.items).map(item => {
                  const isActive = location.pathname === item.path || (item.path !== "/" && location.pathname.startsWith(item.path));
                  const Icon = item.icon;
                  return (
                    <Tooltip key={item.path}>
                      <TooltipTrigger asChild>
                        <Link
                          to={item.path}
                          className={cn(
                            "flex items-center justify-center w-full h-9 rounded-lg transition-all",
                            isActive ? "bg-sidebar-primary text-sidebar-primary-foreground" : "text-sidebar-foreground/70 hover:text-sidebar-foreground hover:bg-sidebar-accent"
                          )}
                        >
                          <Icon className="w-[18px] h-[18px]" />
                        </Link>
                      </TooltipTrigger>
                      <TooltipContent side="right">{item.label}</TooltipContent>
                    </Tooltip>
                  );
                })}
              </div>
            ) : (
              navSections.map(section => (
                <SidebarSection key={section.label} section={section} collapsed={collapsed} />
              ))
            )}
          </nav>
        </ScrollArea>

        {/* Bottom actions */}
        <div className="border-t border-sidebar-border p-2 space-y-1">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => base44.auth.logout()}
            className={cn(
              "text-sidebar-foreground/70 hover:text-sidebar-foreground hover:bg-sidebar-accent",
              collapsed ? "w-full justify-center px-0" : "w-full justify-start gap-3"
            )}
          >
            <LogOut className="w-[18px] h-[18px] flex-shrink-0" />
            {!collapsed && <span>Sign Out</span>}
          </Button>
          <Button
            variant="ghost"
            size="icon"
            onClick={() => setCollapsed(!collapsed)}
            className="w-full flex justify-center text-sidebar-foreground/50 hover:text-sidebar-foreground"
          >
            {collapsed ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
          </Button>
        </div>
      </aside>
    </TooltipProvider>
  );
}