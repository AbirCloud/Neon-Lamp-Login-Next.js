# Neon Lamp Login Form

An interactive, physics-driven **Neon Lamp Login & Sign-Up UI** built with **Next.js (App Router)**, **TypeScript**, **GSAP**, and the **Web Audio API**. Pull the elastic cord (or press `L`) to turn on the desk lamp, illuminate the room with a volumetric light beam, and reveal a glassmorphic authentication card.

![Next.js](https://img.shields.io/badge/Next.js_15-000000?style=flat-square&logo=nextdotjs&logoColor=white)
![React](https://img.shields.io/badge/React_19-61DAFB?style=flat-square&logo=react&logoColor=black)
![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?style=flat-square&logo=typescript&logoColor=white)
![GSAP](https://img.shields.io/badge/GSAP_3-88CE02?style=flat-square&logo=greensock&logoColor=black)
![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg?style=flat-square)

---

## Features

- **Physics-Based Pull Cord**: Drag or click the SVG pull cord with GSAP `Draggable`, elastic snap-back, dynamic cord thinning, and shade tilt.
- **Synthesized Web Audio**: Zero external audio files—real-time pluck, switch snap, power hum, and theme-switch chimes generated via the Web Audio API (with mute toggle & `localStorage` persistence).
- **5 Neon Color Themes**: Switch between **Amber**, **Cyan**, **Rose**, **Mint**, and **Moonlight**—updating CSS variables, volumetric SVG beams, ambient wall glow, and dust particles (persisted in `localStorage`).
- **60fps Canvas Dust Particles**: Floating atmospheric dust motes that react to the lamp's power state and color theme.
- **3D Perspective Tilt & Glassmorphism**: Subtle mouse-tracking 3D tilt on the login card with `Sign In` / `Sign Up` tab switching.
- **Accessible & Keyboard-Friendly**:
  - Focusable cord switch (`Tab` + `Enter` / `Space`)
  - Global shortcut `L` to toggle the lamp
  - `aria-pressed`, `aria-checked`, `aria-live` status & error announcements
  - Respects `prefers-reduced-motion: reduce`
- **Inline Validation & Demo Helpers**: Validates username/email and password length with shake feedback, plus toast notifications for demo OAuth & password reset buttons.
- **Static Export Ready**: Configured with `output: "export"` for effortless deployment to **GitHub Pages** or **Vercel**.

---

## Quick Start

1. **Clone the repository**
   ```bash
   git clone https://github.com/AbirCloud/Neon-Lamp-Login-Next.js.git
   cd Neon-Lamp-Login-Next.js
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Run development server**
   ```bash
   npm run dev
   ```
   Open [http://localhost:3000](http://localhost:3000) in your browser.

4. **Build for production**
   ```bash
   npm run build
   ```

---

## Customization

### Adding a New Neon Color Theme

1. **In `src/app/globals.css`**, add a `[data-color="violet"]` block with your CSS custom properties (`--lamp-accent`, `--lamp-glow`, `--beam-start`, etc.).
2. **In `src/lib/themes.ts`**, add `"violet"` to `LampColor`, `COLOR_OPTIONS`, and `PARTICLE_THEMES`.
3. **In `src/components/NeonLampLogin.tsx`**, add `"violet"` to `VALID_COLORS`.

### Connecting Auth & OAuth ("Continue with Google / GitHub / Apple")

All authentication and OAuth logic is isolated in a single plug-and-play adapter: **`src/lib/auth.ts`**.

1. Copy `.env.example` to `.env.local` and fill in your provider keys (optional for demo mode).
2. Open `src/lib/auth.ts` and replace `authAdapter` with your preferred provider:
   - **NextAuth / Auth.js**: Call `signIn(provider)` inside `signInWithProvider`.
   - **Supabase**: Call `supabase.auth.signInWithOAuth({ provider })`.
   - **Custom REST API**: Call `fetch(`${process.env.NEXT_PUBLIC_API_URL}/auth/...`)` inside `signIn`, `signUp`, and `requestPasswordReset`.

---

## Project Structure

```text
.
├── .github/
│   ├── ISSUE_TEMPLATE/
│   │   ├── bug_report.md
│   │   └── feature_request.md
│   └── workflows/
│       └── pages.yml               # Auto-build & deploy to GitHub Pages
├── src/
│   ├── app/
│   │   ├── globals.css             # Themes, glassmorphism, animations & responsive rules
│   │   ├── layout.tsx              # Root layout, Google Font & SEO metadata
│   │   └── page.tsx                # Entry page
│   ├── components/
│   │   ├── DustCanvas.tsx          # 60fps Canvas dust particles
│   │   ├── LampStage.tsx           # Interactive SVG lamp + GSAP Draggable cord
│   │   ├── LoginCard.tsx           # 3D glassmorphic auth card + validation
│   │   ├── NeonLampLogin.tsx       # Client state & keyboard shortcut orchestrator
│   │   └── QuickControls.tsx       # Color palette & sound toggle
│   └── lib/
│       ├── audio.ts                # Web Audio API sound synthesizer
│       ├── auth.ts                 # Plug-and-play Auth & OAuth adapter
│       └── themes.ts               # Neon color & particle definitions
├── .env.example                    # Environment variable template for OAuth/API
├── next.config.ts
├── package.json
├── tsconfig.json
├── CONTRIBUTING.md
├── LICENSE
└── README.md
```

---

## Author & Portfolio

Built by **Abir**

- **Portfolio**: [abir.info](https://www.abir.info/)
- **GitHub**: [@AbirCloud](https://github.com/AbirCloud)
- **LinkedIn**: [linkedin.com/in/abir-ahmds](https://www.linkedin.com/in/abir-ahmds/)

---

## Contributing

Contributions, issues, and feature requests are welcome! See [CONTRIBUTING.md](CONTRIBUTING.md) for guidelines.

---

## License

This project is licensed under the [MIT License](LICENSE).
# Neon-Lamp-Login-Next.js
