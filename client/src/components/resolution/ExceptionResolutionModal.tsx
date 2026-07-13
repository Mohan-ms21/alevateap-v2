import { useEffect, useMemo, useState } from "react";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  AlertTriangle,
  ArrowRightLeft,
  Ban,
  Banknote,
  Building2,
  Calendar,
  CheckCircle,
  ClipboardCheck,
  Copy,
  FileSearch,
  FileText,
  Landmark,
  Link2,
  ListChecks,
  Mail,
  PauseCircle,
  Scale,
  Search,
  Send,
  ShieldCheck,
  UserCog,
  type LucideIcon,
} from "lucide-react";
import type { Exception } from "@/components/ExceptionsTable";
import StatusBadge from "@/components/StatusBadge";

export type ResolutionOutcome =
  | "resolve"
  | "resolve_reject"
  | "keep_open"
  | "reassign"
  | "convert_hold"
  | "open_lines";

export interface ResolutionSubmission {
  actionId: string;
  actionTitle: string;
  outcome: ResolutionOutcome;
  toastTitle: string;
  toastDescription?: string;
  newOwner?: string;
  note?: string;
  holdType?: string;
}

interface FieldSpec {
  id: string;
  type: "note" | "input" | "select" | "date" | "checklist" | "kv" | "compare" | "alert" | "badges" | "info";
  label?: string;
  placeholder?: string;
  options?: string[];
  items?: string[];
  rows?: [string, string][];
  cards?: { title: string; rows: [string, string][] }[];
  variant?: "warning" | "destructive" | "info";
  text?: string;
  showFor?: string[];
}

interface ActionSpec {
  id: string;
  title: string;
  description: string;
  icon: LucideIcon;
  cta: string;
  outcome: ResolutionOutcome;
  toastTitle: string;
  toastDescription?: string;
  requires?: string[];
  newOwner?: string;
  warning?: string;
  holdType?: string;
}

interface ModalConfig {
  sectionTitle: string;
  fields: FieldSpec[];
  actions: ActionSpec[];
}

const OWNER_OPTIONS = ["AP Specialist", "AP Manager", "Buyer", "MDM Specialist", "Tax Specialist", "Compliance Team", "Legal Team"];

function fmt(amount: number): string {
  return new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", minimumFractionDigits: 2 }).format(amount);
}

