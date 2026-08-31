/**
 * quietandlightless.world — 完整反混淆源码
 *
 * 原始文件: raw/index.js (6853行, 混淆后 ~320KB)
 * 反混淆后: 本文件
 *
 * 文件结构:
 *   Part 1 (约6300行): Framer Motion 动画库 (第三方, 非ARG逻辑)
 *   Part 2 (约550行): ARG 核心逻辑 (倒计时、glyph映射、入场动画)
 *
 * Part 1 是标准的 Framer Motion (motion.dev) 动画库,
 * 经 javascript-obfuscator 混淆后打包进页面。
 * ARG 逻辑完全没有使用库的内部细节,仅通过 ha() 返回的 animate() 函数做 CSS 动画。
 * 因此 Part 1 用注释标注其功能,不做逐行展开。
 */

// ============================================================================
// Part 1: Framer Motion 动画库
// 来源: https://github.com/framer/motion (Motion One)
// 用途: 提供 animate(element, keyframes, options) API
// ARG代码仅通过 ga (= ha()) 调用此库做淡入淡出和位移动画
// ============================================================================

/* --- 字符串数组混淆器 (a0/a1/IIFE) ---
   原始混淆器结构: string array + base64 decoder + array rotation IIFE
   以下所有 cS(0xNNN) 调用已被替换为其解码后的字符串值
   所有 wrapper 对象 (如 a5["KEY"] = function(a,b){return a+b}) 已被内联
   所有十六进制算术常量 (如 0x22a*0xe+0x2227+0x71*-0x92) 已计算为十进制
*/

/* --- 工具函数 ---
   clamp(min, max, value)          — 数值钳制
   isNumber(value)                 — 判断是否为数字字符串
   isObject(value)                 — 判断是否为对象
   isZeroValue(value)              — 判断是否为 "0..." 格式
   memo(fn)                        — 懒求值缓存
   pipe(...fns)                    — 函数管道组合
   progress(from, to, value)       — 线性插值进度 [0,1]
   mix(a, b, t)                    — 线性混合 a + (b-a)*t
   wrap(min, max, value)           — 循环包裹
   interpolate(input, output, options) — 通用插值器
*/

/* --- 调度器 (frame loop) ---
   基于 requestAnimationFrame 的任务调度系统:
   - 8个阶段: setup → read → resolveKeyframes → preUpdate → update → preRender → render → postRender
   - 每帧依次执行所有阶段的队列
   - 全局 schedule/cancel/state 接口
*/

/* --- 颜色系统 ---
   支持格式: #hex, rgb(), rgba(), hsl(), hsla(), CSS var()
   - parse: 字符串 → {red, green, blue, alpha} 或 {hue, saturation, lightness, alpha}
   - transform: 颜色对象 → CSS字符串
   - mix: 两个颜色之间的插值
   - HSL ↔ RGB 转换
*/

/* --- 缓动函数 (Easing) ---
   linear, easeIn, easeOut, easeInOut, circIn, circOut, circInOut,
   backIn, backOut, backInOut, anticipate
   支持自定义贝塞尔曲线 [x1, y1, x2, y2] 和字符串名称查找
*/

/* --- 动画生成器 ---
   - KeyframesGenerator: 关键帧动画 (线性时间 → 值映射, 支持clamp/repeat/reverse/mirror)
   - SpringGenerator: 弹簧物理动画 (stiffness/damping/mass → 阻尼振荡方程)
   - InertiaGenerator: 惯性动画 (power/timeConstant/bounce → 指数衰减)
   - DecayGenerator: 衰减动画
   每个 generator 返回 { next(time) → {value, done}, calculatedDuration }
*/

/* --- 值类型系统 ---
   数字、颜色、CSS复合值 (如 "10px 20px" 或 "rgba(0,0,0,0.5)") 的解析与插值
   - test(value) → 判断类型
   - parse(string) → 结构化值
   - transform(structured) → CSS字符串
   - getAnimatableNone(value) → 用于 "from 0" 动画的初始值
*/

