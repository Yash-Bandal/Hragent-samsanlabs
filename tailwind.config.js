/** @type {import('tailwindcss').Config} */
module.exports = {
    content: [
        './pages/**/*.{js,ts,jsx,tsx,mdx}',
        './components/**/*.{js,ts,jsx,tsx,mdx}',
        './app/**/*.{js,ts,jsx,tsx,mdx}',
    ],
    theme: {
        extend: {
            colors: {
                outlook: {
                    blue: '#0078d4',
                    darkblue: '#005a9e',
                    lightblue: '#deecf9',
                    gray: '#f3f2f1',
                    darkgray: '#605e5c',
                },
                tech: {
                    purple: '#667eea',
                    pink: '#764ba2',
                    cyan: '#4facfe',
                    blue: '#00f2fe',
                }
            },
            fontFamily: {
                sans: ['Inter', 'Segoe UI', 'system-ui', 'sans-serif'],
                mono: ['JetBrains Mono', 'Courier New', 'monospace'],
            },
            animation: {
                'fade-in': 'fadeIn 0.5s ease-out',
                'slide-in': 'slideIn 0.5s ease-out',
                'pulse-glow': 'pulse-glow 2s ease-in-out infinite',
            },
            backgroundImage: {
                'gradient-tech': 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                'gradient-dark': 'linear-gradient(135deg, #0f2027 0%, #203a43 50%, #2c5364 100%)',
            },
            boxShadow: {
                'glow': '0 0 20px rgba(102, 126, 234, 0.5)',
                'glow-lg': '0 0 30px rgba(102, 126, 234, 0.7)',
            }
        },
    },
    plugins: [],
}
