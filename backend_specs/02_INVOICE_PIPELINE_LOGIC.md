# Alevate AP v2.0 - Invoice Processing Pipeline Logic

**Service:** `InvoiceProcessor.service.ts`  
**Pattern:** Strategy Pattern for extensible phase handlers

---

## 1. Pipeline Architecture Overview

```
┌──────────────────────────────────────────────────────────────────────────────┐
│                    INVOICE PROCESSING PIPELINE                                │
├──────────────────────────────────────────────────────────────────────────────┤
│                                                                              │
│  INGESTION                    6-PHASE RULE ENGINE                            │
│  ─────────                    ──────────────────                             │
│                                                                              │
│  ┌─────────┐     ┌─────────┐    ┌─────────┐    ┌─────────┐    ┌─────────┐   │
│  │ Step 0  │────▶│ Phase 1 │───▶│ Phase 2 │───▶│ Phase 3 │───▶│ Phase 4 │   │
│  │ Field   │     │ Data    │    │Matching │    │ Coding  │    │Exception│   │
│  │Validate │     │ Quality │    │         │    │         │    │         │   │
│  └─────────┘     └─────────┘    └─────────┘    └─────────┘    └─────────┘   │
│       │               │              │              │              │         │
│       ▼               ▼              ▼              ▼              ▼         │
│  [Data Exception] [Continue]   [Stop on    [Continue]       [Continue]       │
│                               First Match]                                   │
│                                                                              │
│                     ┌─────────┐    ┌─────────┐                               │
│                ────▶│ Phase 5 │───▶│ Phase 6 │───▶ [ERP EXPORT]              │
│                     │Auto-    │    │Approval │                               │
│                     │Approval │    │Routing  │                               │
│                     └─────────┘    └─────────┘                               │
│                          │              │                                    │
│                          ▼              ▼                                    │
│                    [Stop on      [Continue +                                 │
│                   First Match]   Fallback DoA]                               │
│                                                                              │
└──────────────────────────────────────────────────────────────────────────────┘
```

---

## 2. Main Pipeline Executor

### 2.1 Entry Point: `executePipeline(invoice: Invoice)`

