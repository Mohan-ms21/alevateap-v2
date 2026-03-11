import { useState, useMemo, useRef, useEffect } from "react";
import { Link, useLocation } from "wouter";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from "@/components/ui/table";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select";
import {
  Tooltip, TooltipContent, TooltipTrigger,
} from "@/components/ui/tooltip";
import {
  Sheet, SheetContent,
} from "@/components/ui/sheet";
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Building2, ChevronLeft, ChevronRight, Search, RefreshCw, Download, Copy,
  MoreHorizontal, ExternalLink, FileText, Eye, EyeOff, Lock, Camera, X, Plus,
  MapPin, Shield, AlertTriangle, CheckCircle2, Clock, XCircle, Pencil, Trash2,
} from "lucide-react";
import {
  mockEntities, ERP_NATIVE_TERMS, ENTITY_TYPE_COLORS, ENTITY_STATUS_COLORS,
  formatCurrencyValue, formatNumber,
} from "@/data/masterDataMockData";
import type {
  Entity, EntityType, EntityStatus, APContact, InternalNote, VATRegistration, ActivityEvent,
} from "@/data/masterDataMockData";
import { useToast } from "@/hooks/use-toast";

const ERP_BADGE_COLORS: Record<string, { bg: string; text: string }> = {
  SAP: { bg: "bg-[#0070F2]/10 text-[#0070F2]", text: "SAP" },
  Oracle: { bg: "bg-[#E53935]/10 text-[#E53935]", text: "Oracle" },
  NetSuite: { bg: "bg-[#0891B2]/10 text-[#0891B2]", text: "NetSuite" },
  D365: { bg: "bg-[#107C10]/10 text-[#107C10]", text: "D365" },
  Infor: { bg: "bg-[#4F46E5]/10 text-[#4F46E5]", text: "Infor" },
  Odoo: { bg: "bg-[#EA580C]/10 text-[#EA580C]", text: "Odoo" },
};

function CountryFlag({ code, className }: { code: string; className?: string }) {
  return (
    <span className={`inline-flex items-center justify-center h-4 w-6 rounded-sm bg-muted text-[10px] font-bold text-muted-foreground ${className || ""}`}>
      {code}
    </span>
  );
}

function getInitials(name: string): string {
  return name.split(" ").map(w => w[0]).filter(Boolean).slice(0, 2).join("").toUpperCase();
}

function maskValue(value: string): string {
  if (value.length <= 3) return value;
  return value.substring(0, 3) + "\u2022".repeat(Math.min(value.length - 3, 8));
}

function formatSyncTime(dateStr?: string | null): string {
  if (!dateStr) return "Never";
  const d = new Date(dateStr);
  return d.toLocaleDateString("en-US", { month: "short", day: "numeric" }) + ", " +
    d.toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit" });
}

function formatDate(dateStr?: string): string {
  if (!dateStr) return "\u2014";
  const d = new Date(dateStr);
  return d.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
}

function buildMapsUrl(address: Entity["address"]): string | null {
  if (!address.city || !address.country) return null;
  const parts = [address.houseNumber, address.street, address.district, address.city, address.postalCode, address.regionCode, address.country].filter(Boolean);
  return `https://maps.google.com/?q=${encodeURIComponent(parts.join(", "))}`;
}

function TypePill({ type }: { type: EntityType }) {
  const c = ENTITY_TYPE_COLORS[type];
  return (
    <Badge
      className="no-default-hover-elevate no-default-active-elevate border-0"
      style={{ backgroundColor: c.bg, color: c.text }}
      data-testid={`badge-type-${type.toLowerCase().replace(/\s+/g, "-")}`}
    >
      {type}
    </Badge>
  );
}

function StatusPill({ status }: { status: EntityStatus }) {
  const c = ENTITY_STATUS_COLORS[status];
  return (
    <Badge
      className="no-default-hover-elevate no-default-active-elevate border-0"
      style={{ backgroundColor: c.bg, color: c.text }}
      data-testid={`badge-status-${status.toLowerCase()}`}
    >
      {status}
    </Badge>
  );
}

function ComplianceRow({ label, status }: { label: string; status: string }) {
  const configs: Record<string, { icon: typeof CheckCircle2; color: string; label: string }> = {
    Verified: { icon: CheckCircle2, color: "text-[#16A34A]", label: "Verified" },
    Clear: { icon: CheckCircle2, color: "text-[#16A34A]", label: "Clear" },
    Current: { icon: CheckCircle2, color: "text-[#16A34A]", label: "Current" },
    Unverified: { icon: AlertTriangle, color: "text-[#F59E0B]", label: "Unverified" },
    Pending: { icon: Clock, color: "text-[#F59E0B]", label: "Pending" },
    "Due Soon": { icon: AlertTriangle, color: "text-[#F59E0B]", label: "Due Soon" },
    Failed: { icon: XCircle, color: "text-[#DC2626]", label: "Failed" },
    Flagged: { icon: XCircle, color: "text-[#DC2626]", label: "Flagged" },
    Overdue: { icon: XCircle, color: "text-[#DC2626]", label: "Overdue" },
  };
  const cfg = configs[status] || configs.Unverified;
  const Icon = cfg.icon;
  return (
    <div className="flex items-center justify-between py-2.5 border-b last:border-b-0" data-testid={`compliance-${label.toLowerCase().replace(/\s+/g, "-")}`}>
      <span className="text-sm text-muted-foreground">{label}</span>
      <div className={`flex items-center gap-1.5 text-sm font-medium ${cfg.color}`}>
        <Icon className="h-3.5 w-3.5" />
        {cfg.label}
      </div>
    </div>
  );
}

function DetailField({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="grid grid-cols-2 gap-2 py-2.5 border-b last:border-b-0" data-testid={`field-${label.toLowerCase().replace(/\s+/g, "-")}`}>
      <span className="text-sm text-muted-foreground">{label}</span>
      <span className="text-sm font-medium text-right">{children}</span>
    </div>
  );
}

interface SliderProps {
  entity: Entity;
  entities: Entity[];
  currentIndex: number;
  onNavigate: (idx: number) => void;
  onClose: () => void;
  onCopyCode: (code: string) => void;
}

