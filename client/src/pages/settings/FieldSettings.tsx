import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import SettingsBreadcrumb from "@/components/SettingsBreadcrumb";
import { Plus, GripVertical, Pencil, Trash2 } from "lucide-react";

interface Field {
  id: string;
  name: string;
  label: string;
  type: "text" | "number" | "date" | "select" | "currency";
  required: boolean;
  aiExtractable: boolean;
  isCustom: boolean;
}

const standardFields: Field[] = [
  { id: "1", name: "invoice_number", label: "Invoice Number", type: "text", required: true, aiExtractable: true, isCustom: false },
  { id: "2", name: "vendor_name", label: "Vendor Name", type: "text", required: true, aiExtractable: true, isCustom: false },
  { id: "3", name: "invoice_date", label: "Invoice Date", type: "date", required: true, aiExtractable: true, isCustom: false },
  { id: "4", name: "due_date", label: "Due Date", type: "date", required: true, aiExtractable: true, isCustom: false },
  { id: "5", name: "amount", label: "Total Amount", type: "currency", required: true, aiExtractable: true, isCustom: false },
  { id: "6", name: "tax_amount", label: "Tax Amount", type: "currency", required: false, aiExtractable: true, isCustom: false },
  { id: "7", name: "po_number", label: "PO Number", type: "text", required: false, aiExtractable: true, isCustom: false },
  { id: "8", name: "currency", label: "Currency", type: "select", required: true, aiExtractable: true, isCustom: false },
];

const initialCustomFields: Field[] = [
  { id: "c1", name: "project_code", label: "Project Code", type: "text", required: false, aiExtractable: true, isCustom: true },
  { id: "c2", name: "department", label: "Department", type: "select", required: false, aiExtractable: false, isCustom: true },
];

export default function FieldSettings() {
  const [customFields, setCustomFields] = useState<Field[]>(initialCustomFields);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingField, setEditingField] = useState<Field | null>(null);
  const [newField, setNewField] = useState({ name: "", label: "", type: "text" as Field["type"], required: false, aiExtractable: true });

  const handleAddField = () => {
    if (!newField.name || !newField.label) return;
    const field: Field = {
      id: `c${Date.now()}`,
      name: newField.name.toLowerCase().replace(/\s+/g, "_"),
      label: newField.label,
      type: newField.type,
      required: newField.required,
      aiExtractable: newField.aiExtractable,
      isCustom: true,
    };
    setCustomFields([...customFields, field]);
    setNewField({ name: "", label: "", type: "text", required: false, aiExtractable: true });
    setIsDialogOpen(false);
  };

  const handleDeleteField = (id: string) => {
    setCustomFields(customFields.filter(f => f.id !== id));
  };

  const renderFieldTable = (fields: Field[], title: string, description: string, isEditable: boolean) => (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <CardTitle>{title}</CardTitle>
            <CardDescription>{description}</CardDescription>
          </div>
          {isEditable && (
            <Button size="sm" onClick={() => setIsDialogOpen(true)} data-testid="button-add-field">
              <Plus className="h-4 w-4 mr-2" />
              Add Field
            </Button>
          )}
        </div>
      </CardHeader>
      <CardContent>
        <Table>
          <TableHeader>
            <TableRow>
              {isEditable && <TableHead className="w-10"></TableHead>}
              <TableHead>Field Name</TableHead>
              <TableHead>Label</TableHead>
              <TableHead>Type</TableHead>
              <TableHead>Required</TableHead>
              <TableHead>AI Extractable</TableHead>
              {isEditable && <TableHead className="text-right">Actions</TableHead>}
            </TableRow>
          </TableHeader>
          <TableBody>
            {fields.map((field) => (
              <TableRow key={field.id} data-testid={`row-field-${field.id}`}>
                {isEditable && (
                  <TableCell>
                    <GripVertical className="h-4 w-4 text-muted-foreground cursor-grab" />
                  </TableCell>
                )}
                <TableCell className="font-mono text-sm">{field.name}</TableCell>
                <TableCell>{field.label}</TableCell>
                <TableCell>
                  <Badge variant="outline" className="capitalize">{field.type}</Badge>
                </TableCell>
                <TableCell>
                  <Switch checked={field.required} disabled={!isEditable} />
                </TableCell>
                <TableCell>
                  <Switch checked={field.aiExtractable} disabled={!isEditable} />
                </TableCell>
                {isEditable && (
                  <TableCell className="text-right">
                    <div className="flex justify-end gap-1">
                      <Button variant="ghost" size="icon" className="h-8 w-8" data-testid={`button-edit-field-${field.id}`}>
                        <Pencil className="h-4 w-4" />
                      </Button>
                      <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => handleDeleteField(field.id)} data-testid={`button-delete-field-${field.id}`}>
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </TableCell>
                )}
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  );

  return (
    <div className="space-y-6" data-testid="page-field-settings">
      <SettingsBreadcrumb items={[{ label: "Field Settings" }]} />

      <div>
        <h1 className="text-2xl font-semibold">Field Settings</h1>
        <p className="text-muted-foreground text-sm mt-1">Manage standard invoice fields and create custom fields</p>
      </div>

      {renderFieldTable(standardFields, "Standard Fields", "Core invoice fields required for processing", false)}
      {renderFieldTable(customFields, "Custom Fields", "Additional fields specific to your organization", true)}

      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Add Custom Field</DialogTitle>
            <DialogDescription>Create a new custom field for invoice data capture</DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="field-label">Field Label</Label>
              <Input
                id="field-label"
                value={newField.label}
                onChange={(e) => setNewField({ ...newField, label: e.target.value, name: e.target.value })}
                placeholder="e.g., Project Code"
                data-testid="input-field-label"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="field-type">Field Type</Label>
              <Select value={newField.type} onValueChange={(v: Field["type"]) => setNewField({ ...newField, type: v })}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="text">Text</SelectItem>
                  <SelectItem value="number">Number</SelectItem>
                  <SelectItem value="date">Date</SelectItem>
                  <SelectItem value="currency">Currency</SelectItem>
                  <SelectItem value="select">Dropdown</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="flex items-center justify-between">
              <Label htmlFor="field-required">Required Field</Label>
              <Switch
                id="field-required"
                checked={newField.required}
                onCheckedChange={(checked) => setNewField({ ...newField, required: checked })}
              />
            </div>
            <div className="flex items-center justify-between">
              <Label htmlFor="field-ai">AI Extractable</Label>
              <Switch
                id="field-ai"
                checked={newField.aiExtractable}
                onCheckedChange={(checked) => setNewField({ ...newField, aiExtractable: checked })}
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsDialogOpen(false)} data-testid="button-cancel-add-field">Cancel</Button>
            <Button onClick={handleAddField} data-testid="button-submit-add-field">Add Field</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
