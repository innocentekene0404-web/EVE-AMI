import React, { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { base44 } from "@/api/base44Client";
import PageHeader from "@/components/shared/PageHeader";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Power, PowerOff, Clock, RefreshCw, Settings2, Wifi,
  Zap, FileText, BarChart3, Terminal, Send, CheckCircle2, AlertCircle
} from "lucide-react";
import { toast } from "sonner";

const CommandLog = ({ logs }) => (
  <div className="font-mono text-xs space-y-1 bg-muted/30 rounded-lg p-3 max-h-48 overflow-y-auto">
    {logs.length === 0 ? (
      <div className="text-muted-foreground py-4 text-center">No commands issued yet</div>
    ) : logs.map((log, i) => (
      <div key={i} className={`flex items-start gap-2 ${log.success ? "text-primary" : "text-destructive"}`}>
        {log.success ? <CheckCircle2 className="w-3 h-3 mt-0.5 flex-shrink-0" /> : <AlertCircle className="w-3 h-3 mt-0.5 flex-shrink-0" />}
        <span className="text-muted-foreground">[{log.time}]</span>
        <span>{log.command}</span>
        <span className="ml-auto">{log.meter}</span>
      </div>
    ))}
  </div>
);

export default function AMICommandCenter() {
  const [selectedMeter, setSelectedMeter] = useState("");
  const [commandLogs, setCommandLogs] = useState([]);
  const [loading, setLoading] = useState(null);

  const { data: meters = [] } = useQuery({
    queryKey: ["meters-cmd"],
    queryFn: () => base44.entities.Meter.list(),
  });

  const issueCommand = (commandName) => {
    if (!selectedMeter) { toast.error("Please select a meter first"); return; }
    const meter = meters.find(m => m.id === selectedMeter);
    setLoading(commandName);
    setTimeout(() => {
      const newLog = {
        time: new Date().toLocaleTimeString(),
        command: commandName,
        meter: meter?.meter_number || selectedMeter,
        success: Math.random() > 0.2,
      };
      setCommandLogs(prev => [newLog, ...prev]);
      setLoading(null);
      if (newLog.success) {
        toast.success(`${commandName} executed successfully`);
      } else {
        toast.error(`${commandName} failed — meter may be offline`);
      }
    }, 1500);
  };

  const commands = [
    { group: "Control", items: [
      { name: "Remote Disconnect", icon: PowerOff, color: "text-destructive", desc: "Disconnect meter supply" },
      { name: "Remote Reconnect", icon: Power, color: "text-primary", desc: "Reconnect meter supply" },
    ]},
    { group: "Synchronization", items: [
      { name: "Clock Sync", icon: Clock, color: "text-info", desc: "Synchronize meter clock" },
      { name: "Meter Ping", icon: Wifi, color: "text-primary", desc: "Test meter communication" },
    ]},
    { group: "Configuration", items: [
      { name: "Tariff Update", icon: Settings2, color: "text-warning", desc: "Push tariff parameters" },
      { name: "Parameter Config", icon: Terminal, color: "text-warning", desc: "Update meter parameters" },
    ]},
    { group: "Data Retrieval", items: [
      { name: "Read Instantaneous", icon: Zap, color: "text-info", desc: "Read real-time values" },
      { name: "Read Events", icon: AlertCircle, color: "text-info", desc: "Read meter event log" },
      { name: "Read Load Profile", icon: BarChart3, color: "text-info", desc: "Retrieve load profile data" },
      { name: "Read Billing Data", icon: FileText, color: "text-info", desc: "Read billing registers" },
    ]},
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title="AMI Command Center"
        description="Remote meter operations and command execution"
      />

      <Card>
        <CardContent className="p-4">
          <div className="flex flex-wrap gap-4 items-end">
            <div className="flex-1 min-w-[250px]">
              <Label>Select Target Meter</Label>
              <Select value={selectedMeter} onValueChange={setSelectedMeter}>
                <SelectTrigger>
                  <SelectValue placeholder="Choose a meter..." />
                </SelectTrigger>
                <SelectContent>
                  {meters.map(m => (
                    <SelectItem key={m.id} value={m.id}>
                      {m.meter_number} {m.serial_number ? `(${m.serial_number})` : ""}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            {selectedMeter && (
              <Badge className="bg-primary/10 text-primary border-primary/20">
                {meters.find(m => m.id === selectedMeter)?.status || "unknown"} status
              </Badge>
            )}
          </div>
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {commands.map((group) => (
          <Card key={group.group}>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm uppercase tracking-wider text-muted-foreground">{group.group}</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              {group.items.map(cmd => (
                <div key={cmd.name} className="flex items-center justify-between p-3 rounded-lg border bg-muted/10 hover:bg-muted/20">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-lg bg-card border flex items-center justify-center">
                      <cmd.icon className={`w-4 h-4 ${cmd.color}`} />
                    </div>
                    <div>
                      <div className="text-sm font-medium">{cmd.name}</div>
                      <div className="text-xs text-muted-foreground">{cmd.desc}</div>
                    </div>
                  </div>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => issueCommand(cmd.name)}
                    disabled={!selectedMeter || loading === cmd.name}
                    className="flex-shrink-0"
                  >
                    {loading === cmd.name ? (
                      <RefreshCw className="w-3 h-3 animate-spin" />
                    ) : (
                      <Send className="w-3 h-3" />
                    )}
                  </Button>
                </div>
              ))}
            </CardContent>
          </Card>
        ))}
      </div>

      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-base flex items-center gap-2">
            <Terminal className="w-4 h-4" />
            Command Log
          </CardTitle>
        </CardHeader>
        <CardContent>
          <CommandLog logs={commandLogs} />
        </CardContent>
      </Card>
    </div>
  );
}