# Alevate AP v2.0 - React Prototype to Angular Mapping Guide

**Purpose:** Map the existing React prototype components to the target Angular implementation.

---

## 1. Component Mapping Overview

| React Prototype | Angular Target | Component Type | Notes |
|-----------------|----------------|----------------|-------|
| `BusinessRules.tsx` | `RulesListComponent` | Smart | Main grid + phase tabs |
| Rule Editor Dialog | `RuleEditorComponent` | Smart | Wizard-style form |
| Condition Builder | `ConditionBuilderComponent` | Dumb | Recursive condition groups |
| `GlobalSettings.tsx` | `GlobalSettingsComponent` | Smart | Tabbed settings form |
| `FieldSettings.tsx` | `FieldSettingsComponent` | Smart | Header/Line field grids |

---

## 2. Business Rules Page

### 2.1 React Implementation (Current)

**File:** `client/src/pages/BusinessRules.tsx`

**Key State:**
```typescript
// From React prototype
type RuleType = "auto_approval" | "routing" | "coding_allocation" | "exception" | "validation" | "matching";
type ViewMode = "card" | "list";
type RuleCategory = "all" | "validation" | "matching" | "coding" | "exception" | "approval" | "routing";

interface BusinessRule {
  id: string;
  name: string;
  description: string;
  ruleType: RuleType;
  conditionGroups: ConditionGroup;
  actions: Action[];
  isActive: boolean;
  aiGenerated: boolean;
  priority: number;
  routingType?: RoutingType;
  approvalStrategy?: ApprovalStrategy;
  matchingConfig?: MatchingConfig;
  lineSplitConfig?: LineSplitConfig;
  scope?: EntityScope;
  metricsCount?: number;
  lastTriggeredAt?: string;
}
```

### 2.2 Angular Implementation (Target)

**Component Structure:**
```
features/business-rules/
├── rules.routes.ts
├── services/
│   └── rules.service.ts
├── state/
│   └── rules.state.ts          # Signals-based state
├── components/
│   ├── rules-list/
│   │   ├── rules-list.component.ts
│   │   ├── rules-list.component.html
│   │   └── rules-list.component.scss
│   ├── rule-editor/
│   │   ├── rule-editor.component.ts
│   │   └── rule-editor.component.html
│   ├── phase-tabs/
│   │   └── phase-tabs.component.ts
│   ├── rule-table/
│   │   └── rule-table.component.ts
│   ├── rule-card/
│   │   └── rule-card.component.ts
│   ├── condition-builder/
│   │   ├── condition-builder.component.ts
│   │   ├── condition-group.component.ts
│   │   └── condition-row.component.ts
│   ├── action-builder/
│   │   └── action-builder.component.ts
│   ├── matching-config/
│   │   └── matching-config.component.ts
│   ├── line-split-config/
│   │   └── line-split-config.component.ts
│   └── approval-steps/
│       └── approval-steps.component.ts
└── models/
    ├── rule.model.ts
    ├── condition.model.ts
    └── action.model.ts
```

### 2.3 Grid Implementation Options

**Option A: AG Grid (Recommended for Enterprise)**

```typescript
// rules-table.component.ts
import { AgGridAngular } from 'ag-grid-angular';

@Component({
  selector: 'app-rules-table',
  standalone: true,
  imports: [AgGridAngular],
  template: `
    <ag-grid-angular
      class="ag-theme-alpine"
      [rowData]="rules()"
      [columnDefs]="columnDefs"
      [pagination]="true"
      [paginationPageSize]="20"
      [rowSelection]="'multiple'"
      [rowDragManaged]="true"
      [animateRows]="true"
      (rowDragEnd)="onRowDragEnd($event)"
      (selectionChanged)="onSelectionChanged($event)"
    />
  `
})
export class RulesTableComponent {
  @Input() rules = signal<BusinessRule[]>([]);
  @Output() reorder = new EventEmitter<string[]>();
  @Output() selectionChange = new EventEmitter<BusinessRule[]>();
  
  columnDefs: ColDef[] = [
    { rowDrag: true, width: 50 },
    { field: 'priority', headerName: '#', width: 60, sort: 'asc' },
    { field: 'name', headerName: 'Rule Name', flex: 2 },
    { field: 'conditionSummary', headerName: 'Conditions', flex: 3 },
    { 
      field: 'isActive', 
      headerName: 'Status',
      cellRenderer: 'statusToggle',
      width: 100
    },
    { field: 'metricsCount', headerName: 'Processed', width: 100 },
    { 
      field: 'actions',
      headerName: '',
      cellRenderer: 'actionButtons',
      width: 120
    }
  ];
}
```

