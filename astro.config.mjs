import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';

export default defineConfig({
	site: 'https://whatmichaeldidnext.co.uk',
	integrations: [
		sitemap()
	]
});