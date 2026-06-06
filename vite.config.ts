import { defineConfig } from 'vite'
import uni from '@dcloudio/vite-plugin-uni'
import path from 'path'

// 设置 HBuilderX 环境变量（模拟 HBuilderX 运行环境）
process.env.HX_APP_ROOT = process.env.HX_APP_ROOT || '/Applications/HBuilderX.app/Contents/HBuilderX'
process.env.UNI_HBUILDERX_PLUGINS = process.env.UNI_HBUILDERX_PLUGINS || '/Applications/HBuilderX.app/Contents/HBuilderX/plugins'
process.env.UNI_INPUT_DIR = process.env.UNI_INPUT_DIR || path.resolve(__dirname, 'src')
process.env.UNI_OUTPUT_DIR = process.env.UNI_OUTPUT_DIR || path.resolve(__dirname, 'dist/build/mp-weixin')

export default defineConfig({
  plugins: [uni()],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, 'src'),
    },
  },
})
