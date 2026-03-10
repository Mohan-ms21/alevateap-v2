# Purchase Orders — Field Dictionary

> **Version:** 1.0
> **Last Updated:** March 2026
> **Applies To:** PO List Page, PO Detail Page, PO Line Items, Goods Receipts, Matched Invoices, Activity Log
> **Source Interfaces:** `POData`, `POLineItem`, `GRNEntry`, `MatchedInvoice`, `ActivityEvent`, `ERPSpecificFields`, `PurchaseOrder` (list)
> **Data File:** `client/src/data/poMockData.ts`

---

## 1. Overview

This document provides a complete field-level reference for every data element in the Purchase Orders module. Fields are organized by domain:

| Section | Scope |
|---------|-------|
| [2. PO Header](#2-po-header) | Core identification, classification, organizational, financial, terms, references, and sync fields on the PO document |
| [3. PO Line Items](#3-po-line-items) | Per-line material, quantity, pricing, coding, logistics, matching, and ERP-specific fields |
| [4. Goods Receipts / Service Entries](#4-goods-receipts--service-entries) | GRN and service entry confirmations linked to PO lines |
| [5. Matched Invoices](#5-matched-invoices) | Invoices matched against the PO |
| [6. Activity Log](#6-activity-log) | Chronological event trail on the PO |
| [7. ERP-Specific Fields](#7-erp-specific-fields) | SAP-origin technical fields carried on line items |
| [8. List View Fields](#8-list-view-fields) | Derived/summary fields used exclusively on the PO list page |
| [9. Enumerations](#9-enumerations) | All enumerated value sets referenced by the fields above |
| [10. Cross-Reference Matrix](#10-cross-reference-matrix) | Which fields appear on which UI surface |

---

## 2. PO Header

### 2.1 Identification

| Field | Type | Required | Source | Description |
|-------|------|----------|--------|-------------|
| `poNumber` | `string` | Yes | ERP | Unique purchase order number as assigned by the source ERP system. Primary identifier displayed throughout the UI. Format varies by ERP (e.g., SAP: `4500012345`, Alevate display: `PO-2024-1235`). |
| `vendorId` | `string` | Yes | ERP | Vendor master record number in the source ERP. Links the PO to a specific supplier account (e.g., `V-1002`). Cross-references to the Supplier 360 module. |
| `supplierName` | `string` | Yes | ERP | Full legal or trading name of the supplier as maintained in the ERP vendor master. Displayed on both list and detail views. |
| `supplierEmail` | `string` | Yes | ERP | Primary email contact for the supplier, sourced from the vendor master. Used for communication references on the PO detail page. |

### 2.2 Classification

| Field | Type | Required | Source | Description |
|-------|------|----------|--------|-------------|
| `poType` | `string` | Yes | ERP | Purchase order category. Determines behavior around validity periods, line item handling, and matching rules. See [Section 9.1](#91-po-type) for allowed values. |
| `poStatus` | `string` | Yes | Alevate | Normalised PO lifecycle status. Alevate maps native ERP statuses into a unified set. See [Section 9.2](#92-po-status) for allowed values and mapping rules. |

### 2.3 Organizational Assignment

| Field | Type | Required | Source | Description |
|-------|------|----------|--------|-------------|
| `companyCode` | `string` | Yes | ERP | The entity (company code) that owns this PO. Links to the Entity master in Master Data. Used for entity-scoped filtering on the list page (e.g., `US-100`). |
| `companyName` | `string` | Yes | ERP | Human-readable name of the company code / entity (e.g., "North America HQ"). Displayed alongside the code for clarity. |
| `plant` | `string` | Yes | ERP | Receiving plant or site associated with the PO header. In SAP, maps to the WERKS field. Individual line items may override to a different plant. |
| `purchasingOrg` | `string` | Yes | ERP | Purchasing organization responsible for procurement. In SAP, maps to EKORG. Determines pricing conditions and vendor evaluation scope (e.g., `PURC-US`). |
| `purchasingGroup` | `string` | Yes | ERP | Buyer group or purchasing team assigned to this PO. In SAP, maps to EKGRP. Used for workload distribution and reporting (e.g., `GRP-01`). |
| `country` | `string` | Yes | ERP | Country name associated with the PO, derived from the company code's country assignment (e.g., "US"). |
| `countryCode` | `string` | Yes | ERP | ISO 3166-1 alpha-2 country code (e.g., `US`, `DE`, `GB`). Used for flag rendering and regional filtering. |
| `erpSystemId` | `string` | Yes | ERP | Identifier of the source ERP system. Determines which ERP badge is displayed and which ERP-specific fields are relevant. See [Section 9.6](#96-erp-system) for allowed values. |

### 2.4 Financial Summary

| Field | Type | Required | Source | Description |
|-------|------|----------|--------|-------------|
| `totalNetValue` | `number` | Yes | ERP | Sum of all line item net values before tax. Represents the total procurement commitment excluding tax and charges. |
| `totalTax` | `number` | Yes | ERP | Total tax amount across all line items. Calculated from individual line tax codes and their rates. |
| `totalGrossValue` | `number` | Yes | ERP | Total PO value including tax (`totalNetValue + totalTax`). The gross commitment amount. |
| `totalInvoicedToDate` | `number` | Yes | Alevate | Cumulative invoice value matched and posted against this PO to date. Updated as invoices are matched. |
| `remainingOpenValue` | `number` | Yes | Alevate | Outstanding uninvoiced value (`totalGrossValue - totalInvoicedToDate`). Key metric for open commitment reporting. |
| `invoicedPercent` | `number` | Yes | Alevate | Percentage of the PO value that has been invoiced (`totalInvoicedToDate / totalGrossValue * 100`). Displayed as a progress indicator. |
| `currency` | `string` | Yes | ERP | ISO 4217 currency code for the PO document (e.g., `USD`, `EUR`, `GBP`). All monetary fields on the PO are denominated in this currency. |
| `exchangeRate` | `string` | Yes | ERP | Exchange rate applied to the PO if the PO currency differs from the entity's local currency. Stored as a string to preserve ERP precision (e.g., `"1.0000"`, `"0.8523"`). |

### 2.5 Header-Level Matching & Tax

| Field | Type | Required | Source | Description |
|-------|------|----------|--------|-------------|
| `poHeaderBuffer` | `number \| null` | No | ERP | Header-level tolerance buffer as a percentage. When present, overrides the system-wide matching tolerance for this specific PO. Applied during invoice-to-PO matching. `null` means system default applies. |
| `poHeaderCharges` | `array \| null` | No | ERP | Array of header-level charges or conditions that apply across all lines. Each entry contains `chargeType` (string), `chargeAmount` (number), and `currency` (string). Examples: freight surcharges, insurance, handling fees. |
| `poDefaultTaxCode` | `string \| null` | No | ERP | Default tax code applied at the PO header level. Individual line items may override this with their own `taxCode`. When set, acts as a fallback for lines without explicit tax codes. |

### 2.6 Terms & Conditions

| Field | Type | Required | Source | Description |
|-------|------|----------|--------|-------------|
| `paymentTerms` | `string` | Yes | ERP | Payment terms key as defined in the ERP (e.g., `NET30`, `NET60`, `2/10NET30`). Drives due date calculation during invoice processing. |
| `paymentTermsDesc` | `string` | Yes | ERP | Human-readable description of the payment terms (e.g., "Net 30 Days", "2% 10 days, net 60"). Displayed in the UI alongside the key. |
| `incoterms` | `string` | Yes | ERP | International Commercial Terms code (e.g., `FOB`, `CIF`, `DDP`). Defines the point at which risk and cost transfer from seller to buyer. |
| `incotermsDesc` | `string` | Yes | ERP | Full description of the incoterms (e.g., "Free on Board", "Delivered Duty Paid"). |

### 2.7 Dates

| Field | Type | Required | Source | Description |
|-------|------|----------|--------|-------------|
| `poDate` | `string` | Yes | ERP | Date the PO was created or issued in the ERP system. Formatted for display (e.g., "Mar 12, 2024"). |
| `createdDate` | `string` | Yes | ERP | Full creation timestamp of the PO document. May differ from `poDate` if the PO was entered retroactively. |
| `poStartDate` | `string \| null` | No | ERP | Validity start date for the PO. Primarily relevant for Blanket and Framework PO types. `null` for Standard POs that have no validity window. |
| `poExpiryDate` | `string \| null` | No | ERP | Validity end date for the PO. After this date, the PO is considered expired and new invoices should not be matched. `null` for POs with no expiry. Triggers `po_expired_invoice` activity events when invoices arrive post-expiry. |
| `lastSynced` | `string` | Yes | Alevate | Timestamp of the most recent data sync from the source ERP. Indicates data freshness (e.g., "2 hours ago", "Mar 10, 2026 14:30"). |

### 2.8 References & Audit

| Field | Type | Required | Source | Description |
|-------|------|----------|--------|-------------|
| `createdBy` | `string` | Yes | ERP | Username or user ID of the person who created the PO in the ERP system. Displayed on the detail page for audit trail purposes. |
| `headerNote` | `string` | Yes | ERP | Free-text note or description entered at the PO header level. May contain special instructions, project references, or internal notes. Can be empty string. |
| `lastMatchedInvoice` | `string \| null` | No | Alevate | Invoice number of the most recently matched invoice against this PO. `null` if no invoices have been matched yet. |
| `lastMatchedDate` | `string \| null` | No | Alevate | Date when the most recent invoice was matched. `null` if no matches exist. |
| `lastGrnDate` | `string \| null` | No | Alevate | Date of the most recent Goods Receipt or Service Entry posted against this PO. `null` if no GRNs exist. |

---

## 3. PO Line Items

Each PO contains one or more line items. Lines are ERP-owned and synced into Alevate.

### 3.1 Identification

| Field | Type | Required | Source | Description |
|-------|------|----------|--------|-------------|
| `lineNumber` | `string` | Yes | ERP | Sequential line number within the PO (e.g., `"10"`, `"20"`, `"30"`). In SAP, increments by 10; other ERPs may use sequential integers. |
| `materialDescription` | `string` | Yes | ERP | Description of the material or service being procured. Free-text in most ERPs. Primary human-readable identifier for the line. |
| `materialNumber` | `string` | No | ERP | Material master number from the ERP. May be `null` for free-text or service lines where no material master record exists. |
| `lineType` | `string` | Yes | ERP | Categorization of the line as either `"Item"` (physical goods) or `"Service"` (service procurement). Affects matching logic — service lines typically use Service Entry Sheets instead of Goods Receipts. |

### 3.2 Quantities

| Field | Type | Required | Source | Description |
|-------|------|----------|--------|-------------|
| `quantityOrdered` | `number` | Yes | ERP | Total quantity ordered on this line. Combined with `netUnitPrice` to calculate `netLineValue`. |
| `quantityReceived` | `number` | Yes | ERP/Alevate | Cumulative quantity received via Goods Receipts or Service Entries. Updated as GRNs are posted. Used in 3-way matching. |
| `quantityInvoiced` | `number` | Yes | Alevate | Cumulative quantity invoiced against this line. Updated as invoices are matched. |
| `quantityOpen` | `number` | Yes | Alevate | Remaining quantity not yet invoiced (`quantityOrdered - quantityInvoiced`). When zero, the line is fully consumed. |

### 3.3 Units of Measure

| Field | Type | Required | Source | Description |
|-------|------|----------|--------|-------------|
| `orderUom` | `string` | Yes | ERP | Unit of measure used on the purchase order (e.g., `"EA"`, `"KG"`, `"HR"`, `"BOX"`). This is the unit in which quantities are expressed on the PO. |
| `baseUom` | `string \| null` | No | ERP | Base unit of measure from the material master. May differ from `orderUom` when a conversion factor applies (e.g., ordering in `BOX` but base unit is `EA`). `null` when same as `orderUom` or not applicable. |
| `uomConversionFactor` | `number \| null` | No | ERP | Conversion ratio between `orderUom` and `baseUom`. For example, if 1 BOX = 12 EA, the factor is `12`. `null` when no conversion is needed. Mismatches between invoice UoM and PO UoM trigger `uom_mismatch` activity events. |

### 3.4 Pricing & Tax

| Field | Type | Required | Source | Description |
|-------|------|----------|--------|-------------|
| `netUnitPrice` | `number` | Yes | ERP | Price per unit in the PO currency. Does not include tax. |
| `netLineValue` | `number` | Yes | ERP | Total net value for the line (`quantityOrdered * netUnitPrice`). May include condition adjustments in SAP. |
| `taxCode` | `string` | No | ERP | Tax code assigned to this line item. Overrides the PO header `poDefaultTaxCode` when present. Maps to a tax rate in the Tax Codes master data. |
| `taxCodeName` | `string` | No | ERP | Human-readable description of the tax code (e.g., "Standard Rate 20%", "Zero Rated", "Exempt"). |

### 3.5 Account Coding

| Field | Type | Required | Source | Description |
|-------|------|----------|--------|-------------|
| `glAccount` | `string` | No | ERP | General Ledger account number for cost allocation. Links to the GL Accounts master data. Required for account-assigned PO lines. |
| `glAccountName` | `string` | No | ERP | Description of the GL account (e.g., "IT Hardware", "Professional Services"). |
| `costCenter` | `string` | No | ERP | Cost center for cost allocation. Links to the Cost Centers master data. Mutually exclusive with `internalOrder` and `wbsElement` in most ERP configurations. |
| `profitCenter` | `string` | No | ERP | Profit center assignment. In SAP, often derived automatically from the cost center. Used for profitability analysis. |
| `wbsElement` | `string` | No | ERP | Work Breakdown Structure element for project-based procurement. When present, costs are allocated to a specific project phase or task. |
| `internalOrder` | `string` | No | ERP | Internal order number for cost collection outside the cost center hierarchy. Used for tracking costs of specific initiatives, campaigns, or maintenance activities. |
| `businessUnit` | `string` | No | ERP | Business unit assignment. Used by some ERPs (notably Oracle and NetSuite) as a higher-level organizational grouping for reporting. |
| `controllingArea` | `string` | No | ERP | SAP Controlling Area (KOKRS). Groups cost centers, profit centers, and internal orders under a single management accounting scope. Primarily relevant for SAP-sourced POs. |

### 3.6 Logistics

| Field | Type | Required | Source | Description |
|-------|------|----------|--------|-------------|
| `deliveryDate` | `string` | No | ERP | Expected delivery date for this line item. May differ from the PO header date. Overdue deliveries are flagged in the activity log. |
| `plant` | `string` | No | ERP | Receiving plant for this specific line item. Overrides the header-level plant when goods are delivered to a different location. |
| `storageLocation` | `string` | No | ERP | Storage location within the plant where received goods are stored. Relevant only for inventory-managed materials. |
| `vendorPartNumber` | `string` | No | ERP | Supplier's own part number or SKU for cross-referencing. Useful for verifying the correct material when the supplier's catalog number differs from the buyer's material number. |
| `manufacturerPartNumber` | `string` | No | ERP | Original Equipment Manufacturer (OEM) part number. Used when goods are procured through a distributor but need to be traced to the original manufacturer. |

### 3.7 Matching Logic

| Field | Type | Required | Source | Description |
|-------|------|----------|--------|-------------|
| `grIndicator` | `boolean` | Yes | ERP | Goods Receipt indicator. When `true`, the line requires a Goods Receipt before an invoice can be fully matched (3-way match: PO + GR + Invoice). When `false`, invoices are matched directly to the PO (2-way match: PO + Invoice). |
| `lineMatchingPolicy` | `string \| null` | No | ERP | Per-line matching policy override. See [Section 9.5](#95-line-matching-policy) for allowed values. When `null`, the system-wide matching rules apply. |
| `lineStatus` | `string` | Yes | Alevate | Current matching/consumption status of the line. See [Section 9.3](#93-line-status) for allowed values. Derived from quantities and matching state. |

### 3.8 Other

| Field | Type | Required | Source | Description |
|-------|------|----------|--------|-------------|
| `freeText` | `string` | No | ERP | Additional free-text notes or specifications on the line item. May contain delivery instructions, quality requirements, or reference numbers. |
| `erpSpecificFields` | `object` | No | ERP | Container for ERP-native technical fields that do not have a universal equivalent. See [Section 7](#7-erp-specific-fields) for the full breakdown. |

---

## 4. Goods Receipts / Service Entries

Each PO may have zero or more Goods Receipt (GRN) or Service Entry records linked to its line items.

| Field | Type | Required | Source | Description |
|-------|------|----------|--------|-------------|
| `grnNumber` | `string` | Yes | ERP | Unique document number for the Goods Receipt or Service Entry (e.g., `"GRN-2024-0891"`). In SAP, maps to the Material Document Number (MBLNR). |
| `type` | `string` | Yes | ERP | Document type: `"Goods Receipt"` for physical goods or `"Service Entry"` for service confirmations. Determines which matching path is used. |
| `grnDate` | `string` | Yes | ERP | Date the goods were received or the service was confirmed. Used for aging calculations and 3-way match timing. |
| `poLineReference` | `string` | Yes | ERP | The PO line number this receipt applies to (e.g., `"Line 10"`). Links the GRN back to a specific PO line item for matching. |
| `materialReceived` | `string` | Yes | ERP | Description of the material or service received. Should match the PO line's `materialDescription` but may reflect what was actually delivered. |
| `quantityReceived` | `number` | Yes | ERP | Quantity received in this specific GRN posting. A single PO line may have multiple partial receipts summing to the total `quantityReceived` on the line. |
| `confirmationUom` | `string` | Yes | ERP | Unit of measure used on the GRN document. Should match the PO line's `orderUom` or `baseUom`. Mismatches may indicate a UoM conversion issue. |
| `plant` | `string` | Yes | ERP | Plant where the goods were physically received. Should align with the PO line's plant assignment. |
| `deliveryNote` | `string` | Yes | ERP | Supplier's delivery note or packing slip reference. Used for reconciliation between the physical receipt and the PO. |
| `grnStatus` | `string` | Yes | Alevate | Normalised receipt status. See [Section 9.4](#94-grn-status) for allowed values and the mapping from ERP-native states. |

---

## 5. Matched Invoices

Invoices that have been matched (fully or partially) against the PO.

| Field | Type | Required | Source | Description |
|-------|------|----------|--------|-------------|
| `invoiceNumber` | `string` | Yes | Alevate | Alevate invoice document number. Links to the invoice detail in the Invoices module. |
| `amount` | `number` | Yes | Alevate | Total invoice amount matched to this PO. Denominated in the PO's currency. |
| `status` | `string` | Yes | Alevate | Current invoice processing status (e.g., "Matched", "Pending Approval", "Posted", "Exception"). |
| `date` | `string` | Yes | Alevate | Invoice date as stated on the supplier's document. |
| `invoiceType` | `string` | No | Alevate | Classification of the invoice document. See [Section 9.7](#97-invoice-type) for allowed values. When absent, defaults to standard invoice behavior. |
| `hasCredits` | `boolean` | No | Alevate | Flag indicating whether this invoice has associated credit notes. When `true`, the net impact on the PO's invoiced amount may be less than the stated `amount`. |
| `downPaymentRefDocNumber` | `string` | No | Alevate | Reference to the original down payment request document. Present only on `"prepayment_final"` invoices to link the final settlement back to the initial advance. |

---

## 6. Activity Log

Chronological event trail capturing all significant actions and system events on the PO.

| Field | Type | Required | Source | Description |
|-------|------|----------|--------|-------------|
| `type` | `string` | Yes | Alevate | Machine-readable event type identifier. See [Section 9.8](#98-activity-event-types) for the full list. Used for filtering and icon selection. |
| `title` | `string` | Yes | Alevate | Short human-readable title summarizing the event (e.g., "Invoice Matched", "GR Posted", "UoM Mismatch Detected"). |
| `detail` | `string` | Yes | Alevate | Detailed description of the event with contextual data such as document numbers, amounts, quantities, or error details. |
| `timestamp` | `string` | Yes | Alevate | ISO 8601 or display-formatted timestamp of when the event occurred. Events are displayed in reverse chronological order. |

---

## 7. ERP-Specific Fields

These fields exist within the `erpSpecificFields` object on each line item. They carry ERP-native technical data that does not have a universal equivalent across all supported ERPs. Currently scoped to SAP.

| Field | Type | Required | Source | ERP | Description |
|-------|------|----------|--------|-----|-------------|
| `purchDocCat` | `string` | No | SAP | SAP | Purchasing Document Category (BSTYP). Classifies the document type within SAP's procurement module. Common values: `"F"` (Standard PO), `"K"` (Contract), `"L"` (Scheduling Agreement). |
| `acctCat` | `string` | No | SAP | SAP | Account Assignment Category (KNTTP). Determines the cost object type for the line. Common values: `"K"` (Cost Center), `"P"` (Project/WBS), `"A"` (Asset), blank (Stock/Inventory). |
| `movementType` | `string` | No | SAP | SAP | Movement Type (BWART). Defines the type of goods movement in Inventory Management. Common values: `"101"` (GR into warehouse), `"102"` (GR reversal), `"161"` (Returns to vendor). |
| `historyCat` | `string` | No | SAP | SAP | History Category. Indicates the type of follow-on document recorded in PO history (e.g., invoices, GRs, subsequent debits/credits). |
| `materialDocNumber` | `string` | No | SAP | SAP | Material Document Number (MBLNR). Reference to the specific material document created during goods movement. Links to the GRN record. |
| `dcIndicator` | `string` | No | SAP | SAP | Debit/Credit Indicator. `"S"` for debit (standard invoice posting), `"H"` for credit (credit memo or reversal). |
| `materialNumber` | `string` | No | SAP | SAP | SAP Material Number within the ERP-specific context. May duplicate the line-level `materialNumber` but is preserved here for audit completeness when the ERP pushes it as part of technical fields. |

---

## 8. List View Fields

These fields are used exclusively on the PO list page (`/purchase-orders`). They are either derived from the detail record or represent a simplified projection for table display.

| Field | Type | Required | Source | Description |
|-------|------|----------|--------|-------------|
| `id` | `string` | Yes | Alevate | Internal unique identifier for the PO record in the list view. |
| `poNumber` | `string` | Yes | ERP | Same as detail. Primary display identifier. |
| `supplier` | `string` | Yes | ERP | Supplier name (maps to `supplierName` in detail). |
| `vendorId` | `string` | Yes | ERP | Vendor ID (same as detail). |
| `country` | `string` | Yes | ERP | Country code (maps to `countryCode` in detail). |
| `poType` | `POType` | Yes | ERP | PO type enumeration (same as detail). |
| `date` | `string` | Yes | ERP | PO creation date formatted for display. |
| `dateSort` | `number` | Yes | Alevate | Numeric timestamp derived from `date` for client-side sorting. Not displayed in the UI. |
| `amount` | `number` | Yes | ERP | Total gross PO value (maps to `totalGrossValue` in detail). |
| `currency` | `string` | Yes | ERP | Currency code (same as detail). |
| `matchedLines` | `number` | Yes | Alevate | Count of line items that have been fully or partially matched to invoices. |
| `totalLines` | `number` | Yes | ERP | Total number of line items on the PO. Combined with `matchedLines` to show matching progress (e.g., "3 of 5 lines matched"). |
| `status` | `POStatus` | Yes | Alevate | Normalised PO status (same as detail `poStatus`). |
| `erpSystem` | `ERPSystem` | Yes | ERP | Source ERP system (maps to `erpSystemId` in detail). Drives the color-coded ERP badge. |
| `companyCode` | `string` | Yes | ERP | Entity/company code (same as detail). Used for entity-scoped filtering. |
| `validityEnd` | `string` | Yes | ERP | PO validity end date formatted for display (maps to `poExpiryDate` in detail). Shows "N/A" when no expiry. |
| `validityEndSort` | `number` | Yes | Alevate | Numeric timestamp for sorting by validity end. `Infinity` or max value when no expiry exists. |
| `remainingOpen` | `number` | Yes | Alevate | Remaining uninvoiced value (same as detail `remainingOpenValue`). |

---

## 9. Enumerations

### 9.1 PO Type

| Value | Description | Validity Period | Typical Use |
|-------|-------------|-----------------|-------------|
| `Standard` | One-time purchase for specific goods or services | No | Direct procurement of defined quantities |
| `Blanket` | Open PO with a value limit over a defined period | Yes (`poStartDate` / `poExpiryDate`) | Recurring purchases from a preferred supplier up to an agreed ceiling |
| `Service` | Procurement of services with service entry sheets | Optional | Professional services, maintenance contracts |
| `Capital` | Capital expenditure purchase requiring asset accounting | No | Fixed asset acquisitions (machinery, vehicles, IT equipment) |
| `Framework` | Long-term agreement with periodic release orders | Yes | Strategic sourcing agreements with scheduled call-offs |

### 9.2 PO Status

| Value | Description | Mapping Logic |
|-------|-------------|---------------|
| `Open` | PO is active with no invoices matched | Default state after sync; no `matchedInvoices` |
| `Partially Matched` | Some but not all lines/value invoiced | `totalInvoicedToDate > 0` AND `invoicedPercent < 100` |
| `Fully Matched` | All lines and value fully invoiced | `invoicedPercent = 100` |
| `Closed` | PO is closed in the ERP (no further activity) | ERP status flag; may still have open value |
| `Cancelled` | PO has been cancelled in the ERP | ERP status flag; all quantities zeroed |
| `Blocked` | PO is blocked for invoicing or delivery | ERP block indicator set; requires manual release |

### 9.3 Line Status

| Value | Description |
|-------|-------------|
| `Open` | No invoices matched to this line |
| `Partially Invoiced` | Some quantity invoiced but `quantityOpen > 0` |
| `Fully Invoiced` | `quantityOpen = 0`; line is fully consumed |
| `Closed` | Line closed by ERP regardless of remaining quantity |

### 9.4 GRN Status

Alevate normalises ERP-native receipt statuses into three values:

| Normalised Value | Description | ERP Mapping |
|------------------|-------------|-------------|
| `Available` | Receipt is posted and available for matching | SAP: "Posted", Oracle: "Accepted", NetSuite: "Received" |
| `Reversed` | Receipt has been reversed or cancelled | SAP: "Reversed", Oracle: "Cancelled", NetSuite: "Voided" |
| `Pending Approval` | Receipt exists but is awaiting approval | SAP: "Open", Oracle: "Pending", NetSuite: "Pending Receipt" |

### 9.5 Line Matching Policy

| Value | Description |
|-------|-------------|
| `invoice_expected` | Standard flow — invoice is expected and will be matched to GR and PO |
| `receipt_only` | No invoice expected; goods receipt alone closes the line (e.g., free goods, samples) |
| `prepayment` | Line requires advance payment before delivery; matched to down payment invoices |
| `null` | No override — system-wide matching rules apply |

### 9.6 ERP System

| Value | Badge Color | Description |
|-------|-------------|-------------|
| `SAP` | `#0070F2` | SAP S/4HANA or SAP ECC |
| `Oracle` | `#C74634` | Oracle Fusion Cloud or Oracle E-Business Suite |
| `NetSuite` | `#00B4D8` | Oracle NetSuite |

### 9.7 Invoice Type

| Value | Description |
|-------|-------------|
| `standard` | Regular supplier invoice for goods or services delivered |
| `credit_note` | Credit memo reducing the amount owed to the supplier |
| `down_payment_request` | Request for advance payment before goods/services are delivered |
| `prepayment_final` | Final settlement invoice that references and clears a prior down payment |

### 9.8 Activity Event Types

| Event Type | Description | Example Detail |
|------------|-------------|----------------|
| `po_synced` | PO initially synced from ERP | "PO synced from SAP S/4HANA" |
| `po_updated` | PO header or line data updated via sync | "Quantity on Line 20 updated from 50 to 75" |
| `invoice_matched` | Invoice matched to PO line(s) | "Invoice INV-2024-0456 matched — $12,500.00" |
| `invoice_unmatched` | Previously matched invoice removed | "Invoice INV-2024-0456 unmatched due to reversal" |
| `gr_posted` | Goods Receipt posted | "GRN-2024-0891 — 100 EA received at US-PLANT-01" |
| `gr_reversed` | Goods Receipt reversed | "GRN-2024-0891 reversed — quantity returned to open" |
| `service_entry` | Service Entry Sheet confirmed | "SES-2024-0155 — 40 HR consulting confirmed" |
| `status_changed` | PO status transitioned | "Status changed from Open to Partially Matched" |
| `uom_mismatch` | Unit of measure discrepancy detected | "Invoice UoM BOX does not match PO UoM EA on Line 10" |
| `price_variance` | Price variance outside tolerance | "Unit price $105.00 vs PO price $100.00 — 5% variance" |
| `quantity_variance` | Quantity variance detected | "Invoice qty 110 exceeds PO qty 100 on Line 20" |
| `po_expired_invoice` | Invoice received after PO expiry | "Invoice received 45 days after PO expiry date" |
| `tolerance_override` | Matching tolerance manually overridden | "Tolerance increased to 10% by user john.smith" |
| `manual_match` | Invoice manually matched by a user | "Manually matched by jane.doe to Line 30" |

---

## 10. Cross-Reference Matrix

Shows where each field group appears across the application's UI surfaces.

| Field Group | PO List | PO Detail Header | Line Items Tab | GR Tab | Activity Tab | Invoice Matching |
|-------------|---------|-------------------|----------------|--------|--------------|------------------|
| Identification (2.1) | poNumber, vendorId, supplier | All fields | — | — | — | poNumber |
| Classification (2.2) | poType, status | Both | — | — | — | status |
| Organizational (2.3) | companyCode, erpSystem | All fields | plant (override) | plant | — | companyCode |
| Financial Summary (2.4) | amount, currency, remainingOpen | All fields | — | — | — | totalInvoicedToDate |
| Header Matching (2.5) | — | All fields | — | — | — | poHeaderBuffer |
| Terms (2.6) | — | All fields | — | — | — | paymentTerms |
| Dates (2.7) | date, validityEnd | All fields | deliveryDate | grnDate | timestamp | — |
| References (2.8) | — | All fields | — | — | — | lastMatchedInvoice |
| Line Quantities (3.2) | matchedLines/totalLines | — | All fields | — | — | quantities |
| Line UoM (3.3) | — | — | All fields | confirmationUom | — | orderUom |
| Line Pricing (3.4) | — | — | All fields | — | — | netUnitPrice |
| Account Coding (3.5) | — | — | All fields | — | — | glAccount, costCenter |
| Line Logistics (3.6) | — | — | All fields | — | — | — |
| Line Matching (3.7) | — | — | grIndicator, lineStatus | — | — | lineMatchingPolicy |
| ERP-Specific (7) | — | — | SAP Technical panel | — | — | — |
| GRN Fields (4) | — | — | — | All fields | — | quantityReceived |
| Matched Invoices (5) | — | — | — | — | — | All fields |
| Activity Events (6) | — | — | — | — | All fields | — |

---

## Appendix A: Field Count Summary

| Domain | Total Fields | Required | Optional |
|--------|-------------|----------|----------|
| PO Header | 31 | 25 | 6 |
| PO Line Item | 27 | 12 | 15 |
| Goods Receipt | 10 | 10 | 0 |
| Matched Invoice | 7 | 4 | 3 |
| Activity Event | 4 | 4 | 0 |
| ERP-Specific | 7 | 0 | 7 |
| List View (unique) | 4 | 4 | 0 |
| **Total** | **90** | **59** | **31** |
