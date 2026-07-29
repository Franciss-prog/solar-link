/** @type {import('tailwindcss').Config} */
const config = {
	content: ['./src/**/*.{html,js,svelte,ts}'],
	theme: {
		extend: {
			colors: {
				gold: '#FCA921',
				yellow: '#FBC832',
				goldLight: '#F4CE86',
				purple: '#7951D8',
				purpleLight: '#916DE1',
				purpleDark: '#5735A8',
				purpleDeep: '#2A0C6D',

				solar: '#FCA921',
				leaf: '#7951D8',
				night: '#170B36',
				surface: '#26134A',
				mutedborder: '#4A3580',
				textprimary: '#F5F1FF',
				textmuted: '#B6A8D9',
				danger: '#EF4444',
				blockchain: '#916DE1'
			}
		}
	}
};

export default config;
