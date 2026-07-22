/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./src/**/*.{js,jsx,ts,tsx}",
    "./public/index.html",
  ],
  theme: {
    extend: {},
  },
  // Safelist common bracket/utility patterns so PostCSS/Tailwind purge
  // doesn't accidentally remove dynamic or arbitrary classes used
  // across landing pages (e.g. bg-[#FAFCFF], min-h-[520px]).
  safelist: [
  { pattern: /grid-/ },
  { pattern: /col-span-/ },
],
  plugins: [],
};
