/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        clinic: {
          bg: "#F8FAFC",
          surface: "#FFFFFF",
          border: "#E2E8F0",
          brand: "#0F4C81",
          brandHover: "#1D4ED8",
          text: "#0F172A",
          muted: "#475569",
          confirmed: "#059669",
          confirmedBg: "#ECFDF5",
          pending: "#D97706",
          pendingBg: "#FFFBEB",
          cancelled: "#DC2626",
          cancelledBg: "#FEF2F2",
        },
      },
      fontFamily: {
        sans: ['"Inter"', 'system-ui', '-apple-system', 'sans-serif'],
        display: ['"Manrope"', '"Inter"', 'system-ui', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'ui-monospace', 'SFMono-Regular', 'monospace'],
      },
    },
  },
  plugins: [],
}
