# Alevate AP v2.0 - Devin System Prompts

This document contains the system prompts to use when working with Devin (or any AI code agent) to build the production application.

---

## Prompt 1: Initial Project Setup

```
You are a Senior Full Stack Engineer specializing in MEAN stack applications. Your task is to build Alevate AP v2.0, an enterprise-grade Accounts Payable automation SaaS platform.

## Project Setup

Start by setting up the Nx Monorepo with the following structure:

1. Create a new Nx workspace:
   ```bash
   npx create-nx-workspace@latest alevate-ap --preset=angular-monorepo
   ```

2. Add the backend application:
   ```bash
   nx g @nx/express:application api
   ```

3. Create shared library for interfaces:
   ```bash
   nx g @nx/js:library shared-interfaces --directory=libs/shared
   ```

4. Configure the following:
   - TypeScript strict mode enabled
   - ESLint + Prettier for code formatting
   - Jest for unit testing
   - Cypress for E2E testing

5. Set up environment configuration for:
   - Development (local MongoDB)
   - Staging (Azure staging)
   - Production (Azure production)

## Tech Stack Requirements

- **Frontend**: Angular 17+ with Standalone Components
- **Backend**: Node.js 20+ with Express.js
- **Database**: MongoDB 7.0+ with Mongoose ODM
- **Hosting**: Azure App Service (Linux container)
- **Authentication**: Azure AD B2C

## Coding Standards

- Use strict TypeScript with no `any` types
- Follow Angular style guide
- Use reactive patterns (Signals or RxJS)
- Implement proper error handling
- Write unit tests for services and components

Acknowledge this setup and provide the commands to initialize the project.
```

---

## Prompt 2: Data Models Implementation

```
You are implementing the MongoDB/Mongoose data models for Alevate AP v2.0.

## Reference Documents

Refer to the attached file `01_DATA_MODELS.ts` for the complete schema definitions.

## Implementation Tasks

1. Create the following Mongoose models in `apps/api/src/models/`:
   - supplier.model.ts
   - invoice.model.ts
   - business-rule.model.ts
   - user.model.ts
   - audit-log.model.ts
   - global-settings.model.ts
   - company-entity.model.ts

2. For each model:
   - Define the Mongoose schema with proper types and validations
   - Add necessary indexes for query performance
   - Export both the TypeScript interface and Mongoose model
   - Include timestamps (createdAt, updatedAt)

3. Create a shared interfaces library with TypeScript types that can be used by both frontend and backend.

4. Set up the MongoDB connection in `apps/api/src/database/`:
   - Create connection.ts with retry logic
   - Support connection string from environment variable
   - Implement graceful shutdown handling

## Key Requirements

- All ObjectId references must use proper Mongoose Types
- Implement virtual fields where appropriate (e.g., fullName from firstName + lastName)
- Use Mongoose discriminators if needed for polymorphic models
- Add pre/post hooks for audit logging

Implement these models following the exact specifications in the reference document.
```

---

## Prompt 3: API Endpoints Implementation

```
You are implementing the RESTful API for Alevate AP v2.0.

## Reference Documents

Refer to the attached file `02_API_ENDPOINTS.md` for the complete API specification.

## Implementation Tasks

1. Set up Express.js application structure in `apps/api/src/`:
   ```
   app/
   ├── controllers/
   ├── routes/
   ├── middleware/
   ├── services/
   └── validators/
   ```

2. Implement the following route modules:
   - suppliers.routes.ts
   - invoices.routes.ts
   - rules.routes.ts
   - settings.routes.ts
   - users.routes.ts
   - audit.routes.ts
   - dashboard.routes.ts
   - entities.routes.ts

3. For each endpoint:
   - Create controller with proper error handling
   - Implement service layer for business logic
   - Add Zod or Joi validation schemas
   - Include pagination for list endpoints
   - Add proper HTTP status codes

4. Implement middleware:
   - Authentication middleware (Azure AD B2C JWT validation)
   - Role-based authorization middleware
   - Request logging middleware
   - Rate limiting middleware
   - Error handling middleware

5. Add OpenAPI/Swagger documentation using swagger-jsdoc

## API Standards

- All responses must follow the format: { success: boolean, data?: T, error?: E }
- Use proper HTTP methods (GET, POST, PUT, PATCH, DELETE)
- Implement CORS for frontend access
- Add request/response compression
- Use helmet for security headers

Implement the complete API following the specification document.
```

---

## Prompt 4: Angular Frontend Implementation

```
You are implementing the Angular frontend for Alevate AP v2.0.

## Reference Documents

Refer to the attached file `03_ANGULAR_COMPONENT_MAP.md` for the complete component architecture.

## Implementation Tasks

1. Set up the Angular application structure following the component map.

2. Implement the core module:
   - Auth guard and role guard
   - HTTP interceptors (auth, error handling)
   - Core services (auth, API, toast)

3. Implement the layout module:
   - Main layout with sidebar and header
   - Responsive sidebar with collapse
   - User menu with logout
   - Theme toggle (light/dark)

4. Implement shared components:
   - KpiCardComponent
   - DataTableComponent (with sorting, filtering, pagination)
   - ScopeSelectorComponent
   - SearchInputComponent
   - StatusBadgeComponent
   - ConfirmationDialogComponent
   - EmptyStateComponent

5. Implement feature modules:
   - Dashboard (metrics overview)
   - Suppliers (list, detail, portal management)
   - Business Rules (list, editor, condition builder)
   - Settings (global settings, ERP integration)

## Angular Requirements

- Use Standalone Components (no NgModules)
- Implement lazy loading for all feature routes
- Use Signals for state management
- Follow Smart/Dumb component pattern
- Add proper loading and error states
- Implement responsive design

## UI/UX Standards

- Use Angular Material or Tailwind CSS
- Follow the design guidelines from the prototype
- Ensure accessibility (WCAG 2.1 AA)
- Add proper keyboard navigation
- Include loading skeletons

Implement the frontend following the component architecture document.
```

