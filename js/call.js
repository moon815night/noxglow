/* ============================================================
 * call.js
 * 作用：「一一」呼叫功能模块，包含呼叫状态机、Canvas 动画
 *       （心形/菱形/圆形等半边图案绘制）、倒计时与窗口自适应。
 * 依赖 core.js 中的 DEFAULT_CALL_CONFIG / CALL_FAIL_PATTERNS /
 *       STORAGE_KEYS / toast / showCards 等全局变量与函数。
 * 注意：DEFAULT_CALL_CONFIG 与 CALL_FAIL_PATTERNS 已在 core.js
 *       中声明，此处直接引用，不再重复定义。
 * ============================================================ */

// 配置对象（引用 core.js 中的 DEFAULT_CALL_CONFIG 作为默认值）
let callConfig = { ...DEFAULT_CALL_CONFIG };
function loadCallConfig() { try { const raw = localStorage.getItem(STORAGE_KEYS.callConfig); if (raw) { const saved = JSON.parse(raw); callConfig = Object.assign({}, DEFAULT_CALL_CONFIG, saved); } } catch (e) { callConfig = { ...DEFAULT_CALL_CONFIG }; } }
function saveCallConfig() { try { localStorage.setItem(STORAGE_KEYS.callConfig, JSON.stringify(callConfig)); } catch (e) {} }

// 状态机
let callAnimRAF = null;
let callCountdownRAF = null;
let callPhase = 'idle'; // idle | line | pattern | showing | countdown
let callLastSuccess = null;
let callFailPattern = 'half_diamond';
// CALL_FAIL_PATTERNS 已在 core.js 中声明

// 元素引用
const callOverlay = document.getElementById('callOverlay');
const callInitialStage = document.getElementById('callInitialStage');
const callPhoneStage = document.getElementById('callPhoneStage');
const callCountdownStage = document.getElementById('callCountdownStage');
const callCtaBtn = document.getElementById('callStartBtn');
const callPhoneName = document.getElementById('callPhoneName');
const callPhoneScreen = document.getElementById('callPhoneScreen');
const callCanvas = document.getElementById('callCanvas');
const callStatusPill = document.getElementById('callStatusPill');
const callStatusText = document.getElementById('callStatusText');
const callResultBlock = document.getElementById('callResultBlock');
const callResultText = document.getElementById('callResultText');
const callActionRow = document.getElementById('callActionRow');

// 进入/退出功能页
function openCallPage() {
    loadCallConfig();
    callPhoneName.textContent = callConfig.contactName || '一一';
    applyCallBg();
    resetCallToInitial();
    callOverlay.style.display = 'flex';
    callOverlay.classList.add('call-initial-bg');
    callOverlay.dataset.opened = '1';
}
function closeCallPage() {
    cancelCallAnimation();
    callOverlay.style.display = 'none';
    callOverlay.classList.remove('call-initial-bg');
    delete callOverlay.dataset.opened;
    // 关闭后重新显示功能页
    showCards();
}
function applyCallBg() {
    const screen = callPhoneScreen;
    if (callConfig.bgType === 'image' && callConfig.bgImage) {
        screen.style.setProperty('--call-screen-bg', 'url(' + callConfig.bgImage + ') center/cover no-repeat');
        screen.classList.add('has-image-bg');
    } else {
        screen.style.setProperty('--call-screen-bg', callConfig.bgColor || DEFAULT_CALL_CONFIG.bgColor);
        screen.classList.remove('has-image-bg');
    }
}
function resetCallToInitial() {
    cancelCallAnimation();
    callInitialStage.style.display = 'flex';
    callPhoneStage.style.display = 'none';
    callCountdownStage.style.display = 'none';
    callResultBlock.style.display = 'none';
    callResultText.classList.remove('show');
    callActionRow.classList.remove('show');
    callActionRow.innerHTML = '';
    callStatusPill.classList.remove('fade-out');
    callStatusPill.style.display = '';
    callStatusText.textContent = '呼叫中…';
    callCtaBtn.classList.remove('fade-out');
    const c = callCanvas.getContext('2d');
    c.clearRect(0, 0, callCanvas.width, callCanvas.height);
}
function cancelCallAnimation() {
    if (callAnimRAF) { cancelAnimationFrame(callAnimRAF); callAnimRAF = null; }
    if (callCountdownRAF) { cancelAnimationFrame(callCountdownRAF); callCountdownRAF = null; }
}

