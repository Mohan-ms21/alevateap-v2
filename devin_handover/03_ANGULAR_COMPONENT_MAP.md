# Alevate AP v2.0 - Angular Component Architecture

**Angular Version:** 17+  
**Component Style:** Standalone Components  
**State Management:** Signals (preferred) or NgRx  

---

## 1. Project Structure

```
apps/web/src/
├── app/
│   ├── core/                           # Core module (singleton services)
│   │   ├── guards/
│   │   │   ├── auth.guard.ts
│   │   │   └── role.guard.ts
│   │   ├── interceptors/
│   │   │   ├── auth.interceptor.ts
│   │   │   └── error.interceptor.ts
│   │   ├── services/
│   │   │   ├── auth.service.ts
│   │   │   ├── api.service.ts
│   │   │   └── toast.service.ts
│   │   └── core.module.ts
│   │
│   ├── shared/                         # Shared module (reusable)
│   │   ├── components/
│   │   │   ├── data-table/
│   │   │   ├── kpi-card/
│   │   │   ├── scope-selector/
│   │   │   ├── search-input/
│   │   │   ├── status-badge/
│   │   │   ├── confirmation-dialog/
│   │   │   └── empty-state/
│   │   ├── pipes/
│   │   │   ├── currency.pipe.ts
│   │   │   ├── relative-time.pipe.ts
│   │   │   └── truncate.pipe.ts
│   │   ├── directives/
│   │   │   ├── tooltip.directive.ts
│   │   │   └── click-outside.directive.ts
│   │   └── shared.module.ts
│   │
│   ├── layout/                         # Layout components
│   │   ├── main-layout/
│   │   │   ├── main-layout.component.ts
│   │   │   ├── main-layout.component.html
│   │   │   └── main-layout.component.scss
│   │   ├── sidebar/
│   │   │   ├── sidebar.component.ts
│   │   │   └── sidebar-item.component.ts
│   │   ├── header/
│   │   │   ├── header.component.ts
│   │   │   └── user-menu.component.ts
│   │   └── layout.module.ts
│   │
│   ├── features/                       # Feature modules
│   │   ├── dashboard/
│   │   ├── invoices/
│   │   ├── suppliers/
│   │   ├── business-rules/
│   │   ├── settings/
│   │   └── audit/
│   │
│   ├── app.component.ts
│   ├── app.config.ts
│   └── app.routes.ts
│
├── assets/
├── environments/
└── styles/
    ├── _variables.scss
    ├── _mixins.scss
    └── styles.scss
```

---

## 2. Route Configuration

```typescript
// app.routes.ts
import { Routes } from '@angular/router';
import { authGuard } from './core/guards/auth.guard';
import { roleGuard } from './core/guards/role.guard';

export const routes: Routes = [
  {
    path: '',
    redirectTo: 'dashboard',
    pathMatch: 'full'
  },
  {
    path: '',
    canActivate: [authGuard],
    children: [
      {
        path: 'dashboard',
        loadComponent: () => import('./features/dashboard/dashboard.component')
          .then(m => m.DashboardComponent)
      },
      {
        path: 'invoices',
        loadChildren: () => import('./features/invoices/invoices.routes')
          .then(m => m.INVOICES_ROUTES)
      },
      {
        path: 'suppliers',
        loadChildren: () => import('./features/suppliers/suppliers.routes')
          .then(m => m.SUPPLIERS_ROUTES)
      },
      {
        path: 'rules',
        loadChildren: () => import('./features/business-rules/rules.routes')
          .then(m => m.RULES_ROUTES),
        canActivate: [roleGuard],
        data: { roles: ['ap_manager', 'admin'] }
      },
      {
        path: 'settings',
        loadChildren: () => import('./features/settings/settings.routes')
          .then(m => m.SETTINGS_ROUTES),
        canActivate: [roleGuard],
        data: { roles: ['ap_manager', 'admin'] }
      },
      {
        path: 'audit',
        loadComponent: () => import('./features/audit/audit-log.component')
          .then(m => m.AuditLogComponent),
        canActivate: [roleGuard],
        data: { roles: ['admin'] }
      }
    ]
  },
  {
    path: 'login',
    loadComponent: () => import('./features/auth/login.component')
      .then(m => m.LoginComponent)
  },
  {
    path: '**',
    loadComponent: () => import('./shared/components/not-found/not-found.component')
      .then(m => m.NotFoundComponent)
  }
];
```

