# Alevate AP v2.0 - RESTful API Endpoints

**Base URL:** `https://api.alevate-ap.com/api/v1`  
**Authentication:** Bearer Token (Azure AD B2C JWT)  
**Content-Type:** `application/json`

---

## 1. Suppliers API

### 1.1 List Suppliers

```
GET /api/v1/suppliers
```

**Query Parameters:**

| Parameter | Type | Default | Description |
|-----------|------|---------|-------------|
| page | number | 1 | Page number |
| limit | number | 20 | Items per page (max 100) |
| sort | string | "name" | Sort field: name, spend, risk, lastActivity |
| order | string | "asc" | Sort order: asc, desc |
| search | string | - | Search by name, erpId, or taxId |
| status | string | - | Filter: active, blocked, inactive |
| portalStatus | string | - | Filter: not_invited, invited, registered, declined |
| riskLevel | string | - | Filter: low, medium, high, critical |
| companyCode | string | - | Filter by company code (comma-separated for multiple) |
| erpSystem | string | - | Filter by ERP: SAP, Oracle, NetSuite, Dynamics |

**Response:**

```json
{
  "success": true,
  "data": {
    "items": [
      {
        "_id": "507f1f77bcf86cd799439011",
        "erpId": "V-1001",
        "name": "Acme Corporation",
        "sourceSystem": "SAP",
        "companyCodes": ["US-100", "US-101"],
        "isOneTimeSupplier": false,
        "isBlocked": false,
        "status": "active",
        "portalStatus": "registered",
        "riskScore": 85,
        "riskLevel": "low",
        "bankStatus": "verified",
        "spendYTD": 245000,
        "availableCredit": 1200,
        "paymentTerms": "Net 30",
        "lastActivity": "2026-01-12T10:30:00Z",
        "lastActivityType": "login",
        "contactEmail": "ap@acme.com",
        "taxId": "12-3456789"
      }
    ],
    "pagination": {
      "page": 1,
      "limit": 20,
      "total": 156,
      "totalPages": 8
    }
  }
}
```

### 1.2 Get Supplier Details

```
GET /api/v1/suppliers/:id
```

### 1.3 Send Portal Invitation

```
POST /api/v1/suppliers/invite
```

**Request Body:**

```json
{
  "supplierIds": ["507f1f77bcf86cd799439011", "507f1f77bcf86cd799439012"],
  "message": "You are invited to join our Supplier Portal for streamlined invoice management.",
  "expiresInDays": 30
}
```

**Response:**

```json
{
  "success": true,
  "data": {
    "invited": 2,
    "failed": 0,
    "results": [
      {
        "supplierId": "507f1f77bcf86cd799439011",
        "status": "sent",
        "email": "ap@acme.com"
      },
      {
        "supplierId": "507f1f77bcf86cd799439012",
        "status": "sent",
        "email": "billing@techsupply.com"
      }
    ]
  }
}
```

### 1.4 Sync Suppliers from ERP

```
POST /api/v1/suppliers/sync
```

**Request Body:**

```json
{
  "erpSystem": "SAP",
  "companyCodes": ["US-100", "US-101"],
  "fullSync": false
}
```

### 1.5 Export Suppliers

```
GET /api/v1/suppliers/export
```

**Query Parameters:**

| Parameter | Type | Description |
|-----------|------|-------------|
| format | string | csv, xlsx, pdf |
| supplierIds | string | Comma-separated IDs (optional, exports all if not provided) |
| fields | string | Comma-separated field names to include |

---

## 2. Invoices API

### 2.1 List Invoices

```
GET /api/v1/invoices
```

**Query Parameters:**

| Parameter | Type | Default | Description |
|-----------|------|---------|-------------|
| page | number | 1 | Page number |
| limit | number | 20 | Items per page |
| status | string | - | Filter by status |
| supplierId | string | - | Filter by supplier |
| companyCode | string | - | Filter by entity |
| dateFrom | string | - | Invoice date from (ISO 8601) |
| dateTo | string | - | Invoice date to (ISO 8601) |
| amountMin | number | - | Minimum amount |
| amountMax | number | - | Maximum amount |
| assignedTo | string | - | Assigned user ID |

### 2.2 Get Invoice Details

```
GET /api/v1/invoices/:id
```

### 2.3 Create Invoice (Manual Entry)

```
POST /api/v1/invoices
```

**Request Body:**

