import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { crx } from '@crxjs/vite-plugin'
import { resolve } from 'path'

// CRXJS manifest - single source of truth
const manifest = {
    manifest_version: 3 as const,
    name: 'LiveScribe',
    version: '1.0.0',
    description: 'Privacy-first live transcription, right in your browser. Audio stays on your device.',

    permissions: [
        'sidePanel' as const,
        'storage' as const,
        'offscreen' as const,
        'alarms' as const,
    ],

    action: {
        default_popup: 'src/popup/index.html',
        default_title: 'LiveScribe - Start Transcription',
        default_icon: {
            '16': 'public/icons/icon16.png',
            '48': 'public/icons/icon48.png',
            '128': 'public/icons/icon128.png',
        },
    },

    icons: {
        '16': 'public/icons/icon16.png',
        '48': 'public/icons/icon48.png',
        '128': 'public/icons/icon128.png',
    },

    side_panel: {
        default_path: 'src/sidepanel/index.html',
    },

    background: {
        service_worker: 'src/background/service-worker.ts',
        type: 'module' as const,
    },

    // CSP to allow WebAssembly (Whisper ONNX runtime)
    // Note: 'blob:' is forbidden in MV3, so we must ensure workers are built as files (see worker options below)
    content_security_policy: {
        extension_pages: "script-src 'self' 'wasm-unsafe-eval'; object-src 'self'; worker-src 'self';",
    },



    minimum_chrome_version: '116',
}

export default defineConfig({
    plugins: [
        react({
            jsxRuntime: 'automatic',
        }),
        crx({ manifest }),
    ],
    resolve: {
        alias: {
            '@': resolve(__dirname, './src'),
        },
    },
    build: {
        target: 'esnext',
        minify: false,
        rollupOptions: {
            input: {
                // Include offscreen document in build
                offscreen: resolve(__dirname, 'src/background/offscreen.html'),
                // Include permission page in build
                permission: resolve(__dirname, 'src/permission/permission.html'),
            },
        },
    },
    esbuild: {
        jsx: 'automatic',
        jsxImportSource: 'react',
    },
    worker: {
        format: 'es',
    },
})
