# matirxCalc — Project Context

> Pass this file at the start of a new chat to pick up exactly where we left off.

---

## Project Location
`C:\Users\anisw\Desktop\matirxCalc`  
Folder name has a typo (`matirx` not `matrix`) — leave it as-is.

---

## Tech Stack
| Tool | Version |
|---|---|
| React | 19 |
| Vite | 8 |
| Tailwind CSS | 4 (via `@tailwindcss/vite`) |
| EmailJS | `@emailjs/browser` ^4.4.1 |
| Font | Montserrat (Google Fonts) |

**Primary color:** `#1a2332` (dark navy), defined in `src/index.css` as `--color-primary`.  
**Dark mode:** toggled via `.dark` class on `<html>`, persisted in `localStorage`.

---

## File Structure
```
src/
  components/
    Navbar.jsx              — sticky nav, mobile sidebar, dark mode toggle
    NavLinks.jsx            — Home | Services (flyout) | Contact Us
    Flyout.jsx              — hover flyout on desktop, tap-toggle on mobile
    DarkModeBtn.jsx         — sun/moon icon toggle
    ServicesContent.jsx     — flyout dropdown links to the 4 calculator sections
    Hero.jsx                — landing section with mock matrix display
    Services.jsx            — #service  — 4 module cards grid
    MatrixInput.jsx         — shared reusable matrix grid input component
    MatrixOperations.jsx    — #matrix-operations
    VectorSpaces.jsx        — #vector-spaces
    LinearTransformations.jsx — #linear-transformations
    MatrixFactorization.jsx — #matrix-factorization
    ContactUs.jsx           — #contact-us  — wraps EmailForm
    EmailForm.jsx           — EmailJS contact form
  assets/assets.js          — all SVG/PNG imports + exports
  App.jsx                   — root: Navbar + all sections in order
  index.css                 — global styles, Tailwind import, smooth scroll
  main.jsx                  — React entry point
```

---

## What Has Been Built (UI only — no calculation logic yet)

### Navbar
- Sticky, blurred background
- Logo switches between `logo.svg` (light) and `logo_dark.svg` (dark)
- Mobile: hamburger → slide-in sidebar
- "Services" link opens a flyout with links to all 4 calculator modules
- "Connect" button scrolls to `#contact-us`

### Hero (`#home`)
- Tag: "Linear Algebra Toolkit"
- Headline + description + two CTA buttons
- Mock matrix multiplication visual (A × B = C)
- Stats row: 4+ modules, 20+ operations, 100% free

### Services (`#service`)
- 4 cards in a 2-col grid
- Each card: colored icon, tag badge, title, description, operation chips, "Open Calculator →" link

### MatrixOperations (`#matrix-operations`)
- **Rows × cols inputs** (independent, 1–8 each), defaults to 2×3
- Operations: Add, Subtract, Multiply, Transpose, Inverse, Determinant
- Inverse and Determinant show amber warning badge when matrix is not square
- Result panel: correct shape for each operation (transpose flips dims)
- Hardcoded sample results for: 2×2, 3×3, 2×3, 3×2

### VectorSpaces (`#vector-spaces`)
- Rows × cols inputs, defaults to 3×3
- Amber warning shown when not square (eigenvalues require square matrix)
- Results: Eigenvalues, Characteristic Polynomial, Eigenvectors, Diagonalizable
- Hardcoded sample results for: 2×2, 3×3

### LinearTransformations (`#linear-transformations`)
- Rows × cols inputs, defaults to 2×3
- Displays `T : ℝⁿ → ℝᵐ` notation
- Results: Rank, Nullity, Rank-Nullity theorem bar, Kernel basis, Image basis
- Hardcoded sample results for: 2×2, 2×3, 3×2, 3×3, 2×4, 4×3

### MatrixFactorization (`#matrix-factorization`)
- Rows × cols inputs, defaults to 3×3
- Tabs: LU | QR | Diag
- LU and Diagonalization: warn when not square
- QR: supports non-square (rows ≥ cols), warns when cols > rows
- Hardcoded sample results for: LU/QR/Diag 2×2 and 3×3; QR also 3×2 and 4×3

### ContactUs (`#contact-us`)
- Fields: Name, Email, Message
- EmailJS integration — see setup below

---

## MatrixInput Component (`src/components/MatrixInput.jsx`)
- Shared by all 4 calculator sections
- Props: `rows`, `cols`, `values` (2D string array), `onChange`, `label`, `readOnly`, `highlight`
- Inputs are `type="text"` with `inputMode="decimal"`
- Validation regex: `/^-?\d*\.?\d*$/` — only allows valid partial numbers (digits, one dot, optional leading minus)
- Spinner arrows hidden globally via CSS in `index.css`
- Read-only + highlight = green border/background (used for result matrices)

---

## CSS Notes (`src/index.css`)
```css
html { scroll-behavior: smooth; }            /* smooth scroll on nav clicks */

/* hide number input spinners */
input[type=number]::-webkit-inner-spin-button,
input[type=number]::-webkit-outer-spin-button { -webkit-appearance: none; margin: 0; }
input[type=number] { -moz-appearance: textfield; }
```

---

## EmailJS Setup (NOT working yet)
The contact form uses EmailJS but `.env` still has placeholder values.

**Fill in `.env` at project root:**
```
VITE_EMAILJS_SERVICE_ID=service_xxxxxxx
VITE_EMAILJS_TEMPLATE_ID=template_xxxxxxx
VITE_EMAILJS_PUBLIC_KEY=xxxxxxxxxxxxxxxxxxxx
```

**Where to get credentials:** emailjs.com → Dashboard  
- Service ID: Email Services tab  
- Template ID: Email Templates tab  
- Public Key: Account → General  

**Template must use these variables:** `{{from_name}}`, `{{from_email}}`, `{{to_name}}`, `{{message}}`  
**Restart the dev server after editing `.env`** (Vite reads it only on startup).

---

## What Still Needs to Be Done
- [ ] Add real calculation logic to all 4 calculator sections (currently shows hardcoded sample output)
- [ ] Fix EmailJS credentials in `.env`
- [ ] Decide whether to keep or remove leftover marketing assets (company logos, team data, work screenshots) in `src/assets/`

---

## Dev Commands
```bash
cd "C:\Users\anisw\Desktop\matirxCalc"
npm run dev       # start dev server (usually http://localhost:5173)
npm run build     # production build
```