```json
{
  "invoiceNumber": "INV-2026-0001",
  "supplierId": "507f1f77bcf86cd799439011",
  "companyCode": "US-100",
  "invoiceDate": "2026-01-10",
  "dueDate": "2026-02-09",
  "currency": "USD",
  "totalAmount": 15750.00,
  "taxAmount": 1275.00,
  "netAmount": 14475.00,
  "poNumber": "PO-2026-1547",
  "source": "portal",
  "lineItems": [
    {
      "lineNumber": 1,
      "description": "Widget A",
      "quantity": 100,
      "unitPrice": 85.00,
      "amount": 8500.00,
      "glAccount": "5000",
      "costCenter": "CC-2000",
      "taxCode": "TAX1",
      "taxAmount": 680.00
    }
  ]
}
```

### 2.4 Update Invoice

```
PATCH /api/v1/invoices/:id
```

### 2.5 Approve Invoice

```
POST /api/v1/invoices/:id/approve
```

**Request Body:**

```json
{
  "comment": "Approved after verifying receipt",
  "approvalStep": 1
}
```

### 2.6 Reject Invoice

```
POST /api/v1/invoices/:id/reject
```

**Request Body:**

```json
{
  "reason": "Duplicate invoice - already processed as INV-2026-0099",
  "returnToVendor": true
}
```

### 2.7 Post Invoice to ERP

```
POST /api/v1/invoices/:id/post
```

---

## 3. Business Rules API

### 3.1 List Rules

```
GET /api/v1/rules
```

**Query Parameters:**

| Parameter | Type | Description |
|-----------|------|-------------|
| ruleType | string | validation, matching, coding_allocation, exception, auto_approval, routing |
| phase | number | 1-6 |
| isActive | boolean | true/false |
| scope | string | global, or company code |

### 3.2 Get Rule Details

```
GET /api/v1/rules/:id
```

### 3.3 Create Rule

```
POST /api/v1/rules
```

**Request Body (Auto-Approval Example):**

```json
{
  "name": "Low Value PO Invoices",
  "description": "Auto-approve PO-backed invoices under $1,000 with perfect match",
  "ruleType": "auto_approval",
  "conditionGroups": {
    "id": "root",
    "combinator": "AND",
    "conditions": [
      {
        "id": "c1",
        "field": "total_amount",
        "operator": "lte",
        "value": "1000"
      },
      {
        "id": "c2",
        "field": "matching_status",
        "operator": "equals",
        "value": "perfect_match"
      },
      {
        "id": "c3",
        "field": "po_number",
        "operator": "exists",
        "value": ""
      }
    ],
    "groups": []
  },
  "actions": [
    {
      "id": "a1",
      "type": "auto_approve",
      "value": "approved",
      "auditComment": "Auto-approved: Low value PO invoice with perfect match"
    }
  ],
  "isActive": true,
  "stopProcessing": true,
  "scope": {
    "type": "global",
    "companyCodes": [],
    "erpSystems": []
  }
}
```

**Request Body (Matching Rule Example):**

```json
{
  "name": "Standard 3-Way Match",
  "description": "Match PO invoices with goods receipt",
  "ruleType": "matching",
  "conditionGroups": {
    "id": "root",
    "combinator": "AND",
    "conditions": [
      {
        "id": "c1",
        "field": "po_number",
        "operator": "exists",
        "value": ""
      }
    ],
    "groups": []
  },
  "actions": [],
  "matchingConfig": {
    "model": "3_way_match",
    "aiFeatures": {
      "uomConversion": true,
      "fuzzyMatch": true,
      "fuzzyConfidence": 80
    },
    "tolerances": {
      "priceAmount": "5.00",
      "pricePercent": "2",
      "quantityPercent": "0",
      "excludeFreightTax": true,
      "taxAmount": "1.00",
      "freightLogic": "fixed_cap",
      "freightCap": "50"
    },
    "smartWait": {
      "enabled": true,
      "pollingDays": "5",
      "timeoutAction": "raise_exception"
    }
  },
  "isActive": true,
  "stopProcessing": true,
  "scope": {
    "type": "global",
    "companyCodes": [],
    "erpSystems": []
  }
}
```

### 3.4 Update Rule

```
PUT /api/v1/rules/:id
```

### 3.5 Delete Rule

```
DELETE /api/v1/rules/:id
```

### 3.6 Reorder Rules (Priority)

```
PATCH /api/v1/rules/reorder
```

**Request Body:**

```json
{
  "phase": 5,
  "order": [
    "507f1f77bcf86cd799439011",
    "507f1f77bcf86cd799439012",
    "507f1f77bcf86cd799439013"
  ]
}
```

