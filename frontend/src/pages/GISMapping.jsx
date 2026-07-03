import React, { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { base44 } from "@/api/base44Client";
import PageHeader from "@/components/shared/PageHeader";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Search, MapPin, Gauge } from "lucide-react";
import { MapContainer, TileLayer, Marker, Popup } from "react-leaflet";
import StatusBadge from "@/components/shared/StatusBadge";
import "leaflet/dist/leaflet.css";
import L from "leaflet";

// Fix leaflet default icons
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon-2x.png",
  iconUrl: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon.png",
  shadowUrl: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-shadow.png",
});

const createIcon = (color) => new L.DivIcon({
  className: "custom-marker",
  html: `<div style="background:${color};width:14px;height:14px;border-radius:50%;border:3px solid white;box-shadow:0 2px 6px rgba(0,0,0,0.3);"></div>`,
  iconSize: [14, 14],
  iconAnchor: [7, 7],
});

const statusColors = {
  active: "#16a34a",
  installed: "#16a34a",
  faulty: "#dc2626",
  disconnected: "#f59e0b",
  removed: "#9ca3af",
};

export default function GISMapping() {
  const [search, setSearch] = useState("");

  const { data: meters = [] } = useQuery({
    queryKey: ["meters"],
    queryFn: () => base44.entities.Meter.list(),
    initialData: [],
  });

  const metersWithGPS = meters.filter(m => m.gps_lat && m.gps_lng);
  const filteredMeters = metersWithGPS.filter(m =>
    !search || m.meter_number?.toLowerCase().includes(search.toLowerCase()) ||
    m.transformer?.toLowerCase().includes(search.toLowerCase())
  );

  const center = filteredMeters.length > 0
    ? [filteredMeters[0].gps_lat, filteredMeters[0].gps_lng]
    : [6.5244, 3.3792]; // Lagos default

  return (
    <div className="space-y-6">
      <PageHeader
        title="GIS & Mapping"
        description="View meter installations on the map"
        actions={
          <div className="flex items-center gap-2 bg-muted rounded-lg px-3 py-1.5 w-72">
            <Search className="w-4 h-4 text-muted-foreground" />
            <Input
              placeholder="Search meter, transformer..."
              value={search}
              onChange={e => setSearch(e.target.value)}
              className="border-0 bg-transparent h-7 p-0 text-sm focus-visible:ring-0 shadow-none"
            />
          </div>
        }
      />

      {/* Legend */}
      <div className="flex flex-wrap gap-4">
        <div className="flex items-center gap-2 text-sm">
          <div className="w-3 h-3 rounded-full bg-green-600" /> Active
        </div>
        <div className="flex items-center gap-2 text-sm">
          <div className="w-3 h-3 rounded-full bg-red-600" /> Faulty
        </div>
        <div className="flex items-center gap-2 text-sm">
          <div className="w-3 h-3 rounded-full bg-amber-500" /> Offline
        </div>
      </div>

      <Card className="overflow-hidden">
        <CardContent className="p-0">
          <div className="h-[calc(100vh-280px)] min-h-[400px]">
            <MapContainer center={center} zoom={12} style={{ height: "100%", width: "100%" }}>
              <TileLayer
                attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
                url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
              />
              {filteredMeters.map(meter => (
                <Marker
                  key={meter.id}
                  position={[meter.gps_lat, meter.gps_lng]}
                  icon={createIcon(statusColors[meter.status] || "#9ca3af")}
                >
                  <Popup>
                    <div className="min-w-[200px]">
                      <div className="flex items-center gap-2 mb-2">
                        <Gauge className="w-4 h-4 text-primary" />
                        <span className="font-semibold">{meter.meter_number}</span>
                      </div>
                      <div className="space-y-1 text-sm">
                        <p><span className="text-muted-foreground">Type:</span> {meter.meter_type?.replace(/_/g, " ")}</p>
                        <p><span className="text-muted-foreground">Transformer:</span> {meter.transformer || "N/A"}</p>
                        <p><span className="text-muted-foreground">Status:</span> <span className="capitalize">{meter.status}</span></p>
                        {meter.installation_date && (
                          <p><span className="text-muted-foreground">Installed:</span> {meter.installation_date}</p>
                        )}
                      </div>
                    </div>
                  </Popup>
                </Marker>
              ))}
            </MapContainer>
          </div>
        </CardContent>
      </Card>

      {metersWithGPS.length === 0 && (
        <div className="text-center text-muted-foreground py-4">
          <MapPin className="w-8 h-8 mx-auto mb-2 opacity-50" />
          <p>No meters with GPS coordinates found. Add GPS coordinates to meters to see them on the map.</p>
        </div>
      )}
    </div>
  );
}