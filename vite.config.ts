import react from '@vitejs/plugin-react'
import path from 'node:path'
import { defineConfig } from 'vite'

export default defineConfig({
  base: './',
  plugins: [ react() ],
  build: {
    outDir: './buildReact'
  },
  server: {
    port: 3000
  },
  resolve: {
    alias: {
      'app': path.resolve(__dirname, 'src/app'),
      'pages': path.resolve(__dirname, 'src/pages'),
      'shared': path.resolve(__dirname, 'src/shared'),
      'ui': path.resolve(__dirname, 'src/shared/ui'),
      'features': path.resolve(__dirname, 'src/features')
    }
  }
})