/* --- DOM 渲染引擎 ---
   - 测量元素: getBoundingClientRect, getComputedStyle
   - 计算 transform: translate/scale/rotate/skew 的矩阵合成
   - 布局投影: LayoutProjection (测量前后位置差, 应用FLIP动画)
   - SVG 渲染: SVG 属性动画 (path, strokeDasharray 等)
   - 样式应用: 将动画值写入 element.style
*/

/* --- 动画控制器 (ha / animate) ---
   ha(options) → animate(element, keyframes, options) → AnimationPlaybackControls
   
   用法: animate(el, {opacity: [0, 1]}, {duration: 0.1}).then(callback)
   
   返回值包含:
   - .finished: Promise<void> (动画完成时resolve)
   - .then(): .finished.then() 的快捷方式
   - .stop(): 停止动画
*/

// Framer Motion 库结束。以下为 ARG 专属逻辑。
// ha() 返回 animate 函数,赋值给 ga (全局动画入口)。
var ga = ha(); // ga = animate


// ============================================================================
// Part 2: ARG 核心逻辑
// ============================================================================

/**
 * 8个 glyph 图片的文件名哈希(不含扩展名)。
 * 通过 ya() 函数将八进制数字 0-7 映射到这个数组的不同位置。
 * 顺序经过打乱,不是 0-7 的自然顺序。
 */
var glyphHashes = [
    "5dad6d66",  // 索引0 → 数字3
    "6e1e98fb",  // 索引1 → 数字0
    "80a7ff9d",  // 索引2 → 数字5
    "6f33cb6e",  // 索引3 → 数字2
    "2d5de098",  // 索引4 → 数字7
    "210d58d4",  // 索引5 → 数字4
    "0f5e8956",  // 索引6 → 数字1
    "7051b5b1"   // 索引7 → 数字6
];

/**
 * 模逆元: 求满足 (a * x) % modulus === 1 的最小正整数 x。
 * 用途: 作为 ya() 置换函数的参数,打乱数字到glyph的映射。
 *
 * @param {number} a       - 底数
 * @param {number} modulus - 模数
 * @returns {number} 模逆元,如果不存在返回0
 */
function modInverse(a, modulus) {
    a = ((a % modulus) + modulus) % modulus; // 确保非负
    for (let x = 0; x < modulus; x++) {
        if ((a * x) % modulus === 1) return x;
    }
    return 0;
}

/**
 * 数字 → glyphHashes 数组索引的置换映射。
 *
 * 公式: ya(digit) = (((digit - 3) * modInverse(5, 8)) % 8 + 8) % 8
 * 其中 modInverse(5, 8) = 5 (因为 5*5=25≡1 mod 8)
 * 所以: ya(digit) = (((digit - 3) * 5) % 8 + 8) % 8
 *
 * 映射表:
 *   0 → 1 (数字0的glyph)
 *   1 → 6
 *   2 → 3
 *   3 → 0
 *   4 → 5
 *   5 → 2
 *   6 → 7
 *   7 → 4
 *
 * @param {number} digit - 八进制数字 0-7
 * @returns {number} glyphHashes 数组的索引
 */
function digitToHashIndex(digit) {
    var inverse = modInverse(5, 8); // = 5
    return (((digit - 3) * inverse) % 8 + 8) % 8;
}

/**
 * 数字 → glyph 图片路径
 * @param {number} digit - 八进制数字 0-7
 * @returns {string} 如 "/img/6e1e98fb.png"
 */
function digitToImagePath(digit) {
    return "/img/" + glyphHashes[digitToHashIndex(digit)] + ".png";
}

/**
 * 预加载所有8个 glyph 图片。
 * 创建 Image 对象,设置 src 触发浏览器下载。
 * onload 和 onerror 都 resolve,确保不因某个图片加载失败而卡住。
 * @returns {Promise<void[]>} 所有图片加载完成后 resolve
 */
