# Alevate AP Design Guidelines

## Design Approach

**Selected System**: Carbon Design System (IBM) with Linear-inspired modern enterprise aesthetics

**Justification**: Alevate AP is a data-intensive enterprise productivity tool requiring exceptional information density management, complex workflow visualization, and dashboard-heavy interfaces. Carbon Design excels at structured data presentation, enterprise-grade tables, and sophisticated form handling—perfect for invoice processing workflows.

**Key Design Principles**:
1. Information clarity over visual flourish
2. Efficient workflows with minimal cognitive load
3. AI transparency through clear visual hierarchies
4. Enterprise-grade data density management

---

## Typography

**Primary Font**: IBM Plex Sans (via Google Fonts CDN)
**Monospace Font**: IBM Plex Mono (for invoice numbers, amounts, codes)

**Hierarchy**:
- Page Headers: 32px (text-3xl), Semi-Bold (font-semibold)
- Section Headers: 24px (text-2xl), Semi-Bold
- Card/Panel Headers: 18px (text-lg), Medium (font-medium)
- Body Text: 14px (text-sm), Regular
- Table Headers: 12px (text-xs), Medium, Uppercase tracking
- Metadata/Labels: 12px (text-xs), Regular
- Invoice Amounts: 16px (text-base), Mono, Medium
- Critical Values: 14px (text-sm), Mono, Semi-Bold

---

## Layout System

**Spacing Primitives**: Use Tailwind units of **2, 4, 6, 8, 12, 16** exclusively
- Micro spacing (within components): p-2, gap-2
- Standard component padding: p-4, p-6
- Section spacing: p-8, py-12
- Page margins: p-12, p-16
- Vertical rhythm between sections: space-y-8, space-y-12

**Grid System**:
- Main Dashboard: 12-column grid with 24px gutters (gap-6)
- Data Tables: Full-width with internal column management
- Forms: 2-column layout (lg:grid-cols-2) for efficiency
- Card Grids: 3-column for metrics (lg:grid-cols-3), 2-column for larger cards

**Container Strategy**:
- App Shell: Full-width with max-w-screen-2xl centered
- Content Areas: max-w-7xl for primary content
- Form Containers: max-w-4xl for optimal readability
- Modal Dialogs: max-w-2xl for standard, max-w-4xl for complex forms

---

## Component Library

### Navigation & Shell

**Top Navigation Bar** (h-16):
- Logo (left, 120px width)
- Global search bar (center, max-w-md)
- AI Agent toggle switch with status indicator
- User profile dropdown (right)
- Notification bell with badge counter

**Left Sidebar** (w-64, collapsible to w-16):
- Primary navigation items with icons (Heroicons)
- Active state: subtle left border (border-l-4) + background
- Grouped sections: Dashboard, Invoices, Approvals, Analytics, Settings, Self-Service
- Collapse toggle at bottom

**Breadcrumb Navigation**:
- Below top nav: text-xs, with chevron separators
- Clickable hierarchy showing current location

### Data Display Components

**Invoice Table** (Primary Component):
- Sticky header row with sortable columns
- Row height: h-12 for scanability
- Alternating row treatment for readability
- Inline actions menu (3-dot) on hover
- Status badges in dedicated column
- Expandable rows for line-item details
- Bulk selection checkboxes (left column)
- Column configurations: Invoice #, Vendor, Date, Amount, Status, Exception Type, Assignee, Actions

**Dashboard Cards**:
- Metric Cards: p-6, rounded-lg, with icon, value (text-3xl, font-bold), label, and trend indicator
- Chart Cards: p-6, h-80, with header and full-width chart area
- Action Cards: p-4, with icon, title, description, and CTA button

**Status Badges**:
- Small: px-2 py-1, text-xs, rounded-full
- States: Pending, Matched, Exception, Approved, Posted, Paid, Rejected
- Icons integrated for quick scanning

**AI Insight Panels**:
- Border with accent treatment (border-l-4)
- Icon indicator for AI-generated content
- Confidence score visualization
- Explainability expandable section
- Human-in-the-loop action buttons

### Forms & Input Components

**Form Layout**:
- Label above input: text-sm, font-medium, mb-2
- Input fields: h-10, px-4, rounded-md, border
- Helper text below: text-xs, mt-1
- Error states with inline validation messages

**Input Types**:
- Text fields: Standard height h-10
- Textareas: min-h-24, resizable
- Dropdowns: Custom styled with chevron icon
- Multi-select: Tag-based with removal X
- Date pickers: Calendar overlay
- File upload: Drag-and-drop zone with preview thumbnails
- Amount inputs: Right-aligned, monospace font

