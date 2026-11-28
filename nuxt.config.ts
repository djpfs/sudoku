import { existsSync, readFileSync } from 'node:fs'
import { LESSONS } from './app/utils/lessons'

const firebaseFile: Record<string, string> = existsSync('./firebase.config.json') ? JSON.parse(readFileSync('./firebase.config.json', 'utf8')) : {}

export default defineNuxtConfig({
  compatibilityDate: '2026-01-01',
  ssr: false,
  devtools: { enabled: false },
  runtimeConfig: {
    public: {
      firebase: {
        apiKey: process.env.NUXT_PUBLIC_FIREBASE_API_KEY || firebaseFile.apiKey || '',
        authDomain: process.env.NUXT_PUBLIC_FIREBASE_AUTH_DOMAIN || firebaseFile.authDomain || '',
        projectId: process.env.NUXT_PUBLIC_FIREBASE_PROJECT_ID || firebaseFile.projectId || '',
        appId: process.env.NUXT_PUBLIC_FIREBASE_APP_ID || firebaseFile.appId || '',
      },
    },
  },
  css: ['~/assets/css/main.css'],
  postcss: {
    plugins: {
      tailwindcss: {},
      autoprefixer: {},
    },
  },
  modules: ['@vite-pwa/nuxt'],
  routeRules: {
    '/sw.js': { headers: { 'cache-control': 'no-cache, no-store, must-revalidate' } },
    '/manifest.webmanifest': { headers: { 'cache-control': 'no-cache' } },
  },
  nitro: {
    prerender: {
      routes: LESSONS.map((l) => `/me/howto/${l.id}`),
    },
  },
  app: {
    head: {
      title: 'Sudoku',
      meta: [
        { name: 'viewport', content: 'width=device-width, initial-scale=1, viewport-fit=cover, maximum-scale=1, user-scalable=no' },
        { name: 'description', content: 'Sudoku offline, sem anúncios, com desafios diários, estatísticas e prêmios.' },
        { name: 'apple-mobile-web-app-capable', content: 'yes' },
        { name: 'mobile-web-app-capable', content: 'yes' },
        { name: 'apple-mobile-web-app-status-bar-style', content: 'black-translucent' },
        { name: 'apple-mobile-web-app-title', content: 'Sudoku' },
      ],
      link: [
        { rel: 'icon', href: '/favicon.svg', type: 'image/svg+xml' },
        { rel: 'apple-touch-icon', href: '/apple-touch-icon.png' },
      ],
      script: [
        {
          innerHTML:
            "try{var s=JSON.parse(localStorage.getItem('sudoku:settings')||'{}'),t=s.theme||'auto';if(t==='auto')t=matchMedia('(prefers-color-scheme: dark)').matches?'dark':(s.lightVariant||'light');document.documentElement.dataset.theme=t}catch(e){}",
        },
      ],
    },
  },
  pwa: {
    registerType: 'prompt',
    manifest: {
      name: 'Sudoku',
      short_name: 'Sudoku',
      description: 'Sudoku offline, sem anúncios, com desafios diários, estatísticas e prêmios.',
      lang: 'pt-BR',
      theme_color: '#111216',
      background_color: '#111216',
      display: 'standalone',
      orientation: 'portrait',
      start_url: '/',
      scope: '/',
      categories: ['games', 'puzzle'],
      icons: [
        { src: '/icon-192.png', sizes: '192x192', type: 'image/png' },
        { src: '/icon-512.png', sizes: '512x512', type: 'image/png' },
        { src: '/icon-maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
      ],
    },
    workbox: {
      navigateFallback: '/',
      globPatterns: ['**/*.{js,css,png,svg,ico,json,wav}', 'index.html'],
      cleanupOutdatedCaches: true,
    },
    client: {
      registerPlugin: false,
      installPrompt: false,
    },
    devOptions: {
      enabled: false,
    },
  },
})
