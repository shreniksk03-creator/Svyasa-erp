---
name: Modern ERP
colors:
  surface: '#10131a'
  surface-dim: '#10131a'
  surface-bright: '#363941'
  surface-container-lowest: '#0b0e15'
  surface-container-low: '#191b23'
  surface-container: '#1d2027'
  surface-container-high: '#272a31'
  surface-container-highest: '#32353c'
  on-surface: '#e1e2ec'
  on-surface-variant: '#c2c6d6'
  inverse-surface: '#e1e2ec'
  inverse-on-surface: '#2e3038'
  outline: '#8c909f'
  outline-variant: '#424754'
  surface-tint: '#adc6ff'
  primary: '#adc6ff'
  on-primary: '#002e6a'
  primary-container: '#4d8eff'
  on-primary-container: '#00285d'
  inverse-primary: '#005ac2'
  secondary: '#bec6e0'
  on-secondary: '#283044'
  secondary-container: '#3f465c'
  on-secondary-container: '#adb4ce'
  tertiary: '#bcc7de'
  on-tertiary: '#263143'
  tertiary-container: '#8691a7'
  on-tertiary-container: '#1f2a3c'
  error: '#ffb4ab'
  on-error: '#690005'
  error-container: '#93000a'
  on-error-container: '#ffdad6'
  primary-fixed: '#d8e2ff'
  primary-fixed-dim: '#adc6ff'
  on-primary-fixed: '#001a42'
  on-primary-fixed-variant: '#004395'
  secondary-fixed: '#dae2fd'
  secondary-fixed-dim: '#bec6e0'
  on-secondary-fixed: '#131b2e'
  on-secondary-fixed-variant: '#3f465c'
  tertiary-fixed: '#d8e3fb'
  tertiary-fixed-dim: '#bcc7de'
  on-tertiary-fixed: '#111c2d'
  on-tertiary-fixed-variant: '#3c475a'
  background: '#10131a'
  on-background: '#e1e2ec'
  surface-variant: '#32353c'
typography:
  display-lg:
    fontFamily: Inter
    fontSize: 48px
    fontWeight: '700'
    lineHeight: 56px
    letterSpacing: -0.02em
  headline-md:
    fontFamily: Inter
    fontSize: 24px
    fontWeight: '600'
    lineHeight: 32px
    letterSpacing: -0.01em
  body-base:
    fontFamily: Inter
    fontSize: 16px
    fontWeight: '400'
    lineHeight: 24px
    letterSpacing: 0em
  body-sm:
    fontFamily: Inter
    fontSize: 14px
    fontWeight: '400'
    lineHeight: 20px
    letterSpacing: 0em
  code-label:
    fontFamily: JetBrains Mono
    fontSize: 12px
    fontWeight: '500'
    lineHeight: 16px
    letterSpacing: 0.05em
  headline-md-mobile:
    fontFamily: Inter
    fontSize: 20px
    fontWeight: '600'
    lineHeight: 28px
rounded:
  sm: 0.125rem
  DEFAULT: 0.25rem
  md: 0.375rem
  lg: 0.5rem
  xl: 0.75rem
  full: 9999px
spacing:
  base: 4px
  xs: 4px
  sm: 8px
  md: 16px
  lg: 24px
  xl: 40px
  grid-gutter: 20px
  max-width: 1440px
---

## Brand & Style

This design system is built for a high-performance academic environment where clarity and speed are paramount. The brand personality is rooted in institutional reliability but delivered through a cutting-edge, developer-adjacent aesthetic. 

The visual style leverages **Glass-Minimalism**. By combining the stark, focused nature of high-contrast dark themes with the subtle depth of glassmorphism, the UI directs attention toward data without overwhelming the user. The interface prioritizes keyboard-driven navigation and "information-dense yet breathable" layouts, ensuring that administrative tasks are completed with maximum efficiency and minimum visual fatigue.

## Colors