```typescript
// InvoiceProcessor.service.ts

interface PipelineResult {
  success: boolean;
  status: InvoiceStatus;
  executionLog: PhaseExecutionLog[];
  exceptions: Exception[];
  approvalWorkflow: ApprovalStep[] | null;
  processingTimeMs: number;
}

interface PhaseExecutionLog {
  phase: number;
  phaseName: string;
  rulesEvaluated: number;
  rulesMatched: number;
  executionTimeMs: number;
  actions: ActionLog[];
  stoppedProcessing: boolean;
}

async function executePipeline(invoice: Invoice): Promise<PipelineResult> {
  const startTime = Date.now();
  const executionLog: PhaseExecutionLog[] = [];
  const exceptions: Exception[] = [];
  let approvalWorkflow: ApprovalStep[] | null = null;
  
  try {
    // ═══════════════════════════════════════════════════════════════════════
    // STEP 0: FIELD VALIDATION (Pre-Pipeline)
    // ═══════════════════════════════════════════════════════════════════════
    const fieldPolicy = await FieldConfig.find({ 
      isRequired: true,
      $or: [
        { 'entityScope.type': 'global' },
        { 'entityScope.companyCodes': invoice.companyCode }
      ]
    });
    
    const missingFields = validateRequiredFields(invoice, fieldPolicy);
    
    if (missingFields.length > 0) {
      return {
        success: false,
        status: 'data_exception',
        executionLog: [],
        exceptions: [{
          code: 'MISSING_REQUIRED_FIELDS',
          message: `Missing required fields: ${missingFields.join(', ')}`,
          severity: 'error',
          createdAt: new Date()
        }],
        approvalWorkflow: null,
        processingTimeMs: Date.now() - startTime
      };
    }

    // ═══════════════════════════════════════════════════════════════════════
    // PHASE 1: DATA QUALITY RULES
    // Flow: CONTINUE (run all matching rules)
    // ═══════════════════════════════════════════════════════════════════════
    const phase1Result = await executePhase(1, 'validation', invoice, {
      flowBehavior: 'continue'
    });
    executionLog.push(phase1Result.log);
    
    if (phase1Result.hasBlockingAction) {
      return {
        success: false,
        status: 'data_exception',
        executionLog,
        exceptions: phase1Result.exceptions,
        approvalWorkflow: null,
        processingTimeMs: Date.now() - startTime
      };
    }
    exceptions.push(...phase1Result.exceptions);

    // ═══════════════════════════════════════════════════════════════════════
    // PHASE 2: MATCHING
    // Flow: STOP ON FIRST MATCH (matching model determines behavior)
    // ═══════════════════════════════════════════════════════════════════════
    const phase2Result = await executePhase(2, 'matching', invoice, {
      flowBehavior: 'stop_on_match'
    });
    executionLog.push(phase2Result.log);
    
    // Apply matching result to invoice
    if (phase2Result.matchingResult) {
      invoice.matchingStatus = phase2Result.matchingResult.status;
      invoice.matchingScore = phase2Result.matchingResult.score;
      invoice.priceVariance = phase2Result.matchingResult.priceVariance;
      invoice.quantityVariance = phase2Result.matchingResult.quantityVariance;
      
      // Inherit PO data if matched
      if (phase2Result.matchingResult.poData) {
        applyPODataToInvoice(invoice, phase2Result.matchingResult.poData);
      }
    }

    // ═══════════════════════════════════════════════════════════════════════
    // PHASE 3: CODING & ALLOCATION
    // Flow: CONTINUE (run all matching rules, last write wins)
    // ═══════════════════════════════════════════════════════════════════════
    const phase3Result = await executePhase(3, 'coding_allocation', invoice, {
      flowBehavior: 'continue'
    });
    executionLog.push(phase3Result.log);
    
    // Apply coding assignments
    for (const assignment of phase3Result.codingAssignments) {
      applyCodingToInvoice(invoice, assignment);
    }

    // ═══════════════════════════════════════════════════════════════════════
    // PHASE 4: EXCEPTION HANDLING
    // Flow: CONTINUE (collect all exceptions)
    // ═══════════════════════════════════════════════════════════════════════
    const phase4Result = await executePhase(4, 'exception', invoice, {
      flowBehavior: 'continue',
      varianceData: {
        priceVariance: invoice.priceVariance,
        quantityVariance: invoice.quantityVariance
      }
    });
    executionLog.push(phase4Result.log);
    exceptions.push(...phase4Result.exceptions);
    
    // If there are blocking exceptions, route to exception queue
    const hasBlockingExceptions = exceptions.some(e => 
      e.severity === 'error' && !e.resolvedAt
    );
    
    if (hasBlockingExceptions) {
      return {
        success: true,
        status: 'pending_exception',
        executionLog,
        exceptions,
        approvalWorkflow: null,
        processingTimeMs: Date.now() - startTime
      };
    }

    // ═══════════════════════════════════════════════════════════════════════
    // PHASE 5: AUTO-APPROVAL
    // Flow: STOP ON FIRST MATCH (if matched, invoice is approved)
    // ═══════════════════════════════════════════════════════════════════════
    
    // Pre-check: Global daily limit
    const globalSettings = await GlobalSettings.findOne({ tenantId: invoice.tenantId });
    const dailyLimit = globalSettings?.autoApprovalDailyLimit;
    
    if (dailyLimit && invoice.totalAmount > dailyLimit) {
      // Skip auto-approval, proceed to routing
    } else {
      const phase5Result = await executePhase(5, 'auto_approval', invoice, {
        flowBehavior: 'stop_on_match'
      });
      executionLog.push(phase5Result.log);
      
      if (phase5Result.autoApproved) {
        // Invoice is auto-approved!
        return {
          success: true,
          status: 'approved',
          executionLog,
          exceptions,
          approvalWorkflow: [{
            step: 0,
            type: 'auto_approval',
            approverName: 'SYSTEM',
            status: 'approved',
            comment: phase5Result.approvalNote || 'Auto-approved by rule engine',
            decidedAt: new Date()
          }],
          processingTimeMs: Date.now() - startTime
        };
      }
    }

    // ═══════════════════════════════════════════════════════════════════════
    // PHASE 6: APPROVAL ROUTING
    // Flow: CONTINUE (collect all routing steps)
    // Priority: Specific Rule > Global Financial Authority Tiers
    // ═══════════════════════════════════════════════════════════════════════
    const phase6Result = await executePhase(6, 'routing', invoice, {
      flowBehavior: 'continue'
    });
    executionLog.push(phase6Result.log);
    
    if (phase6Result.routingSteps && phase6Result.routingSteps.length > 0) {
      // Specific routing rule matched
      approvalWorkflow = phase6Result.routingSteps;
    } else {
      // FALLBACK: Use Global Financial Authority Tiers
      approvalWorkflow = await determineApproversFromDoA(
        invoice.totalAmount,
        globalSettings.financialAuthorityTiers
      );
    }

    return {
      success: true,
      status: 'pending_approval',
      executionLog,
      exceptions,
      approvalWorkflow,
      processingTimeMs: Date.now() - startTime
    };

  } catch (error) {
    return {
      success: false,
      status: 'processing_error',
      executionLog,
      exceptions: [{
        code: 'PIPELINE_ERROR',
        message: error.message,
        severity: 'error',
        createdAt: new Date()
      }],
      approvalWorkflow: null,
      processingTimeMs: Date.now() - startTime
    };
  }
}
```

