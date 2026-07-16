/* ============================================================
 * features.js
 * 作用：日签、消息统计、状态栏管理、潮汐日历、语录管理、
 *       重要日、功能页导航与 Hub 跳转。
 * 依赖 core.js 中的全局变量/常量/工具函数，以及
 *       messaging.js 中的 getTodayStr / getDateKey。
 * Bug 修复：
 *   #4 generateDailySign 重置时过滤无效索引，避免越界。
 * ============================================================ */

/* ============== 日签 ============== */
function generateDailySign() {
    const today = getTodayStr();
    const lastDate = localStorage.getItem(STORAGE_KEYS.dailySignDate);
    let signIdx, statusIdx;
    if (lastDate === today && localStorage.getItem(STORAGE_KEYS.dailySignIdx) !== null) {
        signIdx = parseInt(localStorage.getItem(STORAGE_KEYS.dailySignIdx));
        statusIdx = parseInt(localStorage.getItem(STORAGE_KEYS.dailyStatusIdx));
    } else {
        const allSigns = getAllDailySigns();
        // Bug #4: 过滤 usedSigns 中越界/无效的索引（如自定义语录被删除后残留的旧索引）
        let usedSigns = JSON.parse(localStorage.getItem('pc_used_signs') || '[]')
            .filter(i => Number.isInteger(i) && i >= 0 && i < allSigns.length);
        const usedStatus = JSON.parse(localStorage.getItem('pc_used_status') || '[]');
        let available = [...Array(allSigns.length).keys()].filter(i => !usedSigns.includes(i));
        if (available.length === 0) { usedSigns = []; available = [...Array(allSigns.length).keys()]; }
        signIdx = available[Math.floor(Math.random() * available.length)];
        const statusPool = wordBank.length > 0 ? wordBank : DAILY_STATUS;
        let availStatus = [...Array(statusPool.length).keys()].filter(i => !usedStatus.includes(i));
        if (availStatus.length === 0) { usedStatus.length = 0; availStatus = [...Array(statusPool.length).keys()]; }
        statusIdx = availStatus[Math.floor(Math.random() * availStatus.length)];
        usedSigns.push(signIdx);
        usedStatus.push(statusIdx);
        localStorage.setItem('pc_used_signs', JSON.stringify(usedSigns));
        localStorage.setItem('pc_used_status', JSON.stringify(usedStatus));
        localStorage.setItem(STORAGE_KEYS.dailySignDate, today);
        localStorage.setItem(STORAGE_KEYS.dailySignIdx, signIdx);
        localStorage.setItem(STORAGE_KEYS.dailyStatusIdx, statusIdx);
    }
    const allSigns = getAllDailySigns();
    const statusPool = wordBank.length > 0 ? wordBank : DAILY_STATUS;
    // Bug #4: 防御性边界检查，防止 signIdx/statusIdx 越界
    signIdx = Math.max(0, Math.min(signIdx, allSigns.length - 1));
    statusIdx = Math.max(0, Math.min(statusIdx, statusPool.length - 1));
    return { sign: allSigns[signIdx], status: statusPool[statusIdx] };
}

function getSimpleLunar(date) {
    const lunarMonths = ['正', '二', '三', '四', '五', '六', '七', '八', '九', '十', '冬', '腊'];
    const lunarDays = ['初一', '初二', '初三', '初四', '初五', '初六', '初七', '初八', '初九', '初十', '十一', '十二', '十三', '十四', '十五', '十六', '十七', '十八', '十九', '二十', '廿一', '廿二', '廿三', '廿四', '廿五', '廿六', '廿七', '廿八', '廿九', '三十'];
    try {
        const y = date.getFullYear(), m = date.getMonth() + 1, d = date.getDate();
        const lunarInfo = [0x04bd8,0x04ae0,0x0a570,0x054d5,0x0d260,0x0d950,0x16554,0x056a0,0x09ad0,0x055d2,0x04ae0,0x0a5b6,0x0a4d0,0x0d250,0x1d255,0x0b540,0x0d6a0,0x0ada2,0x095b0,0x14977,0x04970,0x0a4b0,0x0b4b5,0x06a50,0x06d40,0x1ab54,0x02b60,0x09570,0x052f2,0x04970,0x06566,0x0d4a0,0x0ea50,0x06e95,0x05ad0,0x02b60,0x186e3,0x092e0,0x1c8d7,0x0c950,0x0d4a0,0x1d8a6,0x0b550,0x056a0,0x1a5b4,0x025d0,0x092d0,0x0d2b2,0x0a950,0x0b557,0x06ca0,0x0b550,0x15355,0x04da0,0x0a5b0,0x14573,0x052b0,0x0a9a8,0x0e950,0x06aa0,0x0aea6,0x0ab50,0x04b60,0x0aae4,0x0a570,0x05260,0x0f263,0x0d950,0x05b57,0x056a0,0x096d0,0x04dd5,0x04ad0,0x0a4d0,0x0d4d4,0x0d250,0x0d558,0x0b540,0x0b6a0,0x195a6,0x095b0,0x049b0,0x0a974,0x0a4b0,0x0b27a,0x06a50,0x06d40,0x0af46,0x0ab60,0x09570,0x04af5,0x04970,0x064b0,0x074a3,0x0ea50,0x06b58,0x05ac0,0x0ab60,0x096d5,0x092e0,0x0c960,0x0d954,0x0d4a0,0x0da50,0x07552,0x056a0,0x0abb7,0x025d0,0x092d0,0x0cab5,0x0a950,0x0b4a0,0x0baa4,0x0ad50,0x055d9,0x04ba0,0x0a5b0,0x15176,0x052b0,0x0a930,0x07954,0x06aa0,0x0ad50,0x05b52,0x04b60,0x0a6e6,0x0a4e0,0x0d260,0x0ea65,0x0d530,0x05aa0,0x076a3,0x096d0,0x04afb,0x04ad0,0x0a4d0,0x1d0b6,0x0d250,0x0d520,0x0dd45,0x0b5a0,0x056d0,0x055b2,0x049b0,0x0a577,0x0a4b0,0x0aa50,0x1b255,0x06d20,0x0ada0,0x14b63];
        function lYearDays(y) { let sum = 348; for (let i = 0x8000; i > 0x8; i >>= 1) { sum += (lunarInfo[y - 1900] & i) ? 1 : 0; } return sum + leapDays(y); }
        function leapMonth(y) { return lunarInfo[y - 1900] & 0xf; }
        function leapDays(y) { if (leapMonth(y)) { return (lunarInfo[y - 1900] & 0x10000) ? 30 : 29; } return 0; }
        function monthDays(y, m) { return (lunarInfo[y - 1900] & (0x10000 >> m)) ? 30 : 29; }
        let offset = Math.floor((new Date(1900, 0, 31).getTime() - new Date(y, m - 1, d).getTime()) / 86400000);
        let lunarY = 1900, temp;
        for (; lunarY < 2101 && offset > 0; lunarY++) { temp = lYearDays(lunarY); offset -= temp; }
        if (offset < 0) { offset += temp; lunarY--; }
        let leap = leapMonth(lunarY);
        let isLeap = false;
        let lunarM = 1;
        for (; lunarM < 13 && offset > 0; lunarM++) {
            if (leap > 0 && lunarM === (leap + 1) && !isLeap) { --lunarM; isLeap = true; temp = leapDays(lunarY); }
            else { temp = monthDays(lunarY, lunarM); }
            if (isLeap && lunarM === (leap + 1)) { isLeap = false; }
            offset -= temp;
        }
        if (offset === 0 && leap > 0 && lunarM === leap + 1) { if (isLeap) { isLeap = false; } else { isLeap = true; --lunarM; } }
        if (offset < 0) { offset += temp; --lunarM; }
        let lunarD = offset + 1;
        return lunarY + '年' + lunarMonths[lunarM - 1] + '月' + lunarDays[lunarD - 1];
    } catch (e) { return (date.getMonth() + 1) + '月' + date.getDate() + '日'; }
}