**Chatbot Interface** (Self-Service Onboarding):
- Fixed bottom-right: w-96, h-[600px]
- Minimized state: 64px circle with icon
- Message bubbles: User (right, p-3, max-w-xs), AI (left, p-3, max-w-sm)
- Input field: sticky bottom, h-12, with send button
- Typing indicator animation
- Suggested actions as clickable chips

### Modals & Overlays

**Modal Dialog**:
- Overlay: backdrop blur effect
- Container: rounded-lg, shadow-2xl, max-h-[90vh], overflow-y-auto
- Header: px-6 py-4, border-b
- Content: px-6 py-6
- Footer: px-6 py-4, border-t, flex justify-end gap-4

**Slide-over Panel** (Invoice Details):
- Right-side: w-[600px], full height
- Sections: Invoice header, Line items table, History timeline, Actions
- Close button: top-right

**Toast Notifications**:
- Fixed top-right: w-96
- Stack with gap-2
- Auto-dismiss after 5s with progress bar
- Types: Success, Error, Warning, Info

### Buttons & Actions

**Button Sizes**:
- Primary: h-10, px-6, text-sm, rounded-md
- Secondary: h-10, px-6, text-sm, rounded-md, border
- Small: h-8, px-4, text-xs
- Icon-only: h-10 w-10, rounded-md

**Button Groups**:
- Segmented controls for view switching (List/Grid)
- Split buttons for primary action + dropdown

**Icon Library**: Heroicons (via CDN)
- 20px for buttons and inline elements
- 24px for navigation and headers
- 16px for small contexts

### Data Visualization

**Chart Types**:
- Line charts: Invoice volume trends
- Bar charts: Exception types distribution
- Donut charts: Approval status breakdown
- Heatmaps: Processing time by day/hour
- Sparklines: Inline metric trends (h-8)

**Chart Styling**:
- Consistent axis labels: text-xs
- Grid lines: subtle, dashed
- Legend: bottom placement, horizontal layout
- Tooltips: rounded-md, shadow-lg, px-3 py-2

### Specialized Components

**Document Viewer**:
- Split view: PDF preview (left, w-2/3) + metadata form (right, w-1/3)
- Zoom controls and page navigation
- Annotation tools for exception marking

**Approval Matrix Table**:
- Hierarchical row structure
- Amount threshold columns
- Drag-and-drop row reordering
- Inline editing capabilities

**Business Rule Builder**:
- Visual flow diagram representation
- Condition cards: if-then-else logic
- Connector lines between rule steps
- Preview panel showing affected invoices

**Timeline Component** (Invoice History):
- Vertical timeline with left-aligned timestamps
- Event cards with user avatars
- System actions vs. user actions differentiation
- Expandable details for complex events

---

## AI Feature Integration

**AI Agent Mode Toggle**:
- Prominent switch in top nav
- Status indicator (Active/Monitoring/Off)
- Confidence threshold slider in settings

**Explainability Panel**:
- Accordion sections for each decision factor
- Percentage contribution visualization
- Source data references
- Override controls for users

**Recommendation Cards**:
- Icon indicating AI suggestion
- Confidence score (percentage + visual bar)
- Accept/Reject/Modify buttons
- "Why this recommendation?" expandable section

**Fraud Detection Alerts**:
- High-priority banner treatment
- Risk score visualization (1-10 scale)
- Flagged fields highlighted in invoice view
- Detailed analysis in slide-over panel

---

## Responsive Behavior

**Breakpoints**:
- Mobile: <768px (single column, stacked navigation)
- Tablet: 768-1024px (collapsed sidebar, 2-column grids)
- Desktop: >1024px (full layout)

**Mobile Adaptations**:
- Bottom navigation bar replacing sidebar
- Horizontal scroll for tables with fixed first column
- Full-screen modals instead of overlays
- Simplified dashboard cards (vertical stack)

---

## Accessibility

**WCAG 2.1 AA Compliance**:
- Focus states: 2px outline, high contrast
- Keyboard navigation: logical tab order, skip links
- Screen reader: Proper ARIA labels, live regions for notifications
- Form fields: Associated labels, required indicators
- Error messaging: Descriptive, associated with fields
- Touch targets: Minimum 44px height for mobile

---

## Animation (Minimal)

**Permitted Animations**:
- Page transitions: 200ms fade
- Modal entrance: 150ms scale + fade
- Toast notifications: 200ms slide-in from right
- Loading states: Skeleton screens (pulsing effect)
- Hover states: No animation, instant feedback

**No Animations**:
- Scroll-triggered effects
- Decorative animations
- Parallax effects
- Complex micro-interactions

---

## Images

**Not Applicable**: This is an enterprise data application. No hero images or decorative photography. Icons and data visualizations only.