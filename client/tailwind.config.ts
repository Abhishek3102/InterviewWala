import type { Config } from "tailwindcss";

const config: Config = {
    content: [
        "./pages/**/*.{js,ts,jsx,tsx,mdx}",
        "./components/**/*.{js,ts,jsx,tsx,mdx}",
        "./app/**/*.{js,ts,jsx,tsx,mdx}",
    ],
    theme: {
        extend: {
            colors: {
                primary: {
                    DEFAULT: "#8B5CF6", // Violet 500
                    hover: "#7C3AED",   // Violet 600
                },
                secondary: {
                    DEFAULT: "#EC4899", // Pink 500
                    hover: "#DB2777",   // Pink 600
                },
                accent: {
                    DEFAULT: "#10B981", // Emerald 500
                },
                dark: {
                    bg: "#0F172A",      // Slate 900
                    card: "#1E293B",    // Slate 800
                }
            },
            backgroundImage: {
                "gradient-radial": "radial-gradient(var(--tw-gradient-stops))",
                "gradient-conic": "conic-gradient(from 180deg at 50% 50%, var(--tw-gradient-stops))",
                "hero-gradient": "linear-gradient(135deg, #0F172A 0%, #1E1B4B 100%)",
            },
            animation: {
                "spin-slow": "spin 3s linear infinite",
            }
        },
    },
    plugins: [],
};
export default config;
