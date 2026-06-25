# WCAG 2.2 AA Checklist — TPT Library

This checklist covers all WCAG 2.2 Level AA success criteria with specific implementation guidance for the TPT Library codebase.

---

## 1. Perceivable

### 1.1 Text Alternatives

| Criterion | Requirement | TPT Implementation |
|-----------|-------------|-------------------|
| 1.1.1 Non-text Content | All non-text content has a text alternative | Every `<img>` must have a descriptive `alt` attribute. Book cover images: `alt="Cover of {title} by {author}"`. Decorative images: `alt=""`. Icons: use `aria-label` on the parent button/link. |

### 1.2 Time-Based Media

| Criterion | Requirement | TPT Implementation |
|-----------|-------------|-------------------|
| 1.2.1 Audio-only / Video-only | Alternatives for pre-recorded media | Provide text transcripts for any library event recordings. |
| 1.2.2 Captions (Pre-recorded) | Captions for pre-recorded video | Add closed captions to all event recordings and tutorial videos. |
| 1.2.3 Audio Description | Audio description for video | Provide audio descriptions for visual-only content in videos. |
| 1.2.5 Audio Description (Pre-recorded) | Audio description for pre-recorded video | Same as 1.2.3 — apply to all pre-recorded video content. |

### 1.3 Adaptable

| Criterion | Requirement | TPT Implementation |
|-----------|-------------|-------------------|
| 1.3.1 Info and Relationships | Semantic HTML for structure | Use `<nav>`, `<main>`, `<header>`, `<footer>`, `<h1>`–`<h6>` in order. Tables must use `<th>` with `scope`. Forms must use `<label>` elements. |
| 1.3.2 Meaningful Sequence | Reading order matches visual order | Avoid CSS `order`, `flex-direction: row-reverse`, or `position` that disrupts DOM order. |
| 1.3.3 Sensory Characteristics | Don't rely solely on shape/color/position | "Click the green button" is insufficient. Use text labels alongside visual cues. |
| 1.3.4 Orientation | Content works in any orientation | Don't lock to portrait/landscape via CSS or JS. |
| 1.3.5 Identify Input Purpose | Autocomplete for common fields | Use `autocomplete` attributes on all input fields (e.g., `autocomplete="name"`, `autocomplete="email"`). |

### 1.4 Distinguishable

| Criterion | Requirement | TPT Implementation |
|-----------|-------------|-------------------|
| 1.4.1 Use of Color | Color is not the only visual means | Don't rely on color alone to indicate status (e.g., overdue books). Use icons, text labels, or patterns alongside color. |
| 1.4.2 Audio Control | No auto-playing audio | Never auto-play audio or video. If media includes audio, provide pause/stop controls within 3 seconds. |
| 1.4.3 Contrast (Minimum) | 4.5:1 for normal text, 3:1 for large text | All text must meet contrast ratios against its background. Use tools like Chrome DevTools or axe DevTools to audit. |
| 1.4.4 Resize Text | Text resizable to 200% without loss | Ensure no content is clipped or overlaps when browser zoom is at 200%. Use relative units (`rem`, `em`, `%`) not `px` for font sizes. |
| 1.4.5 Images of Text | Use real text, not images of text | Never use images of text for headings, buttons, or labels. Use styled HTML text instead. |
| 1.4.10 Reflow | Content reflows at 320px width (no horizontal scroll) | All pages must be usable at 400% zoom (approximately 320px logical width). Test with browser zoom. |
| 1.4.11 Non-text Contrast | 3:1 for UI components and graphical objects | Focus indicators, form field borders, icons, and chart elements must have sufficient contrast against adjacent colors. |
| 1.4.12 Text Spacing | No loss of content with custom text spacing | Allow users to adjust line height (1.5×), paragraph spacing (2×), letter spacing (0.12em), and word spacing (0.16em) without content loss. Avoid fixed heights on text containers. |
| 1.4.13 Content on Hover or Focus | Tooltips/popovers are dismissible, hoverable, persistent | Any tooltip triggered by hover or focus must be: (a) dismissible with Escape, (b) hoverable itself, (c) persistent until the user moves away. |

---

## 2. Operable

### 2.1 Keyboard Accessible

| Criterion | Requirement | TPT Implementation |
|-----------|-------------|-------------------|
| 2.1.1 Keyboard | All functionality via keyboard | Every interactive element must be reachable and operable with Tab, Enter, Space, and arrow keys. No keyboard traps. |
| 2.1.2 No Keyboard Trap | Focus can always be moved away | Modals must trap focus within themselves but allow Escape to close and return focus to the trigger. |
| 2.1.4 Character Key Shortcuts | Single-key shortcuts can be remapped | If using single-key shortcuts (e.g., `/` to search), provide a way to remap or disable them. |

