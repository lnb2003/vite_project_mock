import vue from '@vitejs/plugin-vue'
import { defineConfig, loadEnv } from 'vite'
import { fileURLToPath, URL } from 'node:url'
import path from 'path'
// 引入svg需要用到插件
import { createSvgIconsPlugin } from 'vite-plugin-svg-icons'
// https://vite.dev/config/


export default defineConfig(({ mode }) => {
  //获取各种环境下对应的变量
  const env = loadEnv(mode, process.cwd())
  return {
    plugins: [vue(),
      createSvgIconsPlugin({
        iconDirs: [path.resolve(process.cwd(), 'src/assets/icons')],
        symbolId: 'icon-[dir]-[name]',
      }),
    ],
    resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url)),
    },
    },
    // scss全局变量配置
    css: {
    preprocessorOptions: {
      scss: {
        additionalData: '@use "@/styles/variable.scss" as *;'
      }
    }
    },
    //代理跨域
    server: env.VITE_ENABLE_MOCK === 'false' && env.VITE_APP_BASE_API && env.VITE_SERVER
      ? {
          proxy: {
            [env.VITE_APP_BASE_API]: {
              target: env.VITE_SERVER,
              changeOrigin: true,
              rewrite: (url) => url.slice(env.VITE_APP_BASE_API!.length) || '/',
            },
          },
        }
      : undefined,
  }
})