function renderDailySign() {
    const { sign, status } = generateDailySign();
    const now = new Date();
    const solarDay = now.getDate();
    const solarMonth = now.getMonth() + 1;
    const solarYear = now.getFullYear();
    const weekDays = ['日', '一', '二', '三', '四', '五', '六'];
    const weekDay = weekDays[now.getDay()];
    dailySignCard.innerHTML = '';
    const dateArea = document.createElement('div');
    dateArea.className = 'daily-sign-date-area';
    dateArea.innerHTML = `
        <div class="daily-sign-date-circle">
            <div class="daily-sign-date-year">${solarYear}年</div>
            <div class="daily-sign-date-md">${solarMonth}月${solarDay}日</div>
            <div class="daily-sign-date-week">星期${weekDay}</div>
        </div>
    `;
    const title = document.createElement('div');
    title.className = 'daily-sign-title';
    title.textContent = '日签';
    const emoji = document.createElement('div');
    emoji.className = 'daily-sign-emoji';
    emoji.textContent = '₍ᐢ‥ᐢ₎ ♡( ⩌ - ⩌ )';
    const divider = document.createElement('div');
    divider.className = 'daily-sign-divider';
    const tag = document.createElement('div');
    tag.className = 'daily-sign-tag';
    tag.id = 'dailySignTag';
    tag.innerHTML = `<span>${sign.yi}</span><span>${sign.ji}</span>`;
    const quote = document.createElement('div');
    quote.className = 'daily-sign-quote';
    quote.id = 'dailySignQuote';
    quote.innerHTML = `"${sign.quote}"<br><small style="font-size:12px;color:var(--text-medium);">—— ${sign.author}</small>`;
    const quoteEn = document.createElement('div');
    quoteEn.className = 'daily-sign-quote-en';
    quoteEn.id = 'dailySignQuoteEn';
    quoteEn.textContent = sign.en;
    const statusDiv = document.createElement('div');
    statusDiv.className = 'daily-sign-status';
    statusDiv.id = 'dailySignStatus';
    statusDiv.textContent = `💌 ${status}`;
    const memoryBtn = document.createElement('button');
    memoryBtn.className = 'btn-create-memory';
    memoryBtn.id = 'btnCreateMemory';
    memoryBtn.textContent = '创造属于我们的回忆';
    memoryBtn.addEventListener('click', function(e) {
        e.preventDefault();
        e.stopPropagation();
        closeDailySign();
    });
    dailySignCard.appendChild(dateArea);
    dailySignCard.appendChild(title);
    dailySignCard.appendChild(emoji);
    dailySignCard.appendChild(divider);
    dailySignCard.appendChild(tag);
    dailySignCard.appendChild(quote);
    dailySignCard.appendChild(quoteEn);
    dailySignCard.appendChild(statusDiv);
    dailySignCard.appendChild(memoryBtn);
}

async function enhanceWithNetworkQuote() {
    const today = getTodayStr();
    const netKey = STORAGE_KEYS.dailyNetQuote;
    try {
        const stored = JSON.parse(localStorage.getItem(netKey) || 'null');
        if (stored && stored.date === today) {
            const qEl = $('dailySignQuote'), qeEl = $('dailySignQuoteEn');
            if (qEl) qEl.innerHTML = `"${stored.quote}"<br><small style="font-size:12px;color:var(--text-medium);">—— ${stored.author}</small>`;
            if (qeEl) qeEl.textContent = stored.en || '';
            return;
        }
    } catch (e) {}
    try {
        const res = await fetch('https://api.lovelive.tools/api/SweetNothings');
        if (!res.ok) return;
        const data = await res.json();
        if (Array.isArray(data) && data.length > 0) {
            const quote = data[0];
            const author = '网络情话';
            const en = 'A sweet nothing from the web.';
            const qEl = $('dailySignQuote'), qeEl = $('dailySignQuoteEn');
            if (qEl) qEl.innerHTML = `"${quote}"<br><small style="font-size:12px;color:var(--text-medium);">—— ${author}</small>`;
            if (qeEl) qeEl.textContent = en;
            localStorage.setItem(netKey, JSON.stringify({ date: today, quote, author, en }));
        }
    } catch (e) {}
}

function openDailySign() { renderDailySign(); dailySignOverlay.style.display = 'flex'; document.body.style.overflow = 'hidden'; enhanceWithNetworkQuote(); }

function closeDailySign() { dailySignOverlay.style.display = 'none'; document.body.style.overflow = ''; }

function checkDailySignAuto() { const today = getTodayStr(); const lastDate = localStorage.getItem(STORAGE_KEYS.dailySignDate); if (lastDate !== today) setTimeout(() => openDailySign(), 600); }

/* ============== 消息统计 ============== */
function hideAllPages() {
    featureCardsGrid.style.display = 'none';
    messageStatsPage.style.display = 'none';
    systemSettingsPage.style.display = 'none';
    statusManagerPage.style.display = 'none';
    patpatPage.style.display = 'none';
    patpatStatusPage.style.display = 'none';
    wordbankManagerPage.style.display = 'none';
    dailySignHubPage.style.display = 'none';
    quotesManagePage.style.display = 'none';
    tidePage.style.display = 'none';
    dataManagementPage.style.display = 'none';
    mailboxPage.style.display = 'none';
    importantDaysPage.style.display = 'none';
}

function showCards() { hideAllPages(); featureCardsGrid.style.display = 'grid'; modalTitleText.textContent = '功能'; setModalIcon('systemSettings'); }

function showMessageStatsPage() {
    hideAllPages();
    messageStatsPage.style.display = 'flex'; modalTitleText.textContent = '消息统计'; setModalIcon('messageStats');
    msgStatsActiveTab = 'stats';
    msgStatsTabStats.classList.add('active');
    msgStatsTabLove.classList.remove('active');
    msgStatsTabHistory.classList.remove('active');
    msgStatsStatsPanel.classList.add('show');
    msgStatsLovePanel.classList.remove('show');
    msgStatsHistoryPanel.classList.remove('show');
    renderStatsPanel();
}

function searchMsgHistory() {
    const keyword = msgHistorySearchInput.value.trim();
    const range = msgHistorySearchRange.value;
    if (!keyword) {
        msgHistoryResults.innerHTML = '<div class="msg-history-empty">请输入关键词</div>';
        return;
    }
    const now = Date.now();
    const rangeMs = {
        week: 7 * 24 * 60 * 60 * 1000,
        month: 30 * 24 * 60 * 60 * 1000,
        halfyear: 180 * 24 * 60 * 60 * 1000,
        year: 365 * 24 * 60 * 60 * 1000,
        all: Infinity
    };
    const cutoffTime = range === 'all' ? 0 : now - rangeMs[range];
    const results = [];
    chatHistory.forEach((msg, idx) => {
        if (msg.type !== 'text' || !msg.text) return;
        if (msg.time < cutoffTime) return;
        if (msg.text.toLowerCase().includes(keyword.toLowerCase())) {
            results.push({ msg, idx, mid: msg.mid });
        }
    });
    msgHistorySearchResults = results;
    renderMsgHistoryResults(keyword);
}

