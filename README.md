# yacd

Adaptive fork of [MetaCubeX/Yacd-meta](https://github.com/MetaCubeX/Yacd-meta) with automatic platform-matched interface styles for **Graphite Lavender**, **iPhone (iOS)**, **macOS**, and **OpenWrt LuCI**.

## Interface Styles

Switchable in **Config → Interface Style** (or automatically detected by platform when set to `Auto`):

- **Graphite Lavender** — calm dark/light palette from `graphite-lavender` (`#14121b` / `#1c1926` / `#c4b5fd`), default on Linux desktops.
- **iPhone** — iOS-inspired grouped cards, OLED dark & grouped light palettes, and a floating frosted-glass bottom tab bar on mobile with safe-area PWA support.
- **macOS** — translucent vibrant sidebar, macOS accent blue, and refined AppKit surfaces.
- **OpenWrt LuCI** — crisp technical router-admin layout and colors inspired by OpenWrt LuCI (`#0069d6` / `#0099e5`).

## Usage (`sing-box`)

Add to your `sing-box` `config.json`:

```json
{
  "experimental": {
    "clash_api": {
      "external_controller": "127.0.0.1:9090",
      "external_ui": "ui",
      "external_ui_download_url": "https://butukay.github.io/yacd/dashboard.zip"
    }
  }
}
```

## Supported URL Query Params

| Param      | Description                                                                        |
| ---------- | ---------------------------------------------------------------------------------- |
| `hostname` | Hostname of the Clash API backend                                                  |
| `port`     | Port of the Clash API backend                                                      |
| `secret`   | Clash API secret                                                                   |
| `theme`    | Color scheme (`auto`, `dark`, `light`)                                             |
| `skin`     | Interface style (`auto`, `graphite-lavender`, `iphone`, `mac`, `openwrt`)          |
| `title`    | Custom webpage title                                                               |

## Development

```sh
bun install
bun start
bun run build
```
