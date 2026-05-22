import { useState, useMemo, useRef, useEffect } from "react";
import { Link, useRoute, useLocation } from "wouter";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select";
import {
  Tooltip, TooltipContent, TooltipTrigger,
} from "@/components/ui/tooltip";
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from "@/components/ui/table";
import {
  Building2, ChevronLeft, ChevronRight, Copy, Camera, X, Plus,
  MapPin, Eye, EyeOff, Lock, Pencil, Trash2, ExternalLink, FileText,
  ShoppingCart,
} from "lucide-react";
import {
  mockEntities, ENTITY_TYPE_COLORS, ENTITY_STATUS_COLORS, ERP_BADGE_COLORS, formatCurrencyValue, formatNumber,
} from "@/data/masterDataMockData";
import type {
  Entity, EntityType, EntityStatus, APContact, InternalNote, AdditionalVATRegistration, ActivityEvent, OutgoingPaymentAccount,
} from "@/data/masterDataMockData";
import { useToast } from "@/hooks/use-toast";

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

function formatDateStr(dateStr?: string): string {
  if (!dateStr) return "\u2014";
  const d = new Date(dateStr);
  return d.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
}

function formatEntityCurrency(value: number, currency: string): string {
  const symbols: Record<string, string> = { USD: "$", EUR: "\u20AC", GBP: "\u00A3", CAD: "C$", SGD: "S$" };
  const sym = symbols[currency] || currency + " ";
  if (value >= 1000000) return `${sym}${(value / 1000000).toFixed(1)}M`;
  if (value >= 1000) return `${sym}${(value / 1000).toFixed(0)}K`;
  return `${sym}${value.toLocaleString()}`;
}