---

## 3. Phase Execution Engine

### 3.1 Generic Phase Executor

```typescript
interface PhaseOptions {
  flowBehavior: 'continue' | 'stop_on_match';
  varianceData?: {
    priceVariance: number;
    quantityVariance: number;
  };
}

interface PhaseResult {
  log: PhaseExecutionLog;
  hasBlockingAction: boolean;
  exceptions: Exception[];
  matchingResult?: MatchingResult;
  codingAssignments?: CodingAssignment[];
  autoApproved?: boolean;
  approvalNote?: string;
  routingSteps?: ApprovalStep[];
}

async function executePhase(
  phase: number,
  ruleType: RuleType,
  invoice: Invoice,
  options: PhaseOptions
): Promise<PhaseResult> {
  const startTime = Date.now();
  const actionLogs: ActionLog[] = [];
  const exceptions: Exception[] = [];
  let rulesMatched = 0;
  let stoppedProcessing = false;
  
  // Fetch rules for this phase, sorted by priority (ascending)
  const rules = await BusinessRule.find({
    ruleType,
    isActive: true,
    $or: [
      { 'scope.type': 'global' },
      { 'scope.companyCodes': invoice.companyCode }
    ]
  }).sort({ priority: 1 });

  for (const rule of rules) {
    // Evaluate conditions
    const conditionsMet = evaluateConditions(rule.conditionGroups, invoice);
    
    if (conditionsMet) {
      rulesMatched++;
      
      // Execute actions
      const actionResult = await executeActions(rule, invoice, phase);
      actionLogs.push(...actionResult.logs);
      
      if (actionResult.exceptions) {
        exceptions.push(...actionResult.exceptions);
      }
      
      // Update rule metrics
      await BusinessRule.updateOne(
        { _id: rule._id },
        { 
          $inc: { metricsCount: 1 },
          $set: { lastTriggeredAt: new Date() }
        }
      );
      
      // Check flow control
      if (rule.stopProcessing && options.flowBehavior === 'stop_on_match') {
        stoppedProcessing = true;
        break;
      }
    }
  }

  return {
    log: {
      phase,
      phaseName: PHASE_CONFIG[phase].name,
      rulesEvaluated: rules.length,
      rulesMatched,
      executionTimeMs: Date.now() - startTime,
      actions: actionLogs,
      stoppedProcessing
    },
    hasBlockingAction: actionLogs.some(a => a.type === 'block_processing'),
    exceptions,
    // Additional results based on phase type...
  };
}
```

### 3.2 Condition Evaluator

```typescript
function evaluateConditions(
  group: IConditionGroup,
  invoice: Invoice
): boolean {
  const combinator = group.combinator; // 'AND' or 'OR'
  
  // Evaluate all conditions in this group
  const conditionResults = group.conditions.map(cond => 
    evaluateSingleCondition(cond, invoice)
  );
  
  // Evaluate nested groups recursively
  const groupResults = group.groups.map(nestedGroup =>
    evaluateConditions(nestedGroup, invoice)
  );
  
  const allResults = [...conditionResults, ...groupResults];
  
  if (combinator === 'AND') {
    return allResults.every(r => r === true);
  } else { // OR
    return allResults.some(r => r === true);
  }
}

function evaluateSingleCondition(
  condition: ICondition,
  invoice: Invoice
): boolean {
  const { field, operator, value } = condition;
  
  // Get the field value from invoice (supports nested paths)
  const actualValue = getNestedValue(invoice, field);
  
  switch (operator) {
    case 'equals':
      return String(actualValue) === value;
    
    case 'not_equals':
      return String(actualValue) !== value;
    
    case 'gt':
    case 'greater_than':
      return Number(actualValue) > Number(value);
    
    case 'gte':
      return Number(actualValue) >= Number(value);
    
    case 'lt':
    case 'less_than':
      return Number(actualValue) < Number(value);
    
    case 'lte':
      return Number(actualValue) <= Number(value);
    
    case 'contains':
      return String(actualValue).toLowerCase().includes(value.toLowerCase());
    
    case 'starts_with':
      return String(actualValue).toLowerCase().startsWith(value.toLowerCase());
    
    case 'exists':
      return actualValue !== null && actualValue !== undefined && actualValue !== '';
    
    case 'not_exists':
      return actualValue === null || actualValue === undefined || actualValue === '';
    
    case 'in':
      const allowedValues = value.split(',').map(v => v.trim());
      return allowedValues.includes(String(actualValue));
    
    case 'gt_percent':
      // For variance fields (e.g., priceVariance > 10%)
      return Number(actualValue) > Number(value);
    
    case 'gt_amount':
      return Number(actualValue) > Number(value);
    
    case 'before':
      return new Date(actualValue) < new Date(value);
    
    case 'after':
      return new Date(actualValue) > new Date(value);
    
    default:
      console.warn(`Unknown operator: ${operator}`);
      return false;
  }
}
```

