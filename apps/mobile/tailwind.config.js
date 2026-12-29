const plugin = require('tailwindcss/plugin');
const theme = require('./theme');

const names = Object.keys(theme.light);
const variables = (colors) => Object.fromEntries(names.map((name) => [`--${name}`, colors[name]]));

/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ['./src/**/*.{ts,tsx}'],
  // NativeWind crashes in the web preview with 'media'. The colours below still follow the
  // phone's setting, so use them instead of `dark:` classes.
  darkMode: 'class',
  presets: [require('nativewind/preset')],
  theme: {
    extend: {
      colors: Object.fromEntries(names.map((name) => [name, `var(--${name})`])),
    },
  },
  plugins: [
    plugin(({ addBase }) =>
      addBase({
        ':root': variables(theme.light),
        '@media (prefers-color-scheme: dark)': { ':root': variables(theme.dark) },
      }),
    ),
  ],
};
