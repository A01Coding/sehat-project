// /** @type {import('tailwindcss').Config} */
// module.exports = {
//   content: ["./index.html", "./src/**/*.{js,jsx}"],
//   theme: {
//     extend: {
//       colors: {
//         primary: "#2563eb", // blue-600
//         secondary: "#16a34a", // green-600
//         danger: "#dc2626", // red-600
//         soft: "#f8fafc",
//       },
//     },
//   },
//   plugins: [],
// };

/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      colors: {
        primary: "#2563eb",
        secondary: "#16a34a",
        danger: "#dc2626",
        soft: "#f8fafc",
      },
    },
  },
  plugins: [],
};