---

## 3. Page-to-Route Mapping

| Prototype Page | Angular Route | Feature Module | Component |
|----------------|---------------|----------------|-----------|
| Dashboard | `/dashboard` | dashboard | DashboardComponent |
| Invoice Queue | `/invoices` | invoices | InvoiceListComponent |
| Invoice Details | `/invoices/:id` | invoices | InvoiceDetailComponent |
| Suppliers List | `/suppliers` | suppliers | SupplierListComponent |
| Supplier Details | `/suppliers/:id` | suppliers | SupplierDetailComponent |
| Business Rules | `/rules` | business-rules | RulesListComponent |
| Rule Editor | `/rules/:id/edit` | business-rules | RuleEditorComponent |
| Global Settings | `/settings/global` | settings | GlobalSettingsComponent |
| ERP Integration | `/settings/erp-integration` | settings | ErpIntegrationComponent |
| User Management | `/settings/users` | settings | UserManagementComponent |
| Audit Log | `/audit` | audit | AuditLogComponent |

---

## 4. Component Classification

### 4.1 Smart Components (Container Components)

Smart components handle business logic, API calls, and state management.

| Component | Location | Responsibilities |
|-----------|----------|------------------|
| DashboardComponent | features/dashboard/ | Fetch metrics, aggregate KPIs |
| InvoiceListComponent | features/invoices/ | List invoices, filtering, pagination |
| InvoiceDetailComponent | features/invoices/ | Invoice CRUD, approval actions |
| SupplierListComponent | features/suppliers/ | List suppliers, bulk actions |
| SupplierDetailComponent | features/suppliers/ | Supplier details, portal management |
| RulesListComponent | features/business-rules/ | List rules, drag-drop reorder |
| RuleEditorComponent | features/business-rules/ | Rule CRUD, condition builder |
| GlobalSettingsComponent | features/settings/ | Settings form, save to API |

### 4.2 Dumb Components (Presentation Components)

Dumb components receive data via @Input() and emit events via @Output().

| Component | Location | Props (Inputs) | Events (Outputs) |
|-----------|----------|----------------|------------------|
| KpiCardComponent | shared/components/kpi-card/ | title, value, trend, icon, color | click |
| DataTableComponent | shared/components/data-table/ | columns, data, loading, sortable | sort, rowClick, selectionChange |
| ScopeSelectorComponent | shared/components/scope-selector/ | entities, selectedCodes | selectionChange |
| SearchInputComponent | shared/components/search-input/ | placeholder, value, debounceMs | search |
| StatusBadgeComponent | shared/components/status-badge/ | status, variant | - |
| ConfirmationDialogComponent | shared/components/confirmation-dialog/ | title, message, confirmText | confirm, cancel |
| EmptyStateComponent | shared/components/empty-state/ | title, message, icon, actionText | action |
| PaginationComponent | shared/components/pagination/ | total, pageSize, currentPage | pageChange |
| BusinessRuleCardComponent | features/business-rules/ | rule, showDragHandle | toggle, edit, delete |
| ConditionBuilderComponent | features/business-rules/ | conditionGroups | conditionsChange |
| ApprovalStepComponent | features/business-rules/ | steps | stepsChange |

---

## 5. Feature Module Details

### 5.1 Suppliers Feature

