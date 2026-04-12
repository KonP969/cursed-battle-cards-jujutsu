
import type { Config } from "tailwindcss";
import tailwindcssAnimate from "tailwindcss-animate";

export default {
	darkMode: ["class"],
	content: [
		"./pages/**/*.{ts,tsx}",
		"./components/**/*.{ts,tsx}",
		"./app/**/*.{ts,tsx}",
		"./src/**/*.{ts,tsx}",
	],
	prefix: "",
	theme: {
		container: {
			center: true,
			padding: '2rem',
			screens: {
				'2xl': '1400px'
			}
		},
		extend: {
			colors: {
				border: 'hsl(var(--border))',
				input: 'hsl(var(--input))',
				ring: 'hsl(var(--ring))',
				background: 'hsl(var(--background))',
				foreground: 'hsl(var(--foreground))',
				jjk: {
					bg: '#0e0e12',
					cyan: '#3bf5ff',
					purple: '#c77dff',
					dark: '#1A1F2C',
					light: '#f5f5f7',
				},
				primary: {
					DEFAULT: 'hsl(var(--primary))',
					foreground: 'hsl(var(--primary-foreground))'
				},
				secondary: {
					DEFAULT: 'hsl(var(--secondary))',
					foreground: 'hsl(var(--secondary-foreground))'
				},
				destructive: {
					DEFAULT: 'hsl(var(--destructive))',
					foreground: 'hsl(var(--destructive-foreground))'
				},
				muted: {
					DEFAULT: 'hsl(var(--muted))',
					foreground: 'hsl(var(--muted-foreground))'
				},
				accent: {
					DEFAULT: 'hsl(var(--accent))',
					foreground: 'hsl(var(--accent-foreground))'
				},
				popover: {
					DEFAULT: 'hsl(var(--popover))',
					foreground: 'hsl(var(--popover-foreground))'
				},
				card: {
					DEFAULT: 'hsl(var(--card))',
					foreground: 'hsl(var(--card-foreground))'
				},
				sidebar: {
					DEFAULT: 'hsl(var(--sidebar-background))',
					foreground: 'hsl(var(--sidebar-foreground))',
					primary: 'hsl(var(--sidebar-primary))',
					'primary-foreground': 'hsl(var(--sidebar-primary-foreground))',
					accent: 'hsl(var(--sidebar-accent))',
					'accent-foreground': 'hsl(var(--sidebar-accent-foreground))',
					border: 'hsl(var(--sidebar-border))',
					ring: 'hsl(var(--sidebar-ring))'
				}
			},
			borderRadius: {
				lg: 'var(--radius)',
				md: 'calc(var(--radius) - 2px)',
				sm: 'calc(var(--radius) - 4px)'
			},
			keyframes: {
				'accordion-down': {
					from: {
						height: '0'
					},
					to: {
						height: 'var(--radix-accordion-content-height)'
					}
				},
				'accordion-up': {
					from: {
						height: 'var(--radix-accordion-content-height)'
					},
					to: {
						height: '0'
					}
				},
				'flip': {
					'0%, 100%': { transform: 'rotateY(0deg)' },
					'50%': { transform: 'rotateY(180deg)' }
				},
				'shake': {
					'0%, 100%': { transform: 'translateX(0)' },
					'10%, 30%, 50%, 70%, 90%': { transform: 'translateX(-10px)' },
					'20%, 40%, 60%, 80%': { transform: 'translateX(10px)' }
				},
				'pulse-glow': {
					'0%, 100%': { boxShadow: '0 0 15px 5px rgba(59, 245, 255, 0.6), 0 0 30px 15px rgba(199, 125, 255, 0.4)' },
					'50%': { boxShadow: '0 0 25px 10px rgba(59, 245, 255, 0.8), 0 0 40px 25px rgba(199, 125, 255, 0.6)' }
				},
				'float': {
					'0%, 100%': { transform: 'translateY(0)' },
					'50%': { transform: 'translateY(-10px)' }
				},
				'domain-shake': {
					'0%, 100%': { transform: 'translateX(0) translateY(0)' },
					'10%': { transform: 'translateX(-8px) translateY(2px)' },
					'20%': { transform: 'translateX(8px) translateY(-2px)' },
					'30%': { transform: 'translateX(-6px) translateY(4px)' },
					'40%': { transform: 'translateX(6px) translateY(-4px)' },
					'50%': { transform: 'translateX(-4px) translateY(2px)' },
					'60%': { transform: 'translateX(4px) translateY(-2px)' },
					'70%': { transform: 'translateX(-2px) translateY(1px)' },
					'80%': { transform: 'translateX(2px) translateY(-1px)' },
					'90%': { transform: 'translateX(-1px) translateY(0)' },
				},
			},
			animation: {
				'accordion-down': 'accordion-down 0.2s ease-out',
				'accordion-up': 'accordion-up 0.2s ease-out',
				'flip': 'flip 1s ease-in-out',
				'shake': 'shake 0.5s cubic-bezier(.36,.07,.19,.97) both',
				'pulse-glow': 'pulse-glow 2s ease-in-out infinite',
				'float': 'float 6s ease-in-out infinite',
				'domain-shake': 'domain-shake 0.6s cubic-bezier(.36,.07,.19,.97) both',
			},
			backgroundImage: {
				'gradient-jjk': 'linear-gradient(135deg, rgba(59, 245, 255, 0.2), rgba(199, 125, 255, 0.2))',
			}
		}
	},
       plugins: [tailwindcssAnimate],
} satisfies Config;
