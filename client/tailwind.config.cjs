// tailwind.config.cjs

/** @type {import('tailwindcss').Config} */
module.exports = { // Use module.exports for CommonJS
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      // You can extend your theme here
    },
  },
  plugins: [
    require('@tailwindcss/typography'), // require is fine in a .cjs file
    // require('@tailwindcss/aspect-ratio'), // Uncomment if you need this plugin
  ],
};
