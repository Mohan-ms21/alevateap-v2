# Alevate AP v2.0 - Rule Engine API Contracts

**Base URL:** `https://api.alevate-ap.com/api/v1`  
**Authentication:** Bearer Token (Azure AD B2C JWT)

---

## 1. Business Rules API

### 1.1 List Rules (Grid View)

```
GET /api/v1/rules
```

**Query Parameters:**

| Parameter | Type | Default | Description |
|-----------|------|---------|-------------|
| page | number | 1 | Page number |
| limit | number | 20 | Items per page (max 100) |
| phase | number | - | Filter by phase (1-6) |
| ruleType | string | - | Filter: validation, matching, coding_allocation, exception, auto_approval, routing |
| isActive | boolean | - | Filter by active status |
| scope | string | - | 'global' or specific company code |
| search | string | - | Search by name or description |
| sortBy | string | 'priority' | Sort field: priority, name, createdAt, metricsCount |
| sortOrder | string | 'asc' | Sort order: asc, desc |

**Response:**

```json
{
  "success": true,
  "data": {
    "items": [
      {
        "_id": "507f1f77bcf86cd799439011",
        "name": "Auto-Approve Small Purchases",
        "description": "Automatically approve invoices under $500 from verified vendors.",
        "ruleType": "auto_approval",
        "phase": 5,
        "priority": 10,
        "isActive": true,
        "isSystemRule": false,
        "aiGenerated": true,
        "stopProcessing": true,
        "scope": {
          "type": "global",
          "companyCodes": [],
          "erpSystems": []
        },
        "conditionSummary": "Invoice Amount < $500 AND Supplier Type = Verified",
        "metricsCount": 340,
        "lastTriggeredAt": "2026-01-12T10:30:00Z",
        "createdAt": "2026-01-01T08:00:00Z",
        "updatedAt": "2026-01-10T14:22:00Z"
      }
    ],
    "pagination": {
      "page": 1,
      "limit": 20,
      "total": 47,
      "totalPages": 3
    },
    "summary": {
      "totalActive": 42,
      "byPhase": {
        "1": 8,
        "2": 5,
        "3": 12,
        "4": 7,
        "5": 6,
        "6": 9
      }
    }
  }
}
```

### 1.2 Get Rule Details

```
GET /api/v1/rules/:id
```

**Response:**

```json
{
  "success": true,
  "data": {
    "_id": "507f1f77bcf86cd799439011",
    "name": "Auto-Approve Small Purchases",
    "description": "Automatically approve invoices under $500 from verified vendors.",
    "ruleType": "auto_approval",
    "phase": 5,
    "priority": 10,
    "conditionGroups": {
      "id": "root",
      "combinator": "AND",
      "conditions": [
        { "id": "c1", "field": "total_amount", "operator": "lte", "value": "500" },
        { "id": "c2", "field": "matching_status", "operator": "equals", "value": "perfect_match" },
        { "id": "c3", "field": "po_number", "operator": "exists", "value": "" }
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
    "isSystemRule": false,
    "aiGenerated": true,
    "stopProcessing": true,
    "routingType": null,
    "approvalStrategy": null,
    "matchingConfig": null,
    "lineSplitConfig": null,
    "scope": {
      "type": "global",
      "companyCodes": [],
      "erpSystems": []
    },
    "conditionSummary": "Invoice Amount ≤ $500 AND Matching Status = Perfect Match AND PO Number Exists",
    "metricsCount": 340,
    "lastTriggeredAt": "2026-01-12T10:30:00Z",
    "createdBy": "507f1f77bcf86cd799439099",
    "updatedBy": "507f1f77bcf86cd799439099",
    "createdAt": "2026-01-01T08:00:00Z",
    "updatedAt": "2026-01-10T14:22:00Z"
  }
}
```

### 1.3 Create Rule

```
POST /api/v1/rules
```

**Request Body (Auto-Approval Rule):**

