/** @type {import('tailwindcss').Config} */
const config = {
	content: ['./src/**/*.{html,js,svelte,ts}'],
	theme: {
		extend: {
			colors: {
				solar: '#F59E0B',
				leaf: '#10B981',
				night: '#0F172A',
				surface: '#1E293B',
				mutedborder: '#334155',
				textprimary: '#F1F5F9',
				textmuted: '#94A3B8',
				danger: '#EF4444',
				blockchain: '#3B82F6'
			}
		}
	}
};

export default config;
