// tailwind.config.js
module.exports = {
  content: [
    "./app/**/*.{js,ts,jsx,tsx}",
    "./components/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        // 🎨 palette calendrier
        welivecalendar: {
          concert:  "#7E9EBE",
          festival: "#D9A66A",
          fete:     "#D3839A",
          sport:    "#835DA0",
          culture:  "#6AB399",
          national: "#B96E6E",
          default:  "#6B7280",
        },
      },
    },
  },
  plugins: [],
};