const CONFIGS: Record<string, (exc: Exception) => ModalConfig> = {
  "Compliance Hold": () => ({
    sectionTitle: "Compliance Review",
    fields: [
      { id: "checklist", type: "checklist", label: "Compliance checklist", items: ["Compliance check completed", "Sanctions / policy risk cleared", "Tax / regulatory review cleared"] },
      { id: "note", type: "note", label: "Resolution note", placeholder: "Document the compliance review outcome..." },
    ],
    actions: [
      { id: "release", title: "Release Compliance Hold", description: "Compliance review complete, release the document for processing", icon: ShieldCheck, cta: "Release Hold", outcome: "resolve", toastTitle: "Exception resolved. Document processing can continue.", requires: ["checklist", "note"] },
      { id: "keep", title: "Keep on Hold", description: "Compliance review still in progress, keep the document blocked", icon: PauseCircle, cta: "Keep on Hold", outcome: "keep_open", toastTitle: "Document remains on hold.", requires: ["note"] },
    ],
  }),
  "Legal Hold": () => ({
    sectionTitle: "Legal Clearance",
    fields: [
      { id: "note", type: "note", label: "Legal instruction / clearance note", placeholder: "Enter legal clearance details..." },
      { id: "reference", type: "input", label: "Reference number (optional)", placeholder: "e.g. LGL-2026-0042" },
    ],
    actions: [
      { id: "release", title: "Release Legal Hold", description: "Legal clearance received, release the document", icon: Scale, cta: "Release Hold", outcome: "resolve", toastTitle: "Exception resolved. Document processing can continue.", requires: ["note"] },
      { id: "keep", title: "Keep on Hold", description: "Awaiting legal instruction, keep the document blocked", icon: PauseCircle, cta: "Keep on Hold", outcome: "keep_open", toastTitle: "Document remains on hold.", requires: ["note"] },
    ],
  }),
  "AP Processing Hold": () => ({
    sectionTitle: "AP Processing Review",
    fields: [
      { id: "note", type: "note", label: "Resolution note", placeholder: "Describe the AP processing issue and resolution..." },
      { id: "owner", type: "select", label: "Reassign to", options: OWNER_OPTIONS, showFor: ["reassign"] },
    ],
    actions: [
      { id: "resolved", title: "Mark AP Issue Resolved", description: "The AP processing issue has been addressed", icon: CheckCircle, cta: "Update Hold", outcome: "resolve", toastTitle: "Exception resolved. Document processing can continue.", requires: ["note"] },
      { id: "reassign", title: "Reassign to AP Manager", description: "Route this hold to a different owner for handling", icon: UserCog, cta: "Update Hold", outcome: "reassign", toastTitle: "Hold reassigned. Exception remains open.", requires: ["owner"], newOwner: "AP Manager" },
      { id: "keep", title: "Keep on Hold", description: "Issue not yet resolved, keep the document blocked", icon: PauseCircle, cta: "Update Hold", outcome: "keep_open", toastTitle: "Document remains on hold.", requires: ["note"] },
    ],
  }),
  "Supplier Investigation": (exc) => ({
    sectionTitle: "Supplier Investigation",
    fields: [
      { id: "supplier", type: "kv", label: "Supplier summary", rows: [["Supplier", exc.vendor], ["Supplier status", "Active - Under Investigation"], ["Bank details", "Changed within last 30 days"]] },
      { id: "warn", type: "alert", variant: "warning", text: "Supplier bank details changed recently. Verify with the supplier through a known contact before releasing." },
    ],
    actions: [
      { id: "confirm", title: "Confirm Supplier and Continue", description: "Supplier verified, release the document for processing", icon: CheckCircle, cta: "Submit", outcome: "resolve", toastTitle: "Exception resolved. Document processing can continue." },
      { id: "mdm", title: "Request MDM Update", description: "Ask Master Data Management to verify the supplier record", icon: Send, cta: "Submit", outcome: "reassign", toastTitle: "Update request sent. Exception remains open.", newOwner: "MDM Specialist" },
      { id: "keep", title: "Keep Under Investigation", description: "Investigation ongoing, keep the document blocked", icon: PauseCircle, cta: "Submit", outcome: "keep_open", toastTitle: "Document remains on hold." },
    ],
  }),
  Disputed: () => ({
    sectionTitle: "Dispute Resolution",
    fields: [
      { id: "note", type: "note", label: "Dispute note", placeholder: "Summarize the dispute outcome..." },
    ],
    actions: [
      { id: "resolved", title: "Dispute Resolved - Continue", description: "Dispute settled with the supplier, continue processing", icon: CheckCircle, cta: "Submit Resolution", outcome: "resolve", toastTitle: "Exception resolved. Document processing can continue.", requires: ["note"] },
      { id: "return", title: "Return to AP", description: "Send back to AP for further handling", icon: ArrowRightLeft, cta: "Submit Resolution", outcome: "reassign", toastTitle: "Returned to AP. Exception remains open.", newOwner: "AP Specialist" },
      { id: "keep", title: "Keep Disputed", description: "Dispute unresolved, keep the document blocked", icon: PauseCircle, cta: "Submit Resolution", outcome: "keep_open", toastTitle: "Document remains on hold.", requires: ["note"] },
    ],
  }),
  "Variance Hold": (exc) => {
    const expected = Math.round(exc.amount * 0.9 * 100) / 100;
    const diff = Math.round((exc.amount - expected) * 100) / 100;
    return {
      sectionTitle: "Variance Comparison",
      fields: [
        { id: "cmp", type: "compare", cards: [
          { title: "Document Amount", rows: [["Total", fmt(exc.amount)]] },
          { title: "Expected / PO Amount", rows: [["Total", fmt(expected)]] },
        ] },
        { id: "warn", type: "alert", variant: "warning", text: `Variance of ${fmt(diff)} detected. Total amount does not equal the sum of lines.` },
      ],
      actions: [
        { id: "accept", title: "Accept Variance", description: "Approve the difference and continue processing", icon: CheckCircle, cta: "Submit Resolution", outcome: "resolve", toastTitle: "Exception resolved. Document processing can continue.", requires: ["note"] },
        { id: "shortpay", title: "Short Pay", description: `Pay the expected amount of ${fmt(expected)} instead of the document amount`, icon: Banknote, cta: "Submit Resolution", outcome: "resolve", toastTitle: "Exception resolved.", toastDescription: `Payable amount updated to ${fmt(expected)}.` },
        { id: "credit", title: "Request Credit", description: "Ask the supplier for a credit note covering the difference", icon: Mail, cta: "Submit Resolution", outcome: "keep_open", toastTitle: "Supplier credit request created. Exception remains open." },
      ],
    };
  },
  "Quality Hold": () => ({
    sectionTitle: "Quality Review",
    fields: [
      { id: "acceptance", type: "kv", label: "Goods / service acceptance", rows: [["Goods received", "Yes - partial inspection"], ["Inspection result", "UOM mismatch flagged by system"], ["Buyer sign-off", "Pending"]] },
      { id: "note", type: "note", label: "Buyer note", placeholder: "Record the quality review outcome..." },
    ],
    actions: [
      { id: "accept", title: "Confirm Accepted", description: "Goods or services accepted, release the document", icon: CheckCircle, cta: "Submit Review", outcome: "resolve", toastTitle: "Exception resolved. Document processing can continue.", requires: ["note"] },
      { id: "reject", title: "Reject Goods / Services", description: "Quality issue confirmed, mark the document as disputed", icon: Ban, cta: "Submit Review", outcome: "convert_hold", toastTitle: "Document placed on hold.", toastDescription: "Marked as disputed pending supplier resolution.", requires: ["note"], holdType: "Disputed" },
      { id: "keep", title: "Keep on Hold", description: "Quality review still in progress", icon: PauseCircle, cta: "Submit Review", outcome: "keep_open", toastTitle: "Document remains on hold." },
    ],
  }),
  "Internal Inquiry": () => ({
    sectionTitle: "Internal Inquiry",
    fields: [
      { id: "note", type: "note", label: "Internal response note", placeholder: "Record the inquiry outcome..." },
      { id: "owner", type: "select", label: "Reassign to", options: OWNER_OPTIONS, showFor: ["reassign"] },
    ],
    actions: [
      { id: "resolved", title: "Inquiry Resolved", description: "Internal question answered, release the document", icon: CheckCircle, cta: "Submit", outcome: "resolve", toastTitle: "Exception resolved. Document processing can continue.", requires: ["note"] },
      { id: "reassign", title: "Reassign", description: "Route the inquiry to a different owner", icon: UserCog, cta: "Submit", outcome: "reassign", toastTitle: "Inquiry reassigned. Exception remains open.", requires: ["owner"] },
      { id: "keep", title: "Keep Open", description: "Awaiting internal response", icon: PauseCircle, cta: "Submit", outcome: "keep_open", toastTitle: "Inquiry remains open." },
    ],
  }),
  "Supplier Blocked": (exc) => ({
    sectionTitle: "Supplier Block Review",
    fields: [
      { id: "supplier", type: "kv", label: "Supplier", rows: [["Supplier", exc.vendor], ["Supplier number", "V-88214"]] },
      { id: "blocks", type: "badges", label: "Block indicators", items: ["Payment Block", "Posting Block"] },
      { id: "warn", type: "alert", variant: "warning", text: "Processing may be restricted due to supplier master data. Verify the block reason before continuing." },
    ],
    actions: [
      { id: "mdm", title: "Request MDM Review", description: "Ask Master Data Management to review the supplier block", icon: Send, cta: "Submit", outcome: "reassign", toastTitle: "Update request sent. Exception remains open.", newOwner: "MDM Specialist" },
      { id: "hold", title: "Convert to Supplier Investigation Hold", description: "Escalate to a blocking investigation and place the document on hold", icon: PauseCircle, cta: "Submit", outcome: "convert_hold", toastTitle: "Document placed on hold." },
      { id: "continue", title: "Mark Reviewed and Continue", description: "Block reviewed and acceptable, continue processing", icon: CheckCircle, cta: "Submit", outcome: "resolve", toastTitle: "Exception marked as reviewed.", requires: ["note"] },
    ],
  }),
  "Supplier Not Found": () => ({
    sectionTitle: "Identify Supplier",
    fields: [
      { id: "captured", type: "kv", label: "Captured supplier data", rows: [["Name", "Unknown Supplier"], ["Tax ID", "DE812940571"], ["Bank account", "DE44 5001 0517 5407 3249 31"]] },
      { id: "supplier", type: "input", label: "Supplier search", placeholder: "Search suppliers by name or number...", showFor: ["link"] },
    ],
    actions: [
      { id: "link", title: "Link Existing Supplier", description: "Match this document to an existing supplier record", icon: Link2, cta: "Update and Reprocess", outcome: "resolve", toastTitle: "Exception resolved. Document sent for reprocessing.", requires: ["supplier"] },
      { id: "create", title: "Request Supplier Creation", description: "Ask Master Data Management to create the supplier", icon: Send, cta: "Update and Reprocess", outcome: "reassign", toastTitle: "Update request sent. Exception remains open.", newOwner: "MDM Specialist" },
      { id: "reviewed", title: "Mark Reviewed", description: "Reviewed without a supplier update", icon: ClipboardCheck, cta: "Update and Reprocess", outcome: "resolve", toastTitle: "Exception marked as reviewed.", requires: ["note"] },
    ],
  }),
  "Supplier Bank Details Changed": () => ({
    sectionTitle: "Bank Detail Verification",
    fields: [
      { id: "cmp", type: "compare", cards: [
        { title: "Current bank details", rows: [["IBAN", "DE89 3704 0044 0532 0130 00"], ["Bank", "Commerzbank AG"]] },
        { title: "Previous bank details", rows: [["IBAN", "DE02 1203 0000 0000 2020 51"], ["Bank", "Deutsche Kreditbank"]] },
      ] },
      { id: "changed", type: "kv", rows: [["Last changed", "June 18, 2026 (24 days ago)"]] },
      { id: "warn", type: "alert", variant: "warning", text: "Supplier bank details changed recently. Verify the change directly with the supplier before payment." },
    ],
    actions: [
      { id: "verified", title: "Confirm Bank Details Verified", description: "Change verified with the supplier through a trusted channel", icon: Landmark, cta: "Submit Verification", outcome: "resolve", toastTitle: "Exception resolved. Document processing can continue.", requires: ["note"] },
      { id: "mdm", title: "Request MDM Verification", description: "Ask Master Data Management to verify the bank change", icon: Send, cta: "Submit Verification", outcome: "reassign", toastTitle: "Update request sent. Exception remains open.", newOwner: "MDM Specialist" },
      { id: "hold", title: "Convert to Supplier Investigation Hold", description: "Escalate to a blocking investigation and place the document on hold", icon: PauseCircle, cta: "Submit Verification", outcome: "convert_hold", toastTitle: "Document placed on hold." },
    ],
  }),
  "Suspected Duplicate": (exc) => ({
    sectionTitle: "Duplicate Comparison",
    fields: [
      { id: "cmp", type: "compare", cards: [
        { title: "This Document", rows: [["Document number", exc.invoice], ["Supplier", exc.vendor], ["Date", exc.invoiceDate || "2026-07-01"], ["Amount", fmt(exc.amount)]] },
        { title: "Existing Document", rows: [["Document number", exc.duplicateMatch?.invoiceNumber || "INV-2024-1288"], ["Supplier", exc.duplicateMatch?.vendor || exc.vendor], ["Date", exc.duplicateMatch?.invoiceDate || "2026-07-01"], ["Amount", fmt(exc.duplicateMatch?.amount ?? exc.amount)], ["Status", exc.duplicateMatch?.status || "Posted"]] },
      ] },
      { id: "matches", type: "badges", label: "Matching fields", items: ["Supplier", "Document Number", "Document Date", "Amount"] },
    ],
    actions: [
      { id: "unique", title: "Mark as Unique", description: "This is a distinct document, continue processing", icon: CheckCircle, cta: "Mark as Unique", outcome: "resolve", toastTitle: "Document marked as unique. Processing can continue." },
      { id: "duplicate", title: "Confirm Duplicate", description: "Reject this document as a duplicate of the existing one", icon: Copy, cta: "Confirm Duplicate", outcome: "resolve_reject", toastTitle: "Document confirmed as duplicate.", warning: "This will reject and cancel the document. The existing document remains unaffected." },
    ],
  }),
  "Closed / Invalid PO": () => ({
    sectionTitle: "PO Validation",
    fields: [
      { id: "po_info", type: "kv", label: "Current PO", rows: [["PO Number", "PO-2023-8841"], ["PO Status", "Closed"], ["Entity", "US-100"]] },
      { id: "po", type: "input", label: "PO search", placeholder: "Search open purchase orders...", showFor: ["replace"] },
    ],
    actions: [
      { id: "replace", title: "Replace PO", description: "Link the document to a valid open purchase order", icon: FileSearch, cta: "Update and Reprocess", outcome: "resolve", toastTitle: "Exception resolved. Document sent for reprocessing.", requires: ["po"] },
      { id: "nonpo", title: "Convert to Non-PO Review", description: "Process this document without a purchase order reference", icon: FileText, cta: "Update and Reprocess", outcome: "resolve", toastTitle: "Exception resolved.", toastDescription: "Document routed to non-PO review." },
      { id: "buyer", title: "Request Buyer Review", description: "Ask the buyer to confirm the correct purchase order", icon: Send, cta: "Update and Reprocess", outcome: "reassign", toastTitle: "Update request sent. Exception remains open.", newOwner: "Buyer" },
    ],
  }),
  "Missing PO Reference": () => ({
    sectionTitle: "Add PO Reference",
    fields: [
      { id: "po", type: "input", label: "PO search", placeholder: "Search open purchase orders...", showFor: ["add"] },
    ],
    actions: [
      { id: "add", title: "Add PO Reference", description: "Link the document to a purchase order", icon: Link2, cta: "Update and Reprocess", outcome: "resolve", toastTitle: "Exception resolved. Document sent for reprocessing.", requires: ["po"] },
      { id: "nonpo", title: "Mark as Non-PO", description: "This document does not require a purchase order", icon: FileText, cta: "Update and Reprocess", outcome: "resolve", toastTitle: "Exception resolved.", toastDescription: "Document marked as non-PO." },
      { id: "buyer", title: "Request Buyer Input", description: "Ask the buyer to provide the purchase order reference", icon: Send, cta: "Update and Reprocess", outcome: "reassign", toastTitle: "Update request sent. Exception remains open.", newOwner: "Buyer" },
    ],
  }),
  "Missing Goods Receipt": () => ({
    sectionTitle: "Goods Receipt Review",
    fields: [
      { id: "gr", type: "kv", rows: [["PO Number", "PO-2026-1104"], ["Expected GR / SES", "Not recorded"]] },
      { id: "msg", type: "info", text: "Goods receipt or service entry is missing for this document." },
      { id: "note", type: "note", label: "Note", placeholder: "Required when proceeding without a goods receipt...", showFor: ["proceed"] },
    ],
    actions: [
      { id: "received", title: "Mark GR Received and Reprocess", description: "Goods receipt has been posted, reprocess the document", icon: CheckCircle, cta: "Submit", outcome: "resolve", toastTitle: "Exception resolved. Document sent for reprocessing." },
      { id: "buyer", title: "Request Buyer Follow-up", description: "Ask the buyer to post the goods receipt", icon: Send, cta: "Submit", outcome: "reassign", toastTitle: "Update request sent. Exception remains open.", newOwner: "Buyer" },
      { id: "proceed", title: "Proceed Without GR", description: "Continue processing without a goods receipt", icon: ArrowRightLeft, cta: "Submit", outcome: "resolve", toastTitle: "Exception resolved. Document processing can continue.", requires: ["note"] },
    ],
  }),
  "Inactive GL Account": () => ({
    sectionTitle: "Correct GL Account",
    fields: [
      { id: "current", type: "kv", rows: [["Current GL Account", "6900-900 - Discontinued Services (Inactive)"]] },
      { id: "gl", type: "select", label: "Replacement GL account", options: ["6100-100 - Office Supplies", "6200-200 - IT Equipment", "6300-300 - Professional Services", "6400-400 - Marketing Expenses", "6500-500 - Travel & Entertainment", "6600-600 - Utilities"], showFor: ["replace"] },
    ],
    actions: [
      { id: "replace", title: "Replace GL Account", description: "Recode the document to an active GL account", icon: ListChecks, cta: "Update and Reprocess", outcome: "resolve", toastTitle: "Exception resolved. Document sent for reprocessing.", requires: ["gl"] },
      { id: "reactivate", title: "Request GL Reactivation", description: "Ask Master Data Management to reactivate the account", icon: Send, cta: "Update and Reprocess", outcome: "reassign", toastTitle: "Update request sent. Exception remains open.", newOwner: "MDM Specialist" },
      { id: "reviewed", title: "Mark Reviewed", description: "Reviewed without changing the GL account", icon: ClipboardCheck, cta: "Update and Reprocess", outcome: "resolve", toastTitle: "Exception marked as reviewed.", requires: ["note"] },
    ],
  }),
  "Currency Mismatch": () => ({
    sectionTitle: "Currency Review",
    fields: [
      { id: "cmp", type: "compare", cards: [
        { title: "Document Currency", rows: [["Currency", "GBP"]] },
        { title: "PO / Supplier Expected Currency", rows: [["Currency", "EUR"]] },
      ] },
      { id: "warn", type: "alert", variant: "warning", text: "Document currency does not match the expected currency for this supplier." },
      { id: "currency", type: "select", label: "Corrected currency", options: ["EUR", "USD", "GBP", "CAD", "CHF"], showFor: ["correct"] },
    ],
    actions: [
      { id: "correct", title: "Correct Document Currency", description: "Update the document to the expected currency", icon: Banknote, cta: "Submit", outcome: "resolve", toastTitle: "Exception resolved. Document sent for reprocessing.", requires: ["currency"] },
      { id: "accept", title: "Accept Document Currency", description: "The document currency is correct as captured", icon: CheckCircle, cta: "Submit", outcome: "resolve", toastTitle: "Exception resolved. Document processing can continue.", requires: ["note"] },
      { id: "review", title: "Request AP Review", description: "Route to AP for further review", icon: Send, cta: "Submit", outcome: "keep_open", toastTitle: "Update request sent. Exception remains open." },
    ],
  }),
  "Calculation / Amount Error": (exc) => {
    const lines = Math.round(exc.amount * 0.94 * 100) / 100;
    const tax = Math.round(exc.amount * 0.05 * 100) / 100;
    const diff = Math.round((exc.amount - lines - tax) * 100) / 100;
    return {
      sectionTitle: "Amount Calculation Review",
      fields: [
        { id: "cmp", type: "compare", cards: [
          { title: "Header Amount", rows: [["Total", fmt(exc.amount)]] },
          { title: "Sum of Lines", rows: [["Total", fmt(lines)], ["Tax Amount", fmt(tax)]] },
        ] },
        { id: "warn", type: "alert", variant: "warning", text: `Difference of ${fmt(diff)} between header amount and sum of lines plus tax.` },
        { id: "amount", type: "input", label: "Corrected header amount", placeholder: fmt(lines + tax), showFor: ["header"] },
      ],
      actions: [
        { id: "header", title: "Correct Header Amount", description: "Update the header total to match the lines", icon: Banknote, cta: "Submit Resolution", outcome: "resolve", toastTitle: "Exception resolved. Document sent for reprocessing.", requires: ["amount"] },
        { id: "lines", title: "Correct Line Amounts", description: "Adjust line amounts in the Line Items tab", icon: ListChecks, cta: "Submit Resolution", outcome: "resolve", toastTitle: "Exception resolved. Document sent for reprocessing." },
        { id: "accept", title: "Accept Difference", description: "Approve the difference and continue", icon: CheckCircle, cta: "Submit Resolution", outcome: "resolve", toastTitle: "Exception resolved. Document processing can continue.", requires: ["note"] },
      ],
    };
  },
  "Missing Required Field": (exc) => {
    const condition = exc.supportingConditionText || "";
    const fieldName = condition.replace(/\s+Is Empty.*/i, "").trim() || "Value";
    return {
      sectionTitle: "Complete Missing Field",
      fields: [
        { id: "value", type: "input", label: fieldName, placeholder: `Enter ${fieldName}...`, showFor: ["add"] },
      ],
      actions: [
        { id: "add", title: "Add Missing Value", description: `Provide the missing ${fieldName} and reprocess`, icon: CheckCircle, cta: "Update and Reprocess", outcome: "resolve", toastTitle: "Exception resolved. Document sent for reprocessing.", requires: ["value"] },
        { id: "reviewed", title: "Mark Reviewed", description: "Reviewed without adding the value", icon: ClipboardCheck, cta: "Update and Reprocess", outcome: "resolve", toastTitle: "Exception marked as reviewed.", requires: ["note"] },
      ],
    };
  },
  "Invalid Field Format": () => ({
    sectionTitle: "Correct Field Format",
    fields: [
      { id: "current", type: "kv", rows: [["Current value", "de-8129405"], ["Expected format", "^[A-Z0-9]{10}$"]] },
      { id: "value", type: "input", label: "Corrected value", placeholder: "e.g. DE81294057", showFor: ["correct"] },
    ],
    actions: [
      { id: "correct", title: "Correct Value", description: "Enter a value matching the expected format", icon: CheckCircle, cta: "Update and Reprocess", outcome: "resolve", toastTitle: "Exception resolved. Document sent for reprocessing.", requires: ["value"] },
      { id: "reviewed", title: "Mark Reviewed", description: "Reviewed without correcting the value", icon: ClipboardCheck, cta: "Update and Reprocess", outcome: "resolve", toastTitle: "Exception marked as reviewed.", requires: ["note"] },
    ],
  }),
  "Field Value Mismatch": () => ({
    sectionTitle: "Resolve Field Mismatch",
    fields: [
      { id: "current", type: "kv", rows: [["Current value", "OPEX-4471"], ["Expected value", "Contains CAPEX"]] },
    ],
    actions: [
      { id: "apply", title: "Apply Expected Value", description: "Update the field to the configured expected value", icon: CheckCircle, cta: "Submit", outcome: "resolve", toastTitle: "Exception resolved. Document sent for reprocessing." },
      { id: "keepval", title: "Keep Current Value", description: "The captured value is correct", icon: ClipboardCheck, cta: "Submit", outcome: "resolve", toastTitle: "Exception resolved. Document processing can continue.", requires: ["note"] },
      { id: "review", title: "Request Review", description: "Route to another reviewer", icon: Send, cta: "Submit", outcome: "keep_open", toastTitle: "Update request sent. Exception remains open." },
    ],
  }),
  "Supplier Identification Issue": (exc) => ({
    sectionTitle: "Supplier Identification",
    fields: [
      { id: "cmp", type: "compare", cards: [
        { title: "Captured supplier", rows: [["Name", exc.vendor]] },
        { title: "Matched supplier", rows: [["Name", "Similar Supplier Limited"], ["Number", "V-77321"]] },
      ] },
      { id: "supplier", type: "input", label: "Supplier search", placeholder: "Search suppliers...", showFor: ["different"] },
    ],
    actions: [
      { id: "confirm", title: "Confirm Matched Supplier", description: "The matched supplier record is correct", icon: CheckCircle, cta: "Update and Reprocess", outcome: "resolve", toastTitle: "Exception resolved. Document processing can continue." },
      { id: "different", title: "Select Different Supplier", description: "Match the document to another supplier record", icon: Search, cta: "Update and Reprocess", outcome: "resolve", toastTitle: "Exception resolved. Document sent for reprocessing.", requires: ["supplier"] },
      { id: "mdm", title: "Request MDM Review", description: "Ask Master Data Management to review the supplier match", icon: Send, cta: "Update and Reprocess", outcome: "reassign", toastTitle: "Update request sent. Exception remains open.", newOwner: "MDM Specialist" },
    ],
  }),
  "Document Context Mismatch": () => ({
    sectionTitle: "Document Context Review",
    fields: [
      { id: "cmp", type: "compare", cards: [
        { title: "Current context", rows: [["Source", "Email Capture"], ["ERP Profile", "S4H-EU"], ["Document Type", "Invoice"], ["Supplier Country", "US"], ["Ship-To Country", "DE"]] },
        { title: "Expected", rows: [["Supplier Country", "One of DE, FR, ES"]] },
      ] },
      { id: "value", type: "input", label: "Corrected value", placeholder: "e.g. DE", showFor: ["correct"] },
    ],
    actions: [
      { id: "correct", title: "Correct Context", description: "Update the mismatched context field", icon: CheckCircle, cta: "Submit", outcome: "resolve", toastTitle: "Exception resolved. Document sent for reprocessing.", requires: ["value"] },
      { id: "accept", title: "Accept Current Context", description: "The captured context is correct", icon: ClipboardCheck, cta: "Submit", outcome: "resolve", toastTitle: "Exception resolved. Document processing can continue.", requires: ["note"] },
      { id: "review", title: "Request AP Review", description: "Route to AP for further review", icon: Send, cta: "Submit", outcome: "keep_open", toastTitle: "Update request sent. Exception remains open." },
    ],
  }),
  "Date Out of Range": () => ({
    sectionTitle: "Date Review",
    fields: [
      { id: "current", type: "kv", rows: [["Document date", "2026-03-28 (106 days old)"], ["Allowed range", "Within last 90 days"]] },
      { id: "date", type: "date", label: "Corrected date", showFor: ["correct"] },
    ],
    actions: [
      { id: "correct", title: "Correct Date", description: "Update the document date", icon: Calendar, cta: "Submit", outcome: "resolve", toastTitle: "Exception resolved. Document sent for reprocessing.", requires: ["date"] },
      { id: "accept", title: "Accept Date", description: "The document date is correct as captured", icon: CheckCircle, cta: "Submit", outcome: "resolve", toastTitle: "Exception resolved. Document processing can continue.", requires: ["note"] },
      { id: "review", title: "Request AP Review", description: "Route to AP for further review", icon: Send, cta: "Submit", outcome: "keep_open", toastTitle: "Update request sent. Exception remains open." },
    ],
  }),
  "Line Item Structure Issue": () => ({
    sectionTitle: "Line Item Structure Review",
    fields: [
      { id: "counts", type: "kv", rows: [["Document line count", "7"], ["PO line count", "5"]] },
    ],
    actions: [
      { id: "open", title: "Open Line Items", description: "Review the line item table on the document detail page", icon: FileSearch, cta: "Open Line Items", outcome: "open_lines", toastTitle: "Opening Line Items. Exception remains open." },
      { id: "accept", title: "Accept Line Structure", description: "The line structure is correct as captured", icon: CheckCircle, cta: "Submit", outcome: "resolve", toastTitle: "Exception resolved. Document processing can continue.", requires: ["note"] },
      { id: "review", title: "Request AP Review", description: "Route to AP for further review", icon: Send, cta: "Submit", outcome: "keep_open", toastTitle: "Update request sent. Exception remains open." },
    ],
  }),
  "UOM Mismatch": () => ({
    sectionTitle: "UOM Review",
    fields: [
      { id: "uom", type: "kv", rows: [["Document UOM", "EA (Each)"], ["PO UOM", "BX (Box of 12)"], ["Affected line", "Line 3 - Industrial Fasteners"]] },
    ],
    actions: [
      { id: "applypo", title: "Apply PO UOM", description: "Update the document line to the purchase order unit of measure", icon: CheckCircle, cta: "Submit", outcome: "resolve", toastTitle: "Exception resolved. Document sent for reprocessing." },
      { id: "acceptdoc", title: "Accept Document UOM", description: "The document unit of measure is correct", icon: ClipboardCheck, cta: "Submit", outcome: "resolve", toastTitle: "Exception resolved. Document processing can continue.", requires: ["note"] },
      { id: "buyer", title: "Request Buyer Review", description: "Ask the buyer to confirm the correct unit of measure", icon: Send, cta: "Submit", outcome: "reassign", toastTitle: "Update request sent. Exception remains open.", newOwner: "Buyer" },
    ],
  }),
  "Payment Terms Issue": () => ({
    sectionTitle: "Payment Terms Review",
    fields: [
      { id: "terms_info", type: "kv", rows: [["Document payment terms", "Net 60"], ["Supplier default terms", "Net 30"]] },
      { id: "terms", type: "select", label: "Payment terms", options: ["Net 15", "Net 30", "Net 45", "Net 60", "2/10 Net 30"], showFor: ["different"] },
    ],
    actions: [
      { id: "applysupplier", title: "Apply Supplier Terms", description: "Use the supplier default payment terms (Net 30)", icon: CheckCircle, cta: "Submit", outcome: "resolve", toastTitle: "Exception resolved. Document sent for reprocessing." },
      { id: "different", title: "Select Different Terms", description: "Choose specific payment terms for this document", icon: ListChecks, cta: "Submit", outcome: "resolve", toastTitle: "Exception resolved. Document sent for reprocessing.", requires: ["terms"] },
      { id: "keepterms", title: "Keep Current Terms", description: "The document payment terms are correct", icon: ClipboardCheck, cta: "Submit", outcome: "resolve", toastTitle: "Exception resolved. Document processing can continue.", requires: ["note"] },
    ],
  }),
  "Data Quality Review": () => ({
    sectionTitle: "Manual Review Required",
    fields: [
      { id: "msg", type: "info", text: "This exception requires manual review. Review the document details and mark the issue as addressed when complete." },
      { id: "note", type: "note", label: "Resolution note", placeholder: "Record the review outcome..." },
      { id: "owner", type: "select", label: "Reassign to", options: OWNER_OPTIONS, showFor: ["reassign"] },
    ],
    actions: [
      { id: "reviewed", title: "Mark Reviewed", description: "Review complete, resolve the exception", icon: CheckCircle, cta: "Resolve Issue", outcome: "resolve", toastTitle: "Exception marked as reviewed." },
      { id: "reassign", title: "Reassign", description: "Route the review to a different owner", icon: UserCog, cta: "Resolve Issue", outcome: "reassign", toastTitle: "Review reassigned. Exception remains open.", requires: ["owner"] },
    ],
  }),
};

