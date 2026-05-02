import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        ink: "#1f2933",
        paper: "#f8faf7",
        fern: "#426b55",
        mint: "#dceee4",
        clay: "#b9674f",
        linen: "#fbf8f2",
        line: "#d9ded7"
      },
      boxShadow: {
        soft: "0 18px 50px rgba(31, 41, 51, 0.12)"
      }
    }
  },
  plugins: []
};

export default config;