The palette is anchored by a deep **Slate-950** background to provide an infinite canvas for high-contrast data visualization. The primary **Electric Blue** serves as the functional beacon, highlighting interactive elements, focus states, and primary actions.

- **Primary Background:** Slate-950 (#020617) for maximum contrast.
- **Surface/Card:** Semi-transparent Slate-900 (#0f172a) with 60-80% opacity for glass effects.
- **Accents:** Electric Blue (#3b82f6) for all critical intent.
- **Text:** Slate-50 for primary readability; Slate-400 for metadata and labels.
- **Borders:** Slate-800 for structural definition, ensuring elements remain distinct even at low brightness.

## Typography

This design system utilizes **Inter** for all primary interface text to ensure maximum legibility and a neutral, professional tone. Its tall x-height makes it ideal for dense data grids and complex forms. 

For technical identifiers (Student IDs, Course Codes, Grades), **JetBrains Mono** is introduced to provide a clear distinction between narrative text and systemic data. 

**Scale Rules:**
- Use `display-lg` exclusively for dashboard overviews.
- Use `body-sm` for data grid cell content to maximize information density.
- All interactive labels (buttons, tabs) should use `font-medium` (500) for better definition against dark backgrounds.

## Layout & Spacing

The layout utilizes a **12-column fluid grid** for large screens, transitioning to a single-column stack on mobile. The system follows a **4px base unit** to ensure mathematical precision in tight UI components like data tables and sidebar navigations.

- **Desktop:** 24px outer margins, 20px gutters. Content is centered with a max-width of 1440px to prevent excessive line lengths.
- **Tablet:** 16px margins, 16px gutters. Sidebars collapse into icons or hide behind a hamburger menu.
- **Mobile:** 12px margins. Cards become full-bleed to maximize screen real estate.
- **Rhythm:** Use `md` (16px) for standard padding within cards and `lg` (24px) for spacing between major sections.

## Elevation & Depth

Hierarchy is established through **Tonal Layering** and **Backdrop Blurs** rather than traditional heavy shadows. 

1. **Floor (Level 0):** Slate-950 (#020617). The absolute base.
2. **Plinth (Level 1):** Slate-900/40% opacity with a `backdrop-filter: blur(12px)`. Used for cards and persistent sidebars.
3. **Float (Level 2):** Slate-800/80% opacity with a subtle 1px border (#334155). Used for dropdowns, modals, and tooltips.

**Borders:** Instead of shadows, use a 1px "inner glow" border (Slate-800) to define edges. For active glass elements, use a 1px Electric Blue border at 30% opacity to signify focus.

## Shapes

The shape language is **Soft (0.25rem)**. This slight rounding provides a professional, modern feel without the playfulness of fully rounded components.

- **Small Components:** Checkboxes, tags, and inputs use `rounded` (4px).
- **Medium Components:** Buttons and card containers use `rounded-lg` (8px).
- **Navigation:** Active state indicators use sharp vertical bars to maintain a serious, academic tone.

## Components

### Buttons
- **Primary:** Electric Blue background, white text. No gradient. High-contrast hover (lighten 10%).
- **Secondary:** Ghost style. Slate-800 border, transparent background. Electric Blue text.
- **Keyboard Focus:** 2px Electric Blue ring with 4px offset.

### Data Grids
- **Header:** Slate-900 background, uppercase `code-label` typography.
- **Rows:** Slate-950. Hover state: Slate-900 with 100% opacity.
- **Dividers:** 1px Slate-900 border-bottom only.

### Cards
- **Background:** Slate-900 at 60% opacity.
- **Blur:** 16px backdrop blur.
- **Border:** 1px Slate-800 solid.

### Input Fields
- **Default:** Slate-950 background, Slate-800 border.
- **Focus:** Electric Blue border, subtle Electric Blue outer glow (blur 4px, opacity 20%).

### Academic Indicators (Chips)
- Status chips (e.g., "Enrolled", "Pending") should use a "subtle fill" (10% opacity of the intent color) with a solid 1px border of the same color. 
- Use Lucide icons at 14px size for status iconography.