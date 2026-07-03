import React, { useState, useRef } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "../ui/dialog";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Upload, Download, AlertCircle, CheckCircle2, XCircle, FileSpreadsheet, Loader2 } from "lucide-react";
import { toast } from "sonner";

/**
 * BulkImportDialog - Reusable CSV/Excel import component
 *
 * Props:
 *   open: boolean
 *   onClose: () => void
 *   entityName: string  (e.g. "Meter", "Customer")
 *   columns: Array<{ key: string, label: string, required?: boolean, transform?: (val) => any }>
 *   onImport: (rows: object[]) => Promise<{ success: number, failed: number, errors: string[] }>
 *   templateFileName: string
 */
export default function BulkImportDialog({ open, onClose, entityName, columns, onImport, templateFileName }) {
  const [step, setStep] = useState("upload"); // upload | preview | importing | summary
  const [rows, setRows] = useState([]);
  const [validationErrors, setValidationErrors] = useState([]);
  const [summary, setSummary] = useState(null);
  const [importing, setImporting] = useState(false);
  const fileRef = useRef();

  const reset = () => {
    setStep("upload");
    setRows([]);
    setValidationErrors([]);
    setSummary(null);
    setImporting(false);
  };

  const handleClose = () => { reset(); onClose(); };

  const downloadTemplate = () => {
    const header = columns.map(c => c.key).join(",");
    const blob = new Blob([header + "\n"], { type: "text/csv" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = templateFileName || `${entityName.toLowerCase()}_template.csv`;
    a.click();
  };

  const parseCSV = (text) => {
    const lines = text.split(/\r?\n/).filter(l => l.trim());
    if (lines.length < 2) return { headers: [], data: [] };
    const headers = lines[0].split(",").map(h => h.trim().replace(/^"|"$/g, ""));
    const data = lines.slice(1).map(line => {
      const vals = line.split(",").map(v => v.trim().replace(/^"|"$/g, ""));
      const obj = {};
      headers.forEach((h, i) => { obj[h] = vals[i] || ""; });
      return obj;
    });
    return { headers, data };
  };

  const handleFile = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.name.match(/\.(csv|xlsx|xls)$/i)) {
      toast.error("Only CSV, XLS, and XLSX files are supported");
      return;
    }
    const reader = new FileReader();
    reader.onload = (ev) => {
      const text = ev.target.result;
      const { data } = parseCSV(text);

      if (!data.length) { toast.error("File is empty or has no data rows"); return; }

      // Map columns and apply transforms
      const mapped = data.map((raw, rowIdx) => {
        const obj = {};
        columns.forEach(col => {
          let val = raw[col.key] ?? raw[col.label] ?? "";
          if (col.transform && val !== "") val = col.transform(val);
          obj[col.key] = val;
        });
        obj._rowIndex = rowIdx + 2; // 1-indexed, +1 for header
        return obj;
      });

      // Validate required fields
      const errors = [];
      mapped.forEach(row => {
        columns.filter(c => c.required).forEach(col => {
          if (!row[col.key] || row[col.key] === "") {
            errors.push(`Row ${row._rowIndex}: "${col.label}" is required`);
          }
        });
      });

      setRows(mapped);
      setValidationErrors(errors);
      setStep("preview");
    };
    reader.readAsText(file);
    e.target.value = "";
  };

  const handleImport = async () => {
    if (validationErrors.length > 0) {
      toast.error("Fix validation errors before importing");
      return;
    }
    setImporting(true);
    setStep("importing");
    const cleanRows = rows.map(({ _rowIndex, ...rest }) => rest);
    const result = await onImport(cleanRows);
    setSummary(result);
    setStep("summary");
    setImporting(false);
  };

  const previewCols = columns.slice(0, 6); // Show first 6 cols in preview

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className="sm:max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Upload className="w-4 h-4 text-primary" />
            Import {entityName}s
          </DialogTitle>
        </DialogHeader>

        {/* STEP: Upload */}
        {step === "upload" && (
          <div className="space-y-6 py-2">
            <div
              className="border-2 border-dashed border-border rounded-xl p-10 text-center cursor-pointer hover:border-primary/50 hover:bg-muted/20 transition-colors"
              onClick={() => fileRef.current?.click()}
            >
              <FileSpreadsheet className="w-10 h-10 mx-auto mb-3 text-muted-foreground/50" />
              <p className="text-sm font-medium mb-1">Click to browse or drag & drop</p>
              <p className="text-xs text-muted-foreground">Supports CSV, XLS, XLSX</p>
              <input ref={fileRef} type="file" accept=".csv,.xls,.xlsx" className="hidden" onChange={handleFile} />
            </div>
            <div className="flex items-center justify-between p-3 bg-muted/40 rounded-lg">
              <div>
                <p className="text-xs font-medium">Don't have a template?</p>
                <p className="text-xs text-muted-foreground">Download the template with correct column headers</p>
              </div>
              <Button variant="outline" size="sm" onClick={downloadTemplate}>
                <Download className="w-4 h-4" /> Download Template
              </Button>
            </div>
            <div className="space-y-1">
              <p className="text-xs font-medium text-muted-foreground">Expected Columns:</p>
              <div className="flex flex-wrap gap-1.5">
                {columns.map(c => (
                  <Badge key={c.key} variant={c.required ? "default" : "secondary"} className="text-xs">
                    {c.key}{c.required ? " *" : ""}
                  </Badge>
                ))}
              </div>
              <p className="text-xs text-muted-foreground mt-1">* Required fields</p>
            </div>
          </div>
        )}

        {/* STEP: Preview */}
        {step === "preview" && (
          <div className="space-y-4 py-2">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Badge variant="outline" className="text-xs">{rows.length} rows detected</Badge>
                {validationErrors.length > 0 && (
                  <Badge variant="destructive" className="text-xs">{validationErrors.length} errors</Badge>
                )}
              </div>
              <Button variant="outline" size="sm" onClick={() => setStep("upload")}>Change File</Button>
            </div>

            {validationErrors.length > 0 && (
              <div className="bg-destructive/5 border border-destructive/20 rounded-lg p-3 space-y-1 max-h-32 overflow-y-auto">
                <p className="text-xs font-semibold text-destructive flex items-center gap-1.5">
                  <AlertCircle className="w-3.5 h-3.5" /> Validation Errors
                </p>
                {validationErrors.map((err, i) => (
                  <p key={i} className="text-xs text-destructive/80">{err}</p>
                ))}
              </div>
            )}

            <div className="overflow-x-auto rounded-lg border">
              <table className="w-full text-xs">
                <thead>
                  <tr className="bg-muted/40 border-b">
                    <th className="px-3 py-2 text-left font-semibold text-muted-foreground">#</th>
                    {previewCols.map(c => (
                      <th key={c.key} className="px-3 py-2 text-left font-semibold text-muted-foreground whitespace-nowrap">{c.label}</th>
                    ))}
                    {columns.length > 6 && <th className="px-3 py-2 text-muted-foreground">+{columns.length - 6} more</th>}
                  </tr>
                </thead>
                <tbody>
                  {rows.slice(0, 10).map((row, i) => (
                    <tr key={i} className="border-b hover:bg-muted/20">
                      <td className="px-3 py-2 text-muted-foreground">{row._rowIndex}</td>
                      {previewCols.map(c => (
                        <td key={c.key} className="px-3 py-2 max-w-[120px] truncate">{row[c.key] || "—"}</td>
                      ))}
                      {columns.length > 6 && <td className="px-3 py-2 text-muted-foreground">...</td>}
                    </tr>
                  ))}
                </tbody>
              </table>
              {rows.length > 10 && (
                <div className="px-3 py-2 text-xs text-muted-foreground bg-muted/20 border-t">
                  ... and {rows.length - 10} more rows
                </div>
              )}
            </div>
          </div>
        )}

        {/* STEP: Importing */}
        {step === "importing" && (
          <div className="flex flex-col items-center justify-center py-16 gap-4">
            <Loader2 className="w-10 h-10 text-primary animate-spin" />
            <p className="text-sm font-medium">Importing {rows.length} records...</p>
            <p className="text-xs text-muted-foreground">Please wait, do not close this window</p>
          </div>
        )}

        {/* STEP: Summary */}
        {step === "summary" && summary && (
          <div className="space-y-4 py-2">
            <div className="grid grid-cols-2 gap-3">
              <div className="bg-primary/5 border border-primary/20 rounded-lg p-4 text-center">
                <div className="text-2xl font-bold text-primary">{summary.total}</div>
                <div className="text-xs text-muted-foreground">Total Rows</div>
              </div>
              <div className="bg-green-50 border border-green-200 rounded-lg p-4 text-center">
                <div className="text-2xl font-bold text-green-600">{summary.success}</div>
                <div className="text-xs text-muted-foreground">Successful</div>
              </div>
              <div className="bg-destructive/5 border border-destructive/20 rounded-lg p-4 text-center">
                <div className="text-2xl font-bold text-destructive">{summary.failed}</div>
                <div className="text-xs text-muted-foreground">Failed</div>
              </div>
              <div className="bg-muted/40 border rounded-lg p-4 text-center">
                <div className="text-2xl font-bold">{summary.duplicates || 0}</div>
                <div className="text-xs text-muted-foreground">Duplicates Skipped</div>
              </div>
            </div>

            {summary.errors?.length > 0 && (
              <div className="bg-destructive/5 border border-destructive/20 rounded-lg p-3 space-y-1 max-h-40 overflow-y-auto">
                <p className="text-xs font-semibold text-destructive flex items-center gap-1.5">
                  <XCircle className="w-3.5 h-3.5" /> Failed Records
                </p>
                {summary.errors.map((err, i) => (
                  <p key={i} className="text-xs text-destructive/80">{err}</p>
                ))}
              </div>
            )}

            {summary.success > 0 && (
              <div className="flex items-center gap-2 text-green-600 text-sm">
                <CheckCircle2 className="w-4 h-4" />
                {summary.success} records imported successfully and saved to database
              </div>
            )}
          </div>
        )}

        <DialogFooter>
          {step === "upload" && (
            <Button variant="outline" onClick={handleClose}>Cancel</Button>
          )}
          {step === "preview" && (
            <>
              <Button variant="outline" onClick={handleClose}>Cancel</Button>
              <Button onClick={handleImport} disabled={validationErrors.length > 0}>
                <Upload className="w-4 h-4" /> Import {rows.length} Records
              </Button>
            </>
          )}
          {step === "summary" && (
            <>
              <Button variant="outline" onClick={() => { reset(); }}>Import More</Button>
              <Button onClick={handleClose}>Done</Button>
            </>
          )}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}