```json
{
  "name": "Low Value PO Invoices",
  "description": "Auto-approve PO-backed invoices under $1,000 with perfect match",
  "ruleType": "auto_approval",
  "conditionGroups": {
    "id": "root",
    "combinator": "AND",
    "conditions": [
      { "id": "c1", "field": "total_amount", "operator": "lte", "value": "1000" },
      { "id": "c2", "field": "matching_status", "operator": "equals", "value": "perfect_match" },
      { "id": "c3", "field": "po_number", "operator": "exists", "value": "" }
    ],
    "groups": []
  },
  "actions": [
    {
      "id": "a1",
      "type": "auto_approve",
      "value": "approved",
      "approvalNote": "System auto-approved: Matched PO invoice under $1,000"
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

**Request Body (Matching Rule with Config):**

```json
{
  "name": "3-Way Match for Materials",
  "description": "Perform 3-way match for material purchases with standard tolerances",
  "ruleType": "matching",
  "conditionGroups": {
    "id": "root",
    "combinator": "AND",
    "conditions": [
      { "id": "c1", "field": "item_category", "operator": "equals", "value": "material" },
      { "id": "c2", "field": "po_number", "operator": "exists", "value": "" }
    ],
    "groups": []
  },
  "actions": [],
  "matchingConfig": {
    "model": "3_way_match",
    "contractSource": null,
    "aiFeatures": {
      "uomConversion": true,
      "fuzzyMatch": true,
      "fuzzyConfidence": 85
    },
    "tolerances": {
      "priceAmount": "5.00",
      "pricePercent": "2",
      "quantityPercent": "5",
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
    "type": "specific",
    "companyCodes": ["US-100", "CA-100"],
    "erpSystems": ["SAP"]
  }
}
```

**Request Body (Routing Rule with Line Split):**

```json
{
  "name": "Cost Center Split Approval",
  "description": "Split invoice lines by cost center for parallel approval",
  "ruleType": "routing",
  "conditionGroups": {
    "id": "root",
    "combinator": "AND",
    "conditions": [
      { "id": "c1", "field": "line_item_count", "operator": "gt", "value": "1" }
    ],
    "groups": []
  },
  "actions": [],
  "routingType": "line_split",
  "approvalStrategy": "custom",
  "lineSplitConfig": {
    "groupBy": "cost_center",
    "routeTo": "dynamic_owner",
    "routeToValue": "cost_center_manager",
    "fallback": "ap_manager",
    "headerChargesApproval": "largest_line_owner",
    "postAction": "mark_approved",
    "headerApproverStrategy": "financial_policy",
    "signoffSteps": []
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

**Response:**

```json
{
  "success": true,
  "data": {
    "_id": "507f1f77bcf86cd799439012",
    "name": "Low Value PO Invoices",
    "phase": 5,
    "priority": 100,
    "conditionSummary": "Total Amount ≤ $1,000 AND Matching Status = Perfect Match AND PO Number Exists",
    "createdAt": "2026-01-12T15:00:00Z"
  }
}
```

### 1.4 Update Rule

```
PUT /api/v1/rules/:id
```

**Request Body:** (Same structure as Create, all fields optional except those being updated)

### 1.5 Delete Rule

```
DELETE /api/v1/rules/:id
```

**Response:**

```json
{
  "success": true,
  "data": {
    "deleted": true,
    "ruleId": "507f1f77bcf86cd799439011"
  }
}
```

### 1.6 Reorder Rules (Priority)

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

**Response:**

```json
{
  "success": true,
  "data": {
    "updated": 3,
    "newPriorities": [
      { "ruleId": "507f1f77bcf86cd799439011", "priority": 1 },
      { "ruleId": "507f1f77bcf86cd799439012", "priority": 2 },
      { "ruleId": "507f1f77bcf86cd799439013", "priority": 3 }
    ]
  }
}
```

### 1.7 Toggle Rule Status

```
PATCH /api/v1/rules/:id/toggle
```

**Request Body:**

```json
{
  "isActive": false
}
```

### 1.8 Test Rule (Preview Matching Invoices)

```
POST /api/v1/rules/:id/test
```

**Request Body:**

```json
{
  "limit": 10
}
```

**Response:**

```json
{
  "success": true,
  "data": {
    "matchCount": 47,
    "sampleInvoices": [
      {
        "_id": "507f1f77bcf86cd799439020",
        "invoiceNumber": "INV-2026-0042",
        "supplierName": "Acme Corp",
        "totalAmount": 850.00,
        "currency": "USD",
        "matchReason": "All conditions met"
      },
      {
        "_id": "507f1f77bcf86cd799439021",
        "invoiceNumber": "INV-2026-0089",
        "supplierName": "TechSupply Inc.",
        "totalAmount": 425.50,
        "currency": "USD",
        "matchReason": "All conditions met"
      }
    ]
  }
}
```

---

## 2. Global Settings API

### 2.1 Get Global Settings

```
GET /api/v1/config/global-settings
```

**Response:**

```json
{
  "success": true,
  "data": {
    "_id": "507f1f77bcf86cd799439001",
    "tenantId": "tenant-001",
    "generalSettings": {
      "baseCurrency": "USD",
      "timezone": "America/New_York",
      "dateFormat": "MM/DD/YYYY",
      "fiscalYearStart": 1
    },
    "aiConfig": {
      "autonomyLevel": "ai-assisted",
      "confidenceThreshold": 85,
      "enableSmartExtraction": true,
      "enableDuplicateDetection": true,
      "duplicateWindowDays": 90
    },
    "financialAuthorityTiers": [
      {
        "id": "tier-1",
        "tierName": "Manager",
        "minAmount": 0,
        "maxAmount": 10000,
        "requiredRoles": ["AP Manager", "Department Manager"],
        "requireDualSignature": false
      },
      {
        "id": "tier-2",
        "tierName": "Director",
        "minAmount": 10000,
        "maxAmount": 50000,
        "requiredRoles": ["Director", "VP"],
        "requireDualSignature": false
      },
      {
        "id": "tier-3",
        "tierName": "Executive",
        "minAmount": 50000,
        "maxAmount": null,
        "requiredRoles": ["CFO", "CEO"],
        "requireDualSignature": true
      }
    ],
    "approvalGovernance": {
      "blockSelfApproval": true,
      "approvalTimeoutDays": 5,
      "actionOnTimeout": "escalate",
      "requireApprovalComment": false,
      "allowDelegation": true,
      "maxDelegationDays": 30
    },
    "restartPolicy": {
      "amountIncreaseThreshold": 10,
      "restartOnGlModified": true,
      "restartOnSupplierModified": true,
      "restartOnCostCenterModified": false
    },
    "exceptionRoutes": [
      { "id": "er-1", "exceptionType": "price_variance", "ownerRole": "Buyer" },
      { "id": "er-2", "exceptionType": "missing_grn", "ownerRole": "Warehouse Manager" },
      { "id": "er-3", "exceptionType": "duplicate_invoice", "ownerRole": "AP Manager" }
    ],
    "postingControls": {
      "allowBackPosting": true,
      "backPostingWindowDays": 5,
      "closedPeriodAction": "auto_move"
    },
    "operationalKpis": {
      "portalAdoptionTarget": 60,
      "onboardingCriticalThreshold": 14,
      "touchlessRateTarget": 75,
      "processingTimeTarget": 24,
      "exceptionResolutionTarget": 48
    },
    "updatedAt": "2026-01-10T14:22:00Z"
  }
}
```

### 2.2 Update Global Settings

```
PUT /api/v1/config/global-settings
```

**Request Body (Financial Authority Tiers Update):**

```json
{
  "financialAuthorityTiers": [
    {
      "id": "tier-1",
      "tierName": "Manager",
      "minAmount": 0,
      "maxAmount": 5000,
      "requiredRoles": ["AP Manager"],
      "requireDualSignature": false
    },
    {
      "id": "tier-2",
      "tierName": "Director",
      "minAmount": 5000,
      "maxAmount": 25000,
      "requiredRoles": ["Director"],
      "requireDualSignature": false
    },
    {
      "id": "tier-3",
      "tierName": "VP",
      "minAmount": 25000,
      "maxAmount": 100000,
      "requiredRoles": ["VP Finance", "VP Operations"],
      "requireDualSignature": false
    },
    {
      "id": "tier-4",
      "tierName": "Executive",
      "minAmount": 100000,
      "maxAmount": null,
      "requiredRoles": ["CFO"],
      "requireDualSignature": true
    }
  ]
}
```

**Request Body (AI Config Update):**

```json
{
  "aiConfig": {
    "autonomyLevel": "ai-agents",
    "confidenceThreshold": 90,
    "enableSmartExtraction": true,
    "enableDuplicateDetection": true,
    "duplicateWindowDays": 60
  }
}
```

---

## 3. Field Settings API

### 3.1 List Field Configurations

```
GET /api/v1/config/fields
```

**Query Parameters:**

| Parameter | Type | Description |
|-----------|------|-------------|
| category | string | 'header' or 'line' |
| entityScope | string | 'global' or company code |

**Response:**

```json
{
  "success": true,
  "data": {
    "headerFields": [
      {
        "_id": "507f1f77bcf86cd799439031",
        "fieldName": "invoice_number",
        "displayName": "Invoice Number",
        "fieldCategory": "header",
        "dataType": "text",
        "isRequired": true,
        "isHidden": false,
        "isSystemField": true,
        "aiExtractable": true,
        "helpText": "Unique invoice identifier from the supplier",
        "sortOrder": 1
      }
    ],
    "lineFields": [
      {
        "_id": "507f1f77bcf86cd799439041",
        "fieldName": "description",
        "displayName": "Description",
        "fieldCategory": "line",
        "dataType": "text",
        "isRequired": true,
        "isHidden": false,
        "isSystemField": true,
        "aiExtractable": true,
        "helpText": "Line item description from invoice",
        "sortOrder": 1
      }
    ]
  }
}
```

### 3.2 Update Field Configuration

```
PATCH /api/v1/config/fields/:id
```

**Request Body:**

```json
{
  "isRequired": true,
  "isHidden": false,
  "customValidationRegex": "^[A-Z]{2}-\\d{6}$"
}
```

### 3.3 Create Custom Field

```
POST /api/v1/config/fields
```

**Request Body:**

```json
{
  "fieldName": "project_code",
  "displayName": "Project Code",
  "fieldCategory": "header",
  "dataType": "select",
  "isRequired": false,
  "isHidden": false,
  "aiExtractable": true,
  "helpText": "Select the primary project for this invoice",
  "dropdownOptions": ["PRJ-001", "PRJ-002", "PRJ-003"],
  "entityScope": {
    "type": "global",
    "companyCodes": []
  }
}
```

---

## 4. Audit Log API

### 4.1 List Audit Logs

```
GET /api/v1/audit-logs
```

**Query Parameters:**

| Parameter | Type | Description |
|-----------|------|-------------|
| page | number | Page number |
| limit | number | Items per page |
| entityType | string | settings, rule, field, invoice |
| entityId | string | Specific entity ID |
| section | string | Filter by section (e.g., "Financial Controls") |
| userId | string | Filter by user |
| action | string | created, updated, deleted |
| dateFrom | string | From date (ISO 8601) |
| dateTo | string | To date (ISO 8601) |

**Response:**

```json
{
  "success": true,
  "data": {
    "items": [
      {
        "_id": "507f1f77bcf86cd799439051",
        "timestamp": "2026-01-02T14:32:15Z",
        "userId": "507f1f77bcf86cd799439099",
        "userName": "Sarah Johnson",
        "userEmail": "sarah.johnson@company.com",
        "action": "updated",
        "entityType": "settings",
        "section": "General & AI",
        "field": "AI Autonomy Level",
        "oldValue": "Rules Only",
        "newValue": "AI-Assisted",
        "metadata": {
          "ipAddress": "192.168.1.100",
          "userAgent": "Mozilla/5.0..."
        }
      },
      {
        "_id": "507f1f77bcf86cd799439052",
        "timestamp": "2026-01-01T16:45:21Z",
        "userId": "507f1f77bcf86cd799439098",
        "userName": "Emily Davis",
        "userEmail": "emily.davis@company.com",
        "action": "created",
        "entityType": "settings",
        "section": "Approval Governance",
        "field": "DoA Tier",
        "oldValue": null,
        "newValue": "$50,000+ requires CFO",
        "metadata": {}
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

---

## 5. Error Responses

All error responses follow this format:

```json
{
  "success": false,
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Invalid request body",
    "details": [
      {
        "field": "conditionGroups.conditions[0].operator",
        "message": "Invalid operator: 'invalid_op'"
      }
    ]
  }
}
```

**Error Codes:**

| Code | HTTP Status | Description |
|------|-------------|-------------|
| VALIDATION_ERROR | 400 | Request validation failed |
| UNAUTHORIZED | 401 | Missing or invalid token |
| FORBIDDEN | 403 | Insufficient permissions |
| NOT_FOUND | 404 | Resource not found |
| CONFLICT | 409 | Resource conflict (e.g., duplicate name) |
| SYSTEM_RULE_PROTECTED | 403 | Cannot modify/delete system rule |
| INTERNAL_ERROR | 500 | Server error |