```
features/suppliers/
├── suppliers.routes.ts
├── services/
│   └── suppliers.service.ts
├── components/
│   ├── supplier-list/
│   │   ├── supplier-list.component.ts      # Smart
│   │   ├── supplier-list.component.html
│   │   └── supplier-list.component.scss
│   ├── supplier-detail/
│   │   ├── supplier-detail.component.ts    # Smart
│   │   └── supplier-detail.component.html
│   ├── supplier-table/
│   │   └── supplier-table.component.ts     # Dumb
│   ├── supplier-filters/
│   │   └── supplier-filters.component.ts   # Dumb
│   ├── supplier-kpis/
│   │   └── supplier-kpis.component.ts      # Dumb
│   ├── portal-invite-dialog/
│   │   └── portal-invite-dialog.component.ts
│   └── bulk-action-bar/
│       └── bulk-action-bar.component.ts    # Dumb
└── models/
    └── supplier.model.ts
```

### 5.2 Business Rules Feature

```
features/business-rules/
├── rules.routes.ts
├── services/
│   └── rules.service.ts
├── components/
│   ├── rules-list/
│   │   ├── rules-list.component.ts         # Smart
│   │   ├── rules-list.component.html
│   │   └── rules-list.component.scss
│   ├── rule-editor/
│   │   ├── rule-editor.component.ts        # Smart
│   │   └── rule-editor.component.html
│   ├── rule-card/
│   │   └── rule-card.component.ts          # Dumb
│   ├── rule-table-row/
│   │   └── rule-table-row.component.ts     # Dumb
│   ├── condition-builder/
│   │   ├── condition-builder.component.ts  # Dumb
│   │   ├── condition-group.component.ts    # Dumb
│   │   └── condition-row.component.ts      # Dumb
│   ├── action-builder/
│   │   └── action-builder.component.ts     # Dumb
│   ├── approval-steps/
│   │   └── approval-steps.component.ts     # Dumb
│   ├── matching-config/
│   │   └── matching-config.component.ts    # Dumb
│   ├── line-split-config/
│   │   └── line-split-config.component.ts  # Dumb
│   ├── phase-tabs/
│   │   └── phase-tabs.component.ts         # Dumb
│   └── rule-test-dialog/
│       └── rule-test-dialog.component.ts
├── models/
│   ├── rule.model.ts
│   ├── condition.model.ts
│   └── action.model.ts
└── constants/
    ├── rule-types.ts
    ├── condition-library.ts
    └── action-options.ts
```

### 5.3 Settings Feature

```
features/settings/
├── settings.routes.ts
├── services/
│   └── settings.service.ts
├── components/
│   ├── global-settings/
│   │   ├── global-settings.component.ts    # Smart
│   │   └── global-settings.component.html
│   ├── settings-tabs/
│   │   └── settings-tabs.component.ts      # Dumb
│   ├── company-profile/
│   │   └── company-profile.component.ts    # Dumb
│   ├── financial-policy/
│   │   └── financial-policy.component.ts   # Dumb
│   ├── doa-tiers/
│   │   └── doa-tiers.component.ts          # Dumb
│   ├── operational-kpis/
│   │   └── operational-kpis.component.ts   # Dumb
│   ├── erp-integration/
│   │   └── erp-integration.component.ts    # Smart
│   └── user-management/
│       └── user-management.component.ts    # Smart
└── models/
    └── settings.model.ts
```

---

## 6. Shared Components Specifications

### 6.1 KpiCardComponent

```typescript
@Component({
  selector: 'app-kpi-card',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="kpi-card" [class.clickable]="clickable" (click)="handleClick()">
      <div class="kpi-header">
        <span class="kpi-title">{{ title }}</span>
        <ng-content select="[icon]"></ng-content>
      </div>
      <div class="kpi-value">{{ value | number }}</div>
      <div class="kpi-context" *ngIf="contextLine">
        {{ contextLine }}
      </div>
    </div>
  `
})
export class KpiCardComponent {
  @Input() title!: string;
  @Input() value!: number | string;
  @Input() contextLine?: string;
  @Input() clickable = false;
  @Output() cardClick = new EventEmitter<void>();
  
