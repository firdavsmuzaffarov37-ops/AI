/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./App.{js,jsx}", "./index.{js,jsx}", "./src/**/*.{js,jsx}"],
  presets: [require("nativewind/preset")],
  darkMode: "class",
  theme: {
    extend: {
      colors: {
        orbyte: {
          navy: "#050816",
          deep: "#0B1026",
          surface: "#111834",
          purple: "#7C3AED",
          indigo: "#5B4BFF",
          electric: "#3B82F6",
          cyan: "#38BDF8",
          amber: "#FB923C",
          pearl: "#F4F6FC",
        },
      },
      borderRadius: {
        "2xl": "20px",
        "3xl": "28px",
      },
    },
  },
  plugins: [],
};

