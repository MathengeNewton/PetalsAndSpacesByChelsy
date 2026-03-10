/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: [
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
    "./pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        shop: {
          bg: 'var(--background)',
          fg: 'var(--foreground)',
          card: 'var(--card-bg)',
          border: 'var(--border)',
          muted: 'var(--muted)',
          accent: 'var(--accent)',
          'accent-hover': 'var(--accent-hover)',
          badge: 'var(--badge-bg)',
          'badge-fg': 'var(--badge-fg)',
          placeholder: 'var(--placeholder-bg)',
          'placeholder-fg': 'var(--placeholder-fg)',
          rose: 'var(--accent-rose)',
          pink: 'var(--accent-pink)',
          purple: 'var(--accent-purple)',
          red: 'var(--accent-red)',
          cream: 'var(--bg-cream)',
        },
      },
      backgroundImage: {
        'gradient-floral': 'linear-gradient(to right, var(--accent-pink), var(--accent-purple))',
        'gradient-rose': 'linear-gradient(to right, var(--accent-rose), var(--accent-red))',
      },
    },
  },
  plugins: [],
};