  handleClick() {
    if (this.clickable) {
      this.cardClick.emit();
    }
  }
}
```

### 6.2 ScopeSelectorComponent

```typescript
@Component({
  selector: 'app-scope-selector',
  standalone: true
})
export class ScopeSelectorComponent {
  @Input() entities: CompanyEntity[] = [];
  @Input() selectedCodes: string[] = [];
  @Input() allowMultiple = true;
  @Output() selectionChange = new EventEmitter<string[]>();
  
  isGlobal = computed(() => this.selectedCodes.length === 0);
  
  toggleEntity(code: string) {
    const current = [...this.selectedCodes];
    const index = current.indexOf(code);
    if (index >= 0) {
      current.splice(index, 1);
    } else {
      if (this.allowMultiple) {
        current.push(code);
      } else {
        current.length = 0;
        current.push(code);
      }
    }
    this.selectionChange.emit(current);
  }
  
  clearSelection() {
    this.selectionChange.emit([]);
  }
}
```

### 6.3 ConditionBuilderComponent

```typescript
@Component({
  selector: 'app-condition-builder',
  standalone: true
})
export class ConditionBuilderComponent {
  @Input() conditionGroups!: ConditionGroup;
  @Input() conditionLibrary: ConditionDef[] = [];
  @Output() conditionsChange = new EventEmitter<ConditionGroup>();
  
  addCondition(groupId: string) { ... }
  removeCondition(groupId: string, conditionId: string) { ... }
  updateCondition(groupId: string, conditionId: string, update: Partial<Condition>) { ... }
  addGroup(parentGroupId: string) { ... }
  removeGroup(groupId: string) { ... }
  toggleCombinator(groupId: string) { ... }
}
```

---

## 7. State Management with Signals

```typescript
// features/suppliers/state/suppliers.state.ts
import { Injectable, signal, computed } from '@angular/core';

@Injectable({ providedIn: 'root' })
export class SuppliersState {
  // Signals for reactive state
  private _suppliers = signal<Supplier[]>([]);
  private _loading = signal(false);
  private _error = signal<string | null>(null);
  private _selectedIds = signal<Set<string>>(new Set());
  private _filters = signal<SupplierFilters>({});
  private _pagination = signal({ page: 1, limit: 20, total: 0 });
  
  // Computed values
  readonly suppliers = this._suppliers.asReadonly();
  readonly loading = this._loading.asReadonly();
  readonly selectedSuppliers = computed(() => 
    this._suppliers().filter(s => this._selectedIds().has(s._id))
  );
  readonly hasSelection = computed(() => this._selectedIds().size > 0);
  readonly selectionCount = computed(() => this._selectedIds().size);
  
  // Actions
  setSuppliers(suppliers: Supplier[]) {
    this._suppliers.set(suppliers);
  }
  
  toggleSelection(id: string) {
    const current = new Set(this._selectedIds());
    if (current.has(id)) {
      current.delete(id);
    } else {
      current.add(id);
    }
    this._selectedIds.set(current);
  }
  
  clearSelection() {
    this._selectedIds.set(new Set());
  }
}
```

---

## 8. Design System Integration

Use **Angular Material** or **Tailwind CSS** with custom component library.

### Option A: Angular Material

```typescript
// app.config.ts
import { provideAnimationsAsync } from '@angular/platform-browser/animations/async';
import { MAT_FORM_FIELD_DEFAULT_OPTIONS } from '@angular/material/form-field';

export const appConfig: ApplicationConfig = {
  providers: [
    provideAnimationsAsync(),
    {
      provide: MAT_FORM_FIELD_DEFAULT_OPTIONS,
      useValue: { appearance: 'outline' }
    }
  ]
};
```

### Option B: Tailwind CSS

```javascript
// tailwind.config.js
module.exports = {
  content: ['./apps/web/src/**/*.{html,ts}'],
  theme: {
    extend: {
      colors: {
        primary: {
          DEFAULT: '#ff0d5e',
          50: '#fff0f5',
          // ... other shades
        }
      }
    }
  }
};
```