function preloadGlyphs() {
    return Promise.all(glyphHashes.map((hash, index) => new Promise(resolve => {
        var img = new Image();
        img.onload = img.onerror = () => resolve();
        img.src = digitToImagePath(index);
    })));
}

/**
 * FNV 变体哈希函数。
 * 对每个输入字符串,遍历其字符的 charCodeAt(0),
 * 通过位运算累积到一个 32 位整数,最后将各字符串的结果 XOR 在一起。
 *
 * 内部 charHash(charCode):
 *   (charCode & 0xFF) + ((charCode >> 4) << 3 | (charCode >> 9))
 * 累积:
 *   h = (h << 5) | charHash(charCode)
 * 合并:
 *   result ^= h_per_string
 * 返回:
 *   result >>> 0 (转为无符号32位整数)
 *
 * @param {...string} strings - 要哈希的字符串
 * @returns {number} 32位无符号整数哈希值
 */
function hashAssetIds(...strings) {
    var charHash = charCode =>
        (charCode & 0xFF) + ((charCode >> 4) << 3 | (charCode >> 9));

    var result = 0;

    for (var str of strings) {
        var h = 0;
        for (var char of str) {
            h = (h << 5) | charHash(char.charCodeAt(0));
        }
        result ^= h;
    }

    return result >>> 0;
}

/**
 * 从页面 HTML 中收集所有带有 data-asset-id 属性的元素,
 * 提取其 data-asset-id 值,去重后计算哈希。
 *
 * HTML 中的 data-asset-id 值:
 *   d655bc64 — 所有 glyph 图像 (i1~i8 共用)
 *   556ca353 — 眼睛图标
 *   a95ef0fe — glow-1
 *   dbf6fe4a — glow-2
 *   aeba975c — glow-3
 *   17618b0c — glow-4
 *   22c573d3 — 文字区域
 *
 * @returns {number} 哈希值 = 1787788800 (= 2026-08-27 00:00:00 UTC 的 Unix 时间戳)
 */
function computeTargetTimestamp() {
    var elements = document.querySelectorAll("[data-asset-id]");
    var uniqueIds = new Set([...elements].map(el => el.dataset.assetId ?? ''));
    return hashAssetIds(...uniqueIds);
}

/**
 * 将十进制正整数转换为八进制字符串,再 parseInt 回十进制。
 * 例如: 8 → "10" → 10, 64 → "100" → 100, 511 → "777" → 777
 *
 * 实现方式: 不断取 num % 8 作为最低位,然后 num = floor(num / 8)
 *
 * @param {number} num - 非负整数
 * @returns {number} 八进制表示的数字 (如 wa(8) = 10)
 */
function toOctalNumber(num) {
    if (num === 0) return 0;

    var result = '';
    while (num > 0) {
        result = (num % 8) + result;
        num = Math.floor(num / 8);
    }
    return parseInt(result);
}

/**
 * 将当前剩余时间转换为 8 位八进制数字数组。
 *
 * 计算: remaining = max(0, hash - floor(timestamp_ms / 1000))
 * 即: 倒计时目标时间戳(秒) - 当前时间戳(秒),不为负
 * 然后: wa(remaining) 转为八进制数字 → 转字符串 → 补零到至少8位 → 取后8位 → 逐位 parseInt
 *
 * @param {number} timestampMs - 当前时间戳 (毫秒)
 * @param {number} targetSeconds - 目标时间戳 (秒) = 1787788800
 * @returns {number[]} 长度8的数组,每个元素是 0-7 的八进制数字
 */
function timestampToDigits(timestampMs, targetSeconds) {
    var remainingSeconds = Math.max(0, Math.floor(targetSeconds - timestampMs / 1000));
    var octalStr = toOctalNumber(remainingSeconds).toString().split('');

    // 补零到至少8位
    while (octalStr.length < 8) {
        octalStr.unshift('0');
    }

    // 取后8位,转为数字数组
    return octalStr.slice(-8).map(ch => parseInt(ch));
}

