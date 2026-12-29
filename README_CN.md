> Yet Another [Clash](https://github.com/yaling888/clash) [Dashboard](https://github.com/yaling888/clash-dashboard)

## 用法

安装[twemoji](https://github.com/mozilla/twemoji-colr/releases)以在 Windows 系统上更好地显示表情符号。

[在线打开 yacd](https://butukay.github.io/yacd/) 或下载 [通用版 dashboard.zip](https://butukay.github.io/yacd/dashboard.zip)。其他设备可选用 [macOS](https://butukay.github.io/yacd/dashboard-mac.zip)、[iPhone 和 iPad](https://butukay.github.io/yacd/dashboard-iphone.zip)、[OpenWrt LuCI](https://butukay.github.io/yacd/dashboard-openwrt.zip) 或 [Graphite Lavender](https://butukay.github.io/yacd/dashboard-graphite-lavender.zip) 版本。每个版本均可在设置中切换界面。

**支持的 URL 查询参数**

| 参数     | 描述                                                               |
| -------- | ------------------------------------------------------------------ |
| hostname | Clash 后端 API 的主机名（通常是`external-controller`的 host 部分） |
| port     | Clash 后端 API 的端口号（通常是`external-controller`的 port 部分） |
| secret   | Clash API 密钥（`config.yaml`中的"secret"）                        |
| theme    | UI 颜色方案（dark、light、auto）                                   |

## 开发部署

```sh
# 安装依赖库
# 你可以从 https://bun.sh 安装 bun
bun install

 # 启动开发服务器
 # 然后访问 http://127.0.0.1:3000
 bun start

 # 构建优化资源
 # 准备好部署的资源将在目录 `public` 中
 bun run build
```
