export const CTA_LABELS = {
  cancel: "Cancel",
  submit: "Submit",
  submitResolution: "Submit Resolution",
  submitReview: "Submit Review",
  submitVerification: "Submit Verification",
  updateAndReprocess: "Update and Reprocess",
  updateHold: "Update Hold",
  resolveIssue: "Resolve Issue",
  releaseHold: "Release Hold",
  keepOpen: "Keep Open",
  keepOnHold: "Keep on Hold",
  markReviewed: "Mark Reviewed",
  markAsUnique: "Mark as Unique",
  confirmDuplicate: "Confirm Duplicate",
  openLineItems: "Open Line Items",
  requestReview: "Request Review",
  requestBuyerReview: "Request Buyer Review",
  requestMdmReview: "Request MDM Review",
  reassign: "Reassign",
  manualRelease: "Manual Release",
} as const;

export const SECTION_LABELS = {
  documentSummary: "Document Summary",
  manualReviewRequired: "Manual Review Required",
  chooseResolution: "Resolution action",
  complianceReview: "Compliance Review",
  legalClearance: "Legal Clearance",
  apProcessingReview: "AP Processing Review",
  supplierInvestigation: "Supplier Investigation",
  disputeResolution: "Dispute Resolution",
  varianceComparison: "Variance Comparison",
  qualityReview: "Quality Review",
  internalInquiry: "Internal Inquiry",
  supplierBlockReview: "Supplier Block Review",
  identifySupplier: "Identify Supplier",
  supplierReview: "Supplier Review",
  bankDetailVerification: "Bank Detail Verification",
  duplicateComparison: "Duplicate Comparison",
  poValidation: "PO Validation",
  addPoReference: "Missing Header PO Reference",
  goodsReceiptReview: "Goods Receipt Review",
  correctGlAccount: "Correct GL Account",
  currencyReview: "Currency Review",
  amountCalculationReview: "Amount Calculation Review",
  completeMissingField: "Complete Missing Field",
  correctFieldFormat: "Correct Field Format",
  resolveFieldMismatch: "Resolve Field Mismatch",
  supplierIdentification: "Supplier Identification",
  documentContextReview: "Document Context Review",
  dateReview: "Date Review",
  lineItemStructureReview: "Line Item Structure Review",
  uomReview: "UOM Review",
  paymentTermsReview: "Payment Terms Review",
} as const;

export const TOAST_LABELS = {
  resolvedContinue: "Exception resolved. Document processing can continue.",
  resolvedReprocess: "Exception resolved. Document sent for reprocessing.",
  resolved: "Exception resolved.",
  markedReviewed: "Exception marked as reviewed.",
  requestSent: "Update request sent. Exception remains open.",
  remainsOnHold: "Document remains on hold.",
  placedOnHold: "Document placed on hold.",
  markedUnique: "Document marked as unique. Processing can continue.",
  confirmedDuplicate: "Document confirmed as duplicate.",
  holdReassigned: "Hold reassigned. Exception remains open.",
  returnedToAp: "Returned to AP. Exception remains open.",
  inquiryReassigned: "Inquiry reassigned. Exception remains open.",
  inquiryRemainsOpen: "Inquiry remains open.",
  reviewReassigned: "Review reassigned. Exception remains open.",
  creditRequested: "Supplier credit request created. Exception remains open.",
  openingLineItems: "Opening Line Items. Exception remains open.",
} as const;

export const ALERT_TEXT = {
  openDocumentToResolve:
    "This exception cannot be resolved here. Open the document to review it directly and make the necessary corrections.",
} as const;

export const HELPER_TEXT = {
  manualReview:
    "This exception requires manual review. Review the document details and mark the issue as addressed when complete.",
  keepsOpen: "This action will keep the exception open.",
  resolvesAndReprocesses:
    "This action will resolve the exception and send the document for reprocessing.",
  noteRequired: "A note is required to continue.",
  bankDetailsChanged:
    "Supplier bank details changed recently. Verify with the supplier through a known contact before releasing.",
  bankDetailsChangedPayment:
    "Supplier bank details changed recently. Verify the change directly with the supplier before payment.",
  supplierBlockRestricted:
    "Processing may be restricted due to supplier master data. Verify the block reason before continuing.",
  missingGoodsReceipt: "Goods receipt or service entry is missing for this document.",
  currencyMismatch: "Document currency does not match the expected currency for this supplier.",
} as const;

export const FIELD_LABELS = {
  resolutionNote: "Resolution notes",
  reassignTo: "Reassign to",
  correctedValue: "Corrected value",
} as const;

export const OWNER_OPTIONS = [
  "AP Specialist",
  "AP Manager",
  "Buyer",
  "MDM Specialist",
  "Tax Specialist",
  "Compliance Team",
  "Legal Team",
];

export function formatCurrency(amount: number): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: 2,
  }).format(amount);
}