**Option B: Angular Material Table**

```typescript
// rules-table.component.ts
import { MatTableModule } from '@angular/material/table';
import { MatPaginatorModule } from '@angular/material/paginator';
import { MatSortModule } from '@angular/material/sort';
import { CdkDragDrop, DragDropModule } from '@angular/cdk/drag-drop';

@Component({
  selector: 'app-rules-table',
  standalone: true,
  imports: [MatTableModule, MatPaginatorModule, MatSortModule, DragDropModule],
  template: `
    <table mat-table [dataSource]="dataSource" matSort cdkDropList (cdkDropListDropped)="drop($event)">
      <ng-container matColumnDef="drag">
        <th mat-header-cell *matHeaderCellDef></th>
        <td mat-cell *matCellDef="let row" cdkDrag>
          <mat-icon>drag_handle</mat-icon>
        </td>
      </ng-container>
      
      <ng-container matColumnDef="priority">
        <th mat-header-cell *matHeaderCellDef mat-sort-header>#</th>
        <td mat-cell *matCellDef="let row">{{ row.priority }}</td>
      </ng-container>
      
      <!-- Additional columns... -->
      
      <tr mat-header-row *matHeaderRowDef="displayedColumns"></tr>
      <tr mat-row *matRowDef="let row; columns: displayedColumns;"></tr>
    </table>
    
    <mat-paginator [pageSizeOptions]="[10, 20, 50]" showFirstLastButtons />
  `
})
export class RulesTableComponent {
  displayedColumns = ['drag', 'priority', 'name', 'conditions', 'status', 'processed', 'actions'];
  
  drop(event: CdkDragDrop<BusinessRule[]>) {
    moveItemInArray(this.rules(), event.previousIndex, event.currentIndex);
    this.reorder.emit(this.rules().map(r => r.id));
  }
}
```

### 2.4 Condition Builder (Recursive Component)

**React Pattern (Current):**
```tsx
// From BusinessRules.tsx
interface ConditionGroup {
  id: string;
  combinator: LogicOperator;
  conditions: Condition[];
  groups: ConditionGroup[];  // Recursive!
}
```

**Angular Pattern (Target):**
```typescript
// condition-builder.component.ts
@Component({
  selector: 'app-condition-builder',
  standalone: true,
  imports: [CommonModule, ConditionGroupComponent],
  template: `
    <app-condition-group 
      [group]="conditionGroups()"
      [conditionLibrary]="conditionLibrary"
      [depth]="0"
      (groupChange)="onGroupChange($event)"
    />
  `
})
export class ConditionBuilderComponent {
  @Input() conditionGroups = signal<ConditionGroup>(createEmptyGroup());
  @Input() conditionLibrary: ConditionDef[] = [];
  @Output() conditionsChange = new EventEmitter<ConditionGroup>();
}

// condition-group.component.ts (Recursive)
@Component({
  selector: 'app-condition-group',
  standalone: true,
  imports: [CommonModule, ConditionRowComponent, ConditionGroupComponent], // Self-reference!
  template: `
    <div class="condition-group" [class.nested]="depth() > 0">
      <!-- Combinator toggle -->
      <div class="combinator">
        <button (click)="toggleCombinator()">{{ group().combinator }}</button>
      </div>
      
      <!-- Conditions in this group -->
      @for (condition of group().conditions; track condition.id) {
        <app-condition-row 
          [condition]="condition"
          [library]="conditionLibrary"
          (change)="updateCondition($event)"
          (remove)="removeCondition(condition.id)"
        />
      }
      
      <!-- Nested groups (recursive) -->
      @for (nestedGroup of group().groups; track nestedGroup.id) {
        <app-condition-group
          [group]="nestedGroup"
          [conditionLibrary]="conditionLibrary"
          [depth]="depth() + 1"
          (groupChange)="updateNestedGroup($event)"
        />
      }
      
      <!-- Add buttons -->
      <div class="actions">
        <button (click)="addCondition()">+ Condition</button>
        <button (click)="addGroup()">+ Group</button>
      </div>
    </div>
  `
})
export class ConditionGroupComponent {
  @Input() group = signal<ConditionGroup>(createEmptyGroup());
  @Input() conditionLibrary: ConditionDef[] = [];
  @Input() depth = signal(0);
  @Output() groupChange = new EventEmitter<ConditionGroup>();
}
```

---

## 3. Global Settings Page

### 3.1 React Implementation (Current)

**File:** `client/src/pages/settings/GlobalSettings.tsx`

**Key Sections:**
1. General & AI (autonomy level, confidence threshold)
2. Posting & Tax Controls (fiscal periods, tax defaults)
3. Approval Governance (DoA tiers, self-approval, timeout)
4. Operational KPIs (targets and thresholds)
5. Audit Trail (change history)

