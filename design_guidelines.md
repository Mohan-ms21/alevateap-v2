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

---

## Color Palette (Serrala Brand)

### Primary Colors
- **Ruby** (Brand Primary): Use for primary buttons, active states, key CTAs
  - Light: #FDE8EC
  - Lighter: #F9B8C4
  - Normal: #E31B54 (Serrala Red)
  - Darker: #B8153F
  - Dark: #8C0F2E

### Secondary Colors
- **Sapphire** (Information/Trust):
  - Light: #E8F4FD
  - Lighter: #B8DCF9
  - Normal: #2E90E5
  - Darker: #1E6BB8
  - Dark: #0F4C8C

- **Teal** (Success Accent):
  - Light: #E8F8F5
  - Lighter: #B8E8DF
  - Normal: #14B8A6
  - Darker: #0F8A7D
  - Dark: #0A5C53

### Status Colors
- **Green** (Success/Approved):
  - Light: #E8F8E8
  - Lighter: #B8E8B8
  - Normal: #22C55E
  - Darker: #16A34A
  - Dark: #0F7A35

- **Orange** (Warning/Pending):
  - Light: #FFF4E8
  - Lighter: #FFDCB8
  - Normal: #F97316
  - Darker: #C75F12
  - Dark: #8C420D

- **Fuchsia** (Exception/Alert):
  - Light: #FDE8F4
  - Lighter: #F9B8DC
  - Normal: #D946EF
  - Darker: #A835BF
  - Dark: #78258C

- **Amethyst** (Info/Secondary):
  - Light: #F4E8FD
  - Lighter: #DCB8F9
  - Normal: #8B5CF6
  - Darker: #6D45C5
  - Dark: #4E2F8C

### Tertiary/Accent Colors
- **Gold** (Premium/Highlight):
  - Light: #FEFCE8
  - Lighter: #FEF3B8
  - Normal: #EAB308
  - Darker: #B88D06
  - Dark: #8C6B04

- **Rose** (Soft Accent):
  - Light: #FFF1F2
  - Lighter: #FECDD3
  - Normal: #FB7185
  - Darker: #C85A6A
  - Dark: #8C3F4A

- **Mintgreen** (Fresh/New):
  - Light: #ECFDF5
  - Lighter: #C6F6E4
  - Normal: #34D399
  - Darker: #28A87A
  - Dark: #1C7A58

### Neutral Colors
- **Charcoal** (Text/Borders):
  - Light: #F5F5F5
  - Lighter: #E5E5E5
  - Normal: #525252
  - Darker: #404040
  - Dark: #171717

- **Ice Cool** (Subtle Backgrounds):
  - Light: #F8FAFC
  - Lighter: #F1F5F9
  - Normal: #CBD5E1
  - Darker: #94A3B8
  - Dark: #64748B

### Background Colors
- **Page Background**: #FAFAFA (light mode), #0A0A0A (dark mode)
- **Card Background**: #FFFFFF (light mode), #1A1A1A (dark mode)
- **Table Header**: #F5F5F5 (light mode), #262626 (dark mode)
- **Sidebar**: #F8F8F8 (light mode), #141414 (dark mode)

### Border Colors
- **Default Border**: #E5E5E5 (light mode), #2A2A2A (dark mode)
- **Active Border**: Matches primary (Ruby)
- **Separator**: #EBEBEB (light mode), #333333 (dark mode)

### Typography Colors
- **Primary Text**: #171717 (light mode), #FAFAFA (dark mode)
- **Secondary Text**: #525252 (light mode), #A3A3A3 (dark mode)
- **Muted Text**: #737373 (light mode), #737373 (dark mode)
- **Link Text**: #2E90E5 (Sapphire normal)

### Interactive Colors
- **Primary Button**: Ruby Normal (#E31B54)
- **Secondary Button**: Charcoal Light with border
- **Destructive**: Ruby Darker (#B8153F)
- **Hover States**: One shade darker than normal
- **Focus Ring**: Sapphire Normal (#2E90E5)

### Data Visualization Colors
Use these in sequence for charts and graphs:
1. Ruby (#E31B54)
2. Sapphire (#2E90E5)
3. Teal (#14B8A6)
4. Gold (#EAB308)
5. Amethyst (#8B5CF6)
6. Orange (#F97316)
7. Fuchsia (#D946EF)
8. Green (#22C55E)
9. Rose (#FB7185)
10. Mintgreen (#34D399)

### Usage Guidelines
- **Icons**: Use Charcoal for default, Status colors for state indicators
- **Tabs**: Active tab uses Ruby, inactive uses Charcoal secondary
- **Badges**: Match badge color to semantic meaning (Green=Success, Orange=Warning, etc.)
- **Charts**: Start with Ruby, then follow visualization sequence
- **Alerts**: Match border/icon to severity (Ruby=Critical, Orange=Warning, Sapphire=Info, Green=Success)