// 点击「一一」按钮
callCtaBtn.addEventListener('click', () => {
    callCtaBtn.classList.add('fade-out');
    setTimeout(() => {
        callInitialStage.style.display = 'none';
        callPhoneStage.style.display = 'flex';
        runCallAnimation();
    }, 500);
});

// 入口卡片点击（已通过 patpatStatusPage 事件委派处理，此处仅保留引用）
const featureCardCall = document.getElementById('featureCardCall');

// 退出键
const callExitBtn = document.getElementById('callExitBtn');
if (callExitBtn) callExitBtn.addEventListener('click', () => closeCallPage());

// ============== Canvas 动画 ==============
function easeInOutCubic(t) { return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; }

function resizeCallCanvas() {
    const wrap = callCanvas.parentElement;
    const dpr = Math.max(1, window.devicePixelRatio || 1);
    const w = wrap.clientWidth;
    const h = wrap.clientHeight;
    callCanvas.width = Math.floor(w * dpr);
    callCanvas.height = Math.floor(h * dpr);
    callCanvas.style.width = w + 'px';
    callCanvas.style.height = h + 'px';
    const ctx = callCanvas.getContext('2d');
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
}

function runCallAnimation() {
    cancelCallAnimation();
    resizeCallCanvas();
    // 随机成功/失败
    const successRate = Math.max(0, Math.min(100, Number(callConfig.successRate) || 50));
    const isSuccess = Math.random() * 100 < successRate;
    callLastSuccess = isSuccess;
    callFailPattern = CALL_FAIL_PATTERNS[Math.floor(Math.random() * CALL_FAIL_PATTERNS.length)];

    // 两段：1) 横向线条从无到有延伸 2) 交汇后立即向上转折绘制图案（无竖线）
    const seg1 = (Number(callConfig.lineDuration) || 3) * 1000;
    const seg2 = (Number(callConfig.patternDuration) || 4) * 1000;
    const total = seg1 + seg2;
    const startT = performance.now();
    callPhase = 'line';

    function step(now) {
        const elapsed = now - startT;
        const ctx = callCanvas.getContext('2d');
        const dpr = Math.max(1, window.devicePixelRatio || 1);
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        const w = callCanvas.clientWidth, h = callCanvas.clientHeight;
        ctx.clearRect(0, 0, w, h);

        const midY = h / 2;
        const centerX = w / 2;
        const lineW = Math.min(3, Math.max(2, Math.round(w / 180)));
        const lineColor = callConfig.lineColor || DEFAULT_CALL_CONFIG.lineColor;
        // 图案尺寸
        const heartSize = Math.min(h * 0.62, w * 0.4);

        ctx.strokeStyle = lineColor;
        ctx.lineWidth = lineW;
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';

        if (elapsed < seg1) {
            // 段1：左右两线从无到有向中心延伸（空→满）
            callPhase = 'line';
            const t = easeInOutCubic(elapsed / seg1);
            const leftEndX = t * centerX;
            const rightEndX = w - t * centerX;
            ctx.beginPath();
            ctx.moveTo(0, midY); ctx.lineTo(leftEndX, midY);
            ctx.moveTo(w, midY); ctx.lineTo(rightEndX, midY);
            ctx.stroke();
        } else {
            // 段2：交汇后立即向上转折绘制图案——无竖线，交汇点=爱心尖端
            callPhase = 'pattern';
            const patT = easeInOutCubic(Math.min(1, (elapsed - seg1) / seg2));
            // 画两条已完成交汇的横线
            ctx.beginPath();
            ctx.moveTo(0, midY); ctx.lineTo(centerX, midY);
            ctx.moveTo(w, midY); ctx.lineTo(centerX, midY);
            ctx.stroke();
            // 从交汇点向上绘制图案（尖端朝下，交汇点=尖端）
            drawHalfPattern(ctx, 'right', centerX, midY, heartSize, patT, isSuccess);
            drawHalfPattern(ctx, 'left', centerX, midY, heartSize, patT, isSuccess);

            if (elapsed >= total) {
                callPhase = 'showing';
                finishCallAnimation(isSuccess);
                return;
            }
        }
        callAnimRAF = requestAnimationFrame(step);
    }
    callAnimRAF = requestAnimationFrame(step);
}

