import type { Config } from "tailwindcss";

export default {
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        ink: { DEFAULT: "#0c0a10", 2: "#15121b", 3: "#201a29", 4: "#2c2438" },
        bone: { DEFAULT: "#efe7d8", dim: "#b9b0a1", mute: "#8a8293" },
        curse: { DEFAULT: "#9d7dff", deep: "#4a2a9c", glow: "#c3adff" },
        energy: { DEFAULT: "#58cdf5", deep: "#1b5c80" },
        blood: { DEFAULT: "#ef4d55", deep: "#7c1520" },
        paper: { DEFAULT: "#e9dec4", shade: "#cbbd9c" },
        seal: "#b8281f",
        gold: "#e8c36a",
      },
      fontFamily: {
        display: ['"Big Shoulders Display"', "system-ui", "sans-serif"],
        body: ['"Instrument Sans"', "system-ui", "sans-serif"],
        brush: ['"Yuji Syuku"', "serif"],
      },
      keyframes: {
        "rise-fade": {
          "0%": { transform: "translate(-50%, 0) scale(.6)", opacity: "0" },
          "15%": { transform: "translate(-50%, -14px) scale(1.15)", opacity: "1" },
          "100%": { transform: "translate(-50%, -64px) scale(1)", opacity: "0" },
        },
        shake: {
          "0%,100%": { transform: "translate(0,0)" },
          "20%": { transform: "translate(calc(var(--amp) * -1), calc(var(--amp) * .5))" },
          "40%": { transform: "translate(var(--amp), calc(var(--amp) * -.5))" },
          "60%": { transform: "translate(calc(var(--amp) * -.6), calc(var(--amp) * -.3))" },
          "80%": { transform: "translate(calc(var(--amp) * .4), calc(var(--amp) * .3))" },
        },
        "intent-pulse": {
          "0%,100%": { boxShadow: "0 0 0 0 rgba(157,125,255,.0)" },
          "50%": { boxShadow: "0 0 0 6px rgba(157,125,255,.18)" },
        },
        "ink-in": {
          "0%": { clipPath: "circle(0% at var(--ox, 50%) var(--oy, 50%))" },
          "100%": { clipPath: "circle(150% at var(--ox, 50%) var(--oy, 50%))" },
        },
        "slide-up": {
          "0%": { transform: "translateY(16px)", opacity: "0" },
          "100%": { transform: "translateY(0)", opacity: "1" },
        },
        float: {
          "0%,100%": { transform: "translateY(0)" },
          "50%": { transform: "translateY(-6px)" },
        },
      },
      animation: {
        "rise-fade": "rise-fade 1.1s cubic-bezier(.16,1,.3,1) forwards",
        shake: "shake .32s linear",
        "intent-pulse": "intent-pulse 1.8s ease-in-out infinite",
        "ink-in": "ink-in .7s cubic-bezier(.7,0,.2,1) forwards",
        "slide-up": "slide-up .45s cubic-bezier(.16,1,.3,1) both",
        float: "float 4s ease-in-out infinite",
      },
    },
  },
  plugins: [],
} satisfies Config;