### 3.7 Test Rule

```
POST /api/v1/rules/:id/test
```

**Response:**

```json
{
  "success": true,
  "data": {
    "matchCount": 47,
    "sampleInvoices": [
      {
        "id": "507f1f77bcf86cd799439011",
        "invoiceNumber": "INV-2026-0042",
        "vendor": "Acme Corp",
        "amount": "$850.00"
      }
    ]
  }
}
```

### 3.8 Toggle Rule Status

```
PATCH /api/v1/rules/:id/toggle
```

**Request Body:**

```json
{
  "isActive": false
}
```

---

## 4. Global Settings API

### 4.1 Get Global Settings

```
GET /api/v1/config/global-settings
```

### 4.2 Update Global Settings

```
PUT /api/v1/config/global-settings
```

**Request Body:**

```json
{
  "companyProfile": {
    "name": "Alevate Industries",
    "timezone": "America/New_York",
    "fiscalYearStart": 7,
    "defaultCurrency": "USD"
  },
  "financialPolicy": {
    "delegationOfAuthority": {
      "enabled": true,
      "tiers": [
        {
          "name": "Manager",
          "limit": 10000,
          "roles": ["ap_manager"]
        },
        {
          "name": "Director",
          "limit": 50000,
          "roles": ["director"]
        },
        {
          "name": "VP",
          "limit": 100000,
          "roles": ["vp"]
        }
      ]
    },
    "autoApprovalThreshold": 1000,
    "requireDualApprovalAbove": 50000
  },
  "operationalKpis": {
    "portalAdoptionTarget": 60,
    "onboardingCriticalThreshold": 14,
    "touchlessRateTarget": 75,
    "processingTimeTarget": 24
  }
}
```

---

## 5. Users API

### 5.1 List Users

```
GET /api/v1/users
```

### 5.2 Get Current User

```
GET /api/v1/users/me
```

### 5.3 Update User

```
PATCH /api/v1/users/:id
```

**Request Body:**

```json
{
  "role": "ap_manager",
  "companyCodes": ["US-100", "US-101"],
  "delegationOfAuthority": {
    "limit": 25000,
    "currency": "USD"
  }
}
```

---

## 6. Audit Log API

### 6.1 List Audit Logs

```
GET /api/v1/audit-logs
```

**Query Parameters:**

| Parameter | Type | Description |
|-----------|------|-------------|
| entityType | string | invoice, supplier, rule, user, settings |
| entityId | string | Specific entity ID |
| userId | string | Filter by user |
| action | string | Filter by action type |
| dateFrom | string | From date (ISO 8601) |
| dateTo | string | To date (ISO 8601) |

---

## 7. Company Entities API

### 7.1 List Entities

```
GET /api/v1/entities
```

### 7.2 Get Entity Details

```
GET /api/v1/entities/:code
```

### 7.3 Update Entity

```
PATCH /api/v1/entities/:code
```

---

## 8. Dashboard API

### 8.1 Get Dashboard Metrics

```
GET /api/v1/dashboard/metrics
```

**Query Parameters:**

| Parameter | Type | Description |
|-----------|------|-------------|
| companyCode | string | Filter by entity |
| period | string | 7d, 30d, 90d, ytd |

**Response:**

```json
{
  "success": true,
  "data": {
    "invoices": {
      "pending": 47,
      "processed": 1234,
      "touchlessRate": 72.5,
      "averageProcessingTime": 18.5
    },
    "exceptions": {
      "open": 12,
      "resolved": 89,
      "averageResolutionTime": 4.2
    },
    "suppliers": {
      "total": 156,
      "portalActive": 89,
      "pendingOnboarding": 12,
      "highRisk": 5
    },
    "approvals": {
      "pending": 23,
      "dueToday": 8,
      "overdue": 3
    }
  }
}
```

---

## Error Response Format

All error responses follow this format:

```json
{
  "success": false,
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Invalid request body",
    "details": [
      {
        "field": "totalAmount",
        "message": "Total amount must be a positive number"
      }
    ]
  }
}
```

**Common Error Codes:**

| Code | HTTP Status | Description |
|------|-------------|-------------|
| VALIDATION_ERROR | 400 | Request validation failed |
| UNAUTHORIZED | 401 | Missing or invalid token |
| FORBIDDEN | 403 | Insufficient permissions |
| NOT_FOUND | 404 | Resource not found |
| CONFLICT | 409 | Resource conflict (e.g., duplicate) |
| INTERNAL_ERROR | 500 | Server error |