---

## 4. Phase-Specific Handlers (Strategy Pattern)

### 4.1 Phase Handler Interface

```typescript
interface IPhaseHandler {
  phase: number;
  ruleType: RuleType;
  execute(invoice: Invoice, rules: IBusinessRule[]): Promise<PhaseResult>;
}

// Registry of phase handlers
const phaseHandlers: Map<number, IPhaseHandler> = new Map();

// Register a new phase handler
function registerPhaseHandler(handler: IPhaseHandler): void {
  phaseHandlers.set(handler.phase, handler);
}
```

### 4.2 Matching Phase Handler (Phase 2)

```typescript
class MatchingPhaseHandler implements IPhaseHandler {
  phase = 2;
  ruleType = 'matching' as RuleType;

  async execute(invoice: Invoice, rules: IBusinessRule[]): Promise<PhaseResult> {
    for (const rule of rules) {
      if (!evaluateConditions(rule.conditionGroups, invoice)) continue;
      
      const config = rule.matchingConfig;
      if (!config) continue;
      
      let matchResult: MatchingResult;
      
      switch (config.model) {
        case '2_way_match':
          matchResult = await perform2WayMatch(invoice, config);
          break;
        
        case '3_way_match':
          matchResult = await perform3WayMatch(invoice, config);
          break;
        
        case '4_way_match':
          matchResult = await perform4WayMatch(invoice, config);
          break;
        
        case 'contract_compliance':
          matchResult = await performContractMatch(invoice, config);
          break;
      }
      
      // Apply tolerances
      matchResult = applyTolerances(matchResult, config.tolerances);
      
      // Smart Wait for GRN
      if (config.smartWait.enabled && !matchResult.hasGRN) {
        await scheduleGRNPolling(invoice, config.smartWait);
        matchResult.status = 'waiting_for_grn';
      }
      
      return {
        log: { /* ... */ },
        hasBlockingAction: false,
        exceptions: [],
        matchingResult: matchResult
      };
    }
    
    // No matching rule found - use default behavior
    return this.defaultMatchingBehavior(invoice);
  }
}
```

### 4.3 Routing Phase Handler (Phase 6)

```typescript
class RoutingPhaseHandler implements IPhaseHandler {
  phase = 6;
  ruleType = 'routing' as RuleType;

  async execute(invoice: Invoice, rules: IBusinessRule[]): Promise<PhaseResult> {
    const approvalSteps: ApprovalStep[] = [];
    
    for (const rule of rules) {
      if (!evaluateConditions(rule.conditionGroups, invoice)) continue;
      
      // Handle different routing types
      switch (rule.routingType) {
        case 'sequential':
          // Add steps in order
          for (const action of rule.actions) {
            approvalSteps.push({
              step: approvalSteps.length + 1,
              type: 'sequential',
              roleType: action.roleType,
              roleValue: action.roleValue,
              status: 'pending'
            });
          }
          break;
        
        case 'parallel':
          // All steps have same step number
          for (const action of rule.actions) {
            approvalSteps.push({
              step: 1,
              type: 'parallel',
              roleType: action.roleType,
              roleValue: action.roleValue,
              status: 'pending'
            });
          }
          break;
        
        case 'line_split':
          // Split by line item coding
          const lineApprovals = await this.handleLineSplit(
            invoice,
            rule.lineSplitConfig
          );
          approvalSteps.push(...lineApprovals);
          break;
      }
      
      // If rule says to stop, don't evaluate more routing rules
      if (rule.stopProcessing) break;
    }
    
    return {
      log: { /* ... */ },
      hasBlockingAction: false,
      exceptions: [],
      routingSteps: approvalSteps
    };
  }

  private async handleLineSplit(
    invoice: Invoice,
    config: ILineSplitConfig
  ): Promise<ApprovalStep[]> {
    // Group line items by the specified field
    const groups = groupBy(invoice.lineItems, config.groupBy);
    
    const approvals: ApprovalStep[] = [];
    
    for (const [groupValue, lines] of Object.entries(groups)) {
      const approver = await resolveApprover(
        config.routeTo,
        config.routeToValue,
        groupValue,
        lines
      );
      
      if (!approver && config.fallback === 'ap_manager') {
        approver = await resolveRole('ap_manager');
      } else if (!approver && config.fallback === 'auto_reject') {
        // Create rejection for this group
        continue;
      }
      
      approvals.push({
        step: 1,  // Parallel by default
        type: 'line_split',
        groupBy: config.groupBy,
        groupValue,
        lineItemIds: lines.map(l => l.id),
        approver,
        status: 'pending'
      });
    }
    
    // Header charges approval
    if (config.headerChargesApproval === 'largest_line_owner') {
      // Assign to whoever has the largest line amount
    } else if (config.headerChargesApproval === 'separate_approval') {
      // Add separate step for header charges
    }
    
    // Post-action after line approvals
    if (config.postAction === 'header_approver') {
      // Add final header approval step
    }
    
    return approvals;
  }
}
```

