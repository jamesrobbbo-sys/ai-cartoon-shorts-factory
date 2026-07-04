import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        ink: "#202433",
        ocean: "#0f8b8d",
        mango: "#f7b32b",
        paper: "#f7f8fc"
      },
      boxShadow: {
        soft: "0 16px 42px rgba(32, 36, 51, 0.10)"
      },
      borderRadius: {
        panel: "8px"
      }
    }
  },
  plugins: []
};

export default config;