// 绘制半边图案
function drawHalfPattern(ctx, side, cx, cy, size, t, isSuccess) {
    const successColor = callConfig.successColor || DEFAULT_CALL_CONFIG.successColor;
    const failColor = callConfig.failColor || DEFAULT_CALL_CONFIG.failColor;
    if (side === 'right') {
        // 右侧永远画半颗爱心（描边）
        drawHalfHeart(ctx, cx, cy, size, 1, t, successColor);
    } else {
        if (isSuccess) {
            drawHalfHeart(ctx, cx, cy, size, -1, t, successColor);
        } else {
            drawHalfOther(ctx, cx, cy, size, -1, t, failColor, callFailPattern);
        }
    }
}

// 半颗爱心（dir: 1=右半, -1=左半），从交汇点(底部尖端)向上绘制到顶部V
function drawHalfHeart(ctx, cx, cy, size, dir, t, color) {
    ctx.save();
    ctx.strokeStyle = color;
    ctx.lineWidth = Math.max(2, size * 0.04);
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    const steps = 80;
    const sx = size / 32, sy = size / 28;
    // 从底部尖端(a=π)向上绘制到顶部V(a=0)，drawEnd从π逐步减小到0
    const startA = Math.PI;
    const endA = 0;
    const drawEnd = startA + (endA - startA) * t;
    ctx.beginPath();
    let first = true;
    for (let i = 0; i <= steps; i++) {
        const a = startA + (endA - startA) * (i / steps);
        if (dir > 0 ? (a < drawEnd) : (a < drawEnd)) break;
        let hx = 16 * Math.pow(Math.sin(a), 3);
        const hy = 13 * Math.cos(a) - 5 * Math.cos(2 * a) - 2 * Math.cos(3 * a) - Math.cos(4 * a);
        if (dir < 0) hx = -hx;
        const px = cx + hx * sx;
        // 尖端(tip, a=π)在交汇点cy，顶部V(a=0)在上方（画布y轴向下故用减号）
        const py = cy - (hy + 17) * sy;
        if (first) { ctx.moveTo(px, py); first = false; } else { ctx.lineTo(px, py); }
    }
    ctx.stroke();
    ctx.restore();
}