### 2.2 Enough Time

| Criterion | Requirement | TPT Implementation |
|-----------|-------------|-------------------|
| 2.2.1 Timing Adjustable | Time limits can be extended | Session timeouts must warn users and allow extension. Hold reservations must show remaining time. |
| 2.2.2 Pause, Stop, Hide | Auto-updating content can be paused | Carousels on the homepage must have pause/stop controls. Auto-refreshing content must be pausable. |

### 2.3 Seizures and Physical Reactions

| Criterion | Requirement | TPT Implementation |
|-----------|-------------|-------------------|
| 2.3.1 Three Flashes or Below Threshold | No content flashes more than 3 times/second | Avoid rapid flashing in animations, banners, or carousel transitions. |

### 2.4 Navigable

| Criterion | Requirement | TPT Implementation |
|-----------|-------------|-------------------|
| 2.4.1 Bypass Blocks | Skip navigation link | Include a "Skip to main content" link as the first focusable element on every page. See implementation below. |
| 2.4.2 Page Titled | Descriptive page titles | Every page must have a unique, descriptive `<title>`. Format: `{Page Name} — TPT Library`. |
| 2.4.3 Focus Order | Logical focus order | Focus order must match visual reading order. Avoid positive `tabindex` values. |
| 2.4.4 Link Purpose | Links have discernible text | Avoid "Click here" or "Read more" in isolation. Use "Read more about {book title}" or provide `aria-label`. |
| 2.4.5 Multiple Ways | Multiple navigation methods | Provide both a site search and navigation menu on every page. |
| 2.4.6 Headings and Labels | Descriptive headings and labels | Every form input must have a visible `<label>`. Section headings must describe the content that follows. |
| 2.4.7 Focus Visible | Visible focus indicator | All interactive elements must show a visible focus ring. Never use `outline: none` without a replacement. See implementation below. |

### 2.5 Input Modalities

| Criterion | Requirement | TPT Implementation |
|-----------|-------------|-------------------|
| 2.5.1 Pointer Gestures | Multipoint gestures have single-pointer alternatives | Swipe carousels must also have arrow buttons. Pinch-to-zoom must not be the only way to view content. |
| 2.5.2 Pointer Cancellation | Activation on up-event | Use `onClick` (fires on release), not `onMouseDown` (fires on press). |
| 2.5.3 Label in Name | Accessible name matches visible label | If a button says "Search", its accessible name (via `aria-label` or inner text) must include "Search". |
| 2.5.4 Motion Actuation | Motion-triggered actions have alternatives | Shake-to-undo or tilt-to-scroll must have button alternatives. |

---

## 3. Understandable

### 3.1 Readable

| Criterion | Requirement | TPT Implementation |
|-----------|-------------|-------------------|
| 3.1.1 Language of Page | `lang` attribute on `<html>` | `<html lang="en">` (or appropriate language code). |
| 3.1.2 Language of Parts | `lang` on foreign-language content | If a book title is in French, mark it: `<span lang="fr">Le Petit Prince</span>`. |

### 3.2 Predictable

| Criterion | Requirement | TPT Implementation |
|-----------|-------------|-------------------|
| 3.2.1 On Focus | No unexpected changes on focus | Focusing a form field should not submit a form, open a dialog, or navigate away. |
| 3.2.2 On Input | No unexpected changes on input | Changing a select dropdown should not auto-submit unless the user expects it. If it does, explain the behavior. |
| 3.2.3 Consistent Navigation | Navigation is consistent across pages | The main nav must appear in the same order and position on every page. |
| 3.2.4 Consistent Identification | Same components have same labels | The search bar should always be labeled "Search" — not "Find" on one page and "Look up" on another. |

### 3.3 Input Assistance

| Criterion | Requirement | TPT Implementation |
|-----------|-------------|-------------------|
| 3.3.1 Error Identification | Errors are clearly identified | When form validation fails, announce the error with `role="alert"` or `aria-live="assertive"`. Describe what went wrong. |
| 3.3.2 Labels or Instructions | Input fields have labels | Every `<input>` must have a `<label>` with matching `for`/`id`. Add `aria-describedby` for helper text. |
| 3.3.3 Error Suggestion | Suggest corrections | If a date field is invalid, suggest the correct format: "Please enter a date in MM/DD/YYYY format." |
| 3.3.4 Error Prevention (Legal, Financial) | Confirm before submitting | Checkout/payment flows must show a confirmation step before final submission. |