function buildMapsUrl(address: Entity["address"]): string | null {
  if (!address.city || !address.country) return null;
  const parts = [address.street, address.district, address.city, address.postalCode, address.region, address.country].filter(Boolean);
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

function DetailField({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="grid grid-cols-2 gap-2 py-2.5 border-b last:border-b-0" data-testid={`field-${label.toLowerCase().replace(/\s+/g, "-")}`}>
      <span className="text-sm text-muted-foreground">{label}</span>
      <span className="text-sm font-medium text-right">{children}</span>
    </div>
  );
}


type TabId = "overview" | "tax" | "financials" | "activity";

export default function EntityDetail() {
  const [, params] = useRoute("/master-data/entities/:entityId");
  const [, navigate] = useLocation();
  const { toast } = useToast();
  const entityId = params?.entityId;

  const allEntities = mockEntities;
  const currentIndex = allEntities.findIndex(e => e.id === entityId);
  const entity = currentIndex >= 0 ? allEntities[currentIndex] : null;

  const [activeTab, setActiveTab] = useState<TabId>("overview");
  const [revealedFields, setRevealedFields] = useState<Set<string>>(new Set());
  const [localEntity, setLocalEntity] = useState<Entity | null>(entity);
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
    if (entity) {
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
    }
  }, [entityId]);

  if (!entity || !localEntity) {
    return (
      <div className="space-y-6 p-6" data-testid="page-entity-not-found">
        <div className="flex items-center gap-2 text-sm text-muted-foreground">
          <Link href="/master-data/entities" className="hover:text-foreground transition-colors flex items-center gap-1" data-testid="link-breadcrumb-entities">
            <ChevronLeft className="h-3.5 w-3.5" />
            Entities
          </Link>
        </div>
        <div className="text-center py-16">
          <Building2 className="h-12 w-12 mx-auto mb-4 text-muted-foreground/50" />
          <h2 className="text-lg font-semibold" data-testid="text-entity-not-found">Entity Not Found</h2>
          <p className="text-muted-foreground mt-1">The entity you are looking for does not exist.</p>
          <Link href="/master-data/entities">
            <Button variant="outline" className="mt-4" data-testid="button-back-to-entities">Back to Entities</Button>
          </Link>
        </div>
      </div>
    );
  }

  const erpBadge = ERP_BADGE_COLORS[entity.erpSystemId];
  const mapsUrl = buildMapsUrl(entity.address);
  const isUSEntity = entity.countryCode === "US";

  const tabs: { id: TabId; label: string }[] = [
    { id: "overview", label: "Overview" },
    { id: "tax", label: "Tax & Compliance" },
    { id: "financials", label: "Financials" },
    { id: "activity", label: "Activity" },
  ];

  const handleCopyCode = (code: string) => {
    navigator.clipboard.writeText(code);
    toast({ title: "Copied", description: `${code} copied to clipboard` });
  };

  const toggleReveal = (fieldKey: string) => {
    const next = new Set(revealedFields);
    if (next.has(fieldKey)) {
      next.delete(fieldKey);
    } else {
      next.add(fieldKey);
      const newEvent: ActivityEvent = {
        date: new Date().toISOString(),
        type: "tax_reveal",
        title: "Tax ID revealed",
        detail: `Field: ${fieldKey} · Sarah Chen (${entity.entityCode})`,
      };
      setLocalEntity(prev => prev ? { ...prev, activity: [newEvent, ...prev.activity] } : prev);
    }
    setRevealedFields(next);
  };

  const handleAddContact = () => {
    if (!contactForm.name || !contactForm.email) return;
    const c: APContact = { ...contactForm };
    setLocalEntity(prev => prev ? { ...prev, apContacts: [...prev.apContacts, c] } : prev);
    setContactForm({ name: "", role: "AP Manager", email: "", phone: "" });
    setShowAddContact(false);
    toast({ title: "Contact added" });
  };

  const handleEditContact = () => {
    if (showEditContact === null || !contactForm.name || !contactForm.email) return;
    setLocalEntity(prev => {
      if (!prev) return prev;
      const updated = [...prev.apContacts];
      updated[showEditContact] = { ...contactForm };
      return { ...prev, apContacts: updated };
    });
    setShowEditContact(null);
    setContactForm({ name: "", role: "AP Manager", email: "", phone: "" });
    toast({ title: "Contact updated" });
  };

  const handleRemoveContact = (idx: number) => {
    setLocalEntity(prev => prev ? { ...prev, apContacts: prev.apContacts.filter((_, i) => i !== idx) } : prev);
    toast({ title: "Contact removed" });
  };

  const handleAddNote = () => {
    if (!noteText.trim()) return;
    const n: InternalNote = { text: noteText.trim(), author: "Current User", createdAt: new Date().toISOString() };
    setLocalEntity(prev => prev ? { ...prev, internalNotes: [n, ...prev.internalNotes] } : prev);
    setNoteText("");
    setShowAddNote(false);
    toast({ title: "Note added" });
  };

  const handleAddVat = () => {
    if (!vatForm.country || !vatForm.vatNumber) return;
    const v: AdditionalVATRegistration = {
      country: vatForm.country,
      countryCode: vatForm.country.substring(0, 2).toUpperCase(),
      countryFlag: "",
      vatNumber: vatForm.vatNumber,
      source: "alevate",
      status: "Active",
    };
    setLocalEntity(prev => prev ? { ...prev, additionalVatRegistrations: [...prev.additionalVatRegistrations, v] } : prev);
    setVatForm({ country: "", vatNumber: "" });
    setShowAddVat(false);
    toast({ title: "VAT registration added" });
  };

  const handleRemoveVat = (idx: number) => {
    setLocalEntity(prev => prev ? { ...prev, additionalVatRegistrations: prev.additionalVatRegistrations.filter((_, i) => i !== idx) } : prev);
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
      setLocalEntity(prev => prev ? { ...prev, logo: reader.result as string } : prev);
      toast({ title: "Logo uploaded" });
    };
    reader.readAsDataURL(file);
  };

  const filteredActivity = useMemo(() => {
    if (!localEntity) return [];
    let events = localEntity.activity;
    const now = Date.now();
    if (activityTimeFilter === "7d") events = events.filter(e => now - new Date(e.date).getTime() < 7 * 86400000);
    else if (activityTimeFilter === "30d") events = events.filter(e => now - new Date(e.date).getTime() < 30 * 86400000);
    else if (activityTimeFilter === "90d") events = events.filter(e => now - new Date(e.date).getTime() < 90 * 86400000);
    if (activityTypeFilter !== "all") events = events.filter(e => e.type === activityTypeFilter);
    return events.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
  }, [localEntity?.activity, activityTimeFilter, activityTypeFilter]);

  const parentEntity = entity.parentEntityCode ? allEntities.find(e => e.id === entity.parentEntityCode || e.entityCode === entity.parentEntityCode) : null;

  const navigateToEntity = (idx: number) => {
    if (idx >= 0 && idx < allEntities.length) {
      navigate(`/master-data/entities/${allEntities[idx].id}`);
    }
  };

  const eventDotColors: Record<string, string> = {
    sync: "bg-muted-foreground/40",
    tax_reveal: "bg-amber-500",
    note: "bg-muted-foreground/40",
    contact: "bg-muted-foreground/40",
  };

  return (
    <div className="flex flex-col h-full">
      <div className="flex-1 overflow-y-auto">
        <div className="max-w-6xl mx-auto px-6 py-6 space-y-6">
          <input ref={fileInputRef} type="file" accept="image/png,image/jpeg,image/svg+xml" className="hidden" onChange={handleLogoUpload} data-testid="input-logo-upload" />

          <div className="flex items-center gap-2 text-sm text-muted-foreground" data-testid="breadcrumb-nav">
            <Link href="/master-data" className="transition-colors" data-testid="link-breadcrumb-master-data">Master Data</Link>
            <span>/</span>
            <Link href="/master-data/entities" className="transition-colors" data-testid="link-breadcrumb-entities">Entities</Link>
            <span>/</span>
            <span className="text-foreground font-medium" data-testid="link-breadcrumb-current">{entity.entityName}</span>
          </div>

          <div className="flex items-start gap-5">
            <div className="relative group/avatar flex-shrink-0">
              <Avatar className="h-14 w-14">
                {localEntity.logo ? (
                  <AvatarImage src={localEntity.logo} alt={entity.entityName} />
                ) : null}
                <AvatarFallback className="bg-gradient-to-br from-[#4A1259] to-[#8C1C58] text-white text-lg font-semibold">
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
                  onClick={() => { setLocalEntity(prev => prev ? { ...prev, logo: null } : prev); toast({ title: "Logo removed" }); }}
                  className="absolute -top-1 -right-1 h-4 w-4 rounded-full bg-destructive text-destructive-foreground flex items-center justify-center invisible group-hover/avatar:visible"
                  data-testid="button-remove-logo"
                >
                  <X className="h-2.5 w-2.5" />
                </button>
              )}
            </div>

            <div className="flex-1 min-w-0">
              <h1 className="text-2xl font-semibold" data-testid="text-entity-name">{entity.entityName}</h1>
              <div className="flex items-center gap-1.5 mt-0.5">
                <span className="text-[13px] font-mono text-muted-foreground" data-testid="text-entity-code">{entity.entityCode}</span>
                <button onClick={() => handleCopyCode(entity.entityCode)} className="text-muted-foreground" data-testid="button-copy-code">
                  <Copy className="h-3 w-3" />
                </button>
              </div>

              <div className="flex items-center gap-2 flex-wrap mt-2">
                {erpBadge && (
                  <Badge className="no-default-hover-elevate no-default-active-elevate border-0" style={{ backgroundColor: erpBadge.bg, color: erpBadge.text }} data-testid="badge-erp">
                    {erpBadge.label}
                  </Badge>
                )}
                <span className="text-sm flex items-center gap-1.5"><img src={`https://flagcdn.com/20x15/${entity.countryCode.toLowerCase()}.png`} alt={entity.country} className="inline-block w-5 h-auto rounded-sm" /> {entity.country}</span>
                <span className="text-sm font-mono">{entity.currency}</span>
                <StatusPill status={entity.status} />
              </div>

              <div className="text-xs text-muted-foreground mt-2">
                Last synced: {formatSyncTime(entity.lastSynced)}
              </div>
            </div>
          </div>

          <div className="flex border-b sticky top-0 bg-background z-40">
            {tabs.map(tab => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`px-4 text-sm py-2.5 text-center transition-colors ${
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

          {activeTab === "overview" && (
            <div className="grid grid-cols-5 gap-6">
              <div className="col-span-3 space-y-6">
                <Card>
                  <CardHeader className="flex flex-row items-center justify-between gap-2 pb-3">
                    <CardTitle className="text-base">Legal & Registration</CardTitle>
                    <span className="text-xs text-muted-foreground flex items-center gap-1"><Lock className="h-3 w-3" /> ERP-owned</span>
                  </CardHeader>
                  <CardContent className="pt-0">
                    <DetailField label="Legal Name">{entity.legalName}</DetailField>
                    <DetailField label="Trading Name">{entity.tradingName || "\u2014"}</DetailField>
                    <DetailField label="Company Registration Number">{entity.companyRegistrationNumber || "\u2014"}</DetailField>
                    <DetailField label="Industry">{entity.industry || "\u2014"}</DetailField>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader className="flex flex-row items-center justify-between gap-2 pb-3">
                    <CardTitle className="text-base">Registered Address</CardTitle>
                    <div className="flex items-center gap-2">
                      <span className="text-xs text-muted-foreground flex items-center gap-1"><Lock className="h-3 w-3" /> ERP-owned</span>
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
                          <TooltipContent>Address incomplete</TooltipContent>
                        </Tooltip>
                      )}
                    </div>
                  </CardHeader>
                  <CardContent className="pt-0">
                    <div className="text-sm space-y-0.5 bg-muted/30 rounded-md p-3">
                      {entity.address.street && <p>{entity.address.street}</p>}
                      {entity.address.district && <p>{entity.address.district}</p>}
                      <p>{entity.address.city} {entity.address.postalCode}</p>
                      {entity.address.region && <p>{entity.address.region}</p>}
                      <p className="flex items-center gap-1.5"><img src={`https://flagcdn.com/20x15/${entity.countryCode.toLowerCase()}.png`} alt={entity.address.country} className="inline-block w-5 h-auto rounded-sm" /> {entity.address.country}</p>
                    </div>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader className="flex flex-row items-center justify-between gap-2 pb-3">
                    <CardTitle className="text-base">AP Contacts</CardTitle>
                    <Button variant="ghost" size="sm" onClick={() => setShowAddContact(true)} data-testid="button-add-contact">
                      <Plus className="h-3.5 w-3.5 mr-1" /> Add Contact
                    </Button>
                  </CardHeader>
                  <CardContent className="pt-0">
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
                              <Button variant="ghost" size="icon" onClick={() => { setShowEditContact(i); setContactForm({ name: c.name, role: c.role, email: c.email, phone: c.phone }); }} data-testid={`button-edit-contact-${i}`}>
                                <Pencil className="h-3 w-3" />
                              </Button>
                              <Button variant="ghost" size="icon" onClick={() => handleRemoveContact(i)} data-testid={`button-remove-contact-${i}`}>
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
                            <Label className="text-xs">Name *</Label>
                            <Input value={contactForm.name} onChange={e => setContactForm(p => ({ ...p, name: e.target.value }))} className="mt-1" data-testid="input-edit-contact-name" />
                          </div>
                          <div>
                            <Label className="text-xs">Role</Label>
                            <Select value={contactForm.role} onValueChange={v => setContactForm(p => ({ ...p, role: v }))}>
                              <SelectTrigger className="mt-1" data-testid="select-edit-contact-role"><SelectValue /></SelectTrigger>
                              <SelectContent>
                                <SelectItem value="AP Manager">AP Manager</SelectItem>
                                <SelectItem value="Finance Director">Finance Director</SelectItem>
                                <SelectItem value="Controller">Controller</SelectItem>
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
                          <Button size="sm" onClick={handleEditContact} data-testid="button-save-edit-contact">Save Contact</Button>
                        </div>
                      </div>
                    )}
                    {showAddContact && (
                      <div className="mt-3 p-3 border rounded-md space-y-3" data-testid="form-add-contact">
                        <p className="text-xs font-semibold text-muted-foreground">Add Contact</p>
                        <div className="grid grid-cols-2 gap-3">
                          <div>
                            <Label className="text-xs">Name *</Label>
                            <Input value={contactForm.name} onChange={e => setContactForm(p => ({ ...p, name: e.target.value }))} className="mt-1" data-testid="input-add-contact-name" />
                          </div>
                          <div>
                            <Label className="text-xs">Role</Label>
                            <Select value={contactForm.role} onValueChange={v => setContactForm(p => ({ ...p, role: v }))}>
                              <SelectTrigger className="mt-1" data-testid="select-add-contact-role"><SelectValue /></SelectTrigger>
                              <SelectContent>
                                <SelectItem value="AP Manager">AP Manager</SelectItem>
                                <SelectItem value="Finance Director">Finance Director</SelectItem>
                                <SelectItem value="Controller">Controller</SelectItem>
                                <SelectItem value="Other">Other</SelectItem>
                              </SelectContent>
                            </Select>
                          </div>
                        </div>
                        <div className="grid grid-cols-2 gap-3">
                          <div>
                            <Label className="text-xs">Email</Label>
                            <Input value={contactForm.email} onChange={e => setContactForm(p => ({ ...p, email: e.target.value }))} className="mt-1" data-testid="input-add-contact-email" />
                          </div>
                          <div>
                            <Label className="text-xs">Phone</Label>
                            <Input value={contactForm.phone} onChange={e => setContactForm(p => ({ ...p, phone: e.target.value }))} className="mt-1" data-testid="input-add-contact-phone" />
                          </div>
                        </div>
                        <div className="flex gap-2 justify-end">
                          <Button variant="ghost" size="sm" onClick={() => { setShowAddContact(false); setContactForm({ name: "", role: "AP Manager", email: "", phone: "" }); }} data-testid="button-cancel-add-contact">Cancel</Button>
                          <Button size="sm" onClick={handleAddContact} data-testid="button-save-add-contact">Save Contact</Button>
                        </div>
                      </div>
                    )}
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader className="flex flex-row items-center justify-between gap-2 pb-3">
                    <CardTitle className="text-base">Internal Notes</CardTitle>
                    <Button variant="ghost" size="sm" onClick={() => setShowAddNote(true)} data-testid="button-add-note">
                      <Plus className="h-3.5 w-3.5 mr-1" /> Add Note
                    </Button>
                  </CardHeader>
                  <CardContent className="pt-0">
                    {localEntity.internalNotes.length === 0 && !showAddNote ? (
                      <div className="border border-dashed rounded-md p-4 text-center">
                        <p className="text-sm text-muted-foreground">No internal notes.</p>
                        <Button variant="ghost" size="sm" className="mt-2" onClick={() => setShowAddNote(true)} data-testid="button-add-note-empty">
                          <Plus className="h-3.5 w-3.5 mr-1" /> Add Note
                        </Button>
                      </div>
                    ) : (
                      <div className="space-y-3">
                        {localEntity.internalNotes.map((n, i) => (
                          <div key={i} className="border-b last:border-b-0 pb-3 last:pb-0" data-testid={`note-card-${i}`}>
                            <p className="text-xs text-muted-foreground">{formatDateStr(n.createdAt)} · {n.author}</p>
                            <p className="text-sm mt-1">{n.text}</p>
                          </div>
                        ))}
                      </div>
                    )}
                    {showAddNote && (
                      <div className="mt-3 p-3 border rounded-md space-y-3" data-testid="form-add-note">
                        <Textarea
                          value={noteText}
                          onChange={e => setNoteText(e.target.value)}
                          placeholder="Type your note..."
                          className="resize-none"
                          data-testid="input-add-note"
                        />
                        <div className="flex gap-2 justify-end">
                          <Button variant="ghost" size="sm" onClick={() => { setShowAddNote(false); setNoteText(""); }} data-testid="button-cancel-add-note">Cancel</Button>
                          <Button size="sm" onClick={handleAddNote} data-testid="button-save-add-note">Save</Button>
                        </div>
                      </div>
                    )}
                  </CardContent>
                </Card>
              </div>

              <div className="col-span-2 space-y-4">
                <Card>
                  <CardHeader className="flex flex-row items-center justify-between gap-2 pb-3">
                    <CardTitle className="text-base">Entity Summary</CardTitle>
                    <span className="text-xs text-muted-foreground flex items-center gap-1"><Lock className="h-3 w-3" /> ERP-owned</span>
                  </CardHeader>
                  <CardContent className="pt-0">
                    <DetailField label="Entity Code"><span className="font-mono">{entity.entityCode}</span></DetailField>
                    <DetailField label="ERP / Source">
                      {erpBadge && (
                        <Badge className="no-default-hover-elevate no-default-active-elevate border-0" style={{ backgroundColor: erpBadge.bg, color: erpBadge.text }} data-testid="summary-badge-erp">
                          {erpBadge.label}
                        </Badge>
                      )}
                    </DetailField>
                    <DetailField label="Local Currency">{entity.currency}</DetailField>
                    <DetailField label="Country"><span className="flex items-center gap-1.5 justify-end"><img src={`https://flagcdn.com/20x15/${entity.countryCode.toLowerCase()}.png`} alt={entity.country} className="inline-block w-5 h-auto rounded-sm" /> {entity.country}</span></DetailField>
                    <DetailField label="Status"><StatusPill status={entity.status} /></DetailField>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader className="pb-3">
                    <CardTitle className="text-base">Spend Overview</CardTitle>
                  </CardHeader>
                  <CardContent className="pt-0">
                    <div className="grid grid-cols-3 gap-3">
                      <button
                        onClick={() => navigate("/invoices")}
                        className="text-center p-3 rounded-md bg-muted/30 hover-elevate cursor-pointer"
                        data-testid="kpi-invoices-ytd"
                      >
                        <p className="text-[10px] font-semibold text-muted-foreground uppercase tracking-wider">Invoices YTD</p>
                        <p className="text-xl font-bold mt-1">{formatNumber(entity.invoicesYtd)}</p>
                      </button>
                      <div className="text-center p-3 rounded-md bg-muted/30" data-testid="kpi-spend-ytd">
                        <p className="text-[10px] font-semibold text-muted-foreground uppercase tracking-wider">Spend YTD</p>
                        <p className="text-xl font-bold mt-1">{formatEntityCurrency(entity.spendYtd, entity.currency)}</p>
                        <p className="text-[10px] text-muted-foreground">{entity.currency}</p>
                      </div>
                      <button
                        onClick={() => navigate("/purchase-orders")}
                        className="text-center p-3 rounded-md bg-muted/30 hover-elevate cursor-pointer"
                        data-testid="kpi-open-pos"
                      >
                        <p className="text-[10px] font-semibold text-muted-foreground uppercase tracking-wider">Open POs</p>
                        <p className="text-xl font-bold mt-1">{entity.openPOs}</p>
                        <p className="text-[10px] text-muted-foreground">{formatEntityCurrency(entity.openPOValue, entity.currency)} open</p>
                      </button>
                    </div>
                  </CardContent>
                </Card>

                <Card data-testid="card-entity-hierarchy-overview">
                  <CardHeader className="flex flex-row items-center justify-between gap-2 pb-3">
                    <CardTitle className="text-base">Entity Hierarchy</CardTitle>
                    <span className="text-xs text-muted-foreground flex items-center gap-1"><Lock className="h-3 w-3" /> ERP-owned</span>
                  </CardHeader>
                  <CardContent className="pt-0">
                    <DetailField label="Parent Entity">
                      {parentEntity ? (
                        <Link href={`/master-data/entities/${parentEntity.id}`} className="text-[#FA1468] font-medium text-sm" data-testid="link-parent-entity-overview">
                          {parentEntity.entityCode} — {parentEntity.entityName}
                        </Link>
                      ) : (
                        <span className="text-muted-foreground italic text-sm">Standalone</span>
                      )}
                    </DetailField>
                    <DetailField label="Child Entities">
                      {entity.childEntities.length === 0 ? (
                        <span className="text-muted-foreground text-sm">None</span>
                      ) : (
                        <div className="flex flex-col items-end gap-1">
                          {entity.childEntities.map(childCode => {
                            const child = allEntities.find(e => e.entityCode === childCode);
                            return child ? (
                              <Link key={childCode} href={`/master-data/entities/${child.id}`} className="text-[#FA1468] text-xs font-medium" data-testid={`link-child-overview-${childCode}`}>
                                {childCode} — {child.entityName}
                              </Link>
                            ) : (
                              <span key={childCode} className="text-xs">{childCode}</span>
                            );
                          })}
                        </div>
                      )}
                    </DetailField>
                  </CardContent>
                </Card>
              </div>
            </div>
          )}

          {activeTab === "tax" && (
            <div className="space-y-6 max-w-3xl">
              <Card>
                <CardHeader className="flex flex-row items-center justify-between gap-2 pb-3">
                  <CardTitle className="text-base">Tax Identification</CardTitle>
                  <span className="text-xs text-muted-foreground flex items-center gap-1"><Lock className="h-3 w-3" /> ERP-owned · Read only</span>
                </CardHeader>
                <CardContent className="pt-0">
                  <DetailField label="Tax ID Type">{entity.taxIdType}</DetailField>
                  <div className="grid grid-cols-2 gap-2 py-2.5 border-b" data-testid="field-tax-id">
                    <span className="text-sm text-muted-foreground">Tax ID</span>
                    <span className="text-sm font-medium text-right flex items-center justify-end gap-2">
                      <span className="font-mono">{revealedFields.has("taxId") ? entity.taxId : maskValue(entity.taxId)}</span>
                      <button onClick={() => toggleReveal("taxId")} className="text-muted-foreground" data-testid="button-reveal-tax-id">
                        {revealedFields.has("taxId") ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
                      </button>
                    </span>
                  </div>
                  {!isUSEntity && entity.vatRegistrationNumber && (
                    <div className="grid grid-cols-2 gap-2 py-2.5 border-b last:border-b-0" data-testid="field-vat-registration-number">
                      <span className="text-sm text-muted-foreground">VAT Registration Number</span>
                      <span className="text-sm font-medium text-right flex items-center justify-end gap-2">
                        <span className="font-mono">{revealedFields.has("vatRegistrationNumber") ? entity.vatRegistrationNumber : maskValue(entity.vatRegistrationNumber)}</span>
                        <button onClick={() => toggleReveal("vatRegistrationNumber")} className="text-muted-foreground" data-testid="button-reveal-vat">
                          {revealedFields.has("vatRegistrationNumber") ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
                        </button>
                      </span>
                    </div>
                  )}
                </CardContent>
              </Card>

              {!isUSEntity && (entity.additionalVatRegistrations.length > 0 || localEntity.additionalVatRegistrations.length > 0) && (
                <Card>
                  <CardHeader className="flex flex-row items-center justify-between gap-2 pb-3">
                    <CardTitle className="text-base">Additional VAT Registrations</CardTitle>
                    <Button variant="ghost" size="sm" onClick={() => setShowAddVat(true)} data-testid="button-add-vat">
                      <Plus className="h-3.5 w-3.5 mr-1" /> Add VAT Registration
                    </Button>
                  </CardHeader>
                  <CardContent className="pt-0">
                    <div className="space-y-2">
                      {localEntity.additionalVatRegistrations.map((v, i) => (
                        <div key={i} className="flex items-center gap-3 p-3 bg-muted/30 rounded-md" data-testid={`vat-row-${i}`}>
                          <span className="text-sm flex items-center gap-1.5 w-40"><img src={`https://flagcdn.com/20x15/${v.countryCode.toLowerCase()}.png`} alt={v.country} className="inline-block w-5 h-auto rounded-sm" /> {v.country}</span>
                          <span className="text-sm font-mono flex-1 flex items-center gap-2">
                            {revealedFields.has(`vat-${i}`) ? v.vatNumber : maskValue(v.vatNumber)}
                            <button onClick={() => toggleReveal(`vat-${i}`)} className="text-muted-foreground" data-testid={`button-reveal-vat-${i}`}>
                              {revealedFields.has(`vat-${i}`) ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
                            </button>
                          </span>
                          <span className="text-xs text-muted-foreground flex items-center gap-1">
                            {v.source === "erp" ? <><Lock className="h-3 w-3" /> ERP</> : "Alevate"}
                          </span>
                          <StatusPill status={v.status as EntityStatus} />
                          {v.source === "alevate" && (
                            <div className="flex gap-1">
                              <Button variant="ghost" size="icon" onClick={() => handleRemoveVat(i)} data-testid={`button-remove-vat-${i}`}>
                                <Trash2 className="h-3 w-3" />
                              </Button>
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                    {showAddVat && (
                      <div className="mt-3 p-3 border rounded-md space-y-3" data-testid="form-add-vat">
                        <p className="text-xs font-semibold text-muted-foreground">Add VAT Registration</p>
                        <div className="grid grid-cols-2 gap-3">
                          <div>
                            <Label className="text-xs">Country</Label>
                            <Input value={vatForm.country} onChange={e => setVatForm(p => ({ ...p, country: e.target.value }))} className="mt-1" placeholder="e.g. Italy" data-testid="input-vat-country" />
                          </div>
                          <div>
                            <Label className="text-xs">VAT Number</Label>
                            <Input value={vatForm.vatNumber} onChange={e => setVatForm(p => ({ ...p, vatNumber: e.target.value }))} className="mt-1" placeholder="e.g. IT12345678901" data-testid="input-vat-number" />
                          </div>
                        </div>
                        <div className="flex gap-2 justify-end">
                          <Button variant="ghost" size="sm" onClick={() => { setShowAddVat(false); setVatForm({ country: "", vatNumber: "" }); }} data-testid="button-cancel-add-vat">Cancel</Button>
                          <Button size="sm" onClick={handleAddVat} data-testid="button-save-add-vat">Save</Button>
                        </div>
                      </div>
                    )}
                  </CardContent>
                </Card>
              )}

              {!isUSEntity && localEntity.additionalVatRegistrations.length === 0 && showAddVat && (
                <Card>
                  <CardHeader className="flex flex-row items-center justify-between gap-2 pb-3">
                    <CardTitle className="text-base">Additional VAT Registrations</CardTitle>
                  </CardHeader>
                  <CardContent className="pt-0">
                    <div className="border border-dashed rounded-md p-4 text-center">
                      <p className="text-sm text-muted-foreground">No additional VAT registrations.</p>
                    </div>
                    {showAddVat && (
                      <div className="mt-3 p-3 border rounded-md space-y-3" data-testid="form-add-vat">
                        <p className="text-xs font-semibold text-muted-foreground">Add VAT Registration</p>
                        <div className="grid grid-cols-2 gap-3">
                          <div>
                            <Label className="text-xs">Country</Label>
                            <Input value={vatForm.country} onChange={e => setVatForm(p => ({ ...p, country: e.target.value }))} className="mt-1" placeholder="e.g. Italy" data-testid="input-vat-country" />
                          </div>
                          <div>
                            <Label className="text-xs">VAT Number</Label>
                            <Input value={vatForm.vatNumber} onChange={e => setVatForm(p => ({ ...p, vatNumber: e.target.value }))} className="mt-1" placeholder="e.g. IT12345678901" data-testid="input-vat-number" />
                          </div>
                        </div>
                        <div className="flex gap-2 justify-end">
                          <Button variant="ghost" size="sm" onClick={() => { setShowAddVat(false); setVatForm({ country: "", vatNumber: "" }); }} data-testid="button-cancel-add-vat">Cancel</Button>
                          <Button size="sm" onClick={handleAddVat} data-testid="button-save-add-vat">Save</Button>
                        </div>
                      </div>
                    )}
                  </CardContent>
                </Card>
              )}
            </div>
          )}

          {activeTab === "financials" && (
            <div className="space-y-6 max-w-3xl">
              <Card>
                <CardHeader className="flex flex-row items-center justify-between gap-2 pb-3">
                  <CardTitle className="text-base">Payment Configuration</CardTitle>
                  <span className="text-xs text-muted-foreground flex items-center gap-1"><Lock className="h-3 w-3" /> ERP-owned · Read only</span>
                </CardHeader>
                <CardContent className="pt-0">
                  <DetailField label="Default Payment Terms">{entity.defaultPaymentTerms}</DetailField>
                  <DetailField label="Supported Payment Terms">
                    <div className="flex flex-wrap gap-1 justify-end">
                      {entity.supportedPaymentTerms.map(t => (
                        <Badge key={t} variant="secondary" className="no-default-hover-elevate no-default-active-elevate text-xs font-normal">{t}</Badge>
                      ))}
                    </div>
                  </DetailField>
                  <DetailField label="Supported Payment Methods">
                    <div className="flex flex-wrap gap-1 justify-end">
                      {entity.supportedPaymentMethods.map(m => (
                        <Badge key={m} variant="secondary" className="no-default-hover-elevate no-default-active-elevate text-xs font-normal">{m}</Badge>
                      ))}
                    </div>
                  </DetailField>
                  <DetailField label="Default Outgoing Payment Account">{entity.defaultOutgoingPaymentAccount}</DetailField>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="flex flex-row items-center justify-between gap-2 pb-3">
                  <CardTitle className="text-base">Outgoing Payment Accounts</CardTitle>
                  <span className="text-xs text-muted-foreground flex items-center gap-1"><Lock className="h-3 w-3" /> ERP-owned · Read only</span>
                </CardHeader>
                <CardContent className="pt-0 px-0">
                  {entity.outgoingPaymentAccounts.length === 0 ? (
                    <p className="text-sm text-muted-foreground px-6 py-4">No outgoing payment accounts configured.</p>
                  ) : (
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead>Account Name</TableHead>
                          <TableHead>Bank Name</TableHead>
                          <TableHead className="w-[60px]">Currency</TableHead>
                          <TableHead className="w-[110px]">Account No.</TableHead>
                          <TableHead>Payment Methods</TableHead>
                          <TableHead className="w-[70px]">Default</TableHead>
                          <TableHead className="w-[70px]">Status</TableHead>
                          <TableHead className="w-[60px]">Source</TableHead>
                          <TableHead className="w-[100px]">Last Synced</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {entity.outgoingPaymentAccounts.map((acct: OutgoingPaymentAccount) => (
                          <TableRow key={acct.id}>
                            <TableCell className="font-medium text-sm">{acct.accountName}</TableCell>
                            <TableCell className="text-sm text-muted-foreground">{acct.bankName}</TableCell>
                            <TableCell className="text-sm font-mono">{acct.currency}</TableCell>
                            <TableCell className="text-sm font-mono">{acct.maskedAccountNumber}</TableCell>
                            <TableCell>
                              <div className="flex flex-wrap gap-1">
                                {acct.supportedPaymentMethods.map(m => (
                                  <Badge key={m} variant="secondary" className="no-default-hover-elevate no-default-active-elevate text-xs font-normal">{m}</Badge>
                                ))}
                              </div>
                            </TableCell>
                            <TableCell>
                              {acct.isDefault ? (
                                <Badge className="no-default-hover-elevate no-default-active-elevate border-0 text-xs" style={{ backgroundColor: "#DCFCE7", color: "#16A34A" }}>Yes</Badge>
                              ) : (
                                <span className="text-xs text-muted-foreground">No</span>
                              )}
                            </TableCell>
                            <TableCell>
                              <Badge className="no-default-hover-elevate no-default-active-elevate border-0 text-xs" style={{ backgroundColor: acct.status === "Active" ? "#DCFCE7" : "#F3F4F6", color: acct.status === "Active" ? "#16A34A" : "#6B7280" }}>
                                {acct.status}
                              </Badge>
                            </TableCell>
                            <TableCell className="text-xs text-muted-foreground">{acct.source}</TableCell>
                            <TableCell className="text-xs text-muted-foreground">{formatSyncTime(acct.lastSynced)}</TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  )}
                </CardContent>
              </Card>

              <Card data-testid="card-entity-hierarchy-financials">
                <CardHeader className="flex flex-row items-center justify-between gap-2 pb-3">
                  <CardTitle className="text-base">Entity Hierarchy</CardTitle>
                  <span className="text-xs text-muted-foreground flex items-center gap-1"><Lock className="h-3 w-3" /> ERP-owned · Read only</span>
                </CardHeader>
                <CardContent className="pt-0">
                  <DetailField label="Parent Entity">
                    {parentEntity ? (
                      <Link href={`/master-data/entities/${parentEntity.id}`} className="text-[#FA1468] font-medium" data-testid="link-parent-entity-financials">
                        {parentEntity.entityCode} — {parentEntity.entityName}
                      </Link>
                    ) : (
                      <span className="text-muted-foreground italic">Standalone</span>
                    )}
                  </DetailField>
                  <DetailField label="Child Entities">
                    {entity.childEntities.length === 0 ? (
                      <span className="text-muted-foreground">None</span>
                    ) : (
                      <div className="flex flex-col items-end gap-1">
                        {entity.childEntities.map(childCode => {
                          const child = allEntities.find(e => e.entityCode === childCode);
                          return child ? (
                            <Link key={childCode} href={`/master-data/entities/${child.id}`} className="text-[#FA1468] text-xs font-medium" data-testid={`link-child-${childCode}`}>
                              {childCode} — {child.entityName}
                            </Link>
                          ) : (
                            <span key={childCode} className="text-xs">{childCode}</span>
                          );
                        })}
                      </div>
                    )}
                  </DetailField>
                </CardContent>
              </Card>
            </div>
          )}

          {activeTab === "activity" && (
            <div className="max-w-3xl space-y-4">
              <div className="flex items-center gap-3">
                <Select value={activityTimeFilter} onValueChange={setActivityTimeFilter}>
                  <SelectTrigger className="w-40" data-testid="select-activity-time"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="7d">Last 7 days</SelectItem>
                    <SelectItem value="30d">Last 30 days</SelectItem>
                    <SelectItem value="90d">Last 90 days</SelectItem>
                    <SelectItem value="all">All Time</SelectItem>
                  </SelectContent>
                </Select>
                <Select value={activityTypeFilter} onValueChange={setActivityTypeFilter}>
                  <SelectTrigger className="w-40" data-testid="select-activity-type"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Events</SelectItem>
                    <SelectItem value="sync">Sync</SelectItem>
                    <SelectItem value="tax_reveal">Tax Reveal</SelectItem>
                    <SelectItem value="note">Note Added</SelectItem>
                    <SelectItem value="contact">Contact Updated</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {filteredActivity.length === 0 ? (
                <div className="border border-dashed rounded-md p-8 text-center">
                  <p className="text-sm text-muted-foreground">No activity events found.</p>
                </div>
              ) : (
                <div className="space-y-0">
                  {filteredActivity.map((event, i) => (
                    <div key={i} className="flex gap-3 py-3 border-b last:border-b-0" data-testid={`activity-event-${i}`}>
                      <div className="mt-1.5 flex-shrink-0">
                        <div className={`h-2.5 w-2.5 rounded-full ${eventDotColors[event.type] || "bg-muted-foreground/40"}`} />
                      </div>
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="text-xs text-muted-foreground">{formatDateStr(event.date)}</span>
                          <span className="text-sm font-medium">{event.title}</span>
                        </div>
                        <p className="text-xs text-muted-foreground mt-0.5">{event.detail}</p>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      <div className="border-t px-6 py-3 flex items-center justify-between gap-4 bg-background">
        <Button
          variant="outline"
          size="sm"
          disabled={currentIndex <= 0}
          onClick={() => navigateToEntity(currentIndex - 1)}
          data-testid="button-previous-entity"
        >
          <ChevronLeft className="h-4 w-4 mr-1" /> Previous Entity
        </Button>
        <span className="text-sm text-muted-foreground" data-testid="text-entity-position">
          Entity {currentIndex + 1} of {allEntities.length}
        </span>
        <Button
          variant="outline"
          size="sm"
          disabled={currentIndex >= allEntities.length - 1}
          onClick={() => navigateToEntity(currentIndex + 1)}
          data-testid="button-next-entity"
        >
          Next Entity <ChevronRight className="h-4 w-4 ml-1" />
        </Button>
      </div>
    </div>
  );
}