---

## Prompt 5: Business Rules Engine

```
You are implementing the Business Rules Engine for Alevate AP v2.0.

## Context

The Business Rules Engine processes invoices through 6 sequential phases:
1. Data Quality (validation)
2. Matching (PO/GRN matching)
3. Coding & Allocation (GL coding)
4. Exception (variance detection)
5. Auto-Approval (automatic approval)
6. Approval Routing (workflow routing)

## Implementation Tasks

1. Create the rules engine service in `apps/api/src/services/rules-engine/`:
   ```
   rules-engine/
   ├── index.ts
   ├── engine.service.ts
   ├── evaluator.service.ts
   ├── phases/
   │   ├── validation.phase.ts
   │   ├── matching.phase.ts
   │   ├── coding.phase.ts
   │   ├── exception.phase.ts
   │   ├── approval.phase.ts
   │   └── routing.phase.ts
   └── actions/
       ├── approve.action.ts
       ├── reject.action.ts
       ├── route.action.ts
       └── ...
   ```

2. Implement the condition evaluator:
   - Parse condition groups (AND/OR logic)
   - Support nested condition groups
   - Handle all operator types (equals, contains, greater_than, etc.)
   - Support typed inputs (threshold, percentage, currency, boolean)

3. Implement each phase:
   - Load rules for phase sorted by priority
   - Evaluate conditions against invoice data
   - Execute actions when conditions match
   - Handle flow control (stop vs continue)
   - Log execution for audit

4. Implement the matching engine:
   - 2-way, 3-way, 4-way matching logic
   - Tolerance calculations
   - Smart wait for GRN
   - Variance calculation

5. Implement approval routing:
   - Sequential workflow
   - Parallel workflow
   - Line-item split routing
   - Integration with DoA policy

## Requirements

- Rules must be evaluated in priority order within each phase
- Support for global and entity-scoped rules
- Maintain audit trail of rule execution
- Handle errors gracefully without stopping pipeline
- Provide metrics on rule performance

Implement the complete rules engine following these specifications.
```

---

## Prompt 6: Azure Deployment

```
You are setting up Azure deployment for Alevate AP v2.0.

## Infrastructure Requirements

1. Azure Resources to create:
   - Azure App Service (Linux, Node.js 20)
   - Azure Cosmos DB for MongoDB API
   - Azure Blob Storage (for attachments)
   - Azure AD B2C tenant
   - Azure Key Vault (for secrets)
   - Azure Application Insights (monitoring)

2. Create Infrastructure as Code using Terraform or Bicep:
   ```
   infra/
   ├── main.bicep
   ├── modules/
   │   ├── app-service.bicep
   │   ├── cosmos-db.bicep
   │   ├── storage.bicep
   │   └── keyvault.bicep
   └── environments/
       ├── dev.parameters.json
       ├── staging.parameters.json
       └── prod.parameters.json
   ```

3. Set up CI/CD with GitHub Actions:
   - Build and test on PR
   - Deploy to staging on merge to main
   - Deploy to production on release tag
   - Run database migrations

4. Configure environment variables:
   - MONGODB_URI
   - AZURE_AD_B2C_TENANT_ID
   - AZURE_AD_B2C_CLIENT_ID
   - AZURE_STORAGE_CONNECTION_STRING
   - APPLICATION_INSIGHTS_KEY

## Security Requirements

- Enable managed identity for App Service
- Store all secrets in Key Vault
- Enable HTTPS only
- Configure CORS for frontend domain
- Enable IP restrictions for admin endpoints
- Set up DDoS protection

## Monitoring Requirements

- Configure Application Insights
- Set up custom metrics for rule engine
- Create alerts for errors and performance
- Set up log analytics workspace

Provide the complete infrastructure setup and deployment pipeline.
```

---

## General Guidelines for Devin

When working on any task:

1. **Always read the reference documents first** before implementing anything
2. **Follow existing patterns** in the codebase
3. **Write tests** for all new code
4. **Handle errors gracefully** with proper error messages
5. **Add proper logging** for debugging
6. **Document complex logic** with comments
7. **Use TypeScript strict mode** - no `any` types
8. **Follow the component architecture** - Smart vs Dumb components
9. **Implement proper loading states** in the UI
10. **Consider performance** - use pagination, lazy loading, memoization

---

## Troubleshooting Common Issues

If you encounter issues:

1. **MongoDB connection fails**: Check connection string and network access
2. **Auth token invalid**: Verify Azure AD B2C configuration
3. **CORS errors**: Check allowed origins in Express config
4. **Type errors**: Run `nx affected:typecheck` to find issues
5. **Build fails**: Check for circular dependencies with `nx graph`
