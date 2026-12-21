import tailwindcss from '@tailwindcss/vite';

// https://nuxt.com/docs/api/configuration/nuxt-config
export default defineNuxtConfig({
  compatibilityDate: '2025-07-15',
  devtools: { enabled: true },

  modules: ['@pinia/nuxt'],

  css: ['~/assets/css/main.css'],
  vite: { plugins: [tailwindcss()] },

  runtimeConfig: {
    public: {
      // URL do server (NestJS). Sobrescreva com NUXT_PUBLIC_API_BASE.
      apiBase: 'http://localhost:3001/api',
      // apps/fotografo (área do fotógrafo). Sobrescreva com NUXT_PUBLIC_FOTOGRAFO_URL.
      fotografoUrl: 'http://localhost:3002',
      // contato da plataforma no rodapé e na privacidade. NUXT_PUBLIC_CONTATO_EMAIL / _WHATSAPP; vazio = some.
      contatoEmail: 'bigtec07@gmail.com',
      // só dígitos, com DDI e DDD (vira link wa.me)
      contatoWhatsapp: '5588992369086',
      // instalador do desktop no R2 (página /download). NUXT_PUBLIC_INSTALADOR_URL / _VERSAO.
      instaladorUrl: 'https://clik-fotos.seupercurso.esp.br/app/SeuPercurso%20Clik_0.5.0_x64-setup.exe',
      instaladorVersao: '0.5.0',
    },
  },

  app: {
    head: {
      htmlAttrs: { lang: 'pt-BR' },
      meta: [
        { name: 'viewport', content: 'width=device-width, initial-scale=1' },
        { name: 'theme-color', content: '#0f172a' },
      ],
      link: [
        { rel: 'icon', href: '/favicon.ico' },
        { rel: 'icon', type: 'image/png', sizes: '192x192', href: '/icone.png' },
        { rel: 'apple-touch-icon', href: '/apple-touch-icon.png' },
      ],
    },
  },
});