function renderMsgHistoryResults(keyword) {
    if (msgHistorySearchResults.length === 0) {
        msgHistoryResults.innerHTML = '<div class="msg-history-empty">未找到包含该关键词的消息</div>';
        return;
    }
    let html = `<div class="msg-history-count">找到 ${msgHistorySearchResults.length} 条结果</div>`;
    msgHistorySearchResults.forEach(({ msg }) => {
        const sender = msg.sender === 'user' ? userNickname : loverNickname;
        const time = new Date(msg.time).toLocaleString('zh-CN', { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' });
        const highlightedText = msg.text.replace(new RegExp(keyword.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'gi'), match => `<span class="msg-history-item-highlight">${match}</span>`);
        html += `<div class="msg-history-item" data-mid="${msg.mid}">
            <div class="msg-history-item-header">
                <span class="msg-history-item-sender">${sender}</span>
                <span class="msg-history-item-time">${time}</span>
            </div>
            <div class="msg-history-item-text">${highlightedText}</div>
        </div>`;
    });
    msgHistoryResults.innerHTML = html;
    msgHistoryResults.querySelectorAll('.msg-history-item').forEach(item => {
        item.addEventListener('click', () => {
            const targetMid = item.dataset.mid;
            showCards();
            setTimeout(() => scrollToMsg(targetMid), 100);
        });
    });
}

function getSenderMsgs(sender) { return chatHistory.filter(m => m.sender === sender && (m.type === 'text' || m.type === 'image' || m.type === 'sticker')); }

function getTextMsgCounts(sender) { const map = new Map(); chatHistory.filter(m => m.sender === sender && m.type === 'text' && m.text && m.text.trim()).forEach(m => { const t = m.text.trim(); map.set(t, (map.get(t) || 0) + 1); }); return [...map.entries()].sort((a, b) => b[1] - a[1]); }

function getFirstDate(sender) { const msgs = chatHistory.filter(m => m.sender === sender && (m.type === 'text' || m.type === 'image' || m.type === 'sticker')); if (!msgs.length) return null; return new Date(Math.min(...msgs.map(m => m.time))); }

function getLastDate(sender) { const msgs = chatHistory.filter(m => m.sender === sender && (m.type === 'text' || m.type === 'image' || m.type === 'sticker')); if (!msgs.length) return null; return new Date(Math.max(...msgs.map(m => m.time))); }

function renderStatsPanel() {
    const userMsgs = getSenderMsgs('user');
    const loverMsgs = getSenderMsgs('lover');
    const userFirst = getFirstDate('user');
    const loverFirst = getFirstDate('lover');
    const userLast = getLastDate('user');
    const loverLast = getLastDate('lover');
    let firstDate = null;
    let recentDate = null;
    if (userFirst && loverFirst) {
        firstDate = userFirst < loverFirst ? userFirst : loverFirst;
    } else if (userFirst) {
        firstDate = userFirst;
    } else if (loverFirst) {
        firstDate = loverFirst;
    }
    if (userLast && loverLast) {
        recentDate = userLast > loverLast ? userLast : loverLast;
    } else if (userLast) {
        recentDate = userLast;
    } else if (loverLast) {
        recentDate = loverLast;
    }
    const userCountEl = $('msgStatsUserCount');
    const loverCountEl = $('msgStatsLoverCount');
    const firstDateEl = $('msgStatsFirstDate');
    const recentDateEl = $('msgStatsRecentDate');
    const userLabelEl = $('msgStatsUserLabel');
    const loverLabelEl = $('msgStatsLoverLabel');
    if (userLabelEl) userLabelEl.textContent = userNickname || '我';
    if (loverLabelEl) loverLabelEl.textContent = loverNickname || 'lover';
    if (userCountEl) userCountEl.textContent = userMsgs.length;
    if (loverCountEl) loverCountEl.textContent = loverMsgs.length;
    if (firstDateEl) firstDateEl.textContent = firstDate ? getFullDateStr(firstDate) : '—';
    if (recentDateEl) recentDateEl.textContent = recentDate ? getFullDateStr(recentDate) : '—';
}

function renderLovePanel() { const userList = $('msgStatsLoveUserList'); const loverList = $('msgStatsLoveLoverList'); const userLabelEl = $('msgStatsLoveUserLabel'); const loverLabelEl = $('msgStatsLoveLoverLabel'); if (userLabelEl) userLabelEl.textContent = userNickname || '我'; if (loverLabelEl) loverLabelEl.textContent = loverNickname || 'lover'; const userCounts = getTextMsgCounts('user'); const loverCounts = getTextMsgCounts('lover'); renderLoveList(userList, userCounts); renderLoveList(loverList, loverCounts); }

function renderLoveList(container, counts) {
    container.innerHTML = '';
    if (!counts.length) {
        container.innerHTML = '<div class="msg-stats-empty">暂无数据</div>';
        return;
    }
    const maxShow = 5;
    const shown = counts.slice(0, maxShow);
    shown.forEach(([text, count]) => {
        const item = document.createElement('div');
        item.className = 'msg-stats-love-item';
        const textSpan = document.createElement('span');
        textSpan.className = 'msg-stats-love-text';
        textSpan.textContent = text;
        const countSpan = document.createElement('span');
        countSpan.className = 'msg-stats-love-count';
        countSpan.textContent = count;
        item.appendChild(textSpan);
        item.appendChild(countSpan);
        container.appendChild(item);
    });
}

function switchMsgStatsTab(tab) {
    msgStatsActiveTab = tab;
    msgStatsTabStats.classList.remove('active');
    msgStatsTabLove.classList.remove('active');
    msgStatsTabHistory.classList.remove('active');
    msgStatsStatsPanel.classList.remove('show');
    msgStatsLovePanel.classList.remove('show');
    msgStatsHistoryPanel.classList.remove('show');
    if (tab === 'stats') {
        msgStatsTabStats.classList.add('active');
        msgStatsStatsPanel.classList.add('show');
        renderStatsPanel();
    } else if (tab === 'love') {
        msgStatsTabLove.classList.add('active');
        msgStatsLovePanel.classList.add('show');
        renderLovePanel();
    } else if (tab === 'history') {
        msgStatsTabHistory.classList.add('active');
        msgStatsHistoryPanel.classList.add('show');
    }
}

msgStatsTabStats.addEventListener('click', () => switchMsgStatsTab('stats'));
msgStatsTabLove.addEventListener('click', () => switchMsgStatsTab('love'));
msgStatsTabHistory.addEventListener('click', () => switchMsgStatsTab('history'));
btnMsgHistorySearch.addEventListener('click', searchMsgHistory);
msgHistorySearchInput.addEventListener('keydown', (e) => { if (e.key === 'Enter') searchMsgHistory(); });

/* ============== 状态栏管理 ============== */
function showStatusManagerPage() {
    hideAllPages();
    statusManagerPage.style.display = 'flex'; modalTitleText.textContent = '状态栏'; setModalIcon('statusManager'); updateStatusManagerUI();
    statusSearch.value = ''; filterStatus('');
}

function updateStatusManagerUI(filter = '') {
    statusCurrentText.textContent = currentStatus;
    const term = (filter || statusSearch.value || '').trim().toLowerCase();
    const filtered = term ? statusBank.filter(w => w.toLowerCase().includes(term)) : statusBank;
    statusList.innerHTML = filtered.length ? '' : '<div style="padding:20px;text-align:center;color:#c8bcc4;">暂无匹配状态</div>';
    filtered.forEach(w => {
        const item = document.createElement('div');
        item.className = 'status-list-item';
        if (w === currentStatus) item.classList.add('current-active');
        const indicator = document.createElement('div');
        indicator.className = 'status-item-indicator';
        const dot = document.createElement('span');
        dot.className = 'status-item-dot';
        const txt = document.createElement('span');
        txt.className = 'status-item-text';
        txt.textContent = w;
        txt.title = w;
        indicator.appendChild(dot);
        indicator.appendChild(txt);
        const del = document.createElement('button');
        del.className = 'btn-danger-sm';
        del.textContent = '删除';
        del.onclick = (e) => {
            e.stopPropagation();
            const i = statusBank.indexOf(w);
            if (i > -1) {
                statusBank.splice(i, 1);
                if (currentStatus === w) { currentStatus = statusBank.length > 0 ? statusBank[0] : '在线'; }
                saveStatusData(); updateStatusUI(); updateStatusManagerUI();
            }
        };
        item.appendChild(indicator);
        item.appendChild(del);
        item.onclick = (e) => { if (e.target === del) return; currentStatus = w; saveStatusData(); updateStatusUI(); updateStatusManagerUI(); toast(`状态已切换为：${w}`); };
        statusList.appendChild(item);
    });
    statusCount.textContent = `共 ${statusBank.length} 条`;
}

function filterStatus(t) { updateStatusManagerUI(t); }

function addStatusEntry(w) {
    if (!w.trim()) return;
    w = w.trim().substring(0, 60);
    if (statusBank.includes(w)) { toast('状态已存在'); return; }
    statusBank.push(w); saveStatusData(); updateStatusManagerUI();
    statusAddInput.value = '';
}

function resetStatusBank() {
    const overlay = document.createElement('div');
    overlay.className = 'modal-overlay'; overlay.style.display = 'flex'; overlay.style.zIndex = '140';
    const card = document.createElement('div');
    card.style.cssText = 'background:#fffdfc;border-radius:18px;width:280px;padding:24px;text-align:center;box-shadow:0 16px 48px rgba(0,0,0,0.16);';
    if (darkMode) card.style.background = '#2a2c34';
    card.innerHTML = '<p style="margin:0 0 20px;font-size:15px;color:var(--text-dark);">恢复默认状态库？</p><div style="display:flex;gap:10px;justify-content:center;"><button class="btn-sm btn-ghost" id="cancelRstStatus">取消</button><button class="btn-sm btn-pink" id="confirmRstStatus">确认</button></div>';
    overlay.appendChild(card); document.body.appendChild(overlay);
    overlay.addEventListener('click', e => { if (e.target === overlay) overlay.remove(); });
    card.querySelector('#cancelRstStatus').addEventListener('click', () => overlay.remove());
    card.querySelector('#confirmRstStatus').addEventListener('click', () => {
        statusBank = [...DEFAULT_STATUS_BANK];
        if (!statusBank.includes(currentStatus)) currentStatus = statusBank[0] || '在线';
        saveStatusData(); updateStatusUI(); updateStatusManagerUI();
        toast('已恢复默认状态库'); overlay.remove();
    });
}

function batchImportStatus() {
    const raw = statusBatchImportTextarea.value.trim();
    if (!raw) return toast('请粘贴内容');
    const lines = raw.split(/[\n\r]+/).map(l => l.trim()).filter(l => l.length);
    if (!lines.length) return toast('未检测到有效行');
    let added = 0;
    lines.forEach(l => { if (!statusBank.includes(l)) { statusBank.push(l); added++; } });
    if (added) { saveStatusData(); updateStatusManagerUI(); statusBatchImportTextarea.value = ''; toast(`导入 ${added} 条`); } else toast('所有行都已存在');
}

function exportStatusTxt() { const content = statusBank.join('\n'); const blob = new Blob(['\uFEFF' + content], { type: 'text/plain;charset=utf-8' }); downloadFile(blob, '状态栏.txt'); toast('已导出: 状态栏.txt'); }

const btnStatusExportTxt = $('btnStatusExportTxt');

/* ============== 功能页显示 ============== */
function showPatpatPage() {
    hideAllPages();
    patpatPage.style.display = 'flex'; modalTitleText.textContent = '拍一拍'; setModalIcon('patpat'); patActiveTab = 'user'; patTabUser.classList.add('active'); patTabLover.classList.remove('active'); patSearch.value = ''; updatePatUI(); document.getElementById('patResetUserWrapper').style.display = 'inline-flex'; document.getElementById('patResetLoverWrapper').style.display = 'none';
}

function showTidePage() {
    hideAllPages();
    tidePage.style.display = 'flex'; modalTitleText.textContent = '潮汐'; setModalIcon('tide'); const now = new Date();
    tideDisplayYear = now.getFullYear();
    tideDisplayMonth = now.getMonth() + 1;
    tideSelectedDate = null; hideTideDetail(); renderTideCalendar();
}

function showDataManagementPage() {
    hideAllPages();
    dataManagementPage.style.display = 'flex'; modalTitleText.textContent = '数据管理'; setModalIcon('dataManagement'); updateDmStorageMeter(); updateDmMailCalendarOnOpen(); initDmCollapseSections();
}

function initDmCollapseSections() {
    const sections = dataManagementPage.querySelectorAll('.setting-section');
    sections.forEach((section, idx) => {
        if (idx === 0) return;
        if (section.querySelector('.dm-collapse-header')) return;
        const label = section.querySelector('.section-label');
        if (!label) return;
        const parent = label.parentNode;
        const header = document.createElement('div');
        header.className = 'dm-collapse-header';
        const arrow = document.createElement('span');
        arrow.className = 'dm-collapse-arrow';
        arrow.innerHTML = '<svg viewBox="0 0 24 24"><polyline points="6 9 12 15 18 9"/></svg>';
        header.appendChild(label.cloneNode(true));
        header.appendChild(arrow);
        const content = document.createElement('div');
        content.className = 'dm-collapse-content';
        while (label.nextSibling) { content.appendChild(label.nextSibling); }
        label.remove();
        parent.insertBefore(header, parent.firstChild);
        parent.appendChild(content);
        header.classList.add('collapsed');
        content.classList.add('collapsed');
        header.addEventListener('click', () => {
            header.classList.toggle('collapsed');
            content.classList.toggle('collapsed');
        });
    });
}

function updateDmStorageMeter() {
    const fill = document.getElementById('dmStorageFill');
    const num = document.getElementById('dmStorageNum');
    const text = document.getElementById('dmStorageText');
    if (!fill || !num || !text) return;
    let total = 0;
    try {
        for (let i = 0; i < localStorage.length; i++) {
            const k = localStorage.key(i);
            if (k) { const v = localStorage.getItem(k) || ''; total += k.length + v.length; }
        }
    } catch (e) {}
    const totalBytes = total * 2;
    const maxBytes = 5 * 1024 * 1024;
    const pct = Math.min(100, Math.max(0, (totalBytes / maxBytes) * 100));
    fill.style.width = pct.toFixed(1) + '%';
    num.textContent = pct.toFixed(1) + '%';
    const usedKB = totalBytes / 1024;
    const remainBytes = Math.max(0, maxBytes - totalBytes);
    const remainKB = remainBytes / 1024;
    const fmt = (kb) => kb >= 1024 ? (kb / 1024).toFixed(2) + ' MB' : kb.toFixed(1) + ' KB';
    text.textContent = '已用 ' + fmt(usedKB) + ' / 剩余 ' + fmt(remainKB);
}

function showMailboxPage() {
    hideAllPages();
    mailboxPage.style.display = 'flex'; modalTitleText.textContent = '信箱'; setModalIcon('mailbox'); mailboxTab = 'send'; mailTabSend.classList.add('active'); mailTabReceive.classList.remove('active'); mailSendArea.style.display = 'flex'; mailReceiveArea.style.display = 'none'; renderSendLetters();
}

function showImportantDaysPage() {
    hideAllPages();
    importantDaysPage.style.display = 'flex'; modalTitleText.textContent = '重要日'; setModalIcon('importantDays'); if (importantDays.length > 0 && !importantDays.find(d => d.id === imdSelectedId)) imdSelectedId = importantDays[0].id; else if (importantDays.length === 0) imdSelectedId = null; updateImdBgDots(); applyImdTopBg(); renderImdTop(); renderImdList();
}

/* ============== 潮汐日历 ============== */
function getPeriodDaysSet() { const days = new Set(); for (const [key, val] of Object.entries(tideData)) { if (val && val.period) days.add(key); } return days; }

function getPeriodRanges() {
    const periodDays = getPeriodDaysSet();
    if (periodDays.size === 0) return [];
    const sorted = [...periodDays].sort();
    const ranges = [];
    let start = sorted[0];
    let end = sorted[0];
    for (let i = 1; i < sorted.length; i++) {
        const prevDate = new Date(end);
        const currDate = new Date(sorted[i]);
        const diffDays = Math.round((currDate - prevDate) / 86400000);
        if (diffDays === 1) { end = sorted[i]; }
        else { ranges.push({ start, end, length: Math.round((new Date(end) - new Date(start)) / 86400000) + 1 }); start = sorted[i]; end = sorted[i]; }
    }
    ranges.push({ start, end, length: Math.round((new Date(end) - new Date(start)) / 86400000) + 1 });
    return ranges;
}

function getPredictedDays() {
    const ranges = getPeriodRanges();
    if (ranges.length === 0) return { luteal: new Set(), ovulation: new Set(), nextPeriod: new Set() };
    const lastRange = ranges[ranges.length - 1];
    const lastStart = lastRange.start;
    const periodLength = 7;
    const lastStartDate = new Date(lastStart);
    const daySum = lastStartDate.getFullYear() + lastStartDate.getMonth() + lastStartDate.getDate();
    const cycleLength = 23 + (daySum % 11);
    const luteal = new Set();
    const ovulation = new Set();
    const nextPeriod = new Set();
    const ovuStart = new Date(lastStartDate);
    ovuStart.setDate(ovuStart.getDate() + Math.floor(cycleLength / 2) - 1);
    for (let i = 0; i < 3; i++) { const d = new Date(ovuStart); d.setDate(d.getDate() + i); ovulation.add(getDateKey(d.getFullYear(), d.getMonth() + 1, d.getDate())); }
    const lutealStart = new Date(ovuStart);
    lutealStart.setDate(lutealStart.getDate() + 3);
    const nextPeriodStart = new Date(lastStartDate);
    nextPeriodStart.setDate(nextPeriodStart.getDate() + cycleLength);
    for (let i = 0; i < periodLength; i++) { const d = new Date(nextPeriodStart); d.setDate(d.getDate() + i); nextPeriod.add(getDateKey(d.getFullYear(), d.getMonth() + 1, d.getDate())); }
    const lutealEnd = new Date(nextPeriodStart);
    lutealEnd.setDate(lutealEnd.getDate() - 1);
    const current = new Date(lutealStart);
    while (current <= lutealEnd) { luteal.add(getDateKey(current.getFullYear(), current.getMonth() + 1, current.getDate())); current.setDate(current.getDate() + 1); }
    return { luteal, ovulation, nextPeriod };
}

function renderTideCalendar() {
    const monthTitle = document.getElementById('tideMonthTitle');
    monthTitle.textContent = `${tideDisplayYear}年 ${tideDisplayMonth}月`;
    const daysGrid = document.getElementById('tideDaysGrid');
    daysGrid.innerHTML = '';
    const firstDay = new Date(tideDisplayYear, tideDisplayMonth - 1, 1);
    const startDayOfWeek = firstDay.getDay();
    const daysInMonth = new Date(tideDisplayYear, tideDisplayMonth, 0).getDate();
    const periodDays = getPeriodDaysSet();
    const { luteal, ovulation, nextPeriod } = getPredictedDays();
    const today = new Date();
    const todayKey = getDateKey(today.getFullYear(), today.getMonth() + 1, today.getDate());
    for (let i = 0; i < startDayOfWeek; i++) { const cell = document.createElement('div'); cell.className = 'tide-day-cell empty'; daysGrid.appendChild(cell); }
    for (let d = 1; d <= daysInMonth; d++) {
        const dateKey = getDateKey(tideDisplayYear, tideDisplayMonth, d);
        const cell = document.createElement('div');
        cell.className = 'tide-day-cell';
        cell.textContent = d;
        cell.dataset.dateKey = dateKey;
        if (dateKey === todayKey) cell.classList.add('today');
        if (periodDays.has(dateKey)) cell.classList.add('period');
        else if (ovulation.has(dateKey)) cell.classList.add('ovulation');
        else if (luteal.has(dateKey)) cell.classList.add('luteal');
        if (tideSelectedDate === dateKey) cell.classList.add('selected');
        cell.addEventListener('click', () => onTideDayClick(dateKey, cell));
        daysGrid.appendChild(cell);
    }
    updateTideSummary();
}

function updateTideSummary() {
    const summaryRow = document.getElementById('tideSummaryRow');
    const ranges = getPeriodRanges();
    if (ranges.length === 0) { summaryRow.innerHTML = '<span>暂无经期记录，点击日期开始记录吧</span>'; return; }
    const lastRange = ranges[ranges.length - 1];
    const periodLength = 7;
    const lastStartDate = new Date(lastRange.start);
    const daySum = lastStartDate.getFullYear() + lastStartDate.getMonth() + lastStartDate.getDate();
    const cycleLength = 23 + (daySum % 11);
    const nextStart = new Date(lastStartDate);
    nextStart.setDate(nextStart.getDate() + cycleLength);
    const ovuDate = new Date(lastStartDate);
    ovuDate.setDate(ovuDate.getDate() + Math.floor(cycleLength / 2));
    summaryRow.innerHTML = `<span>最近经期：${lastRange.start}</span><span>持续：${periodLength}天</span><span class="highlight">预计排卵：${getDateKey(ovuDate.getFullYear(),ovuDate.getMonth()+1,ovuDate.getDate())}</span><span class="highlight">预计下次：${getDateKey(nextStart.getFullYear(),nextStart.getMonth()+1,nextStart.getDate())}</span>`;
}

function onTideDayClick(dateKey, cell) { tideSelectedDate = dateKey; document.querySelectorAll('.tide-day-cell.selected').forEach(c => c.classList.remove('selected')); if (cell) cell.classList.add('selected'); showTideDetail(dateKey); }

function showTideDetail(dateKey) {
    const panel = document.getElementById('tideDetailPanel');
    const dateLabel = document.getElementById('tideDetailDate');
    dateLabel.textContent = dateKey;
    const existing = tideData[dateKey] || { period: false, flow: 'medium', pain: 'none', mood: 'calm' };
    const isPeriod = existing.period === true;
    document.getElementById('tideDetailDelete').style.display = isPeriod ? 'inline-flex' : 'none';
    setTideDetailOpts('tideFlowOptions', existing.flow || 'medium');
    setTideDetailOpts('tidePainOptions', existing.pain || 'none');
    setTideDetailOpts('tideMoodOptions', existing.mood || 'calm');
    panel.style.display = 'flex';
    panel.dataset.dateKey = dateKey;
    panel.dataset.isPeriod = isPeriod ? '1' : '0';
    panel.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
}

function hideTideDetail() { const panel = document.getElementById('tideDetailPanel'); panel.style.display = 'none'; }

function setTideDetailOpts(containerId, activeVal) { const container = document.getElementById(containerId); if (!container) return; container.querySelectorAll('.tide-detail-opt').forEach(opt => { opt.classList.toggle('active', opt.dataset.val === activeVal); }); }

function getTideDetailOptVal(containerId) { const container = document.getElementById(containerId); if (!container) return null; const active = container.querySelector('.tide-detail-opt.active'); return active ? active.dataset.val : null; }

/* ============== 功能卡片事件委派 & Hub 导航 ============== */
featureCardsGrid.addEventListener('click', (e) => {
    const c = e.target.closest('.feature-card');
    if (!c) return;
    const p = c.dataset.page;
    if (p === 'systemSettings') showSystemSettings();
    else if (p === 'dataManagement') showDataManagementPage();
    else if (p === 'wordbankManager') showWordbankManager();
    else if (p === 'patpatStatus') showPatpatStatusPage();
});

patpatStatusPage.addEventListener('click', (e) => {
    const c = e.target.closest('.feature-card');
    if (!c) return;
    const sub = c.dataset.subpage;
    if (sub === 'patpat') { showPatpatFromHub(); }
    else if (sub === 'statusManager') { showStatusFromHub(); }
    else if (sub === 'dailySign') { showDailySignHub(); }
    else if (sub === 'tide') { showTideFromHub(); }
    else if (sub === 'mailbox') { showMailboxFromHub(); }
    else if (sub === 'importantDays') { showImportantDaysFromHub(); }
    else if (sub === 'messageStats') { showMessageStatsFromHub(); }
    else if (sub === 'call') { openCallPage(); }
});

function showPatpatStatusPage() {
    hideAllPages();
    patpatStatusPage.style.display = 'flex'; modalTitleText.textContent = '互动中心'; setModalIcon('patpat');
}

function showWordbankManager() { hideAllPages(); wordbankManagerPage.style.display = 'flex'; modalTitleText.textContent = '顾时夜说'; setModalIcon('wordbankManager'); updateWordbankUI(); }

function showDailySignHub() { hideAllPages(); dailySignHubPage.style.display = 'flex'; modalTitleText.textContent = '日签'; setModalIcon('dailySign'); }

function showQuotesManage() { hideAllPages(); quotesManagePage.style.display = 'flex'; modalTitleText.textContent = '语录管理'; setModalIcon('dailySign'); renderQuotesList(); }

/* ============== 语录管理 ============== */
function getCustomDailySigns() { try { const raw = localStorage.getItem(STORAGE_KEYS.customDailySigns); if (raw) { const parsed = JSON.parse(raw); if (Array.isArray(parsed)) return parsed; } } catch (e) {} return []; }
function saveCustomDailySigns(arr) { localStorage.setItem(STORAGE_KEYS.customDailySigns, JSON.stringify(arr)); }
function getDeletedDefaultIndices() { try { const raw = localStorage.getItem(STORAGE_KEYS.deletedDefaultSigns); if (raw) { const parsed = JSON.parse(raw); if (Array.isArray(parsed)) return parsed; } } catch (e) {} return []; }
function saveDeletedDefaultIndices(arr) { localStorage.setItem(STORAGE_KEYS.deletedDefaultSigns, JSON.stringify(arr)); }
function getAllDailySigns() { const deletedIndices = new Set(getDeletedDefaultIndices()); const filteredDefaults = DAILY_SIGNS.filter((_, i) => !deletedIndices.has(i)); return [...filteredDefaults, ...getCustomDailySigns()]; }

function exportQuotesTxt() {
    const all = getAllDailySigns();
    const lines = [];
    all.forEach(q => { lines.push(q.quote || ''); lines.push(q.author || ''); lines.push(q.en || ''); lines.push(''); });
    const content = lines.join('\n');
    const blob = new Blob(['\uFEFF' + content], { type: 'text/plain;charset=utf-8' });
    downloadFile(blob, '日签语录.txt');
    toast('已导出: 日签语录.txt');
}

let quotesSelectionMode = false;
let quotesSelectionSet = new Set();

function renderQuotesList() {
    const container = $('quotesListContainer');
    if (!container) return;
    container.innerHTML = '';
    const deletedIndices = new Set(getDeletedDefaultIndices());
    const customs = getCustomDailySigns();
    const rows = [];
    DAILY_SIGNS.forEach((q, originalIdx) => {
        if (!deletedIndices.has(originalIdx)) { rows.push({ type: 'default', defaultIdx: originalIdx, data: q, key: 'd_' + originalIdx }); }
    });
    customs.forEach((q, customIdx) => { rows.push({ type: 'custom', customIdx: customIdx, data: q, key: 'c_' + customIdx }); });
    if (rows.length === 0) { container.innerHTML = '<div style="text-align:center;color:#999;padding:20px;">暂无句子，请添加或导入</div>'; return; }
    rows.forEach((row) => {
        const rowDiv = document.createElement('div');
        rowDiv.style.cssText = 'display:flex;align-items:center;gap:10px;padding:8px 12px;border-radius:10px;background:#fdf8f9;border:1px solid #f0e4e8;';
        if (quotesSelectionMode && quotesSelectionSet.has(row.key)) { rowDiv.style.background = '#fef0f2'; rowDiv.style.borderColor = '#e2889a'; }
        if (quotesSelectionMode) {
            const cb = document.createElement('input');
            cb.type = 'checkbox';
            cb.dataset.key = row.key;
            cb.style.cssText = 'width:18px;height:18px;cursor:pointer;flex-shrink:0;accent-color:#e2889a;';
            cb.checked = quotesSelectionSet.has(row.key);
            cb.addEventListener('change', () => {
                if (cb.checked) quotesSelectionSet.add(row.key);
                else quotesSelectionSet.delete(row.key);
                updateQuotesSelectionBar();
                const allCbs = container.querySelectorAll('input[type="checkbox"]');
                if (cb.checked && quotesSelectionSet.size === allCbs.length) {
                    const selectAllCb = container.parentElement.querySelector('#quotesSelectAll');
                    if (selectAllCb) selectAllCb.checked = true;
                }
                if (!cb.checked) {
                    const selectAllCb = container.parentElement.querySelector('#quotesSelectAll');
                    if (selectAllCb) selectAllCb.checked = false;
                }
                rowDiv.style.background = cb.checked ? '#fef0f2' : '#fdf8f9';
                rowDiv.style.borderColor = cb.checked ? '#e2889a' : '#f0e4e8';
            });
            rowDiv.appendChild(cb);
        }
        const contentDiv = document.createElement('div');
        contentDiv.style.cssText = 'flex:1;min-width:0;';
        contentDiv.innerHTML = '<div style="font-size:13.5px;color:var(--text-dark);line-height:1.5;">' + escapeHtml(row.data.quote) + '</div><div style="font-size:11px;color:var(--text-medium);">—— ' + escapeHtml(row.data.author) + '</div><div style="font-size:11px;color:#999;">' + escapeHtml(row.data.en || '') + '</div>';
        rowDiv.appendChild(contentDiv);
        if (!quotesSelectionMode) {
            const delBtn = document.createElement('button');
            delBtn.type = 'button';
            delBtn.style.cssText = 'width:28px;height:28px;border-radius:8px;border:none;background:transparent;color:#c0a8b0;cursor:pointer;flex-shrink:0;';
            delBtn.innerHTML = '<svg viewBox="0 0 24 24" width="14" height="14"><polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/></svg>';
            delBtn.title = '删除';
            delBtn.addEventListener('click', (e) => {
                e.stopPropagation();
                if (row.type === 'default') {
                    const dels = getDeletedDefaultIndices();
                    if (!dels.includes(row.defaultIdx)) { dels.push(row.defaultIdx); saveDeletedDefaultIndices(dels); }
                } else {
                    const c = getCustomDailySigns();
                    c.splice(row.customIdx, 1);
                    saveCustomDailySigns(c);
                }
                renderQuotesList();
            });
            rowDiv.appendChild(delBtn);
        }
        container.appendChild(rowDiv);
    });
}

function updateQuotesSelectionBar() {
    const bar = document.getElementById('quotesSelectionBar');
    const btn = document.getElementById('btnQuotesConfirmDel');
    if (bar) bar.style.display = quotesSelectionSet.size > 0 ? 'flex' : 'none';
    if (btn) btn.textContent = '确认删除(' + quotesSelectionSet.size + ')';
}

function exitQuotesSelectionMode() {
    quotesSelectionMode = false;
    quotesSelectionSet = new Set();
    const bar = document.getElementById('quotesSelectionBar');
    if (bar) bar.style.display = 'none';
    const selectAllRow = document.getElementById('quotesSelectAllRow');
    if (selectAllRow) selectAllRow.style.display = 'none';
    $('btnQuotesBatchDelText').textContent = '批量删除';
    $('btnQuotesBatchDel').style.color = '#d47878';
    renderQuotesList();
}

function enterQuotesSelectionMode() {
    quotesSelectionMode = true;
    quotesSelectionSet = new Set();
    $('btnQuotesBatchDelText').textContent = '退出多选';
    $('btnQuotesBatchDel').style.color = '#e2889a';
    const selectAllRow = document.getElementById('quotesSelectAllRow');
    if (selectAllRow) selectAllRow.style.display = 'flex';
    const bar = document.getElementById('quotesSelectionBar');
    if (bar) bar.style.display = 'none';
    renderQuotesList();
    const selectAllCb = document.getElementById('quotesSelectAll');
    if (selectAllCb) selectAllCb.checked = false;
}

function confirmQuotesBatchDelete() {
    if (quotesSelectionSet.size === 0) return;
    const deletedDefaults = getDeletedDefaultIndices();
    const customs = getCustomDailySigns();
    const customIndicesToRemove = new Set();
    quotesSelectionSet.forEach(key => {
        if (key.startsWith('d_')) { const idx = parseInt(key.substring(2)); if (!deletedDefaults.includes(idx)) deletedDefaults.push(idx); }
        else if (key.startsWith('c_')) { customIndicesToRemove.add(parseInt(key.substring(2))); }
    });
    saveDeletedDefaultIndices(deletedDefaults);
    if (customIndicesToRemove.size > 0) {
        const sorted = [...customIndicesToRemove].sort((a, b) => b - a);
        sorted.forEach(i => customs.splice(i, 1));
        saveCustomDailySigns(customs);
    }
    toast('已删除 ' + quotesSelectionSet.size + ' 条句子');
    exitQuotesSelectionMode();
}

/* ============== Hub 返回导航 ============== */
function showPatpatFromHub() { showPatpatPage(); bindHubBack(backFromPatpat); }
function showStatusFromHub() { showStatusManagerPage(); bindHubBack(backFromStatusManager); }
function bindHubBack(btn) { btn.removeEventListener('click', showCards); btn.addEventListener('click', function hubBack() { btn.removeEventListener('click', hubBack); btn.addEventListener('click', showCards); showPatpatStatusPage(); }); }
function bindHubBackToDailySignHub() { const origClose = closeDailySign; closeDailySign = function() { origClose(); showDailySignHub(); closeDailySign = origClose; }; }
function showDailySignFromHub() { openDailySign(); bindHubBackToDailySignHub(); }
function showTideFromHub() { showTidePage(); bindHubBack(backFromTide); }
function showMailboxFromHub() { showMailboxPage(); bindHubBack(backFromMailbox); }
function showImportantDaysFromHub() { showImportantDaysPage(); bindHubBack(backFromImportantDays); }
function showMessageStatsFromHub() { showMessageStatsPage(); bindHubBack(backFromMessageStats); }

backFromMessageStats.addEventListener('click', showCards);
backFromStatusManager.addEventListener('click', showCards);
backFromSystemSettings.addEventListener('click', showCards);
backFromPatpat.addEventListener('click', showCards);
backFromPatpatStatus.addEventListener('click', showCards);
backFromWordbankManager.addEventListener('click', showCards);
backFromTide.addEventListener('click', showCards);
backFromDataManagement.addEventListener('click', showCards);
backFromMailbox.addEventListener('click', showCards);
backFromImportantDays.addEventListener('click', showCards);
backFromDailySignHub.addEventListener('click', showCards);
backFromQuotesManage.addEventListener('click', showCards);
hubBtnToday.addEventListener('click', showDailySignFromHub);
hubBtnQuotes.addEventListener('click', showQuotesManage);

$('btnQuotesAdd').addEventListener('click', () => {
    const q = $('quotesNewQuote').value.trim();
    const a = $('quotesNewAuthor').value.trim();
    const e = $('quotesNewEn').value.trim();
    if (!q) { toast('请输入句子内容'); return; }
    const customs = getCustomDailySigns();
    customs.push({ yi: '宜', ji: '忌', quote: q, author: a || '佚名', en: e || '' });
    saveCustomDailySigns(customs);
    $('quotesNewQuote').value = '';
    $('quotesNewAuthor').value = '';
    $('quotesNewEn').value = '';
    renderQuotesList();
    toast('句子已添加');
});

$('btnQuotesBatchImport').addEventListener('click', () => {
    const overlay = document.createElement('div');
    overlay.className = 'modal-overlay';
    overlay.style.display = 'flex';
    overlay.style.zIndex = '130';
    const card = document.createElement('div');
    card.style.cssText = 'background:#fffdfc;border-radius:22px;width:100%;max-width:500px;max-height:88vh;display:flex;flex-direction:column;box-shadow:0 16px 48px rgba(0,0,0,0.16);overflow:hidden;';
    if (darkMode) card.style.background = '#282a32';
    card.innerHTML = '<div class="modal-header"><h3>批量导入句子</h3><button class="btn-close-modal" id="cancelBatchImport">✕</button></div><div class="modal-body" style="flex:1;overflow-y:auto;padding:14px 18px 18px;display:flex;flex-direction:column;gap:14px;"><p style="font-size:12px;color:var(--text-medium);margin:0;">每3行为一组：第1行中文句子，第2行出处/作者，第3行英文翻译。空行自动跳过。</p><textarea id="batchImportTextarea" style="min-height:280px;border:1.5px solid #ede2e6;border-radius:12px;padding:12px;font-size:14px;font-family:var(--font);resize:vertical;line-height:1.7;" placeholder="示例：&#10;月色与雪色之间，你是第三种绝色&#10;余光中&#10;Between moonlight and snow, you are the third kind of beauty&#10;&#10;愿我如星君如月&#10;范成大&#10;May I be like the star and you like the moon&#10;&#10;世间万物，唯你而已&#10;佚名&#10;All things in the world, only you"></textarea><button class="btn-sm btn-pink" id="confirmBatchImport">导入</button></div>';
    overlay.appendChild(card);
    document.body.appendChild(overlay);
    const cancelBtn = card.querySelector('#cancelBatchImport');
    const confirmBtn = card.querySelector('#confirmBatchImport');
    const textarea = card.querySelector('#batchImportTextarea');
    const closeOverlay = () => { overlay.remove(); };
    cancelBtn.addEventListener('click', closeOverlay);
    overlay.addEventListener('click', (e) => { if (e.target === overlay) closeOverlay(); });
    confirmBtn.addEventListener('click', () => {
        const text = textarea.value.trim();
        if (!text) { toast('请输入内容'); return; }
        const lines = text.split('\n').map(l => l.trim()).filter(l => l !== '');
        if (lines.length < 3) { toast('至少需要3行（一句完整的导入内容）'); return; }
        const customs = getCustomDailySigns();
        let imported = 0;
        for (let i = 0; i + 2 < lines.length; i += 3) {
            const quote = lines[i];
            const author = lines[i + 1];
            const en = lines[i + 2];
            if (quote && author) { customs.push({ yi: '宜', ji: '忌', quote: quote, author: author, en: en || '' }); imported++; }
        }
        saveCustomDailySigns(customs);
        closeOverlay();
        renderQuotesList();
        toast('成功导入 ' + imported + ' 条句子');
    });
    textarea.focus();
});

$('btnQuotesBatchDel').addEventListener('click', () => {
    if (quotesSelectionMode) { exitQuotesSelectionMode(); }
    else { enterQuotesSelectionMode(); }
});

$('btnQuotesReset').addEventListener('click', () => {
    const customs = getCustomDailySigns();
    const dels = getDeletedDefaultIndices();
    if (customs.length === 0 && dels.length === 0) { toast('当前已是默认句子库'); return; }
    const overlay = document.createElement('div');
    overlay.className = 'modal-overlay';
    overlay.style.display = 'flex';
    overlay.style.zIndex = '130';
    const card = document.createElement('div');
    card.style.cssText = 'background:#fffdfc;border-radius:18px;width:100%;max-width:320px;padding:24px;text-align:center;box-shadow:0 16px 48px rgba(0,0,0,0.16);';
    if (darkMode) card.style.background = '#2a2c34';
    card.innerHTML = '<p style="font-size:15px;color:var(--text-dark);margin:0 0 20px 0;">确定恢复为默认句子库？<br>所有自定义和已删除的默认句子将被恢复。</p><div style="display:flex;gap:10px;justify-content:center;"><button id="cancelResetQuotes" class="btn-sm btn-ghost">取消</button><button id="confirmResetQuotes" class="btn-sm btn-pink">确认</button></div>';
    overlay.appendChild(card);
    document.body.appendChild(overlay);
    card.querySelector('#cancelResetQuotes').addEventListener('click', () => overlay.remove());
    overlay.addEventListener('click', (e) => { if (e.target === overlay) overlay.remove(); });
    card.querySelector('#confirmResetQuotes').addEventListener('click', () => {
        saveCustomDailySigns([]);
        saveDeletedDefaultIndices([]);
        overlay.remove();
        renderQuotesList();
        toast('已恢复默认句子库');
    });
});

$('btnQuotesExportTxt').addEventListener('click', exportQuotesTxt);
if ($('quotesSelectAll')) $('quotesSelectAll').addEventListener('change', function() {
    const container = $('quotesListContainer');
    const cbs = container.querySelectorAll('input[type="checkbox"]');
    cbs.forEach(cb => { cb.checked = this.checked; });
    updateQuotesSelectionBar();
});
if ($('btnQuotesCancelSel')) $('btnQuotesCancelSel').addEventListener('click', exitQuotesSelectionMode);
if ($('btnQuotesConfirmDel')) $('btnQuotesConfirmDel').addEventListener('click', confirmQuotesBatchDelete);

dailySignOverlay.addEventListener('click', (e) => { if (e.target === dailySignOverlay) closeDailySign(); });

/* ============== 潮汐事件监听 ============== */
document.getElementById('tidePrevMonth').addEventListener('click', () => { if (tideDisplayMonth === 1) { tideDisplayYear--; tideDisplayMonth = 12; } else tideDisplayMonth--; tideSelectedDate = null; hideTideDetail(); renderTideCalendar(); });
document.getElementById('tideNextMonth').addEventListener('click', () => { if (tideDisplayMonth === 12) { tideDisplayYear++; tideDisplayMonth = 1; } else tideDisplayMonth++; tideSelectedDate = null; hideTideDetail(); renderTideCalendar(); });
document.getElementById('tideDetailSave').addEventListener('click', () => { const panel = document.getElementById('tideDetailPanel'); const dateKey = panel.dataset.dateKey; if (!dateKey) return; const flow = getTideDetailOptVal('tideFlowOptions') || 'medium'; const pain = getTideDetailOptVal('tidePainOptions') || 'none'; const mood = getTideDetailOptVal('tideMoodOptions') || 'calm'; tideData[dateKey] = { period: true, flow, pain, mood }; saveTideData(); hideTideDetail(); renderTideCalendar(); toast('经期记录已保存'); });
document.getElementById('tideDetailCancel').addEventListener('click', hideTideDetail);
document.getElementById('tideDetailDelete').addEventListener('click', () => { const panel = document.getElementById('tideDetailPanel'); const dateKey = panel.dataset.dateKey; if (!dateKey) return; if (tideData[dateKey]) { delete tideData[dateKey]; saveTideData(); } hideTideDetail(); tideSelectedDate = null; renderTideCalendar(); toast('经期记录已删除'); });
document.getElementById('tideFlowOptions').addEventListener('click', (e) => { const opt = e.target.closest('.tide-detail-opt'); if (opt) setTideDetailOpts('tideFlowOptions', opt.dataset.val); });
document.getElementById('tidePainOptions').addEventListener('click', (e) => { const opt = e.target.closest('.tide-detail-opt'); if (opt) setTideDetailOpts('tidePainOptions', opt.dataset.val); });
document.getElementById('tideMoodOptions').addEventListener('click', (e) => { const opt = e.target.closest('.tide-detail-opt'); if (opt) setTideDetailOpts('tideMoodOptions', opt.dataset.val); });

/* ============== 状态栏事件监听 ============== */
statusSearch.addEventListener('input', () => filterStatus(statusSearch.value));
btnStatusAdd.addEventListener('click', () => addStatusEntry(statusAddInput.value));
statusAddInput.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); addStatusEntry(statusAddInput.value); } });
btnStatusBatchImport.addEventListener('click', batchImportStatus);
btnStatusReset.addEventListener('click', resetStatusBank);
btnStatusExportTxt.addEventListener('click', exportStatusTxt);

