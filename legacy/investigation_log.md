# Arcaea ARG Investigation Log

## Target
- URL: https://quietandlightless.world
- Hosted on: AWS S3 + CloudFront (HKG1 edge)

## Page Structure
- Astro 框架构建的静态页面
- 黑色背景，紫色光晕，中心一只眼睛图标
- 背景图: chains.webp + portal.jpeg
- 4个旋转光晕 (glow-1~4.webp)
- 8个 glyph 图像位置 (i1~i8)，分布在左右两组
- 文字: "A catastrophe awaits"（浮动动画效果）
- Google Analytics: G-97XJCYNG0T
- `<title>` 为空 (LRM mark)
- `robots.txt`: `Disallow: /`
- `<meta name="cache-key" content="3f9a2c17">`
- `<meta name="generator-checksum" content="kqwzjxvg">`

## Glyph → 数字映射（八进制）

| 数字 | 文件名 | 描述 |
|------|--------|------|
| 0 | glyph_6e1e98fb.png | 垂直对称符号，中央菱形，两侧叶/羽毛状装饰 |
| 0 | glyph_88cec8fa.png | 与 6e1e98fb 相同（页面初始默认 glyph，不在 _a 数组中） |
| 1 | glyph_0f5e8956.png | 两个垂直短杠，上下排列（断裂的竖线） |
| 2 | glyph_6f33cb6e.png | 两个菱形垂直堆叠，沙漏/无限符号形 |
| 3 | glyph_5dad6d66.png | 复杂编织结，中心格状，六条延伸臂（雪花/无尽结） |
| 4 | glyph_210d58d4.png | 闪电/锯齿形，对角线排列 |
| 5 | glyph_80a7ff9d.png | 垂直线中间断裂，之字形/闪电中断 |
| 6 | glyph_7051b5b1.png | 类"小"字形，两组对角线+四个短竖杠 |
| 7 | glyph_2d5de098.png | 垂直发光符号，角度线条+碎裂碎片 |

## 倒计时机制

### 核心逻辑（解混淆后）
- **8位八进制倒计时**，8个 glyph 位置 (i1~i8) 各显示一个八进制数字
- **倒计时单位**: 秒
- **倒计时目标**: 2026-08-27 00:00:00 UTC (= UTC+8 的 08:00:00)
- **目标时间戳**: 1787788800 秒
- **更新间隔**: 1000ms (每秒)
- **计算方式**: `remaining = hashVal - floor(timestamp_ms / 1000)`
- `hashVal` 由页面所有 `data-asset-id` 属性值通过 `Sa()` 哈希函数计算得出
- `Ta(timestamp, hash)` 将剩余秒数转为8位八进制数字数组
- `ba(digit)` 将数字映射到对应的 glyph 图片路径 `/img/<hash>.png`
- `Da(hashVal)` 每秒更新 i1~i8 的 `src` 属性

### 哈希值计算
- 页面 HTML 中所有 `data-asset-id` 值: `d655bc64, 556ca353, a95ef0fe, dbf6fe4a, aeba975c, 17618b0c, 22c573d3`
- 去重后传入 `Sa()` FNV 变体哈希函数
- 结果: **1787788800** (= 2026-08-27 00:00:00 UTC 的 Unix 时间戳)

### 关键函数（反混淆后见 `assets/arg_logic_deobfed.js`）
- `Sa(...strings)`: FNV变体哈希，对每个字符串的 charCodeAt 做位运算后 XOR
- `Ca()`: 收集页面所有 `[data-asset-id]` 元素，去重后传给 `Sa()`
- `wa(n)`: 十进制 → 八进制字符串 → 解析回十进制整数
- `Ta(ts, hash)`: `wa(max(0, floor(hash - ts/1000)))` → 补零到8位 → 取后8位 → 逐位 parseInt
- `va(a, b)`: 模逆元 (modular inverse)
- `ya(digit)`: `((((digit - 3) * 5) % 8) + 8) % 8` — 置换函数，打乱数字到 _a 索引的映射
- `ba(digit)`: 返回 `/img/<_a[ya(digit)]>.png`
- `Ea(img, src)`: 淡出→换图→淡入动画 (0.1s + 0.1s)
- `Da(hash)`: 每秒调用，更新所有8个 glyph 图片（仅路径变化时才切换）
- `Oa()`: 初始化 — 预加载图片 → 计算哈希 → 立即更新 → 每秒 setInterval
- `Pa()`: 入场动画 — glyph随机旋转浮动 + body/glow/icon/text 淡入