function EntitySlider({ entity, entities, currentIndex, onNavigate, onClose, onCopyCode }: SliderProps) {
  const { toast } = useToast();
  const [, navigate] = useLocation();
  const [activeTab, setActiveTab] = useState<"overview" | "tax" | "financials" | "activity">("overview");
  const [revealedFields, setRevealedFields] = useState<Set<string>>(new Set());
  const [localEntity, setLocalEntity] = useState(entity);
  const [showAddContact, setShowAddContact] = useState(false);
  const [showAddNote, setShowAddNote] = useState(false);
  const [showAddVat, setShowAddVat] = useState(false);
  const [showEditContact, setShowEditContact] = useState<number | null>(null);
  const [contactForm, setContactForm] = useState({ name: "", role: "AP Manager", email: "", phone: "" });
  const [noteText, setNoteText] = useState("");
  const [vatForm, setVatForm] = useState({ country: "", vatNumber: "" });
  const [activityTimeFilter, setActivityTimeFilter] = useState("90d");
  const [activityTypeFilter, setActivityTypeFilter] = useState("all");
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    setLocalEntity(entity);
    setRevealedFields(new Set());
    setActiveTab("overview");
    setShowAddContact(false);
    setShowAddNote(false);
    setShowAddVat(false);
    setShowEditContact(null);
    setContactForm({ name: "", role: "AP Manager", email: "", phone: "" });
    setNoteText("");
    setVatForm({ country: "", vatNumber: "" });
  }, [entity.id]);

  const erpBadge = ERP_BADGE_COLORS[entity.erpSystemId];
  const mapsUrl = buildMapsUrl(entity.address);

  const tabs = [
    { id: "overview" as const, label: "Overview" },
    { id: "tax" as const, label: "Tax & Compliance" },
    { id: "financials" as const, label: "Financials" },
    { id: "activity" as const, label: "Activity" },
  ];

  const toggleReveal = (fieldKey: string) => {
    const next = new Set(revealedFields);
    if (next.has(fieldKey)) {
      next.delete(fieldKey);
    } else {
      next.add(fieldKey);
      const newEvent: ActivityEvent = {
        timestamp: new Date().toISOString(),
        type: "tax_reveal",
        title: "Tax ID revealed",
        detail: `Field: ${fieldKey} (${entity.entityCode})`,
        user: "Current User",
        color: "amber",
      };
      setLocalEntity(prev => ({ ...prev, activity: [newEvent, ...prev.activity] }));
    }
    setRevealedFields(next);
  };

  const handleAddContact = () => {
    if (!contactForm.name || !contactForm.email) return;
    const c: APContact = { ...contactForm };
    setLocalEntity(prev => ({ ...prev, apContacts: [...prev.apContacts, c] }));
    setContactForm({ name: "", role: "AP Manager", email: "", phone: "" });
    setShowAddContact(false);
    toast({ title: "Contact added" });
  };

  const handleRemoveContact = (idx: number) => {
    setLocalEntity(prev => ({ ...prev, apContacts: prev.apContacts.filter((_, i) => i !== idx) }));
    toast({ title: "Contact removed" });
  };

  const handleAddNote = () => {
    if (!noteText.trim()) return;
    const n: InternalNote = { text: noteText.trim(), author: "Current User", createdAt: new Date().toISOString() };
    setLocalEntity(prev => ({ ...prev, internalNotes: [n, ...prev.internalNotes] }));
    setNoteText("");
    setShowAddNote(false);
    toast({ title: "Note added" });
  };

  const handleAddVat = () => {
    if (!vatForm.country || !vatForm.vatNumber) return;
    const v: VATRegistration = { country: vatForm.country, vatNumber: vatForm.vatNumber, source: "alevate", status: "Active" };
    setLocalEntity(prev => ({ ...prev, vatRegistrations: [...prev.vatRegistrations, v] }));
    setVatForm({ country: "", vatNumber: "" });
    setShowAddVat(false);
    toast({ title: "VAT registration added" });
  };

  const handleRemoveVat = (idx: number) => {
    setLocalEntity(prev => ({ ...prev, vatRegistrations: prev.vatRegistrations.filter((_, i) => i !== idx) }));
    toast({ title: "VAT registration removed" });
  };

  const handleLogoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 2 * 1024 * 1024) {
      toast({ title: "File too large", description: "Maximum file size is 2MB.", variant: "destructive" });
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      setLocalEntity(prev => ({ ...prev, logo: reader.result as string }));
      toast({ title: "Logo uploaded" });
    };
    reader.readAsDataURL(file);
  };

  const filteredActivity = useMemo(() => {
    let events = localEntity.activity;
    const now = Date.now();
    if (activityTimeFilter === "7d") events = events.filter(e => now - new Date(e.timestamp).getTime() < 7 * 86400000);
    else if (activityTimeFilter === "30d") events = events.filter(e => now - new Date(e.timestamp).getTime() < 30 * 86400000);
    else if (activityTimeFilter === "90d") events = events.filter(e => now - new Date(e.timestamp).getTime() < 90 * 86400000);
    if (activityTypeFilter !== "all") events = events.filter(e => e.type === activityTypeFilter);
    return events.sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());
  }, [localEntity.activity, activityTimeFilter, activityTypeFilter]);

  const parentEntity = entity.parentEntityCode ? entities.find(e => e.id === entity.parentEntityCode || e.entityCode === entity.parentEntityCode) : null;

  return (
    <div className="flex flex-col h-full">
      <input ref={fileInputRef} type="file" accept="image/png,image/jpeg,image/svg+xml" className="hidden" onChange={handleLogoUpload} data-testid="input-logo-upload" />

      <div className="p-6 pb-4 border-b space-y-3">
        <div className="flex items-start justify-between">
          <div className="relative group/avatar">
            <Avatar className="h-14 w-14">
              {localEntity.logo ? (
                <AvatarImage src={localEntity.logo} alt={entity.entityName} />
              ) : null}
              <AvatarFallback className="bg-gradient-to-br from-[#6366F1] to-[#8B5CF6] text-white text-lg font-semibold">
                {getInitials(entity.entityName)}
              </AvatarFallback>
            </Avatar>
            <Tooltip>
              <TooltipTrigger asChild>
                <button
                  onClick={() => fileInputRef.current?.click()}
                  className="absolute inset-0 rounded-full bg-black/40 flex items-center justify-center invisible group-hover/avatar:visible transition-all cursor-pointer"
                  data-testid="button-upload-logo"
                >
                  <Camera className="h-5 w-5 text-white" />
                </button>
              </TooltipTrigger>
              <TooltipContent>Upload Logo</TooltipContent>
            </Tooltip>
            {localEntity.logo && (
              <button
                onClick={() => { setLocalEntity(prev => ({ ...prev, logo: null })); toast({ title: "Logo removed" }); }}
                className="absolute -top-1 -right-1 h-4 w-4 rounded-full bg-destructive text-destructive-foreground flex items-center justify-center invisible group-hover/avatar:visible"
                data-testid="button-remove-logo"
              >
                <X className="h-2.5 w-2.5" />
              </button>
            )}
          </div>
          <Button variant="ghost" size="icon" onClick={onClose} data-testid="button-close-slider">
            <X className="h-4 w-4" />
          </Button>
        </div>

        <div>
          <h2 className="text-xl font-semibold" data-testid="slider-entity-name">{entity.entityName}</h2>
          <div className="flex items-center gap-1.5 mt-0.5">
            <span className="text-sm font-mono text-muted-foreground" data-testid="slider-entity-code">{entity.entityCode}</span>
            <button onClick={() => onCopyCode(entity.entityCode)} className="text-muted-foreground" data-testid="button-copy-code-slider">
              <Copy className="h-3 w-3" />
            </button>
          </div>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          {erpBadge && (
            <Badge className={`${erpBadge.bg} no-default-hover-elevate no-default-active-elevate`} data-testid="slider-badge-erp">
              {erpBadge.text}
            </Badge>
          )}
          <span className="text-sm flex items-center gap-1.5"><CountryFlag code={entity.countryCode} /> {entity.country}</span>
          <StatusPill status={entity.entityStatus} />
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          <TypePill type={entity.entityType} />
          <Badge variant="outline" className="font-mono no-default-hover-elevate no-default-active-elevate" data-testid="slider-badge-currency">
            {entity.currency}
          </Badge>
        </div>

        <div className="flex items-center gap-2 text-xs text-muted-foreground">
          <span>Last synced: {formatSyncTime(entity.lastSyncedAt)}</span>
          {entity.erpDeepLink && (
            <>
              <span>·</span>
              <a href={entity.erpDeepLink} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 text-[#FA1468]" data-testid="link-open-in-erp">
                Open in ERP <ExternalLink className="h-3 w-3" />
              </a>
            </>
          )}
        </div>
      </div>

      <div className="flex border-b">
        {tabs.map(tab => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`flex-1 text-sm py-2.5 text-center transition-colors ${
              activeTab === tab.id
                ? "text-[#FA1468] font-semibold border-b-2 border-[#FA1468]"
                : "text-muted-foreground"
            }`}
            data-testid={`tab-${tab.id}`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      <div className="flex-1 overflow-y-auto p-6">
        {activeTab === "overview" && (
          <div className="space-y-6">
            <div>
              <h3 className="text-sm font-semibold mb-3 text-muted-foreground uppercase tracking-wide">Legal & Registration</h3>
              <div className="space-y-0">
                <DetailField label="Legal Name">{entity.legalName}</DetailField>
                <DetailField label="Trading Name">{entity.tradingName || "\u2014"}</DetailField>
                <DetailField label="Registration Number">{entity.registrationNumber || "\u2014"}</DetailField>
                <DetailField label="Incorporation Date">{formatDate(entity.incorporationDate)}</DetailField>
                <DetailField label="Entity Type"><TypePill type={entity.entityType} /></DetailField>
                <DetailField label="Group / Parent">
                  {parentEntity ? (
                    <button onClick={() => { const idx = entities.indexOf(parentEntity); if (idx >= 0) onNavigate(idx); }} className="text-[#FA1468] font-medium" data-testid="link-parent-entity">
                      {parentEntity.entityCode}
                    </button>
                  ) : entity.subsidiaryCount > 0 ? "Group parent" : "Standalone"}
                </DetailField>
                <DetailField label="Subsidiaries">
                  {entity.subsidiaryCount > 0 ? `${entity.subsidiaryCount} subsidiaries` : "\u2014"}
                </DetailField>
                <DetailField label="Industry">{entity.industry || "\u2014"}</DetailField>
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between mb-3">
                <h3 className="text-sm font-semibold text-muted-foreground uppercase tracking-wide">Registered Address</h3>
                {mapsUrl ? (
                  <a href={mapsUrl} target="_blank" rel="noopener noreferrer" className="text-xs text-[#FA1468] inline-flex items-center gap-1" data-testid="link-open-in-maps">
                    Open in Maps <ExternalLink className="h-3 w-3" />
                  </a>
                ) : (
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <span className="text-xs text-muted-foreground/50 inline-flex items-center gap-1 cursor-not-allowed">
                        <MapPin className="h-3 w-3" /> Open in Maps
                      </span>
                    </TooltipTrigger>
                    <TooltipContent>Address incomplete — cannot open in maps</TooltipContent>
                  </Tooltip>
                )}
              </div>
              <div className="text-sm space-y-0.5 bg-muted/30 rounded-md p-3">
                {entity.address.houseNumber && <p>{entity.address.houseNumber} {entity.address.street}</p>}
                {entity.address.district && <p>{entity.address.district}</p>}
                <p>{entity.address.city} {entity.address.postalCode}</p>
                {entity.address.regionCode && <p>{entity.address.regionCode}</p>}
                <p className="flex items-center gap-1.5"><CountryFlag code={entity.countryCode} /> {entity.address.country}</p>
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between mb-3">
                <h3 className="text-sm font-semibold text-muted-foreground uppercase tracking-wide">AP Contact</h3>
                <Button variant="ghost" size="sm" onClick={() => setShowAddContact(true)} data-testid="button-add-contact">
                  <Plus className="h-3.5 w-3.5 mr-1" /> Add Contact
                </Button>
              </div>
              {localEntity.apContacts.length === 0 && !showAddContact ? (
                <div className="border border-dashed rounded-md p-4 text-center">
                  <p className="text-sm text-muted-foreground">No AP contact on record.</p>
                  <p className="text-xs text-muted-foreground mt-1">Add a contact for escalations and notifications.</p>
                  <Button variant="ghost" size="sm" className="mt-2" onClick={() => setShowAddContact(true)} data-testid="button-add-contact-empty">
                    <Plus className="h-3.5 w-3.5 mr-1" /> Add Contact
                  </Button>
                </div>
              ) : (
                <div className="space-y-2">
                  {localEntity.apContacts.map((c, i) => (
                    <div key={i} className="flex items-center gap-3 p-3 bg-muted/30 rounded-md" data-testid={`contact-card-${i}`}>
                      <Avatar className="h-8 w-8">
                        <AvatarFallback className="text-xs bg-muted">{getInitials(c.name)}</AvatarFallback>
                      </Avatar>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium">{c.name}</p>
                        <p className="text-xs text-muted-foreground">{c.role} · {c.email}</p>
                        {c.phone && <p className="text-xs text-muted-foreground">{c.phone}</p>}
                      </div>
                      <div className="flex gap-1">
                        <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => { setShowEditContact(i); setContactForm({ name: c.name, role: c.role, email: c.email, phone: c.phone }); }} data-testid={`button-edit-contact-${i}`}>
                          <Pencil className="h-3 w-3" />
                        </Button>
                        <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => handleRemoveContact(i)} data-testid={`button-remove-contact-${i}`}>
                          <Trash2 className="h-3 w-3" />
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
              {showEditContact !== null && (
                <div className="mt-3 p-3 border rounded-md space-y-3" data-testid="form-edit-contact">
                  <p className="text-xs font-semibold text-muted-foreground">Edit Contact</p>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <Label className="text-xs">Name</Label>
                      <Input value={contactForm.name} onChange={e => setContactForm(p => ({ ...p, name: e.target.value }))} className="mt-1" data-testid="input-edit-contact-name" />
                    </div>
                    <div>
                      <Label className="text-xs">Role</Label>
                      <Select value={contactForm.role} onValueChange={v => setContactForm(p => ({ ...p, role: v }))}>
                        <SelectTrigger className="mt-1" data-testid="select-edit-contact-role"><SelectValue /></SelectTrigger>
                        <SelectContent>
                          <SelectItem value="AP Manager">AP Manager</SelectItem>
                          <SelectItem value="Finance Director">Finance Director</SelectItem>
                          <SelectItem value="Other">Other</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <Label className="text-xs">Email</Label>
                      <Input value={contactForm.email} onChange={e => setContactForm(p => ({ ...p, email: e.target.value }))} className="mt-1" data-testid="input-edit-contact-email" />
                    </div>
                    <div>
                      <Label className="text-xs">Phone</Label>
                      <Input value={contactForm.phone} onChange={e => setContactForm(p => ({ ...p, phone: e.target.value }))} className="mt-1" data-testid="input-edit-contact-phone" />
                    </div>
                  </div>
                  <div className="flex gap-2 justify-end">
                    <Button variant="ghost" size="sm" onClick={() => { setShowEditContact(null); setContactForm({ name: "", role: "AP Manager", email: "", phone: "" }); }} data-testid="button-cancel-edit-contact">Cancel</Button>
                    <Button size="sm" onClick={() => {
                      if (!contactForm.name || !contactForm.email) return;
                      const idx = showEditContact;
                      setLocalEntity(prev => ({
                        ...prev,
                        apContacts: prev.apContacts.map((c, i) => i === idx ? { ...contactForm } : c),
                        activity: [{ timestamp: new Date().toISOString(), type: "edit" as const, title: "AP Contact updated", detail: `${contactForm.name} (${contactForm.role}) updated`, user: "Current User", color: "green" as const }, ...prev.activity],
                      }));
                      setShowEditContact(null);
                      setContactForm({ name: "", role: "AP Manager", email: "", phone: "" });
                      toast({ title: "Contact updated" });
                    }} data-testid="button-save-edit-contact">Save</Button>
                  </div>
                </div>
              )}
              {showAddContact && (
                <div className="mt-3 p-3 border rounded-md space-y-3" data-testid="form-add-contact">
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <Label className="text-xs">Name</Label>
                      <Input value={contactForm.name} onChange={e => setContactForm(p => ({ ...p, name: e.target.value }))} className="mt-1" data-testid="input-contact-name" />
                    </div>
                    <div>
                      <Label className="text-xs">Role</Label>
                      <Select value={contactForm.role} onValueChange={v => setContactForm(p => ({ ...p, role: v }))}>
                        <SelectTrigger className="mt-1" data-testid="select-contact-role"><SelectValue /></SelectTrigger>
                        <SelectContent>
                          <SelectItem value="AP Manager">AP Manager</SelectItem>
                          <SelectItem value="Finance Director">Finance Director</SelectItem>
                          <SelectItem value="Other">Other</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <Label className="text-xs">Email</Label>
                      <Input value={contactForm.email} onChange={e => setContactForm(p => ({ ...p, email: e.target.value }))} className="mt-1" data-testid="input-contact-email" />
                    </div>
                    <div>
                      <Label className="text-xs">Phone</Label>
                      <Input value={contactForm.phone} onChange={e => setContactForm(p => ({ ...p, phone: e.target.value }))} className="mt-1" data-testid="input-contact-phone" />
                    </div>
                  </div>
                  <div className="flex gap-2 justify-end">
                    <Button variant="ghost" size="sm" onClick={() => setShowAddContact(false)} data-testid="button-cancel-contact">Cancel</Button>
                    <Button size="sm" onClick={handleAddContact} data-testid="button-save-contact">Save</Button>
                  </div>
                </div>
              )}
            </div>

            <div>
              <div className="flex items-center justify-between mb-3">
                <h3 className="text-sm font-semibold text-muted-foreground uppercase tracking-wide">Internal Notes</h3>
                <Button variant="ghost" size="sm" onClick={() => setShowAddNote(true)} data-testid="button-add-note">
                  <Plus className="h-3.5 w-3.5 mr-1" /> Add Note
                </Button>
              </div>
              {showAddNote && (
                <div className="mb-3 p-3 border rounded-md space-y-2" data-testid="form-add-note">
                  <Textarea value={noteText} onChange={e => setNoteText(e.target.value)} placeholder="Add a note..." className="text-sm" data-testid="input-note-text" />
                  <div className="flex gap-2 justify-end">
                    <Button variant="ghost" size="sm" onClick={() => { setShowAddNote(false); setNoteText(""); }} data-testid="button-cancel-note">Cancel</Button>
                    <Button size="sm" onClick={handleAddNote} data-testid="button-save-note">Save</Button>
                  </div>
                </div>
              )}
              {localEntity.internalNotes.length === 0 && !showAddNote ? (
                <p className="text-sm text-muted-foreground">No internal notes.</p>
              ) : (
                <div className="space-y-2">
                  {localEntity.internalNotes.map((n, i) => (
                    <div key={i} className="p-3 bg-muted/30 rounded-md" data-testid={`note-card-${i}`}>
                      <p className="text-xs text-muted-foreground mb-1">{formatDate(n.createdAt)} · {n.author}</p>
                      <p className="text-sm">"{n.text}"</p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {activeTab === "tax" && (
          <div className="space-y-6">
            <div>
              <h3 className="text-sm font-semibold mb-3 text-muted-foreground uppercase tracking-wide">Tax Identification</h3>
              <div className="space-y-0">
                <DetailField label="Tax ID Type">{entity.taxIdType}</DetailField>
                <div className="grid grid-cols-2 gap-2 py-2.5 border-b" data-testid="field-tax-id">
                  <span className="text-sm text-muted-foreground">Tax ID</span>
                  <div className="flex items-center justify-end gap-1.5">
                    <span className="text-sm font-mono font-medium">
                      {revealedFields.has("taxId") ? entity.taxId : maskValue(entity.taxId)}
                    </span>
                    <button onClick={() => toggleReveal("taxId")} className="text-muted-foreground" data-testid="button-reveal-tax-id">
                      {revealedFields.has("taxId") ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
                    </button>
                  </div>
                </div>
                {entity.vatRegistrationNumber && (
                  <div className="grid grid-cols-2 gap-2 py-2.5 border-b" data-testid="field-vat-number">
                    <span className="text-sm text-muted-foreground">VAT Registration</span>
                    <div className="flex items-center justify-end gap-1.5">
                      <span className="text-sm font-mono font-medium">
                        {revealedFields.has("vat") ? entity.vatRegistrationNumber : maskValue(entity.vatRegistrationNumber)}
                      </span>
                      <button onClick={() => toggleReveal("vat")} className="text-muted-foreground" data-testid="button-reveal-vat">
                        {revealedFields.has("vat") ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
                      </button>
                    </div>
                  </div>
                )}
                {entity.viesVerified && entity.viesVerified !== "N/A" && (
                  <DetailField label="VIES Verified">
                    <Badge className={`no-default-hover-elevate no-default-active-elevate border-0 ${entity.viesVerified === "Verified" ? "bg-[#DCFCE7] text-[#16A34A]" : "bg-[#FEF3C7] text-[#F59E0B]"}`}>
                      {entity.viesVerified}
                    </Badge>
                  </DetailField>
                )}
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between mb-3">
                <h3 className="text-sm font-semibold text-muted-foreground uppercase tracking-wide">
                  VAT Registrations {localEntity.vatRegistrations.length > 0 && <span className="font-normal">({localEntity.vatRegistrations.length} countries)</span>}
                </h3>
                <Button variant="ghost" size="sm" onClick={() => setShowAddVat(true)} data-testid="button-add-vat">
                  <Plus className="h-3.5 w-3.5 mr-1" /> Add VAT Registration
                </Button>
              </div>
              {localEntity.vatRegistrations.length === 0 && !showAddVat ? (
                <div className="border border-dashed rounded-md p-4 text-center">
                  <p className="text-sm text-muted-foreground">No VAT registrations on record.</p>
                </div>
              ) : (
                <div className="space-y-1">
                  {localEntity.vatRegistrations.map((v, i) => (
                    <div key={i} className="flex items-center justify-between py-2 px-3 bg-muted/30 rounded-md" data-testid={`vat-row-${i}`}>
                      <div className="flex items-center gap-2">
                        <CountryFlag code={v.country} />
                        <span className="text-sm font-mono">
                          {revealedFields.has(`vat-${i}`) ? v.vatNumber : maskValue(v.vatNumber)}
                        </span>
                        <button onClick={() => toggleReveal(`vat-${i}`)} className="text-muted-foreground" data-testid={`button-reveal-vat-${i}`}>
                          {revealedFields.has(`vat-${i}`) ? <EyeOff className="h-3 w-3" /> : <Eye className="h-3 w-3" />}
                        </button>
                      </div>
                      <div className="flex items-center gap-2">
                        {v.source === "erp" ? (
                          <Lock className="h-3 w-3 text-muted-foreground" />
                        ) : (
                          <>
                            <Badge variant="outline" className="text-[10px] no-default-hover-elevate no-default-active-elevate">Alevate</Badge>
                            <Button variant="ghost" size="icon" className="h-6 w-6" onClick={() => handleRemoveVat(i)} data-testid={`button-delete-vat-${i}`}>
                              <Trash2 className="h-3 w-3" />
                            </Button>
                          </>
                        )}
                        <span className={`text-xs ${v.status === "Active" ? "text-[#16A34A]" : "text-muted-foreground"}`}>
                          {v.status === "Active" ? "\u2713 Active" : v.status}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
              {showAddVat && (
                <div className="mt-3 p-3 border rounded-md space-y-3" data-testid="form-add-vat">
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <Label className="text-xs">Country Code</Label>
                      <Input value={vatForm.country} onChange={e => setVatForm(p => ({ ...p, country: e.target.value.toUpperCase() }))} placeholder="e.g. FR" className="mt-1" data-testid="input-vat-country" />
                    </div>
                    <div>
                      <Label className="text-xs">VAT Number</Label>
                      <Input value={vatForm.vatNumber} onChange={e => setVatForm(p => ({ ...p, vatNumber: e.target.value }))} className="mt-1" data-testid="input-vat-number" />
                    </div>
                  </div>
                  <div className="flex gap-2 justify-end">
                    <Button variant="ghost" size="sm" onClick={() => setShowAddVat(false)} data-testid="button-cancel-vat">Cancel</Button>
                    <Button size="sm" onClick={handleAddVat} data-testid="button-save-vat">Save</Button>
                  </div>
                </div>
              )}
            </div>

            <div>
              <h3 className="text-sm font-semibold mb-3 text-muted-foreground uppercase tracking-wide">Compliance Status</h3>
              <ComplianceRow label="Tax ID Verified" status={entity.taxIdVerified || "Unverified"} />
              <ComplianceRow label="Sanctions Screening" status={entity.sanctionsScreening || "Pending"} />
              <ComplianceRow label="Annual Filing Status" status={entity.annualFilingStatus || "Current"} />
            </div>
          </div>
        )}

        {activeTab === "financials" && (
          <div className="space-y-6">
            <div>
              <h3 className="text-sm font-semibold mb-3 text-muted-foreground uppercase tracking-wide">Chart of Accounts & Fiscal Configuration</h3>
              <div className="space-y-0">
                <DetailField label="Chart of Accounts">{entity.chartOfAccounts}</DetailField>
                <DetailField label="Fiscal Year Variant">{entity.fiscalYearVariant}</DetailField>
                <DetailField label="Posting Period">{entity.currentPostingPeriod}</DetailField>
                <DetailField label="Controlling Area">{entity.controllingArea}</DetailField>
                <DetailField label="Currency">
                  <span className="font-mono">{entity.localCurrency}</span>
                </DetailField>
                <DetailField label="Group Currency">
                  {entity.groupCurrency !== entity.localCurrency ? (
                    <span className="font-mono">{entity.groupCurrency}</span>
                  ) : "\u2014 (same)"}
                </DetailField>
              </div>
            </div>

            <div>
              <h3 className="text-sm font-semibold mb-3 text-muted-foreground uppercase tracking-wide">Payment Configuration</h3>
              <div className="space-y-0">
                <DetailField label="House Bank">{entity.houseBank}</DetailField>
                <DetailField label="Payment Methods">{entity.paymentMethods.join(", ")}</DetailField>
                <DetailField label="Default Payment Terms">{entity.defaultPaymentTerms}</DetailField>
                <DetailField label="Reconciliation Account">
                  <div className="flex items-center gap-1.5">
                    <Lock className="h-3 w-3 text-muted-foreground" />
                    <span className="font-mono">{entity.reconciliationAccount || "\u2014"}</span>
                  </div>
                </DetailField>
                <DetailField label="Payment Block">
                  {entity.paymentBlockIndicator ? (
                    <Badge className="bg-[#FEE2E2] text-[#DC2626] no-default-hover-elevate no-default-active-elevate border-0">{entity.paymentBlockIndicator}</Badge>
                  ) : <span className="text-muted-foreground">None</span>}
                </DetailField>
              </div>
            </div>

            <div>
              <h3 className="text-sm font-semibold mb-3 text-muted-foreground uppercase tracking-wide">Spend Summary</h3>
              <div className="grid grid-cols-3 gap-3">
                <button onClick={() => navigate("/invoices")} className="p-3 bg-muted/30 rounded-md text-left hover-elevate" data-testid="kpi-invoices-ytd">
                  <p className="text-[10px] uppercase text-muted-foreground font-semibold tracking-wide">Invoices YTD</p>
                  <p className="text-xl font-bold mt-1">{formatNumber(entity.invoicesYtd)}</p>
                </button>
                <div className="p-3 bg-muted/30 rounded-md" data-testid="kpi-spend-ytd">
                  <p className="text-[10px] uppercase text-muted-foreground font-semibold tracking-wide">Spend YTD</p>
                  <p className="text-xl font-bold mt-1">{formatCurrencyValue(entity.spendYtd)}</p>
                  <p className="text-[10px] text-muted-foreground">{entity.localCurrency}</p>
                </div>
                <button onClick={() => navigate("/purchase-orders")} className="p-3 bg-muted/30 rounded-md text-left hover-elevate" data-testid="kpi-open-pos">
                  <p className="text-[10px] uppercase text-muted-foreground font-semibold tracking-wide">Open POs</p>
                  <p className="text-xl font-bold mt-1">{entity.openPOs}</p>
                  <p className="text-[10px] text-muted-foreground">Open value {formatCurrencyValue(entity.openPOValue)}</p>
                </button>
              </div>
            </div>
          </div>
        )}

        {activeTab === "activity" && (
          <div className="space-y-4">
            <div className="flex items-center gap-2 flex-wrap">
              <Select value={activityTimeFilter} onValueChange={setActivityTimeFilter}>
                <SelectTrigger className="w-[120px]" data-testid="select-activity-time"><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="7d">Last 7d</SelectItem>
                  <SelectItem value="30d">Last 30d</SelectItem>
                  <SelectItem value="90d">Last 90d</SelectItem>
                  <SelectItem value="all">All Time</SelectItem>
                </SelectContent>
              </Select>
              <Select value={activityTypeFilter} onValueChange={setActivityTypeFilter}>
                <SelectTrigger className="w-[130px]" data-testid="select-activity-type"><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All</SelectItem>
                  <SelectItem value="sync">Sync</SelectItem>
                  <SelectItem value="edit">Edit</SelectItem>
                  <SelectItem value="tax_reveal">Tax Reveal</SelectItem>
                  <SelectItem value="system">System</SelectItem>
                  <SelectItem value="note">Note</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {filteredActivity.length === 0 ? (
              <p className="text-sm text-muted-foreground text-center py-8">No activity events for the selected filters.</p>
            ) : (
              <div className="space-y-0">
                {filteredActivity.map((evt, i) => {
                  const dotColor = evt.color === "amber" ? "bg-[#F59E0B]" : evt.color === "green" ? "bg-[#16A34A]" : evt.color === "red" ? "bg-[#DC2626]" : "bg-muted-foreground/40";
                  return (
                    <div key={i} className="flex gap-3 py-3 border-b last:border-b-0" data-testid={`activity-event-${i}`}>
                      <span className={`h-2 w-2 rounded-full mt-1.5 shrink-0 ${dotColor}`} />
                      <div className="flex-1 min-w-0">
                        <p className="text-xs text-muted-foreground">{formatSyncTime(evt.timestamp)}</p>
                        <p className="text-sm font-medium mt-0.5">{evt.title}</p>
                        <p className="text-xs text-muted-foreground mt-0.5">{evt.detail}</p>
                        {evt.user && <p className="text-xs text-muted-foreground mt-0.5">By {evt.user}</p>}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}
      </div>

      <div className="border-t p-4 flex items-center justify-between gap-2">
        <Button
          variant="ghost"
          size="sm"
          disabled={currentIndex <= 0}
          onClick={() => onNavigate(currentIndex - 1)}
          data-testid="button-prev-entity"
        >
          <ChevronLeft className="h-3.5 w-3.5 mr-1" />
          Previous
        </Button>
        <span className="text-xs text-muted-foreground" data-testid="text-entity-position">
          Entity {currentIndex + 1} of {entities.length}
        </span>
        <Button
          variant="ghost"
          size="sm"
          disabled={currentIndex >= entities.length - 1}
          onClick={() => onNavigate(currentIndex + 1)}
          data-testid="button-next-entity"
        >
          Next
          <ChevronRight className="h-3.5 w-3.5 ml-1" />
        </Button>
      </div>
    </div>
  );
}

export default function EntitiesList() {
  const { toast } = useToast();
  const [, navigate] = useLocation();
  const [searchTerm, setSearchTerm] = useState("");
  const [erpFilter, setErpFilter] = useState("all");
  const [typeFilter, setTypeFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null);

  const latestSync = mockEntities
    .filter(e => e.lastSyncedAt)
    .sort((a, b) => new Date(b.lastSyncedAt!).getTime() - new Date(a.lastSyncedAt!).getTime())[0]?.lastSyncedAt;

  const syncAge = latestSync ? (Date.now() - new Date(latestSync).getTime()) / (1000 * 60) : null;
  const isSyncFresh = syncAge !== null && syncAge < 240;

  const filteredEntities = useMemo(() => {
    let result = [...mockEntities];

    if (searchTerm) {
      const term = searchTerm.toLowerCase();
      result = result.filter(
        e => e.entityCode.toLowerCase().includes(term) ||
             e.entityName.toLowerCase().includes(term) ||
             e.country.toLowerCase().includes(term)
      );
    }

    if (erpFilter !== "all") result = result.filter(e => e.erpSystemId === erpFilter);
    if (typeFilter !== "all") result = result.filter(e => e.entityType === typeFilter);
    if (statusFilter !== "all") result = result.filter(e => e.entityStatus === statusFilter);

    return result.sort((a, b) => a.entityCode.localeCompare(b.entityCode));
  }, [searchTerm, erpFilter, typeFilter, statusFilter]);

  function handleCopyCode(code: string, e?: React.MouseEvent) {
    e?.stopPropagation();
    navigator.clipboard.writeText(code);
    toast({ title: "Copied", description: `${code} copied to clipboard.` });
  }

  function clearFilters() {
    setSearchTerm("");
    setErpFilter("all");
    setTypeFilter("all");
    setStatusFilter("all");
  }

  function getParentGroupDisplay(entity: Entity) {
    if (entity.subsidiaryCount > 0) {
      return <span className="text-muted-foreground text-xs">Group · {entity.subsidiaryCount} subsidiaries</span>;
    }
    if (entity.parentEntityCode) {
      const parent = mockEntities.find(e => e.id === entity.parentEntityCode || e.entityCode === entity.parentEntityCode);
      return (
        <button
          onClick={(e) => { e.stopPropagation(); if (parent) { const idx = filteredEntities.indexOf(parent); if (idx >= 0) setSelectedIndex(idx); } }}
          className="text-xs text-[#FA1468] font-mono"
          data-testid={`link-parent-${entity.id}`}
        >
          &uarr; {parent?.entityCode || entity.parentEntityCode}
        </button>
      );
    }
    return <span className="text-muted-foreground">{"\u2014"}</span>;
  }

  const selectedEntity = selectedIndex !== null ? filteredEntities[selectedIndex] : null;

  return (
    <div className="space-y-6 p-6" data-testid="page-entities">
      <div className="flex items-center gap-2 text-sm text-muted-foreground">
        <Link href="/master-data" className="transition-colors" data-testid="link-master-data">
          Master Data
        </Link>
        <ChevronLeft className="h-3 w-3 rotate-180" />
        <span className="text-foreground font-medium">Entities</span>
      </div>

      <div className="flex items-start justify-between flex-wrap gap-4">
        <div className="flex items-center gap-3">
          <div className="p-2 rounded-md bg-muted">
            <Building2 className="h-5 w-5" />
          </div>
          <div>
            <h1 className="text-2xl font-semibold" data-testid="text-page-title">Entities</h1>
            <p className="text-sm text-muted-foreground mt-0.5" data-testid="text-subtitle">
              Legal entities, company codes and subsidiaries synced from your ERP systems · {filteredEntities.length} entities
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2 flex-wrap">
          <div className="flex items-center gap-1.5 text-xs text-muted-foreground mr-2" data-testid="text-last-synced">
            <span className={`h-2 w-2 rounded-full ${isSyncFresh ? "bg-[#16A34A]" : "bg-[#F59E0B]"}`} />
            Last synced: {latestSync ? formatSyncTime(latestSync) : "Never"}
          </div>
          <Button variant="outline" size="sm" data-testid="button-sync-now">
            <RefreshCw className="h-3.5 w-3.5 mr-1.5" />
            Sync Now
          </Button>
          <Button variant="outline" size="sm" data-testid="button-export">
            <Download className="h-3.5 w-3.5 mr-1.5" />
            Export
          </Button>
        </div>
      </div>

      <div className="flex items-center gap-3 flex-wrap">
        <div className="relative flex-1 min-w-[200px] max-w-md">
          <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search by entity code or name..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-9"
            data-testid="input-search-entities"
          />
        </div>
        <Select value={erpFilter} onValueChange={setErpFilter}>
          <SelectTrigger className="w-[140px]" data-testid="select-erp-filter">
            <SelectValue placeholder="All ERPs" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All ERPs</SelectItem>
            <SelectItem value="SAP">SAP</SelectItem>
            <SelectItem value="Oracle">Oracle</SelectItem>
            <SelectItem value="NetSuite">NetSuite</SelectItem>
            <SelectItem value="D365">D365</SelectItem>
          </SelectContent>
        </Select>
        <Select value={typeFilter} onValueChange={setTypeFilter}>
          <SelectTrigger className="w-[160px]" data-testid="select-type-filter">
            <SelectValue placeholder="All Types" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Types</SelectItem>
            <SelectItem value="Legal Entity">Legal Entity</SelectItem>
            <SelectItem value="Company Code">Company Code</SelectItem>
            <SelectItem value="Subsidiary">Subsidiary</SelectItem>
            <SelectItem value="Business Unit">Business Unit</SelectItem>
            <SelectItem value="Branch">Branch</SelectItem>
            <SelectItem value="Controlling Area">Controlling Area</SelectItem>
          </SelectContent>
        </Select>
        <Select value={statusFilter} onValueChange={setStatusFilter}>
          <SelectTrigger className="w-[150px]" data-testid="select-status-filter">
            <SelectValue placeholder="All Statuses" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Statuses</SelectItem>
            <SelectItem value="Active">Active</SelectItem>
            <SelectItem value="Inactive">Inactive</SelectItem>
            <SelectItem value="Blocked">Blocked</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <Card>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Entity Code</TableHead>
                <TableHead>Entity Name</TableHead>
                <TableHead>ERP</TableHead>
                <TableHead>Country</TableHead>
                <TableHead>Currency</TableHead>
                <TableHead>Type</TableHead>
                <TableHead>Parent / Group</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="w-16"></TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredEntities.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={9} className="text-center py-12">
                    <Building2 className="h-10 w-10 mx-auto mb-3 text-muted-foreground/50" />
                    <p className="text-muted-foreground font-medium" data-testid="text-empty-state">No entities found</p>
                    <p className="text-sm text-muted-foreground mt-1">Try adjusting your search or filters.</p>
                    <Button variant="ghost" size="sm" className="mt-3" onClick={clearFilters} data-testid="button-clear-filters">
                      Clear Filters
                    </Button>
                  </TableCell>
                </TableRow>
              ) : (
                filteredEntities.map((entity, idx) => {
                  const erpBadge = ERP_BADGE_COLORS[entity.erpSystemId];
                  const nativeTerm = ERP_NATIVE_TERMS[entity.erpSystemId];
                  

                  return (
                    <TableRow
                      key={entity.id}
                      className="cursor-pointer group hover:bg-[#F9FAFB] dark:hover:bg-muted/30"
                      onClick={() => setSelectedIndex(idx)}
                      data-testid={`row-entity-${entity.id}`}
                    >
                      <TableCell>
                        <div className="flex items-center gap-1.5">
                          <span className="font-mono font-bold text-sm">{entity.entityCode}</span>
                          <button
                            onClick={(e) => handleCopyCode(entity.entityCode, e)}
                            className="text-muted-foreground"
                            data-testid={`button-copy-${entity.id}`}
                          >
                            <Copy className="h-3 w-3" />
                          </button>
                        </div>
                      </TableCell>
                      <TableCell className="font-medium">{entity.entityName}</TableCell>
                      <TableCell>
                        {erpBadge && (
                          <Tooltip>
                            <TooltipTrigger asChild>
                              <Badge className={`${erpBadge.bg} no-default-hover-elevate no-default-active-elevate`} data-testid={`badge-erp-${entity.id}`}>
                                {erpBadge.text}
                              </Badge>
                            </TooltipTrigger>
                            <TooltipContent>
                              {nativeTerm ? `In ${entity.erpSystemId}, this is called a ${nativeTerm}.` : entity.erpSystemId}
                            </TooltipContent>
                          </Tooltip>
                        )}
                      </TableCell>
                      <TableCell>
                        <span className="text-sm flex items-center gap-1.5"><CountryFlag code={entity.countryCode} /> {entity.country}</span>
                      </TableCell>
                      <TableCell className="font-mono text-sm">{entity.currency}</TableCell>
                      <TableCell>
                        <TypePill type={entity.entityType} />
                      </TableCell>
                      <TableCell>
                        {getParentGroupDisplay(entity)}
                      </TableCell>
                      <TableCell>
                        <StatusPill status={entity.entityStatus} />
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-1">
                          <DropdownMenu>
                            <DropdownMenuTrigger asChild onClick={(e) => e.stopPropagation()}>
                              <Button variant="ghost" size="icon" className="h-7 w-7 invisible group-hover:visible" data-testid={`button-menu-${entity.id}`}>
                                <MoreHorizontal className="h-4 w-4" />
                              </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end">
                              <DropdownMenuItem onClick={() => setSelectedIndex(idx)} data-testid={`menu-view-${entity.id}`}>
                                <Eye className="h-3.5 w-3.5 mr-2" /> View Details
                              </DropdownMenuItem>
                              <DropdownMenuItem onClick={(e) => { e.stopPropagation(); handleCopyCode(entity.entityCode); }} data-testid={`menu-copy-${entity.id}`}>
                                <Copy className="h-3.5 w-3.5 mr-2" /> Copy Entity Code
                              </DropdownMenuItem>
                              {entity.erpDeepLink && (
                                <DropdownMenuItem onClick={() => window.open(entity.erpDeepLink!, "_blank")} data-testid={`menu-erp-${entity.id}`}>
                                  <ExternalLink className="h-3.5 w-3.5 mr-2" /> Open in ERP
                                </DropdownMenuItem>
                              )}
                              <DropdownMenuItem onClick={() => navigate("/invoices")} data-testid={`menu-invoices-${entity.id}`}>
                                <FileText className="h-3.5 w-3.5 mr-2" /> View Invoices
                              </DropdownMenuItem>
                            </DropdownMenuContent>
                          </DropdownMenu>
                          <ChevronRight className="h-4 w-4 text-muted-foreground/0 group-hover:text-muted-foreground transition-colors" />
                        </div>
                      </TableCell>
                    </TableRow>
                  );
                })
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      <Sheet open={selectedIndex !== null} onOpenChange={(open) => { if (!open) setSelectedIndex(null); }}>
        <SheetContent className="w-[560px] sm:w-[560px] p-0 flex flex-col" data-testid="panel-entity-detail">
          {selectedEntity && (
            <EntitySlider
              entity={selectedEntity}
              entities={filteredEntities}
              currentIndex={selectedIndex!}
              onNavigate={(idx) => setSelectedIndex(idx)}
              onClose={() => setSelectedIndex(null)}
              onCopyCode={handleCopyCode}
            />
          )}
        </SheetContent>
      </Sheet>
    </div>
  );
}