/* ============== 重要日 ============== */
function applyImdTopBg() {
    if (!imdTopPane) return;
    const entry = importantDays.find(d => d.id === imdSelectedId);
    if (entry && entry.bgImage) {
        imdTopPane.style.background = '';
        imdTopPane.style.backgroundImage = `url(${entry.bgImage})`;
        imdTopPane.style.backgroundSize = 'cover';
        imdTopPane.style.backgroundPosition = 'center';
        imdTopPane.style.backgroundRepeat = 'no-repeat';
        imdTopPane.style.backgroundColor = 'transparent';
    } else if (entry && entry.bgPresetIndex !== undefined && entry.bgPresetIndex >= 0 && entry.bgPresetIndex < IMD_BG_PRESETS.length) {
        imdTopPane.style.backgroundImage = '';
        imdTopPane.style.background = IMD_BG_PRESETS[entry.bgPresetIndex];
    } else {
        imdTopPane.style.backgroundImage = '';
        imdTopPane.style.background = IMD_BG_PRESETS[importantDaysBgIndex] || IMD_BG_PRESETS[0];
    }
}

function updateImdBgDots() {
    if (!imdBgDots) return;
    imdBgDots.innerHTML = '';
    IMD_BG_DOT_COLORS.forEach((c, i) => {
        const dot = document.createElement('span');
        dot.className = 'imd-bg-dot';
        if (i === importantDaysBgIndex) dot.classList.add('active-dot');
        dot.style.background = c;
        dot.title = '切换全局默认背景';
        dot.addEventListener('click', (e) => { e.stopPropagation(); importantDaysBgIndex = i; saveImportantDays(); updateImdBgDots(); applyImdTopBg(); });
        imdBgDots.appendChild(dot);
    });
}