// 失败的左侧：轴对称图案的一半（描边），从交汇点向上方展开
function drawHalfOther(ctx, cx, cy, size, dir, t, color, kind) {
    ctx.save();
    ctx.strokeStyle = color;
    ctx.lineWidth = Math.max(2, size * 0.04);
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    const halfW = size * 0.5;
    const totalH = size * 0.9;
    const r = size * 0.45;
    const dx = -1;
    const drawTo = t;
    ctx.beginPath();
    // 所有图案从交汇点向上方绘制（y为负方向）
    if (kind === 'half_diamond') {
        const pts = [
            { x: 0, y: 0 },
            { x: dx * halfW, y: -totalH / 2 },
            { x: 0, y: -totalH }
        ];
        const seg = drawTo * (pts.length - 1);
        const segI = Math.floor(seg);
        const segT = seg - segI;
        ctx.moveTo(cx + pts[0].x, cy + pts[0].y);
        for (let i = 1; i <= segI && i < pts.length; i++) ctx.lineTo(cx + pts[i].x, cy + pts[i].y);
        if (segI < pts.length - 1) {
            const a = pts[segI], b = pts[segI + 1];
            ctx.lineTo(cx + (a.x + (b.x - a.x) * segT), cy + (a.y + (b.y - a.y) * segT));
        }
    } else if (kind === 'half_circle') {
        // 半圆弧向上
        const cxL = dx * r, cyL = -r;
        const startA = Math.PI / 2;
        const endA = -Math.PI / 2;
        const drawEnd = startA + (endA - startA) * drawTo;
        ctx.moveTo(cx, cy);
        ctx.arc(cx + cxL, cy + cyL, r, startA, drawEnd, true);
    } else if (kind === 'half_square') {
        const pts = [
            { x: 0, y: 0 },
            { x: dx * halfW, y: 0 },
            { x: dx * halfW, y: -totalH },
            { x: 0, y: -totalH }
        ];
        const seg = drawTo * (pts.length - 1);
        const segI = Math.floor(seg);
        const segT = seg - segI;
        ctx.moveTo(cx + pts[0].x, cy + pts[0].y);
        for (let i = 1; i <= segI && i < pts.length; i++) ctx.lineTo(cx + pts[i].x, cy + pts[i].y);
        if (segI < pts.length - 1) {
            const a = pts[segI], b = pts[segI + 1];
            ctx.lineTo(cx + (a.x + (b.x - a.x) * segT), cy + (a.y + (b.y - a.y) * segT));
        }
    } else if (kind === 'half_triangle') {
        const pts = [
            { x: 0, y: 0 },
            { x: dx * halfW, y: -totalH },
            { x: 0, y: -totalH }
        ];
        const seg = drawTo * (pts.length - 1);
        const segI = Math.floor(seg);
        const segT = seg - segI;
        ctx.moveTo(cx + pts[0].x, cy + pts[0].y);
        for (let i = 1; i <= segI && i < pts.length; i++) ctx.lineTo(cx + pts[i].x, cy + pts[i].y);
        if (segI < pts.length - 1) {
            const a = pts[segI], b = pts[segI + 1];
            ctx.lineTo(cx + (a.x + (b.x - a.x) * segT), cy + (a.y + (b.y - a.y) * segT));
        }
    } else if (kind === 'half_star') {
        const cxL = dx * halfW * 0.5, cyL = -totalH * 0.5;
        const ro = halfW * 0.9, ri = halfW * 0.35;
        const pts = [];
        for (let i = 0; i < 10; i++) {
            const a = Math.PI / 2 + i * Math.PI / 5;
            const rad = i % 2 === 0 ? ro : ri;
            const x = cxL + rad * Math.cos(a);
            if (x > 0) continue;
            pts.push({ x: x, y: cyL + rad * Math.sin(a) });
        }
        pts.sort((a, b) => a.y - b.y);
        const seg = drawTo * (pts.length - 1);
        const segI = Math.floor(seg);
        const segT = seg - segI;
        if (pts.length > 0) {
            ctx.moveTo(cx + pts[0].x, cy + pts[0].y);
            for (let i = 1; i <= segI && i < pts.length; i++) ctx.lineTo(cx + pts[i].x, cy + pts[i].y);
            if (segI < pts.length - 1) {
                const a = pts[segI], b = pts[segI + 1];
                ctx.lineTo(cx + (a.x + (b.x - a.x) * segT), cy + (a.y + (b.y - a.y) * segT));
            }
        }
    } else if (kind === 'half_hexagon') {
        const pts = [
            { x: 0, y: 0 },
            { x: dx * halfW * 0.866, y: -totalH / 2 },
            { x: 0, y: -totalH }
        ];
        const seg = drawTo * (pts.length - 1);
        const segI = Math.floor(seg);
        const segT = seg - segI;
        ctx.moveTo(cx + pts[0].x, cy + pts[0].y);
        for (let i = 1; i <= segI && i < pts.length; i++) ctx.lineTo(cx + pts[i].x, cy + pts[i].y);
        if (segI < pts.length - 1) {
            const a = pts[segI], b = pts[segI + 1];
            ctx.lineTo(cx + (a.x + (b.x - a.x) * segT), cy + (a.y + (b.y - a.y) * segT));
        }
    }
    ctx.stroke();
    ctx.restore();
}

