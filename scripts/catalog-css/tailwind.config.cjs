// Build from this directory with npm ci and npm run build after changing utility classes.
// The CDN version previously compiled these same plugins and theme in every browser.
module.exports = {
  content: {
    relative: true,
    files: [
      '../../pages/{estudios,laboratorio}*.js',
      '../../pages/templates/*.js',
      '../../components/*.js',
      '../../public/navidad/*.js',
      '../../public/luna-patients.js',
    ],
  },
  plugins: [require('@tailwindcss/forms'), require('@tailwindcss/container-queries')],
  darkMode: "class",
  theme: {
    extend: {
      colors: {
        primary: "#9d2320",
        "background-light": "#faf9f7",
        "background-dark": "#101a23",
        ink: "#19242d",
        soft: "#606a71",
      },
      fontFamily: {
        display: ["Manrope", "sans-serif"],
      },
      boxShadow: {
        soft: "0 10px 30px rgba(80, 20, 20, 0.08)",
        card: "0 14px 38px rgba(60, 10, 10, 0.10)",
        glow: "0 18px 45px rgba(199, 5, 5, 0.14)",
      },
      borderRadius: {
        DEFAULT: "0.25rem",
        lg: "0.5rem",
        xl: "0.75rem",
        "2xl": "1rem",
        "3xl": "1.5rem",
        full: "9999px",
      },
    },
  },
};
