import React, { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { base44 } from "@/api/base44Client";
import PageHeader from "@/components/shared/PageHeader";
import StatusBadge from "@/components/shared/StatusBadge";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Input } from "@/components/ui/input";
import { Plus, Key, Copy, Code2 } from "lucide-react";
import { toast } from "sonner";

const endpoints = [
  { name: "List Meters", url: "/api/v1/meters", method: "GET", description: "Retrieve all meters for a tenant" },
  { name: "Get Meter", url: "/api/v1/meters/:id", method: "GET", description: "Get meter details by ID" },
  { name: "Create Meter", url: "/api/v1/meters", method: "POST", description: "Register a new meter" },
  { name: "List Customers", url: "/api/v1/customers", method: "GET", description: "Retrieve all customers" },
  { name: "Get Readings", url: "/api/v1/readings/:meterId", method: "GET", description: "Get meter readings" },
  { name: "Submit Reading", url: "/api/v1/readings", method: "POST", description: "Submit a meter reading" },
  { name: "Get Alerts", url: "/api/v1/alerts", method: "GET", description: "Retrieve active alerts" },
  { name: "Vending Records", url: "/api/v1/vending", method: "GET", description: "Retrieve vending history" },
];

const methodColors = {
  GET: "bg-primary/10 text-primary",
  POST: "bg-info/10 text-info",
  PUT: "bg-warning/10 text-warning",
  DELETE: "bg-destructive/10 text-destructive",
};

export default function APICenter() {
  const queryClient = useQueryClient();

  const { data: apiKeys = [], isLoading } = useQuery({
    queryKey: ["api-keys"],
    queryFn: () => base44.entities.ApiKey.list("-created_date"),
    initialData: [],
  });

  const createKeyMutation = useMutation({
    mutationFn: () => base44.entities.ApiKey.create({
      key_name: `API Key ${apiKeys.length + 1}`,
      api_key: `eve_${Math.random().toString(36).substring(2, 15)}_${Date.now().toString(36)}`,
      status: "active",
      tenant_id: "master",
      permissions: ["read", "write"],
    }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["api-keys"] }),
  });

  const copyKey = (key) => {
    navigator.clipboard.writeText(key);
    toast.success("API key copied to clipboard");
  };

  return (
    <div className="space-y-6">
      <PageHeader title="API Management Center" description="API documentation, endpoint directory, and key management" />

      <Tabs defaultValue="endpoints">
        <TabsList>
          <TabsTrigger value="endpoints">Endpoints</TabsTrigger>
          <TabsTrigger value="keys">API Keys</TabsTrigger>
          <TabsTrigger value="auth">Authentication</TabsTrigger>
        </TabsList>

        <TabsContent value="endpoints" className="mt-4 space-y-3">
          {endpoints.map(ep => (
            <Card key={ep.url + ep.method} className="hover:shadow-sm transition-shadow">
              <CardContent className="p-4">
                <div className="flex items-start gap-3">
                  <Badge className={`${methodColors[ep.method]} font-mono text-xs px-2 border-0`}>{ep.method}</Badge>
                  <div className="flex-1">
                    <p className="font-medium text-sm">{ep.name}</p>
                    <p className="text-xs font-mono text-muted-foreground mt-0.5">{ep.url}</p>
                    <p className="text-xs text-muted-foreground mt-1">{ep.description}</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </TabsContent>

        <TabsContent value="keys" className="mt-4 space-y-4">
          <div className="flex justify-end">
            <Button onClick={() => createKeyMutation.mutate()} className="gap-2" disabled={createKeyMutation.isPending}>
              <Plus className="w-4 h-4" /> Generate API Key
            </Button>
          </div>
          {apiKeys.map(key => (
            <Card key={key.id}>
              <CardContent className="p-4 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <Key className="w-5 h-5 text-muted-foreground" />
                  <div>
                    <p className="font-medium text-sm">{key.key_name}</p>
                    <p className="text-xs font-mono text-muted-foreground">{key.api_key?.slice(0, 20)}...</p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <StatusBadge status={key.status} />
                  <Button variant="ghost" size="icon" onClick={() => copyKey(key.api_key)}>
                    <Copy className="w-4 h-4" />
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
          {apiKeys.length === 0 && !isLoading && (
            <p className="text-center text-muted-foreground py-8">No API keys generated yet</p>
          )}
        </TabsContent>

        <TabsContent value="auth" className="mt-4">
          <Card>
            <CardHeader><CardTitle className="text-base">Authentication Guide</CardTitle></CardHeader>
            <CardContent className="space-y-4">
              <p className="text-sm text-muted-foreground">All API requests must include your API key in the Authorization header:</p>
              <pre className="bg-muted p-4 rounded-lg text-sm font-mono overflow-x-auto">
{`Authorization: Bearer eve_your_api_key_here

# Example: List all meters
curl -X GET https://api.eve-electric.com/api/v1/meters \\
  -H "Authorization: Bearer eve_your_api_key" \\
  -H "Content-Type: application/json"`}
              </pre>
              <p className="text-sm text-muted-foreground">API keys are scoped to your tenant. You can only access data within your tenant's scope.</p>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}