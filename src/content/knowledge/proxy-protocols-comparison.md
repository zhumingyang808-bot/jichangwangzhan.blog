---
title: "VLESS、Trojan、Shadowsocks 与 Hysteria2 协议有什么差异？"
description: "对比四种主流机场代理协议的技术特点、加密方式、客户端支持情况以及在不同网络环境下的适用场景。"
pubDate: "2026-12-18"
updatedDate: "2026-12-18"
category: "协议原理"
primaryKeyword: "机场代理协议对比"
intent: "帮助用户理解不同代理协议的区别及对客户端选择的影响"
summary: "Shadowsocks 在专线机场中开销低、兼容性极广；Trojan 与 VLESS 依托标准 TLS 加密，握手稳定且生态成熟；Hysteria2 基于 QUIC/UDP 优化弱网丢包环境，但在部分严格限制 UDP 的校园网或公司内网可能受限。"
relatedLinks:
  - label: "VLESS 协议机场解析"
    href: "/guides/vless-reality-airport-trend/"
  - label: "Sing-box 客户端概览"
    href: "/knowledge/sing-box-client-overview/"
status: "ready"
---

## 协议本身决定速度吗？

很多新手会问：“是不是用 VLESS 一定比 Shadowsocks 快？”这是一个常见的误解。**真正决定你下载速度和晚高峰稳定性的，首先是物理线路（专线还是公网、机房带宽负载），其次才是传输协议。** 协议的作用是决定数据包如何封装、加密并被客户端正确识别。

了解四种主流协议的差异，主要是为了选对兼容的客户端，以及在特定网络环境下排查连通性问题。

## 四种主流协议特性对照

| 协议名称 | 底层传输特征 | 主要优势 | 常见客户端支持 |
|---|---|---|---|
| **Shadowsocks (SS)** | 轻量级流加密（AEAD） | 在 IEPL/IPLC 专线上加解密开销极低、速度快 | 全平台几乎所有客户端均支持 |
| **Trojan** | 伪装为标准 HTTPS (TLS) 流量 | 与正常网页 TLS 特征高度一致，穿透能力强 | Clash/Mihomo、Shadowrocket、v2rayN、Sing-box |
| **VLESS** | 无状态轻量化传输 + TLS/Reality | 去除冗余二次加密，握手快，现代生态主流 | Mihomo、Sing-box、Shadowrocket、v2rayN（旧版 Clash 不支持） |
| **Hysteria2** | 基于 UDP / QUIC 协议 | 在高丢包、高延迟的弱网环境下吞吐恢复能力强 | Mihomo、Sing-box、Shadowrocket |

## 四种协议的底层机制与常见误区

1. **Shadowsocks 在专线中的特殊性**：不要以为 SS 是“过时协议”。在 IEPL/IPLC 物理专线机场中，因为跨境段不经过公网干扰，许多服务商依然保留 Shadowsocks AEAD（如 `aes-128-gcm` 或 `chacha20-ietf-poly1305`），让客户端和服务端能以极低的 CPU 占用跑满千兆带宽，尤其适合老旧路由器或低功耗移动设备。但如果在纯公网直连环境下使用传统 SS，抗主动探测能力较弱。
2. **Trojan 的标准 HTTPS 伪装逻辑**：Trojan 直接复用标准 TLS 加密隧道，并在端口（通常为 443）后挂载正常的网页回落服务。对于中间网络设备而言，它的握手包与普通访问 HTTPS 网站高度相似，因此在各类中转线路上表现出稳定的长期可用性。
3. **VLESS 与 Reality 的轻量化演进**：早期的 VMess 协议自带一层加密，若再套上 TLS 会产生“双重加解密”开销。VLESS 彻底取消了协议层冗余加密，把安全交给外层 TLS 或更先进的 Reality 伪装技术（无需自备域名与证书即可模拟真实大站 TLS 指纹），既减少了握手延迟，也避免了 TLS-in-TLS 的特征识别问题。
4. **Hysteria2 的弱网加速与代价**：Hysteria2 基于 UDP 承载的 QUIC 协议，并引入主动拥塞控制算法。当跨洋公网链路出现 5%–15% 丢包时，传统 TCP 协议会大幅降速，而 Hysteria2 能更积极地重传并维持较高吞吐。但它的代价是依赖 UDP 通道，在部分限制 UDP 流量或对 UDP 严格限速（QoS）的网络中容易触发断流。

## 不同网络场景下的协议选择决策表

当你的机场订阅里同时包含多种协议节点（例如支持 VLESS、SS、Trojan 混合下发的 [快狸](/airports/kuaili/) 或 [唯兔云](/airports/weituyun/)）时，可根据自己所处的网络环境优先切换：

| 所处网络环境 | 推荐优先协议 | 备选协议 | 原因说明 |
|---|---|---|---|
| **家庭光纤 / 稳定宽带（专线机场）** | Shadowsocks / VLESS | Trojan | 物理专线丢包率极低，SS 与 VLESS 延迟低且 CPU 占用小 |
| **手机 4G/5G 移动网络（弱网通勤）** | Hysteria2 / VLESS | Trojan | 移动基站切换易丢包，Hysteria2 抗抖动和重连表现更好 |
| **校园网 / 公司内网 / 酒店 Wi-Fi** | Trojan / VLESS (TCP 443) | Shadowsocks | 许多内网防火墙会拦截或限速非标准端口与 UDP，443 端口 TCP/TLS 通过率最高 |
| **低性能老旧路由器或低端安卓机** | Shadowsocks | VLESS | 省去复杂的 TLS 握手计算，减少设备发热与卡顿 |

## 协议兼容与排障注意事项

1. **避免使用已停更的老旧客户端**：使用支持 VLESS 或 Hysteria2 的现代机场订阅时，桌面端请使用 **Clash Verge Rev** 或 **Mihomo Party**，移动端使用最新版的 **Shadowrocket**、**FlClash** 或 **Sing-box**。如果使用早已停止维护的原版 Clash for Windows，导入包含 VLESS 的订阅会直接报错或自动过滤掉全部 VLESS 节点，导致节点列表“凭空变少”。
2. **区分“节点不可用”与“UDP 被阻断”**：如果你发现 Hysteria2 节点在家里 Wi-Fi 正常、一到公司或学校就完全连不上（延迟测试直接 Timeout），大概率不是机场节点宕机，而是当前局域网拦截了 UDP 端口。此时无需联系客服报修，直接在节点列表里切换回基于 TCP 的 **VLESS** 或 **Trojan** 节点即可立刻恢复。
3. **游戏联机与语音通话对 UDP 转发的要求**：部分用户习惯通过代理软件开启虚拟网卡（TUN 模式）进行海外主机游戏联机或 Discord 语音通话，这类应用高度依赖稳定的 UDP 转发（NAT 类型与端口映射）。此时除了看节点协议本身（例如 Hysteria2 原生基于 UDP，Shadowsocks 和 VLESS 也可通过 UDP-over-TCP 转发），更要确认机场节点本身是否开启了 UDP 转发权限，以及本地客户端是否已开启 TUN 模式和节点配置中的 `udp: true` 选项。
4. **不要仅凭协议名称判断机场稳定性**：同样是 VLESS 协议，搭建在廉价单线公网 VPS 上的自建节点，在晚高峰依然会出现明显卡顿；而运行在优质中转或物理专线上的 Shadowsocks / Trojan 节点，日常浏览与高清视频播放依然非常流畅。选机场时，应先看线路架构、晚高峰冗余和运营口碑，再结合自己设备所处的网络环境挑选最顺手的协议节点。