function getImdDays(entry) {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const target = new Date(entry.date + 'T00:00:00');
    const diffMs = target - today;
    const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));
    if (entry.type === 'anniversary') {
        const pastMs = today - target;
        const pastDays = Math.floor(pastMs / (1000 * 60 * 60 * 24));
        return { count: Math.abs(pastDays), label: pastDays >= 0 ? '已有' : '还有', isToday: pastDays === 0 };
    } else {
        return { count: Math.abs(diffDays), label: diffDays > 0 ? '还剩' : (diffDays === 0 ? '就是今天！' : '已过'), isToday: diffDays === 0 };
    }
}

function getImdDisplayDate(entry) { const parts = entry.date.split('-'); if (parts.length === 3) return `${parts[0]}年${parts[1]}月${parts[2]}日`; return entry.date; }

function renderImdTop() {
    const entry = importantDays.find(d => d.id === imdSelectedId);
    if (!entry) {
        imdTopTypeTag.innerHTML = '';
        imdTopName.textContent = '';
        imdTopDate.textContent = '';
        imdTopDays.textContent = '';
        imdTopDaysSub.textContent = '';
        imdTopEmpty.style.display = 'block';
        imdTopEditBtn.style.display = 'none'; return;
    }
    imdTopEmpty.style.display = 'none';
    imdTopEditBtn.style.display = 'flex';
    imdTopEditBtn.onclick = () => openImdEditor(entry);
    const isAnniv = entry.type === 'anniversary';
    imdTopTypeTag.innerHTML = isAnniv ? `<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="10"/><path d="M12 7v10M8 11h8"/></svg> 纪念日` : `<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg> 倒数日`;
    imdTopName.textContent = entry.name;
    imdTopDate.textContent = getImdDisplayDate(entry);
    const { count, label, isToday } = getImdDays(entry);
    if (isToday && entry.type === 'countdown') { imdTopDays.textContent = '🎉'; imdTopDaysSub.textContent = '就是今天！'; }
    else if (isToday && entry.type === 'anniversary') { imdTopDays.textContent = '🎉'; imdTopDaysSub.textContent = '就是今天！'; }
    else { imdTopDays.textContent = count; imdTopDaysSub.textContent = `${label} ${count} 天`; }
    applyImdTopBg();
}

