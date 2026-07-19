export type InvoiceStatus =
  | 'Received'
  | 'Needs Review'
  | 'Processing'
  | 'Exception'
  | 'On Hold'
  | 'Pending Approval'
  | 'Approved'
  | 'Posting'
  | 'Posted'
  | 'Posting Error'
  | 'Paid'
  | 'Rejected'
  | 'Cancelled'
  | 'Reversed';

export type StatusContext =
  | 'New'
  | 'Capture Low Confidence'
  | 'Duplicate Detected'
  | 'Date Logic Error'
  | 'Invalid Currency'
  | 'UOM Mismatch'
  | 'Total Amount Mismatch'
  | 'Invalid PO Format'
  | 'Invalid Tax ID'
  | 'Missing Mandatory Data'
  | 'Low Confidence Prediction'
  | 'Data Quality Review'
  | 'Missing Required Field'
  | 'Invalid Field Format'
  | 'Field Value Mismatch'
  | 'Business Rules'
  | 'AI Coding'
  | 'AI Agent Active'
  | 'Price Variance'
  | 'Quantity Variance'
  | 'Tax Variance'
  | 'Unplanned Freight'
  | 'Unexpected Line'
  | 'Missing GL Account'
  | 'Missing Cost Center'
  | 'Missing PO'
  | 'Awaiting GR'
  | 'Missing Goods Receipt'
  | 'Missing Contract'
  | 'Missing Tax Code'
  | 'Payment Block'
  | 'Supplier Investigation'
  | 'Internal Inquiry'
  | 'Awaiting Credit Note'
  | 'Disputed'
  | 'Compliance Hold'
  | 'Legal Hold'
  | 'AP Processing Hold'
  | 'Variance Hold'
  | 'Quality Hold'
  | 'Supplier Not Found'
  | 'Supplier Bank Details Changed'
  | 'Suspected Duplicate'
  | 'Closed / Invalid PO'
  | 'Missing Header PO Reference'
  | 'Inactive GL Account'
  | 'Currency Mismatch'
  | 'Calculation / Amount Error'
  | 'Supplier Identification Issue'
  | 'Document Context Mismatch'
  | 'Date Out of Range'
  | 'Line Item Structure Issue'
  | 'Payment Terms Issue'
  | 'With Buyer'
  | 'With Requisitioner'
  | 'With MDM Specialist'
  | 'With Cost Center Owner'
  | 'With Project Manager'
  | 'With CFO'
  | 'Auto-Approved'
  | 'Manually Approved'
  | 'Syncing...'
  | 'Success'
  | 'Payment Blocked'
  | 'Period Closed'
  | 'Supplier Blocked'
  | 'Account Locked'
  | 'Full Payment'
  | 'Partial Payment'
  | 'Returned to Supplier'
  | 'Internal Reject'
  | 'Duplicate'
  | 'Entry Mistake';

export const STATUS_CATEGORIES = {
  ingestion: ['Received'] as InvoiceStatus[],
  validation: ['Needs Review'] as InvoiceStatus[],
  processing: ['Processing'] as InvoiceStatus[],
  exceptions: ['Exception'] as InvoiceStatus[],
  holds: ['On Hold'] as InvoiceStatus[],
  workflow: ['Pending Approval', 'Approved'] as InvoiceStatus[],
  erp: ['Posting', 'Posted', 'Posting Error'] as InvoiceStatus[],
  termination: ['Paid', 'Rejected', 'Cancelled', 'Reversed'] as InvoiceStatus[],
};

export const CONTEXT_BY_STATUS: Record<InvoiceStatus, StatusContext[]> = {
  'Received': ['New', 'Capture Low Confidence'],
  'Needs Review': [
    'Duplicate Detected',
    'Date Logic Error',
    'Invalid Currency',
    'UOM Mismatch',
    'Total Amount Mismatch',
    'Invalid PO Format',
    'Invalid Tax ID',
    'Missing Mandatory Data',
    'Low Confidence Prediction',
    'Data Quality Review',
    'Missing Required Field',
    'Invalid Field Format',
    'Field Value Mismatch',
    'Supplier Blocked',
    'Supplier Not Found',
    'Supplier Bank Details Changed',
    'Suspected Duplicate',
    'Closed / Invalid PO',
    'Missing Header PO Reference',
    'Inactive GL Account',
    'Currency Mismatch',
    'Calculation / Amount Error',
    'Supplier Identification Issue',
    'Document Context Mismatch',
    'Date Out of Range',
    'Line Item Structure Issue',
    'Payment Terms Issue',
  ],
  'Processing': ['Business Rules', 'AI Coding', 'AI Agent Active'],
  'Exception': [
    'Price Variance',
    'Quantity Variance',
    'Tax Variance',
    'Unplanned Freight',
    'Unexpected Line',
    'Missing GL Account',
    'Missing Cost Center',
    'Missing Tax Code',
    'Missing Header PO Reference',
    'Missing Contract',
    'Awaiting GR',
    'Missing Goods Receipt',
  ],
  'On Hold': [
    'Payment Block',
    'Supplier Investigation',
    'Internal Inquiry',
    'Awaiting Credit Note',
    'Disputed',
    'Compliance Hold',
    'Legal Hold',
    'AP Processing Hold',
    'Variance Hold',
    'Quality Hold',
  ],
  'Pending Approval': [
    'With Buyer',
    'With Requisitioner',
    'With MDM Specialist',
    'With Cost Center Owner',
    'With Project Manager',
    'With CFO',
  ],
  'Approved': ['Auto-Approved', 'Manually Approved'],
  'Posting': ['Syncing...'],
  'Posted': ['Success', 'Payment Blocked'],
  'Posting Error': ['Period Closed', 'Supplier Blocked', 'Account Locked'],
  'Paid': ['Full Payment', 'Partial Payment'],
  'Rejected': ['Returned to Supplier', 'Internal Reject'],
  'Cancelled': ['Duplicate', 'Entry Mistake'],
  'Reversed': [],
};