---

## 5. Financial Authority Tier Fallback

```typescript
async function determineApproversFromDoA(
  amount: number,
  tiers: IDoaTier[]
): Promise<ApprovalStep[]> {
  // Sort tiers by minAmount ascending
  const sortedTiers = [...tiers].sort((a, b) => a.minAmount - b.minAmount);
  
  // Find applicable tier(s)
  const applicableTiers = sortedTiers.filter(tier => {
    if (tier.maxAmount === null) {
      return amount >= tier.minAmount;
    }
    return amount >= tier.minAmount && amount <= tier.maxAmount;
  });
  
  if (applicableTiers.length === 0) {
    // No tier found - escalate to highest tier
    const highestTier = sortedTiers[sortedTiers.length - 1];
    return [{
      step: 1,
      type: 'doa_fallback',
      tierName: highestTier.tierName,
      roles: highestTier.requiredRoles,
      requireDualSignature: highestTier.requireDualSignature,
      status: 'pending'
    }];
  }
  
  // Use the highest applicable tier
  const tier = applicableTiers[applicableTiers.length - 1];
  
  const steps: ApprovalStep[] = [{
    step: 1,
    type: 'doa',
    tierName: tier.tierName,
    roles: tier.requiredRoles,
    requireDualSignature: tier.requireDualSignature,
    status: 'pending'
  }];
  
  // If dual signature required, add second step
  if (tier.requireDualSignature) {
    steps.push({
      step: 2,
      type: 'doa_dual',
      tierName: tier.tierName,
      roles: tier.requiredRoles,
      status: 'pending',
      note: 'Second signature required'
    });
  }
  
  return steps;
}
```

---

## 6. Key Implementation Notes

### 6.1 Priority Hierarchy for Phase 6 (Routing)

```
┌─────────────────────────────────────────────────────────────────┐
│  APPROVAL ROUTING PRIORITY (Highest to Lowest)                  │
├─────────────────────────────────────────────────────────────────┤
│  1. Specific Phase 6 Rules with stopProcessing=true             │
│     Example: "Project X invoices always go to Mike"             │
│                                                                 │
│  2. Specific Phase 6 Rules with stopProcessing=false            │
│     (Multiple rules can add approvers)                          │
│                                                                 │
│  3. Global Financial Authority Tiers (DoA Fallback)             │
│     Used when NO Phase 6 rules match                            │
└─────────────────────────────────────────────────────────────────┘
```

### 6.2 Status Transitions

```
INGESTION → pending_extraction
    ↓
pending_validation → [Step 0 Passes]
    ↓
pending_matching → [Phase 2]
    ↓
pending_coding → [Phase 3]
    ↓
    ├──→ pending_exception → [Phase 4 creates blocking exception]
    │
    ├──→ approved → [Phase 5 auto-approves]
    │
    └──→ pending_approval → [Phase 6 routes to approvers]
            ↓
        approved → posted → [ERP Export]
```

### 6.3 Audit Trail

Every phase execution should log:
- Timestamp
- Invoice ID
- Rules evaluated
- Rules matched (with rule IDs)
- Actions executed
- Field values at decision time
- User (or "SYSTEM" for automation)