function renderImdList() {
    imdListScroll.innerHTML = '';
    if (!importantDays.length) { imdListEmpty.style.display = 'flex'; imdListScroll.style.display = 'none'; return; }
    imdListEmpty.style.display = 'none';
    imdListScroll.style.display = 'flex';
    importantDays.forEach(entry => {
        const item = document.createElement('div');
        item.className = 'imd-list-item';
        if (entry.id === imdSelectedId) item.classList.add('imd-selected');
        const isAnniv = entry.type === 'anniversary';
        const iconDiv = document.createElement('div');
        iconDiv.className = 'imd-list-type-icon';
        iconDiv.innerHTML = isAnniv ? `<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="10"/><path d="M12 7v10M8 11h8"/></svg>` : `<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>`;
        const infoDiv = document.createElement('div');
        infoDiv.className = 'imd-list-info';
        const nameSpan = document.createElement('span');
        nameSpan.className = 'imd-list-name';
        nameSpan.textContent = entry.name;
        const { count, label } = getImdDays(entry);
        const daysSpan = document.createElement('span');
        daysSpan.className = 'imd-list-days';
        daysSpan.textContent = `${label} ${count} 天`;
        infoDiv.appendChild(nameSpan);
        infoDiv.appendChild(daysSpan);
        const delBtn = document.createElement('button');
        delBtn.className = 'imd-list-del';
        delBtn.textContent = '×';
        delBtn.title = '删除';
        delBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            if (confirm(`确定删除"${entry.name}"吗？`)) {
                importantDays = importantDays.filter(d => d.id !== entry.id);
                if (imdSelectedId === entry.id) imdSelectedId = importantDays.length > 0 ? importantDays[0].id : null;
                saveImportantDays(); renderImdTop(); renderImdList(); applyImdTopBg(); updateImdBgDots();
                toast('重要日已删除');
            }
        });
        item.appendChild(iconDiv);
        item.appendChild(infoDiv);
        item.appendChild(delBtn);
        item.addEventListener('click', () => { imdSelectedId = entry.id; saveImportantDays(); renderImdTop(); renderImdList(); applyImdTopBg(); });
        imdListScroll.appendChild(item);
    });
}

