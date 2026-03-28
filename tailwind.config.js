/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./App.tsx", "./index.js", "./src/**/*.{js,jsx,ts,tsx}"],
  presets: [require("nativewind/preset")],
  theme: {
    extend: {
      fontFamily: {
        sans: ["Unbounded", "sans-serif"],
      },
    },
  },
  plugins: [],
};
