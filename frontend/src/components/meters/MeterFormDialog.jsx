import React, { useState, useEffect } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

const emptyForm = {
  meter_no: "",
  serial_no: "",
  status: "Active"
};

export default function MeterFormDialog({
  open,
  onClose,
  meter,
  onSubmit,
  isLoading
}) {
  const [form, setForm] = useState(emptyForm);

  useEffect(() => {
    if (meter) {
      setForm({ ...emptyForm, ...meter });
    } else {
      setForm(emptyForm);
    }
  }, [meter, open]);

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-lg">
        <DialogHeader>
          <DialogTitle>
            {meter ? "Edit Meter" : "Register Meter"}
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-4">
          <div>
            <Label>Meter Number</Label>
            <Input
              value={form.meter_no}
              onChange={(e) =>
                setForm({ ...form, meter_no: e.target.value })
              }
            />
          </div>

          <div>
            <Label>Serial Number</Label>
            <Input
              value={form.serial_no}
              onChange={(e) =>
                setForm({ ...form, serial_no: e.target.value })
              }
            />
          </div>

          <div>
            <Label>Status</Label>
            <Select
              value={form.status}
              onValueChange={(value) =>
                setForm({ ...form, status: value })
              }
            >
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>

              <SelectContent>
                <SelectItem value="Active">Active</SelectItem>
                <SelectItem value="Inactive">Inactive</SelectItem>
                <SelectItem value="Faulty">Faulty</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={onClose}>
            Cancel
          </Button>

          <Button
            onClick={() => onSubmit(form)}
            disabled={!form.meter_no || isLoading}
          >
            {isLoading ? "Saving..." : "Save"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}