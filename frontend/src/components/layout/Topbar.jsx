import React from "react";
import { Bell, Search, Menu } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { useAuth } from "@/lib/AuthContext";
import { useQuery } from "@tanstack/react-query";
import { base44 } from "@/api/base44Client";
import { Link } from "react-router-dom";

export default function TopBar({ onMenuToggle }) {
  const { user } = useAuth();
  
  const { data: alerts = [] } = useQuery({
    queryKey: ["unread-alerts"],
    queryFn: () => base44.entities.Alert.filter({ is_read: false }, "-created_date", 5),
    initialData: [],
  });

  const initials = user?.full_name
    ? user.full_name.split(" ").map(n => n[0]).join("").toUpperCase().slice(0, 2)
    : "U";

  return (
    <header className="h-16 border-b border-border bg-card/80 backdrop-blur-sm flex items-center justify-between px-4 md:px-6 sticky top-0 z-30">
      <div className="flex items-center gap-3">
        <Button variant="ghost" size="icon" className="md:hidden" onClick={onMenuToggle}>
          <Menu className="w-5 h-5" />
        </Button>
        <div className="hidden md:flex items-center gap-2 bg-muted rounded-lg px-3 py-1.5 w-80">
          <Search className="w-4 h-4 text-muted-foreground" />
          <Input
            placeholder="Search meters, customers, tenants..."
            className="border-0 bg-transparent h-7 p-0 text-sm focus-visible:ring-0 shadow-none"
          />
        </div>
      </div>

      <div className="flex items-center gap-2">
        <Link to="/notifications">
          <Button variant="ghost" size="icon" className="relative">
            <Bell className="w-[18px] h-[18px]" />
            {alerts.length > 0 && (
              <Badge className="absolute -top-1 -right-1 h-4 w-4 p-0 flex items-center justify-center text-[10px] bg-destructive text-destructive-foreground">
                {alerts.length}
              </Badge>
            )}
          </Button>
        </Link>
        <div className="flex items-center gap-2 pl-2 border-l border-border">
          <Avatar className="w-8 h-8">
            <AvatarFallback className="bg-primary text-primary-foreground text-xs font-semibold">
              {initials}
            </AvatarFallback>
          </Avatar>
          <div className="hidden md:block">
            <p className="text-sm font-medium leading-none">{user?.full_name || "User"}</p>
            <p className="text-xs text-muted-foreground capitalize">{user?.role || "admin"}</p>
          </div>
        </div>
      </div>
    </header>
  );
}