### 3.2 Angular Implementation (Target)

```typescript
// global-settings.component.ts
@Component({
  selector: 'app-global-settings',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatTabsModule,
    GeneralAiSettingsComponent,
    PostingControlsComponent,
    ApprovalGovernanceComponent,
    OperationalKpisComponent,
    AuditTrailComponent
  ],
  template: `
    <div class="settings-layout">
      <!-- Sidebar Navigation -->
      <nav class="settings-nav">
        @for (section of sections; track section.id) {
          <button 
            [class.active]="activeSection() === section.id"
            (click)="setActiveSection(section.id)"
          >
            <mat-icon>{{ section.icon }}</mat-icon>
            {{ section.label }}
          </button>
        }
      </nav>
      
      <!-- Content Area -->
      <main class="settings-content">
        @switch (activeSection()) {
          @case ('general') {
            <app-general-ai-settings [settings]="settings()" (save)="onSave($event)" />
          }
          @case ('financial') {
            <app-posting-controls [settings]="settings()" (save)="onSave($event)" />
          }
          @case ('governance') {
            <app-approval-governance [settings]="settings()" (save)="onSave($event)" />
          }
          @case ('kpis') {
            <app-operational-kpis [settings]="settings()" (save)="onSave($event)" />
          }
          @case ('audit') {
            <app-audit-trail />
          }
        }
      </main>
    </div>
  `
})
export class GlobalSettingsComponent {
  settings = signal<GlobalSettings | null>(null);
  activeSection = signal('general');
  
  sections = [
    { id: 'general', label: 'General & AI', icon: 'settings' },
    { id: 'financial', label: 'Posting & Tax Controls', icon: 'attach_money' },
    { id: 'governance', label: 'Approval Governance', icon: 'verified_user' },
    { id: 'kpis', label: 'Operational KPIs', icon: 'trending_up' },
    { id: 'audit', label: 'Audit Trail', icon: 'history' }
  ];
}
```

### 3.3 DoA Tiers Form (Dynamic FormArray)

```typescript
// approval-governance.component.ts
@Component({
  selector: 'app-approval-governance',
  standalone: true,
  imports: [ReactiveFormsModule, MatFormFieldModule, MatInputModule]
})
export class ApprovalGovernanceComponent implements OnInit {
  @Input() settings!: GlobalSettings;
  @Output() save = new EventEmitter<Partial<GlobalSettings>>();
  
  form = inject(FormBuilder).group({
    blockSelfApproval: [true],
    approvalTimeoutDays: [5, [Validators.required, Validators.min(1)]],
    actionOnTimeout: ['escalate'],
    financialAuthorityTiers: this.fb.array([])
  });
  
  get tiersArray() {
    return this.form.get('financialAuthorityTiers') as FormArray;
  }
  
  ngOnInit() {
    // Populate tiers from settings
    this.settings.financialAuthorityTiers.forEach(tier => {
      this.tiersArray.push(this.createTierGroup(tier));
    });
  }
  
  createTierGroup(tier?: DoaTier) {
    return this.fb.group({
      id: [tier?.id || crypto.randomUUID()],
      tierName: [tier?.tierName || '', Validators.required],
      minAmount: [tier?.minAmount || 0, [Validators.required, Validators.min(0)]],
      maxAmount: [tier?.maxAmount],
      requiredRoles: [tier?.requiredRoles || []],
      requireDualSignature: [tier?.requireDualSignature || false]
    });
  }
  
  addTier() {
    this.tiersArray.push(this.createTierGroup());
  }
  
  removeTier(index: number) {
    this.tiersArray.removeAt(index);
  }
}
```

---

## 4. Field Settings Page

### 4.1 React Implementation (Current)

**File:** `client/src/pages/settings/FieldSettings.tsx`

**Key Features:**
- Header fields table (system + custom)
- Line item fields table (system + custom)
- Toggle required/hidden per field
- Add custom field dialog
- Entity scope selector

### 4.2 Angular Implementation (Target)