---

## 4. Robust

### 4.1 Compatible

| Criterion | Requirement | TPT Implementation |
|-----------|-------------|-------------------|
| 4.1.1 Parsing | Valid HTML (deprecated in 2.2, but still good practice) | Use valid HTML. Avoid duplicate IDs. |
| 4.1.2 Name, Role, Value | Custom components expose correct semantics | All interactive elements must have accessible names. Custom components (React) must use proper ARIA roles. |
| 4.1.3 Status Messages | Status updates announced to screen readers | Use `role="status"` or `aria-live="polite"` for cart updates, search result counts, and form submission confirmations. |

---

## TPT Library Implementation Details

### Skip-to-Content Link

Place as the first child of `<body>`:

```tsx
// components/SkipToContent.tsx
export function SkipToContent() {
  return (
    <a
      href="#main-content"
      className="sr-only focus:not-sr-only focus:absolute focus:top-4 focus:left-4 focus:z-50 focus:bg-white focus:px-4 focus:py-2 focus:shadow-lg focus:outline-2 focus:outline-blue-600"
    >
      Skip to main content
    </a>
  );
}
```

In layout:
```tsx
<body>
  <SkipToContent />
  <Header />
  <main id="main-content" tabIndex={-1}>
    {children}
  </main>
</body>
```

### Focus-Visible Styles

```css
/* globals.css */
:focus-visible {
  outline: 2px solid #2563eb;
  outline-offset: 2px;
}

/* Remove default outline only when focus-visible is supported */
:focus:not(:focus-visible) {
  outline: none;
}
```

### Reduced Motion

```css
/* globals.css */
@media (prefers-reduced-motion: reduce) {
  *,
  *::before,
  *::after {
    animation-duration: 0.01ms !important;
    animation-iteration-count: 1 !important;
    transition-duration: 0.01ms !important;
    scroll-behavior: auto !important;
  }
}
```

In React components:
```tsx
const prefersReducedMotion = usePrefersReducedMotion();

// Conditionally disable animations
const variants = {
  initial: { opacity: 0, y: prefersReducedMotion ? 0 : 20 },
  animate: { opacity: 1, y: 0 },
};
```

### ARIA Labels for Interactive Elements

```tsx
// Icon-only buttons
<button aria-label="Close dialog">
  <XMarkIcon />
</button>

// Search
<div role="search" aria-label="Search the library catalog">
  <input type="search" aria-label="Search books, authors, or ISBN" />
</div>

// Navigation
<nav aria-label="Main navigation">
  <ul>...</ul>
</nav>

// Cart
<button aria-label={`Shopping cart, ${itemCount} items`}>
  <CartIcon />
  <span>{itemCount}</span>
</button>
```

### Color Contrast Ratios

| Element | Minimum Ratio | Example |
|---------|---------------|---------|
| Body text | 4.5:1 | `#1a1a1a` on `#ffffff` = 16.75:1 |
| Large text (≥18pt bold or ≥24pt) | 3:1 | `#595959` on `#ffffff` = 7.0:1 |
| UI components (borders, icons) | 3:1 | Focus ring `#2563eb` on `#ffffff` = 4.64:1 |
| Decorative elements | No requirement | — |

Test all color combinations with [WebAIM Contrast Checker](https://webaim.org/resources/contrastchecker/) or Chrome DevTools Accessibility panel.

### Form Labels

```tsx
// Always use explicit labels
<label htmlFor="email">
  Email address
  <span aria-hidden="true">*</span>
</label>
<input
  id="email"
  type="email"
  required
  aria-required="true"
  aria-describedby="email-hint"
  autoComplete="email"
/>
<p id="email-hint">We'll never share your email.</p>

// Error state
<input
  id="email"
  type="email"
  aria-invalid="true"
  aria-describedby="email-error"
/>
<p id="email-error" role="alert">Please enter a valid email address.</p>
```

---

## Testing Checklist

- [ ] All pages pass axe DevTools automated scan (0 violations)
- [ ] Keyboard-only navigation works for all flows (login, search, checkout, account)
- [ ] Screen reader walkthrough completed (NVDA on Windows, VoiceOver on macOS)
- [ ] All images have meaningful `alt` text
- [ ] Color contrast meets 4.5:1 for text, 3:1 for UI
- [ ] Forms are fully accessible with labels and error messages
- [ ] Focus order is logical on every page
- [ ] Reduced motion preference is respected
- [ ] Skip-to-content link is present and functional
- [ ] Page titles are unique and descriptive
- [ ] ARIA roles and landmarks are correctly used
