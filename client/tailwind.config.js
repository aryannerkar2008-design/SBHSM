/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        'saas-dark': '#0b0f1a',
        'saas-card': '#161e2d',
        'saas-border': '#2d3748',
        'saas-primary': '#3b82f6',
        'saas-secondary': '#6366f1',
        'status-safe': '#10b981',
        'status-warning': '#f59e0b',
        'status-critical': '#ef4444',
        'accent-glow': 'rgba(59, 130, 246, 0.5)',
      },
      backgroundImage: {
        'gradient-radial': 'radial-gradient(var(--tw-gradient-stops))',
        'premium-gradient': 'linear-gradient(135deg, #3b82f6 0%, #6366f1 100%)',
      },
      boxShadow: {
        'premium': '0 10px 30px -10px rgba(0, 0, 0, 0.5)',
        'glow': '0 0 20px rgba(59, 130, 246, 0.3)',
      }
    },
  },
  plugins: [],
}