export const CATALOG_EXCEPTION_TYPES = new Set(Object.keys(CONFIGS));

const NOTE_FALLBACK: FieldSpec = { id: "note", type: "note", label: "Resolution note", placeholder: "Add a short note explaining this resolution..." };

interface ExceptionResolutionModalProps {
  isOpen: boolean;
  onClose: () => void;
  exception: Exception | null;
  onSubmit: (exception: Exception, submission: ResolutionSubmission) => void;
}

export default function ExceptionResolutionModal({ isOpen, onClose, exception, onSubmit }: ExceptionResolutionModalProps) {
  const [selectedAction, setSelectedAction] = useState<string>("");
  const [values, setValues] = useState<Record<string, string>>({});
  const [checked, setChecked] = useState<Record<string, boolean>>({});

  const config = useMemo(() => {
    if (!exception) return null;
    const builder = CONFIGS[exception.type as string];
    return builder ? builder(exception) : null;
  }, [exception]);

  useEffect(() => {
    if (isOpen && config) {
      setSelectedAction(config.actions[0]?.id || "");
      setValues({});
      setChecked({});
    }
  }, [isOpen, config]);

  if (!exception || !config) return null;

  const action = config.actions.find((a) => a.id === selectedAction) || config.actions[0];

  // Fields visible for the currently selected action
  const visibleFields = config.fields.filter((f) => !f.showFor || f.showFor.includes(action.id));

  // If the selected action requires a note but no note field is configured/visible, append one
  const needsNoteFallback =
    action.requires?.includes("note") && !visibleFields.some((f) => f.id === "note");
  const fields = needsNoteFallback ? [...visibleFields, NOTE_FALLBACK] : visibleFields;

  const isRequirementMet = (fieldId: string): boolean => {
    const field = fields.find((f) => f.id === fieldId);
    if (field?.type === "checklist") {
      return (field.items || []).every((_, i) => checked[`${fieldId}-${i}`]);
    }
    return !!values[fieldId]?.trim();
  };

  const canSubmit = (action.requires || []).every(isRequirementMet);

  const handleSubmit = () => {
    onSubmit(exception, {
      actionId: action.id,
      actionTitle: action.title,
      outcome: action.outcome,
      toastTitle: action.toastTitle,
      toastDescription: action.toastDescription,
      newOwner: action.newOwner || (action.outcome === "reassign" ? values["owner"] : undefined),
      note: values["note"],
      holdType: action.holdType || (action.outcome === "convert_hold" ? "Supplier Investigation" : undefined),
    });
    onClose();
  };

  const renderField = (field: FieldSpec) => {
    switch (field.type) {
      case "note":
        return (
          <div key={field.id} className="space-y-1.5">
            {field.label && <Label className="text-xs">{field.label}</Label>}
            <Textarea
              value={values[field.id] || ""}
              onChange={(e) => setValues((v) => ({ ...v, [field.id]: e.target.value }))}
              placeholder={field.placeholder}
              className="min-h-[72px] text-sm"
              data-testid={`textarea-resolution-${field.id}`}
            />
          </div>
        );
      case "input":
        return (
          <div key={field.id} className="space-y-1.5">
            {field.label && <Label className="text-xs">{field.label}</Label>}
            <Input
              value={values[field.id] || ""}
              onChange={(e) => setValues((v) => ({ ...v, [field.id]: e.target.value }))}
              placeholder={field.placeholder}
              data-testid={`input-resolution-${field.id}`}
            />
          </div>
        );
      case "date":
        return (
          <div key={field.id} className="space-y-1.5">
            {field.label && <Label className="text-xs">{field.label}</Label>}
            <Input
              type="date"
              value={values[field.id] || ""}
              onChange={(e) => setValues((v) => ({ ...v, [field.id]: e.target.value }))}
              data-testid={`input-resolution-${field.id}`}
            />
          </div>
        );
      case "select":
        return (
          <div key={field.id} className="space-y-1.5">
            {field.label && <Label className="text-xs">{field.label}</Label>}
            <Select value={values[field.id] || ""} onValueChange={(val) => setValues((v) => ({ ...v, [field.id]: val }))}>
              <SelectTrigger data-testid={`select-resolution-${field.id}`}>
                <SelectValue placeholder="Select..." />
              </SelectTrigger>
              <SelectContent>
                {(field.options || []).map((opt) => (
                  <SelectItem key={opt} value={opt}>{opt}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        );
      case "checklist":
        return (
          <Card key={field.id} className="p-3 space-y-2">
            {field.label && <p className="text-xs font-medium text-muted-foreground">{field.label}</p>}
            {(field.items || []).map((item, i) => (
              <label key={i} className="flex items-center gap-2 text-sm cursor-pointer" data-testid={`checkbox-resolution-${field.id}-${i}`}>
                <Checkbox
                  checked={!!checked[`${field.id}-${i}`]}
                  onCheckedChange={(c) => setChecked((prev) => ({ ...prev, [`${field.id}-${i}`]: c === true }))}
                />
                <span>{item}</span>
              </label>
            ))}
          </Card>
        );
      case "kv":
        return (
          <Card key={field.id} className="p-3">
            {field.label && <p className="text-xs font-medium text-muted-foreground mb-2">{field.label}</p>}
            <div className="space-y-1">
              {(field.rows || []).map(([k, v], i) => (
                <div key={i} className="flex items-start justify-between gap-3 text-sm">
                  <span className="text-muted-foreground">{k}</span>
                  <span className="font-medium text-right">{v}</span>
                </div>
              ))}
            </div>
          </Card>
        );
      case "compare":
        return (
          <div key={field.id} className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {(field.cards || []).map((card, i) => (
              <Card key={i} className="p-3">
                <p className="text-xs font-medium text-muted-foreground mb-2">{card.title}</p>
                <div className="space-y-1">
                  {card.rows.map(([k, v], j) => (
                    <div key={j} className="flex items-start justify-between gap-3 text-sm">
                      <span className="text-muted-foreground">{k}</span>
                      <span className="font-medium text-right">{v}</span>
                    </div>
                  ))}
                </div>
              </Card>
            ))}
          </div>
        );
      case "alert":
        return (
          <div
            key={field.id}
            className={`flex items-start gap-2 rounded-md border p-3 text-sm ${
              field.variant === "destructive"
                ? "border-destructive/40 bg-destructive/5 text-destructive"
                : "border-amber-300 bg-amber-50 text-amber-900 dark:border-amber-700 dark:bg-amber-900/20 dark:text-amber-200"
            }`}
          >
            <AlertTriangle className="h-4 w-4 mt-0.5 shrink-0" />
            <span>{field.text}</span>
          </div>
        );
      case "badges":
        return (
          <div key={field.id} className="space-y-1.5">
            {field.label && <p className="text-xs font-medium text-muted-foreground">{field.label}</p>}
            <div className="flex flex-wrap gap-1.5">
              {(field.items || []).map((item, i) => (
                <Badge key={i} variant="secondary" className="text-xs">{item}</Badge>
              ))}
            </div>
          </div>
        );
      case "info":
        return (
          <p key={field.id} className="text-sm text-muted-foreground">{field.text}</p>
        );
      default:
        return null;
    }
  };

  return (
    <Sheet open={isOpen} onOpenChange={(open) => { if (!open) onClose(); }}>
      <SheetContent
        side="right"
        className="w-full sm:max-w-xl flex flex-col gap-0 p-0"
        data-testid="modal-exception-resolution"
      >
        <SheetHeader className="px-6 pt-6 pb-4 border-b">
          <SheetTitle data-testid="text-resolution-modal-title">Resolve: {exception.type}</SheetTitle>
          <SheetDescription data-testid="text-resolution-modal-subtitle">
            Quick resolution for {exception.invoice}
          </SheetDescription>
        </SheetHeader>

        <div className="space-y-4 flex-1 overflow-y-auto px-6 py-4">
          <Card className="p-3" data-testid="card-resolution-doc-summary">
            <div className="flex items-center justify-between gap-3 flex-wrap">
              <div className="flex items-center gap-2 min-w-0">
                <Building2 className="h-4 w-4 text-muted-foreground shrink-0" />
                <span className="text-sm font-medium truncate">{exception.vendor}</span>
              </div>
              <div className="flex items-center gap-2 flex-wrap">
                <Badge variant="outline" className="text-xs font-mono">{exception.invoice}</Badge>
                <StatusBadge status={exception.status} size="sm" />
              </div>
            </div>
            <div className="flex items-center justify-between gap-3 mt-2 flex-wrap">
              <span className="text-sm text-muted-foreground">Amount</span>
              <span className="text-sm font-semibold">{fmt(exception.amount)}</span>
            </div>
            {exception.dueDate && (
              <div className="flex items-center justify-between gap-3 mt-1 flex-wrap">
                <span className="text-sm text-muted-foreground">Due date</span>
                <span className="text-sm">{exception.dueDate}</span>
              </div>
            )}
          </Card>

          <div className="space-y-3">
            <div>
              <h3 className="text-sm font-semibold">{config.sectionTitle}</h3>
              {exception.supportingConditionText && (
                <p className="text-sm text-muted-foreground mt-0.5" data-testid="text-resolution-condition">
                  {exception.supportingConditionText}
                </p>
              )}
            </div>

            {fields.map(renderField)}

            {config.actions.length > 1 && (
              <div className="space-y-2">
                <p className="text-xs font-medium text-muted-foreground">Resolution action</p>
                {config.actions.map((a) => {
                  const Icon = a.icon;
                  const selected = a.id === action.id;
                  return (
                    <button
                      key={a.id}
                      type="button"
                      onClick={() => setSelectedAction(a.id)}
                      className={`w-full flex items-start gap-3 rounded-md border p-3 text-left transition-colors ${
                        selected ? "border-pink-500 bg-pink-50 dark:bg-pink-950/20" : "border-border"
                      } hover-elevate`}
                      data-testid={`action-card-${a.id}`}
                    >
                      <span
                        className={`mt-0.5 h-4 w-4 shrink-0 rounded-full border flex items-center justify-center ${
                          selected ? "border-pink-500" : "border-muted-foreground/40"
                        }`}
                      >
                        {selected && <span className="h-2 w-2 rounded-full bg-pink-500" />}
                      </span>
                      <Icon className={`h-4 w-4 mt-0.5 shrink-0 ${selected ? "text-pink-600" : "text-muted-foreground"}`} />
                      <span className="min-w-0">
                        <span className="block text-sm font-medium">{a.title}</span>
                        <span className="block text-xs text-muted-foreground">{a.description}</span>
                      </span>
                    </button>
                  );
                })}
              </div>
            )}

            {action.warning && (
              <div className="flex items-start gap-2 rounded-md border border-destructive/40 bg-destructive/5 p-3 text-sm text-destructive" data-testid="alert-action-warning">
                <AlertTriangle className="h-4 w-4 mt-0.5 shrink-0" />
                <span>{action.warning}</span>
              </div>
            )}
          </div>
        </div>

        <SheetFooter className="gap-2 px-6 py-4 border-t flex-row justify-end">
          <Button variant="outline" onClick={onClose} data-testid="button-resolution-cancel">
            Cancel
          </Button>
          <Button onClick={handleSubmit} disabled={!canSubmit} data-testid="button-resolution-submit">
            {action.cta}
          </Button>
        </SheetFooter>
      </SheetContent>
    </Sheet>
  );
}
