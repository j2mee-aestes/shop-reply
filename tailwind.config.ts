import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./app/**/*.{js,ts,jsx,tsx}", "./components/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      colors: {
        ink: "#17201a",
        moss: "#32533d",
        mint: "#dff3e6",
        coral: "#ed7458",
        cream: "#fbfaf6"
      },
      boxShadow: {
        soft: "0 12px 28px rgba(23, 32, 26, 0.08)"
      }
    }
  },
  plugins: []
};

export default config;