### _a 数组与 ya 映射
```
_a[0] = "5dad6d66"  ← ya(3) → 数字 3
_a[1] = "6e1e98fb"  ← ya(0) → 数字 0
_a[2] = "80a7ff9d"  ← ya(5) → 数字 5
_a[3] = "6f33cb6e"  ← ya(2) → 数字 2
_a[4] = "2d5de098"  ← ya(7) → 数字 7
_a[5] = "210d58d4"  ← ya(4) → 数字 4
_a[6] = "0f5e8956"  ← ya(1) → 数字 1
_a[7] = "7051b5b1"  ← ya(6) → 数字 6
```

### HTML 中的 data-asset-id 值
| 元素 | data-asset-id |
|------|--------------|
| 所有 glyph 图像 (i1~i8) | d655bc64 |
| 眼睛图标 | 556ca353 |
| glow-1 | a95ef0fe |
| glow-2 | dbf6fe4a |
| glow-3 | aeba975c |
| glow-4 | 17618b0c |
| 文字区域 | 22c573d3 |

## 倒计时结束后的行为分析

### 客户端: 无特殊事件
- **没有重定向**: JS 中不存在 `location`/`redirect`/`href` 相关代码
- **没有网络请求**: 不存在 `fetch`/`XMLHttpRequest`/`WebSocket`/`EventSource`
- **没有 Service Worker**: 不存在 `serviceWorker`/`register` 相关代码
- **没有条件触发**: 不存在对倒计时归零的条件判断
- **没有隐藏内容**: 不存在 `hidden`/`secret`/`password`/`reveal` 等关键词
- 倒计时到达 0 后，`Math.max(0, ...)` 确保值不再变化
- 所有 8 个 glyph 显示 `ba(0)` = `/img/6e1e98fb.png`（数字 0 的符号）
- 页面会保持在这个全零状态

### 推测: 服务器端更新
- 页面托管在 AWS S3 + CloudFront
- `Last-Modified: Tue, 18 Aug 2026 05:14:45 GMT`
- S3 静态网站托管配置为对所有路径返回 index.html
- **最可能的情况**: 在 2026-08-27 00:00:00 UTC，S3 存储桶将被更新，提供新的 HTML/JS 内容
- 玩家需要在目标时间访问页面查看新内容

## 已下载资源
所有静态资源保存在 `D:\projects\ArcaeaARG\assets\`:
- page_source.html / .bak — 完整 HTML 源码 (原始 + 备份)
- index.js / .bak — 混淆后的 JS 主逻辑 (原始 + 备份)
- index_deobfed.js — 反混淆后的完整 JS (含 Framer Motion 库)
- arg_logic_deobfed.js — 反混淆后的核心 ARG 逻辑 (仅网站专属代码，带注释)
- ga_deobfed.js — 反混淆后的 Google Analytics 脚本
- index.css — 样式表
- glyph_*.png — 9个 glyph 图片（8个数字 + 初始默认 88cec8fa）
- eye_icon.png, glow-1~4.webp, chains.webp, portal.jpeg

## 分析脚本
- `decode.js` — 解码混淆字符串
- `decode_logic.js` — 提取并执行关键函数
- `decode_ga.js` — 解码内联 GA 脚本
- `deobfuscate.js` — 全量反混淆（替换所有字符串字面量）
- `analyze_countdown.js` — 计算哈希值、目标时间戳、倒计时分析

## 待探索
- 用户表示后续还有更多探索内容
- 在 2026-08-27 00:00:00 UTC 后重新访问页面，查看服务器是否更新了内容
