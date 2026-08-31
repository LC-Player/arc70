/**
 * quietandlightless.world — 反混淆后的核心 ARG 逻辑
 * 
 * 从 index.js 中提取的网站专属逻辑（去除 Framer Motion 动画库代码）
 * 原文件: raw/index.js (混淆后 ~319KB)
 * 反混淆后核心逻辑仅约 200 行
 */

// ====== 8 个 glyph 图片的哈希值（打乱顺序） ======
// 这 8 个哈希对应 8 个八进制数字，但通过 ya() 函数打乱了映射关系
var _a = [
    "5dad6d66",  // _a[0] → 数字 3
    "6e1e98fb",  // _a[1] → 数字 0
    "80a7ff9d",  // _a[2] → 数字 5
    "6f33cb6e",  // _a[3] → 数字 2
    "2d5de098",  // _a[4] → 数字 7
    "210d58d4",  // _a[5] → 数字 4
    "0f5e8956",  // _a[6] → 数字 1
    "7051b5b1"   // _a[7] → 数字 6
];

// ====== 模逆元：求 a3 在模 a4 下的乘法逆元 ======
// va(a, b) 返回满足 (a * x) % b === 1 的 x
var va = (a3, a4) => {
    a3 = ((a3 % a4) + a4) % a4;  // 确保正数
    for (let a7 = 0; a7 < a4; a7++)
        if ((a3 * a7) % a4 === 1) return a7;
    return 0;
};

// ====== 数字 → _a 数组索引（打乱映射） ======
// ya(digit) = ((((digit - 3) * 5) % 8) + 8) % 8
// 这是一个置换函数，将 0-7 映射到打乱的 _a 索引
// va(5, 8) = 5（因为 5*5=25≡1 mod 8）
var ya = digit => {
    let a4 = va(5, 8);  // = 5
    return (((digit - 3) * a4) % 8 + 8) % 8;
};

// ====== 数字 → glyph 图片路径 ======
// ba(0) = "/img/6e1e98fb.png"
// ba(1) = "/img/0f5e8956.png"
// ba(2) = "/img/6f33cb6e.png"
// ...etc
var ba = digit => "/img/" + _a[ya(digit)] + ".png";

// ====== 预加载所有 8 个 glyph 图片 ======
var xa = () => Promise.all(_a.map((hash, index) => new Promise(resolve => {
    let img = new Image();
    img.onload = img.onerror = () => resolve();
    img.src = ba(index);
})));

// ====== FNV 变体哈希函数 ======
// 对传入的每个字符串，遍历字符 charCodeAt，做位运算后 XOR 累加
// 最后无符号右移 0 位（转为无符号 32 位整数）
function Sa(...strings) {
    let hashFn = charCode => (charCode & 0xff) + (charCode >> 4 << 3 | charCode >> 9);
    let result = 0;
    for (let str of strings) {
        let h = 0;
        for (let char of str) {
            h = (h << 5) | hashFn(char.charCodeAt(0));
        }
        result ^= h;
    }
    return result >>> 0;
}

// ====== 收集页面所有 data-asset-id 属性值，计算哈希 ======
// 从 HTML 中提取: d655bc64, 556ca353, a95ef0fe, dbf6fe4a, aeba975c, 17618b0c, 22c573d3
// 去重后传给 Sa() 计算哈希
// 结果: Sa("d655bc64","556ca353","a95ef0fe","dbf6fe4a","aeba975c","17618b0c","22c573d3") = 1787788800
function Ca() {
    let elements = document.querySelectorAll("[data-asset-id]");
    return Sa(...new Set([...elements].map(el => el.dataset.assetId ?? '')));
}

// ====== 十进制 → 八进制字符串 → 解析回十进制整数 ======
// wa(0) = 0, wa(7) = 7, wa(8) = 10, wa(64) = 100, wa(511) = 777
var wa = num => {
    if (num === 0) return 0;
    let result = '';
    while (num > 0) {
        result = (num % 8) + result;
        num = Math.floor(num / 8);
    }
    return parseInt(result);
};