/**
 * glyph 图片切换动画: 淡出 → 换图 → 淡入。
 * 使用 Framer Motion 的 animate() 函数 (即 ga)。
 *
 * 流程:
 *   1. opacity 1→0, duration 0.1s (淡出)
 *   2. 设置新 src,等待 onload/onerror
 *   3. opacity 0→1, duration 0.1s (淡入)
 *
 * @param {HTMLImageElement} imgElement - 要切换的 <img> 元素
 * @param {string} newSrc - 新图片路径
 */
function crossfadeGlyph(imgElement, newSrc) {
    // 淡出
    ga(imgElement, { opacity: [1, 0] }, { duration: 0.1 })
        .then(() => new Promise(resolve => {
            // 等待新图片加载
            imgElement.onload = imgElement.onerror = () => {
                imgElement.onload = imgElement.onerror = null;
                resolve();
            };
            imgElement.src = newSrc;
        }))
        .then(() => {
            // 淡入
            ga(imgElement, { opacity: [0, 1] }, { duration: 0.1 });
        });
}

/**
 * 每秒调用: 计算当前剩余时间 → 8位八进制 → 更新 i1~i8 的 glyph 图片。
 * 仅当图片路径变化时才触发 crossfadeGlyph 动画 (避免每秒重复设置相同图片)。
 *
 * @param {number} targetTimestamp - 倒计时目标时间戳 (秒) = 1787788800
 */
function updateCountdown(targetTimestamp) {
    var digits = timestampToDigits(Date.now(), targetTimestamp);

    digits.forEach((digit, index) => {
        var imgElement = document.getElementById('i' + (index + 1));
        var newSrc = digitToImagePath(digit);

        // 比较当前 src 的 pathname 和新路径,不同才切换
        if (new URL(imgElement.src).pathname !== newSrc) {
            crossfadeGlyph(imgElement, newSrc);
        }
    });
}

/**
 * 初始化倒计时:
 *   1. 预加载所有8个 glyph 图片
 *   2. 从页面 data-asset-id 计算目标时间戳哈希
 *   3. 立即更新一次
 *   4. 设置每 1000ms 重复更新
 */
async function initCountdown() {
    await preloadGlyphs();
    var targetTimestamp = computeTargetTimestamp();

    updateCountdown(targetTimestamp);
    setInterval(() => {
        updateCountdown(targetTimestamp);
    }, 1000);
}

// ============================================================================
// DOM 元素引用 (模块加载时立即获取)
// ============================================================================

var eyeIcon     = document.querySelector(".icon-icon");              // 中心眼睛图标
var glowElements = document.querySelectorAll(".glow");                // 4个旋转光晕
var textChars    = [...document.querySelectorAll(".text-char")]      // "A catastrophe awaits" 的每个字符
                        .sort(() => Math.random() - 0.5);            // 随机打乱顺序
var fadeWrappers = [...document.querySelectorAll(".fade-wrapper")]   // 8个 glyph 的淡入包裹层
                        .sort(() => Math.random() - 0.5);
var glyphImgs   = [...document.querySelectorAll(".glyph")]           // 8个 glyph 图片元素
                        .sort(() => Math.random() - 0.5);

// ============================================================================
// 入场动画
// ============================================================================

/**
 * 页面入场动画:
 *   1. 启动倒计时 initCountdown()
 *   2. glyph 随机旋转 + 上下浮动 (无限循环, mirror模式)
 *   3. body 淡入 (opacity 0→1, 2s)
 *   4. glow 光晕淡入 (opacity 0→1, 2s, at -1)
 *   5. eye 图标淡入 (opacity 0→1, 2s, at -0.5)
 *   6. fade-wrapper 淡入 (opacity 0→1, 2s, 带随机延迟)
 *   7. text 文字逐字符上移+淡入 (1.5s, 带随机延迟)
 */
