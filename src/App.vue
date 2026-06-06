<script setup lang="ts">
import { onLaunch, onShow, onHide } from '@dcloudio/uni-app'

onLaunch(() => {
  console.log('App Launch')
})

onShow(() => {
  console.log('App Show')
})

onHide(() => {
  console.log('App Hide')
})
</script>

<style lang="scss">
/* 阿里妈妈刀隶体 - 子集字体 (145KB) */
@font-face {
  font-family: 'AlimamaDaoLiTi';
  src: url('/static/fonts/AlimamaDaoLiTi.subset.woff2') format('woff2');
  font-weight: normal;
  font-style: normal;
  font-display: swap;
}

/* 全局基础样式 */
page {
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif;
  background-color: #F7F5F2;
  color: #1A1A1A;
  font-size: 28rpx;
  line-height: 1.6;
}

/* 品牌字体 - 用于标题和强调文字 */
.font-brand {
  font-family: 'AlimamaDaoLiTi', -apple-system, BlinkMacSystemFont, sans-serif;
}

/* 数据数字等宽字体 */
.font-mono {
  font-family: 'SF Mono', 'Menlo', 'Consolas', monospace;
}

/* 主色 */
.text-primary {
  color: #5A8F7B;
}

.bg-primary {
  background-color: #5A8F7B;
}

/* 安全区适配 */
.safe-area-bottom {
  padding-bottom: constant(safe-area-inset-bottom);
  padding-bottom: env(safe-area-inset-bottom);
}
</style>
