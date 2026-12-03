import type { Config } from "tailwindcss";
export default {
  content: ["./src/**/*.{ts,tsx}"],
  theme: { extend: { colors: { navy: "#071B35", pitch: "#20A34A", mist: "#F1F4F8" },
    fontFamily: { sans: ["var(--font-sans)", "system-ui", "sans-serif"] } } },
  plugins: [],
} satisfies Config;