async function playEntranceAnimation() {
    // 启动倒计时
    initCountdown();

    // glyph 随机旋转和上下浮动
    glyphImgs.forEach(glyph => {
        ga(glyph, {
            rotate: ["0rad",
                     Math.random() * 0.1 - 0.05 + "rad"],  // 微小随机角度
            y: ["0px",
                Math.random() * 10 - 5 + "px"]            // 微小随机位移
        }, {
            duration: 5 + Math.random() * 10,             // 5-15秒一个周期
            repeat: Infinity,
            repeatType: "mirror"
        });
    });

    // 入场淡入动画序列
    var entranceAnimations = [
        // body 淡入
        [document.body, { opacity: [0, 1] }, { duration: 2 }],
        // glow 光晕淡入
        [glowElements, { opacity: [0, 1] }, { duration: 2, at: '-1' }],
        // eye 图标淡入
        [eyeIcon, { opacity: [0, 1] }, { duration: 2, at: '-0.5' }]
    ];

    // fade-wrapper 淡入 (带随机延迟, 从第2个开始并行)
    var fadeAnimations = fadeWrappers.map((el, i) => [
        el, { opacity: [0, 1] }, {
            duration: 2,
            delay: 1 + Math.random() * 2,
            at: i > 0 ? '<' : undefined  // 与前一个动画同时开始
        }
    ]);
    entranceAnimations.push(...fadeAnimations);

    // text 文字逐字符动画: 上移5px→0 + 淡入
    var textAnimations = textChars.map((el, i) => [
        el, {
            transform: ["translateY(5px)", "translateY(0px)"],
            opacity: [0, 1]
        }, {
            duration: 1.5,
            delay: Math.random() * 0.5,
            at: i > 0 ? '<' : undefined
        }
    ]);
    entranceAnimations.push(...textAnimations);

    // 并行执行所有入场动画
    await ga(entranceAnimations);
}

// ============================================================================
// 页面加载入口
// ============================================================================

window.onload = async () => {
    await playEntranceAnimation();
};

// ============================================================================
// 总结
// ============================================================================
//
// 倒计时目标: 1787788800 秒 = 2026-08-27 00:00:00 UTC (UTC+8: 08:00:00)
//
// 哈希计算:
//   hashAssetIds("d655bc64", "556ca353", "a95ef0fe", "dbf6fe4a",
//                "aeba975c", "17618b0c", "22c573d3") = 1787788800
//
// 倒计时流程:
//   1. 页面加载 → preloadGlyphs() 预加载8个glyph图片
//   2. computeTargetTimestamp() 从HTML的data-asset-id计算目标时间戳
//   3. updateCountdown() 计算剩余秒数 → 8位八进制 → 更新i1~i8图片
//   4. setInterval(updateCountdown, 1000) 每秒重复
//
// Glyph映射 (数字→图片):
//   0 → /img/6e1e98fb.png   (竖线+菱形+叶状装饰)
//   1 → /img/0f5e8956.png   (两个竖杠, 上下排列)
//   2 → /img/6f33cb6e.png   (双菱形堆叠, 沙漏形)
//   3 → /img/5dad6d66.png   (编织结, 六臂雪花)
//   4 → /img/210d58d4.png   (闪电锯齿, 对角线)
//   5 → /img/80a7ff9d.png   (断裂竖线, 之字形)
//   6 → /img/7051b5b1.png   (类"小"字形, 对角线+短杠)
//   7 → /img/2d5de098.png   (角度线条+碎裂碎片)
//
// 倒计时结束后:
//   remaining = 0 → 八进制 "00000000" → 所有glyph显示 ba(0) = /img/6e1e98fb.png
//   客户端无任何特殊事件触发 (无重定向/fetch/WebSocket/条件判断)
//   页面保持全零状态, 推测服务器端届时会更新内容