// 动画结束：定格 + 显示文字 + 显示按钮
function finishCallAnimation(isSuccess) {
    callAnimRAF = null;
    callStatusPill.classList.add('fade-out');
    setTimeout(() => { callStatusPill.style.display = 'none'; }, 400);
    setTimeout(() => {
        callResultBlock.style.display = 'block';
        callResultText.textContent = isSuccess ? callConfig.successText : callConfig.failText;
        callResultText.classList.add('show');
        callActionRow.innerHTML = '';
        if (isSuccess) {
            callActionRow.appendChild(makeCallActionBtn('接通', 'btn-accept', () => closeCallPage()));
            callActionRow.appendChild(makeCallActionBtn('挂断', 'btn-hangup', () => closeCallPage()));
        } else {
            callActionRow.appendChild(makeCallActionBtn('接通', 'btn-accept', () => closeCallPage()));
            callActionRow.appendChild(makeCallActionBtn('再次拨打', 'btn-recall', () => startCallCountdown()));
            callActionRow.appendChild(makeCallActionBtn('挂断', 'btn-hangup', () => closeCallPage()));
        }
        setTimeout(() => callActionRow.classList.add('show'), 60);
    }, 1000);
}
function makeCallActionBtn(text, cls, onClick) {
    const b = document.createElement('button');
    b.className = 'call-action-btn ' + cls;
    b.textContent = text;
    b.addEventListener('click', onClick);
    return b;
}

// 再次拨打：倒计时
function startCallCountdown() {
    callResultText.classList.remove('show');
    callActionRow.classList.remove('show');
    setTimeout(() => {
        callResultBlock.style.display = 'none';
        callPhoneStage.style.display = 'none';
        callCountdownStage.style.display = 'flex';
        runCountdown(callConfig.countdownSeconds || 3);
    }, 400);
}
function runCountdown(seconds) {
    cancelCallAnimation();
    const dots = [
        document.querySelector('.call-countdown-dot-1'),
        document.querySelector('.call-countdown-dot-2'),
        document.querySelector('.call-countdown-dot-3')
    ];
    const hand = document.getElementById('callCountdownHand');
    dots.forEach(d => d.classList.remove('show'));
    hand.setAttribute('transform', 'rotate(0 60 60)');
    const startT = performance.now();
    const dur = seconds * 1000;
    function step(now) {
        const elapsed = now - startT;
        const t = Math.min(1, elapsed / dur);
        const angle = t * 360;
        hand.setAttribute('transform', 'rotate(' + angle + ' 60 60)');
        if (t > 0.01) dots[0].classList.add('show');
        if (t > 0.34) dots[1].classList.add('show');
        if (t > 0.67) dots[2].classList.add('show');
        if (t >= 1) {
            callCountdownRAF = null;
            setTimeout(() => {
                callCountdownStage.style.display = 'none';
                callInitialStage.style.display = 'flex';
                callCtaBtn.classList.remove('fade-out');
                callStatusPill.style.display = '';
                callStatusPill.classList.remove('fade-out');
            }, 200);
            return;
        }
        callCountdownRAF = requestAnimationFrame(step);
    }
    callCountdownRAF = requestAnimationFrame(step);
}

// 自适应
let callResizeTimer = null;
window.addEventListener('resize', () => {
    if (!callOverlay || callOverlay.style.display === 'none') return;
    clearTimeout(callResizeTimer);
    callResizeTimer = setTimeout(() => {
        if (callAnimRAF && callPhoneStage.style.display !== 'none') {
            resizeCallCanvas();
        }
    }, 200);
});