function openImdEditor(existingEntry) {
    const overlay = document.createElement('div');
    overlay.className = 'imd-edit-overlay';
    const card = document.createElement('div');
    card.className = 'imd-edit-card';
    if (darkMode) card.style.background = '#282a32';
    const isEdit = !!existingEntry;
    const editType = isEdit ? existingEntry.type : 'anniversary';
    const editName = isEdit ? existingEntry.name : '';
    const editDate = isEdit ? existingEntry.date : new Date().toISOString().slice(0, 10);
    const existingBgImage = isEdit ? (existingEntry.bgImage || '') : '';
    card.innerHTML = `<div class="imd-edit-header"><span>${isEdit?'编辑重要日':'添加重要日'}</span><button class="imd-edit-close" id="imdEditClose">✕</button></div><div class="imd-edit-body"><label><svg viewBox="0 0 24 24"><path d="M12 20h9"/><path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z"/></svg> 名称</label><input type="text" id="imdEditName" placeholder="重要日名称..." maxlength="30" value="${editName}"><label><svg viewBox="0 0 24 24"><rect x="3" y="4" width="18" height="18" rx="4"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg> 日期</label><input type="date" id="imdEditDate" value="${editDate}"><label><svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="10"/><path d="M8 12h8M12 8v8"/></svg> 类型</label><div class="imd-type-toggle"><button id="imdTypeAnniv" class="${editType==='anniversary'?'imd-type-active':''}"><svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="10"/><path d="M12 7v10M8 11h8"/></svg> 纪念日</button><button id="imdTypeCountdown" class="${editType==='countdown'?'imd-type-active imd-type-countdown-active':''}"><svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg> 倒数日</button></div><label><svg viewBox="0 0 24 24"><rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="8.5" cy="8.5" r="1.5"/><polyline points="21 15 16 10 5 21"/></svg> 背景图</label><div class="imd-bg-preset-row">${IMD_BG_DOT_COLORS.map((c,i)=>`<span class="imd-bg-preset-dot${(!existingBgImage&&i===importantDaysBgIndex)?' selected':''}" style="background:${c};" data-preset="${i}" title="预设背景${i+1}"></span>`).join('')}<span style="font-size:12px;color:#b0a6b4;font-family:var(--font);">预设</span></div><div class="imd-bg-preview-mini" id="imdBgPreviewMini" style="${existingBgImage?'background-image:url('+existingBgImage+');background-size:cover;background-position:center;':('background:'+IMD_BG_PRESETS[importantDaysBgIndex]+';')}"></div><div style="display:flex;gap:8px;flex-wrap:wrap;"><button class="btn-sm btn-pink" id="imdUploadBgBtn"><svg viewBox="0 0 24 24"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="17 8 12 3 7 8"/><line x1="12" y1="3" x2="12" y2="15"/></svg>从相册选择背景</button>${existingBgImage?'<button class="btn-sm btn-ghost" id="imdClearBgBtn">清除自定义背景</button>':''}</div><input type="file" id="imdBgFileInput" accept="image/*" style="display:none;"><div class="imd-edit-actions"><button class="btn-sm btn-ghost" id="imdEditCancel">取消</button><button class="btn-sm btn-pink" id="imdEditSave">${isEdit?'保存修改':'添加'}</button></div></div>`;
    overlay.appendChild(card);
    document.body.appendChild(overlay);
    let currentType = editType;
    let currentBgImage = existingBgImage;
    let currentBgPreset = isEdit ? (existingEntry.bgPresetIndex !== undefined ? existingEntry.bgPresetIndex : importantDaysBgIndex) : importantDaysBgIndex;
    const closeOverlay = () => overlay.remove();
    card.querySelector('#imdEditClose').addEventListener('click', closeOverlay);
    card.querySelector('#imdEditCancel').addEventListener('click', closeOverlay);
    overlay.addEventListener('click', (e) => { if (e.target === overlay) closeOverlay(); });
    card.querySelector('#imdTypeAnniv').addEventListener('click', () => { currentType = 'anniversary'; card.querySelector('#imdTypeAnniv').classList.add('imd-type-active'); card.querySelector('#imdTypeCountdown').classList.remove('imd-type-active', 'imd-type-countdown-active'); });
    card.querySelector('#imdTypeCountdown').addEventListener('click', () => { currentType = 'countdown'; card.querySelector('#imdTypeCountdown').classList.add('imd-type-active', 'imd-type-countdown-active'); card.querySelector('#imdTypeAnniv').classList.remove('imd-type-active'); });
    const bgPreviewMini = card.querySelector('#imdBgPreviewMini');
    card.querySelectorAll('.imd-bg-preset-dot').forEach(dot => {
        dot.addEventListener('click', () => {
            const pi = parseInt(dot.dataset.preset);
            currentBgPreset = pi;
            currentBgImage = '';
            card.querySelectorAll('.imd-bg-preset-dot').forEach(d => d.classList.remove('selected'));
            dot.classList.add('selected');
            bgPreviewMini.style.backgroundImage = '';
            bgPreviewMini.style.background = IMD_BG_PRESETS[pi];
            bgPreviewMini.style.backgroundSize = 'cover';
            bgPreviewMini.style.backgroundPosition = 'center';
            const clearBtn = card.querySelector('#imdClearBgBtn');
            if (clearBtn) clearBtn.remove();
        });
    });
    card.querySelector('#imdUploadBgBtn').addEventListener('click', () => { const fi = card.querySelector('#imdBgFileInput'); fi.click(); });
    card.querySelector('#imdBgFileInput').addEventListener('change', () => {
        const f = card.querySelector('#imdBgFileInput').files[0];
        if (!f) return;
        compressImage(f, 800, 0.8, b64 => {
            currentBgImage = b64;
            currentBgPreset = -1;
            card.querySelectorAll('.imd-bg-preset-dot').forEach(d => d.classList.remove('selected'));
            bgPreviewMini.style.background = '';
            bgPreviewMini.style.backgroundImage = `url(${b64})`;
            bgPreviewMini.style.backgroundSize = 'cover';
            bgPreviewMini.style.backgroundPosition = 'center';
            let clearBtn = card.querySelector('#imdClearBgBtn');
            if (!clearBtn) {
                clearBtn = document.createElement('button');
                clearBtn.className = 'btn-sm btn-ghost';
                clearBtn.id = 'imdClearBgBtn';
                clearBtn.textContent = '清除自定义背景';
                clearBtn.addEventListener('click', () => {
                    currentBgImage = '';
                    currentBgPreset = importantDaysBgIndex;
                    bgPreviewMini.style.backgroundImage = '';
                    bgPreviewMini.style.background = IMD_BG_PRESETS[importantDaysBgIndex];
                    bgPreviewMini.style.backgroundSize = 'cover';
                    bgPreviewMini.style.backgroundPosition = 'center';
                    card.querySelectorAll('.imd-bg-preset-dot').forEach(d => d.classList.remove('selected'));
                    const presetDot = card.querySelector(`.imd-bg-preset-dot[data-preset="${importantDaysBgIndex}"]`);
                    if (presetDot) presetDot.classList.add('selected');
                    clearBtn.remove();
                });
                card.querySelector('#imdBgFileInput').insertAdjacentElement('afterend', clearBtn);
            }
        });
    });
    const existingClearBtn = card.querySelector('#imdClearBgBtn');
    if (existingClearBtn) {
        existingClearBtn.addEventListener('click', () => {
            currentBgImage = '';
            currentBgPreset = importantDaysBgIndex;
            bgPreviewMini.style.backgroundImage = '';
            bgPreviewMini.style.background = IMD_BG_PRESETS[importantDaysBgIndex];
            bgPreviewMini.style.backgroundSize = 'cover';
            bgPreviewMini.style.backgroundPosition = 'center';
            card.querySelectorAll('.imd-bg-preset-dot').forEach(d => d.classList.remove('selected'));
            const presetDot = card.querySelector(`.imd-bg-preset-dot[data-preset="${importantDaysBgIndex}"]`);
            if (presetDot) presetDot.classList.add('selected');
            existingClearBtn.remove();
        });
    }
    card.querySelector('#imdEditSave').addEventListener('click', () => {
        const name = card.querySelector('#imdEditName').value.trim();
        const date = card.querySelector('#imdEditDate').value;
        if (!name) { toast('请输入名称'); return; }
        if (!date) { toast('请选择日期'); return; }
        const saveData = { name, date, type: currentType };
        if (currentBgImage) { saveData.bgImage = currentBgImage; }
        else if (currentBgPreset >= 0) { saveData.bgPresetIndex = currentBgPreset; }
        if (isEdit && existingEntry) { Object.assign(existingEntry, saveData); }
        else { saveData.id = Date.now(); importantDays.push(saveData); imdSelectedId = saveData.id; }
        saveImportantDays();
        closeOverlay();
        applyImdTopBg(); renderImdTop(); renderImdList(); updateImdBgDots();
        toast(isEdit ? '重要日已更新' : '重要日已添加');
    });
}

btnImdAdd.addEventListener('click', () => openImdEditor(null));
imdTopEditBtn.addEventListener('click', () => { const entry = importantDays.find(d => d.id === imdSelectedId); if (entry) openImdEditor(entry); });