// ====== 时间戳 → 8 位八进制数字数组 ======
// Ta(timestamp_ms, hash_seconds)
// remaining_seconds = hash - floor(timestamp_ms / 1000)
// 如果已过期，remaining = 0（Math.max 确保非负）
// 将 remaining 转为八进制字符串，补零到至少 8 位，取后 8 位，逐位 parseInt
var Ta = (timestamp_ms, hash_seconds) => {
    let remaining = Math.max(0, Math.floor(hash_seconds - timestamp_ms / 1000));
    let octalStr = wa(remaining).toString().split('');
    while (octalStr.length < 8) octalStr.unshift('0');
    return octalStr.slice(-8).map(ch => parseInt(ch));
};

// ====== glyph 图片切换动画（淡出→换图→淡入） ======
function Ea(imgElement, newSrc) {
    // 淡出 (opacity 1→0, duration 0.1s)
    animate(imgElement, { opacity: [1, 0] }, { duration: 0.1 })
        .then(() => new Promise(resolve => {
            imgElement.onload = imgElement.onerror = () => {
                imgElement.onload = imgElement.onerror = null;
                resolve();
            };
            imgElement.src = newSrc;
        }))
        .then(() => {
            // 淡入 (opacity 0→1, duration 0.1s)
            animate(imgElement, { opacity: [0, 1] }, { duration: 0.1 });
        });
}

// ====== 每秒更新所有 8 个 glyph ======
// 计算当前剩余秒数 → 8 位八进制 → 更新 i1~i8 的图片
// 仅当图片路径变化时才触发 Ea 动画
var Da = hashVal => {
    Ta(Date.now(), hashVal).forEach((digit, index) => {
        let img = document.getElementById('i' + (index + 1));
        let newSrc = ba(digit);
        if (new URL(img.src).pathname !== newSrc) {
            Ea(img, newSrc);
        }
    });
};

// ====== 初始化倒计时 ======
async function Oa() {
    await xa();                           // 预加载所有 glyph 图片
    let hashVal = Ca();                   // 计算哈希 = 1787788800
    Da(hashVal);                          // 立即更新一次
    setInterval(() => Da(hashVal), 1000); // 每秒更新
}

// ====== 入场动画 ======
// Pa() 启动倒计时 Oa()，然后做入场动画:
// - glyph 随机旋转和上下浮动（无限循环，mirror 模式）
// - body 淡入 (0→1, 2s)
// - glow 光晕淡入 (0→1, 2s)
// - eye 图标淡入 (0→1, 2s, at -0.5)
// - fade-wrapper 淡入 (0→1, 2s, 带随机延迟)
// - text 文字逐字符上移淡入 (1.5s, 带随机延迟)
async function Pa() {
    Oa();  // 启动倒计时
    // ...glyph 随机旋转动画...
    // ...body/glow/icon/text 淡入动画...
}

// ====== 页面加载 ======
window.onload = async () => {
    await Pa();
};

// ===================================================================
// 分析结论
// ===================================================================
//
// 目标时间戳: 1787788800 秒 = 2026-08-27 00:00:00 UTC = 2026-08-27 08:00:00 (UTC+8)
//
// 哈希计算:
//   Sa("d655bc64","556ca353","a95ef0fe","dbf6fe4a","aeba975c","17618b0c","22c573d3")
//   = 1787788800
//
// 倒计时逻辑:
//   remaining = 1787788800 - floor(Date.now() / 1000)  // 秒
//   display  = wa(max(0, remaining))  // 转八进制
//   补零到 8 位，取后 8 位
//   每个 digit 通过 ya() 映射到 _a[] 索引，再通过 ba() 得到图片路径
//
// 倒计时结束后:
//   - remaining = 0 → 八进制 "00000000" → 所有 8 个 glyph 显示 ba(0) = /img/6e1e98fb.png
//   - 【客户端无任何特殊事件触发】
//   - 没有 redirect / fetch / WebSocket / ServiceWorker / 条件判断
//   - 页面会保持在全零状态，所有 glyph 显示数字 0 的符号
//   - 推测: 服务器端 (S3+CloudFront) 会在目标时间更新页面内容
//
// 更新间隔: 1000ms (每秒)
// ===================================================================
