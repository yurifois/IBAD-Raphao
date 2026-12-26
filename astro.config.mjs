import {defineConfig} from 'astro/config';
const v=process.env.VERCEL_PROJECT_PRODUCTION_URL&&'www.institutoibad.com.br'; // endereço principal
export default defineConfig({site:process.env.SITE||(v?'https://'+v:'http://localhost:8792'),server:{port:8792,host:'127.0.0.1'},devToolbar:{enabled:false}});
