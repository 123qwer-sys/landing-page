/** @type {import('tailwindcss').Config} */
const sharedConfig = require('./assets/js/tailwind-config.js');

module.exports = {
  ...sharedConfig,
  content: [
    './*.html',
    './components/*.html',
    './assets/js/*.js',
  ],
  plugins: [
    require('@tailwindcss/forms'),
    require('@tailwindcss/container-queries'),
  ],
};
