# yacd

A dashboard for sing-box, Clash and mihomo with four switchable interfaces. Based on [MetaCubeX/yacd-meta](https://github.com/MetaCubeX/yacd-meta).

[Open the dashboard](https://butukay.github.io/yacd/) · [Download the universal ZIP](https://butukay.github.io/yacd/dashboard.zip)

## Choose a dashboard

Each package includes all four interfaces, light and dark modes, and live traffic, memory, proxy, rule, connection and log views. The package sets the initial interface. A saved preference or a URL override takes priority.

| Device | Initial interface | Download |
| --- | --- | --- |
| Any browser | Automatic | [dashboard.zip](https://butukay.github.io/yacd/dashboard.zip) |
| Mac or MacBook | macOS | [dashboard-mac.zip](https://butukay.github.io/yacd/dashboard-mac.zip) |
| iPhone or iPad | iOS | [dashboard-iphone.zip](https://butukay.github.io/yacd/dashboard-iphone.zip) |
| OpenWrt router | LuCI | [dashboard-openwrt.zip](https://butukay.github.io/yacd/dashboard-openwrt.zip) |
| Linux, Windows or Android | Graphite Lavender | [dashboard-graphite-lavender.zip](https://butukay.github.io/yacd/dashboard-graphite-lavender.zip) |

Change the interface in **Config → Interface Style**. Automatic mode follows the browser platform and recognizes LuCI when embedded. Use the OpenWrt package if you want the router interface on every client, including browsers that access the router by IP address.

The OpenWrt package connects to the API on the same origin as the dashboard. For example, opening `http://router.lan/ui/` uses `http://router.lan` for HTTP and `ws://router.lan` for WebSockets. A reverse proxy must also forward API paths and WebSocket upgrades. Saved controllers and explicit URL options take precedence. Switching to the LuCI skin in another package only changes the appearance.

## Resize connection columns

In the **Connections** table, drag the right edge of a column header to resize it. Double-click the divider to restore its automatic width. Your browser remembers widths separately for each interface. **Connection settings → Custom columns → Reset columns** restores the default column list and order, and resets widths for the current interface.

## Use with sing-box

Set the dashboard URL in your client configuration. For a controller running locally on port 9090, open [the local dashboard](http://127.0.0.1:9090/ui/) once the files are installed.

```json
{
  "experimental": {
    "clash_api": {
      "external_controller": "127.0.0.1:9090",
      "external_ui": "dashboard",
      "external_ui_download_url": "https://butukay.github.io/yacd/dashboard.zip"
    }
  }
}
```

If an older dashboard is already installed, refresh its files using your client's dashboard update command or extract the new archive into the configured UI directory. Each ZIP has `index.html` at its root.

## URL options

Place query parameters before the hash route. For example, [open Overview in macOS dark mode](https://butukay.github.io/yacd/?skin=mac&theme=dark&lng=en#/home).

| Parameter | Accepted values |
| --- | --- |
| `skin` | `auto`, `graphite-lavender`, `iphone`, `mac`, `openwrt` |
| `theme` | `auto`, `dark`, `light` |
| `lng` | Interface language, English by default |
| `hostname`, `port` | Controller host and port |
| `secret` | Optional controller credential. Prefer entering it in the connection form. |
| `title` | Browser tab title |

## Development

```sh
bun install --frozen-lockfile
bun start
bun run typecheck
bun run lint
bun run build
```

Run `bun run package:dashboards` with `zip` and `unzip` installed to generate the site and all five archives in `public/`. Pushes to `master` publish them to GitHub Pages.