```typescript
// field-settings.component.ts
@Component({
  selector: 'app-field-settings',
  standalone: true,
  imports: [
    MatTabsModule,
    MatTableModule,
    MatSlideToggleModule,
    MatButtonModule,
    MatIconModule,
    FieldTableComponent,
    AddFieldDialogComponent
  ],
  template: `
    <div class="field-settings">
      <header>
        <h1>Field Settings</h1>
        <mat-form-field>
          <mat-label>Configure for</mat-label>
          <mat-select [(value)]="selectedEntity">
            <mat-option value="global">Global (Default)</mat-option>
            @for (entity of entities; track entity.id) {
              <mat-option [value]="entity.id">{{ entity.name }}</mat-option>
            }
          </mat-select>
        </mat-form-field>
      </header>
      
      <mat-tab-group>
        <mat-tab label="Header Fields">
          <app-field-table 
            [systemFields]="systemHeaderFields()" 
            [customFields]="customHeaderFields()"
            category="header"
            (toggleRequired)="onToggleRequired($event)"
            (toggleHidden)="onToggleHidden($event)"
            (addField)="openAddDialog('header')"
            (deleteField)="onDeleteField($event)"
          />
        </mat-tab>
        <mat-tab label="Line Item Fields">
          <app-field-table 
            [systemFields]="systemLineFields()" 
            [customFields]="customLineFields()"
            category="line"
            (toggleRequired)="onToggleRequired($event)"
            (toggleHidden)="onToggleHidden($event)"
            (addField)="openAddDialog('line')"
            (deleteField)="onDeleteField($event)"
          />
        </mat-tab>
      </mat-tab-group>
    </div>
  `
})
export class FieldSettingsComponent {
  selectedEntity = signal('global');
  systemHeaderFields = signal<FieldConfig[]>([]);
  customHeaderFields = signal<FieldConfig[]>([]);
  systemLineFields = signal<FieldConfig[]>([]);
  customLineFields = signal<FieldConfig[]>([]);
}
```

---

## 5. State Management Pattern

### 5.1 Using Angular Signals (Recommended)

```typescript
// features/business-rules/state/rules.state.ts
import { Injectable, signal, computed } from '@angular/core';

@Injectable({ providedIn: 'root' })
export class RulesState {
  // State signals
  private _rules = signal<BusinessRule[]>([]);
  private _loading = signal(false);
  private _error = signal<string | null>(null);
  private _activePhase = signal<number>(1);
  private _selectedRuleIds = signal<Set<string>>(new Set());
  
  // Computed values
  readonly rules = this._rules.asReadonly();
  readonly loading = this._loading.asReadonly();
  readonly error = this._error.asReadonly();
  readonly activePhase = this._activePhase.asReadonly();
  
  readonly rulesByPhase = computed(() => {
    const phase = this._activePhase();
    return this._rules().filter(r => r.phase === phase);
  });
  
  readonly ruleCountsByPhase = computed(() => {
    const counts: Record<number, number> = {};
    this._rules().forEach(r => {
      counts[r.phase] = (counts[r.phase] || 0) + 1;
    });
    return counts;
  });
  
  readonly selectedRules = computed(() => 
    this._rules().filter(r => this._selectedRuleIds().has(r.id))
  );
  
  // Actions
  setRules(rules: BusinessRule[]) {
    this._rules.set(rules);
  }
  
  setActivePhase(phase: number) {
    this._activePhase.set(phase);
    this._selectedRuleIds.set(new Set()); // Clear selection on phase change
  }
  
  toggleRuleSelection(id: string) {
    const current = new Set(this._selectedRuleIds());
    if (current.has(id)) {
      current.delete(id);
    } else {
      current.add(id);
    }
    this._selectedRuleIds.set(current);
  }
  
  updateRulePriorities(orderedIds: string[]) {
    const rules = [...this._rules()];
    orderedIds.forEach((id, index) => {
      const rule = rules.find(r => r.id === id);
      if (rule) rule.priority = index + 1;
    });
    this._rules.set(rules);
  }
}
```

---

## 6. Key Differences: React vs Angular

| Aspect | React Prototype | Angular Target |
|--------|-----------------|----------------|
| State | useState, useReducer | Signals, computed |
| Forms | react-hook-form | Reactive Forms |
| Routing | wouter | Angular Router |
| HTTP | fetch / @tanstack/query | HttpClient / RxJS |
| Components | Functions | Classes with decorators |
| Styling | Tailwind inline | SCSS modules or Tailwind |
| DnD | @dnd-kit | CDK DragDrop |
| Dialogs | Radix Dialog | MatDialog |
| Tables | Custom / Radix | AG Grid or MatTable |

---

## 7. Migration Checklist

- [ ] Create Angular module/component structure
- [ ] Define TypeScript interfaces matching React types
- [ ] Implement RulesState with Signals
- [ ] Build RulesService for API calls
- [ ] Create ConditionBuilder as recursive component
- [ ] Implement drag-and-drop reordering
- [ ] Build rule editor form with validation
- [ ] Create GlobalSettings multi-section form
- [ ] Implement FieldSettings with entity scoping
- [ ] Add loading/error states
- [ ] Write component unit tests
- [ ] Write E2E tests for critical flows
