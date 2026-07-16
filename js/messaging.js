/* ============================================================
 * messaging.js
 * 作用：消息渲染、发送、回复引擎、上下文菜单、引用/注释/删除、
 *       拍一拍系统消息、贴纸面板与拍一拍词库管理。
 * 依赖 core.js 中的全局变量与工具函数。
 * Bug 修复：
 *   #8 scheduleReply 触发后从 replyTimers 移除定时器，避免内存泄漏。
 *   #9 appendBubble 注释使用 escapeHtml，避免 XSS。
 * ============================================================ */

function renderHistory() { messagesArea.querySelectorAll('.msg-row,.date-divider,.typing-indicator').forEach(e => e.remove()); typingIndicatorEl = null; const today = new Date(); const todayDateStr = fdate(today); if (chatHistory.length === 0 || fdate(new Date(chatHistory[0].time)) !== todayDateStr) { appendDateDiv(todayDateStr); } if (!chatHistory.length) { emptyState.style.display = 'flex'; return; } let lastDate = ''; chatHistory.forEach((m) => { const d = fdate(new Date(m.time)); if (d !== lastDate) { lastDate = d; appendDateDiv(d); } if (m.type === 'system') { appendSystemBubble(m.text, m.time); } else { const type = m.type || 'text',
                text = type === 'text' ? (m.text || '') : '',
                content = (type === 'image' || type === 'sticker') ? m.content : null; appendBubble(m.sender, text, m.time, false, type, content, m.quote || null, m.annotation || null, m.mid); } }); reattachBubbleEvents(); scrollBottom(); emptyState.style.display = 'none'; }

function checkDate() { const last = chatHistory.length >= 2 ? chatHistory[chatHistory.length - 2] : null; if (chatHistory.length >= 1) { const lastMsg = chatHistory[chatHistory.length - 1]; if (lastMsg.type === 'system') { const prevMsg = chatHistory.length >= 2 ? chatHistory[chatHistory.length - 2] : null; if ((!prevMsg || fdate(new Date(lastMsg.time)) !== fdate(new Date(prevMsg.time))) && chatHistory.length >= 1) appendDateDiv(fdate(new Date(lastMsg.time))); } else if ((!last || fdate(new Date(chatHistory[chatHistory.length - 1].time)) !== fdate(new Date(last.time))) && chatHistory.length >= 1) appendDateDiv(fdate(new Date(chatHistory[chatHistory.length - 1].time))); else if (chatHistory.length === 1) appendDateDiv(fdate(new Date(chatHistory[0].time))); } }

function appendDateDiv(txt) { const d = document.createElement('div'); d.className = 'date-divider'; const s = document.createElement('span'); s.textContent = txt; s.style.background = bgImage ? 'rgba(254,250,251,0.8)' : msgAreaBg; d.appendChild(s); messagesArea.appendChild(d); }

function appendBubble(sender, text, time, anim = true, type = 'text', content = null, quote = null, annotation = null, mid = null) {
    const row = document.createElement('div');
    row.className = `msg-row ${sender}`;
    if (mid !== null && mid !== undefined) {
        const midStr = String(mid);
        row.id = `msg-${midStr}`;
        row.dataset.mid = midStr;
    }
    const av = document.createElement('div');
    av.className = 'msg-avatar-mini';
    const img = document.createElement('img');
    img.src = sender === 'lover' ? loverAvatar : userAvatar;
    img.onerror = () => img.src = sender === 'lover' ? DEFAULT_AVATAR_LOVER : DEFAULT_AVATAR_USER;
    av.appendChild(img);
    const bubble = document.createElement('div');
    bubble.className = 'msg-bubble';
    if (quote) {
        const quoteBlock = document.createElement('div');
        quoteBlock.className = 'msg-quote-block';
        const quoteTarget = quote.quoteMid || quote.msgIndex;
        if (quoteTarget !== undefined && quoteTarget !== null) {
            quoteBlock.classList.add('has-link');
            quoteBlock.dataset.quoteTarget = String(quoteTarget);
            quoteBlock.dataset.quoteBound = '1';
            quoteBlock.title = '点击跳转到原消息';
            quoteBlock.style.cursor = 'pointer';
            (function(targetId) {
                quoteBlock.addEventListener('click', function(e) {
                    e.preventDefault();
                    e.stopPropagation();
                    scrollToMsg(targetId);
                });
            })(String(quoteTarget));
        }
        quoteBlock.textContent = quote.text;
        bubble.appendChild(quoteBlock);
    }
    if (type === 'text') bubble.appendChild(document.createTextNode(text));
    else if (type === 'image') {
        const im = document.createElement('img');
        im.src = content;
        im.className = 'msg-image';
        bubble.appendChild(im);
    } else if (type === 'sticker') {
        const im = document.createElement('img');
        im.src = content;
        im.className = 'msg-sticker';
        bubble.appendChild(im);
    }
    if (annotation) {
        const annBlock = document.createElement('div');
        annBlock.className = 'msg-annotation-block';
        // Bug #9: 注释内容转义，避免 XSS
        annBlock.innerHTML = `<svg viewBox="0 0 24 24"><path d="M12 20h9"/><path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z"/></svg><span class="msg-annotation-content">${escapeHtml(annotation)}</span>`;
        annBlock.addEventListener('click', (e) => {
            e.stopPropagation();
            const span = annBlock.querySelector('.msg-annotation-content');
            if (annBlock.classList.contains('msg-annotation-collapsed')) {
                annBlock.classList.remove('msg-annotation-collapsed');
                span.textContent = annotation;
            } else {
                annBlock.classList.add('msg-annotation-collapsed');
                span.textContent = '注释 · 点击展开';
            }
        });
        bubble.appendChild(annBlock);
    }
    bubble.style.backgroundColor = sender === 'user' ? hexToRgba(userBubbleHex, userBubbleOpacity) : hexToRgba(loverBubbleHex, loverBubbleOpacity);
    const timeDiv = document.createElement('div');
    timeDiv.className = 'msg-time';
    const timeSpan = document.createElement('span');
    timeSpan.textContent = ftime(new Date(time));
    timeDiv.appendChild(timeSpan);
    row.appendChild(av);
    row.appendChild(bubble);
    row.appendChild(timeDiv);
    if (!anim) row.style.animation = 'none';
    messagesArea.appendChild(row);
    scrollBottom();
    emptyState.style.display = 'none';
    attachBubbleLongPress(row);
}

function attachBubbleLongPress(row) { const bubble = row.querySelector('.msg-bubble'); if (!bubble) return; const cancel = () => { if (longPressTimer) { clearTimeout(longPressTimer); longPressTimer = null; } }; const start = (clientX, clientY) => { longPressStartPos = { x: clientX, y: clientY }; cancel(); longPressTimer = setTimeout(() => { showContextMenu(row, clientX, clientY); }, 600); }; row.addEventListener('touchstart', (e) => { if (e.touches.length === 1) start(e.touches[0].clientX, e.touches[0].clientY); }, { passive: false }); row.addEventListener('mousedown', (e) => { if (e.button === 0) start(e.clientX, e.clientY); }); row.addEventListener('touchend', cancel); row.addEventListener('touchcancel', cancel); row.addEventListener('mouseup', cancel); row.addEventListener('mouseleave', cancel); row.addEventListener('contextmenu', (e) => { e.preventDefault(); showContextMenu(row, e.clientX, e.clientY); }); }

function reattachBubbleEvents() {
    messagesArea.querySelectorAll('.msg-row.user, .msg-row.lover').forEach(row => {
        if (!row.dataset.eventsAttached) {
            row.dataset.eventsAttached = '1';
            attachBubbleLongPress(row);
        }
    });
    messagesArea.querySelectorAll('.msg-quote-block.has-link').forEach(qb => {
        if (qb.dataset.quoteBound === '1') return;
        qb.dataset.quoteBound = '1';
        const targetId = qb.dataset.quoteTarget;
        if (targetId) {
            qb.addEventListener('click', function(e) {
                e.preventDefault();
                e.stopPropagation();
                scrollToMsg(targetId);
            });
        }
    });
}

function showContextMenu(row, clientX, clientY) { hideContextMenu(); const mid = row.dataset.mid; if (mid === undefined) return; const idx = chatHistory.findIndex(m => String(m.mid) === mid); if (idx < 0) return; contextMenuTargetMsg = idx; contextMenuTargetEl = row; const menu = msgContextMenu; menu.style.display = 'flex'; menu.classList.add('show'); const menuW = menu.offsetWidth || 140; const menuH = menu.offsetHeight || 120; let x = clientX,
            y = clientY; if (x + menuW > window.innerWidth) x = window.innerWidth - menuW - 10; if (y + menuH > window.innerHeight) y = y - menuH - 10; if (x < 10) x = 10; if (y < 10) y = 10; menu.style.left = x + 'px'; menu.style.top = y + 'px'; }

function hideContextMenu() { msgContextMenu.classList.remove('show'); msgContextMenu.style.display = 'none'; contextMenuTargetMsg = null; contextMenuTargetEl = null; }

function handleQuoteMsg() { if (contextMenuTargetMsg === null) return; const msg = chatHistory[contextMenuTargetMsg]; if (!msg || msg.type === 'system') { hideContextMenu(); return; } const rawText = msg.type === 'text' ? msg.text : (msg.type === 'image' ? '[图片]' : '[表情]'); const displayName = msg.sender === 'lover' ? loverNickname : userNickname; const fullQuoteText = displayName + ': ' + rawText; pendingQuote = { text: fullQuoteText, sender: msg.sender, quoteMid: msg.mid }; quotePreviewBar.classList.add('show'); quotePreviewText.textContent = fullQuoteText; messageInput.focus(); hideContextMenu(); }

function handleAnnotateMsg() { if (contextMenuTargetMsg === null) return; const msg = chatHistory[contextMenuTargetMsg]; if (!msg || msg.type === 'system') { hideContextMenu(); return; } const existing = msg.annotation || ''; const overlay = document.createElement('div'); overlay.className = 'modal-overlay'; overlay.style.display = 'flex'; overlay.style.zIndex = '140'; const card = document.createElement('div'); card.style.cssText = 'background:#fffdfc;border-radius:22px;width:100%;max-width:400px;max-height:88vh;display:flex;flex-direction:column;box-shadow:0 16px 48px rgba(0,0,0,0.16);overflow:hidden;'; if (darkMode) card.style.background = '#282a32'; card.innerHTML = '<div class="modal-header"><h3>编辑注释</h3><button class="btn-close-modal" id="cancelAnnotate">✕</button></div><div class="modal-body" style="flex:1;overflow-y:auto;padding:14px 18px 18px;display:flex;flex-direction:column;gap:14px;"><textarea id="annotateTextarea" style="min-height:120px;border:1.5px solid #ede2e6;border-radius:12px;padding:12px;font-size:14px;font-family:var(--font);resize:vertical;line-height:1.6;" placeholder="输入注释内容..."></textarea><button class="btn-sm btn-pink" id="saveAnnotate">保存</button></div>'; overlay.appendChild(card); document.body.appendChild(overlay); const textarea = card.querySelector('#annotateTextarea'); textarea.value = existing; const close = () => { overlay.remove(); hideContextMenu(); }; card.querySelector('#cancelAnnotate').addEventListener('click', close); overlay.addEventListener('click', e => { if (e.target === overlay) close(); }); card.querySelector('#saveAnnotate').addEventListener('click', () => { const val = textarea.value.trim(); msg.annotation = val || undefined; saveHistory(); renderHistory(); toast(val ? '注释已保存' : '注释已清除'); close(); }); textarea.focus(); }

function handleDeleteMsg() { if (contextMenuTargetMsg === null) return; const doDelete = () => { chatHistory.splice(contextMenuTargetMsg, 1); saveHistory(); renderHistory(); toast('消息已删除'); hideContextMenu(); }; const overlay = document.createElement('div'); overlay.className = 'modal-overlay'; overlay.style.display = 'flex'; overlay.style.zIndex = '140'; const card = document.createElement('div'); card.style.cssText = 'background:#fffdfc;border-radius:18px;width:280px;padding:24px;text-align:center;box-shadow:0 16px 48px rgba(0,0,0,0.16);'; if (darkMode) card.style.background = '#2a2c34'; card.innerHTML = '<p style="margin:0 0 20px;font-size:15px;color:var(--text-dark);">确定删除这条消息吗？</p><div style="display:flex;gap:10px;justify-content:center;"><button class="btn-sm btn-ghost" id="cancelDelMsg">取消</button><button class="btn-sm btn-pink" id="confirmDelMsg">确认</button></div>'; overlay.appendChild(card); document.body.appendChild(overlay); overlay.addEventListener('click', e => { if (e.target === overlay) { overlay.remove(); hideContextMenu(); } }); card.querySelector('#cancelDelMsg').addEventListener('click', () => { overlay.remove(); hideContextMenu(); }); card.querySelector('#confirmDelMsg').addEventListener('click', () => { doDelete(); overlay.remove(); }); }

function scrollBottom() { requestAnimationFrame(() => messagesArea.scrollTop = messagesArea.scrollHeight); }

function showTyping() { removeTyping(); const row = document.createElement('div'); row.className = 'typing-indicator'; row.id = 'typingIndicator'; const av = document.createElement('div'); av.className = 'msg-avatar-mini'; const img = document.createElement('img'); img.src = loverAvatar; img.onerror = () => img.src = DEFAULT_AVATAR_LOVER; av.appendChild(img); const dots = document.createElement('div'); dots.className = 'typing-dots'; dots.style.backgroundColor = hexToRgba(loverBubbleHex, loverBubbleOpacity); dots.innerHTML = '<span></span><span></span><span></span>'; row.appendChild(av); row.appendChild(dots); messagesArea.appendChild(row); typingIndicatorEl = row; scrollBottom(); emptyState.style.display = 'none'; }

function removeTyping() { if (typingIndicatorEl) typingIndicatorEl.remove(); typingIndicatorEl = null; if (!chatHistory.length) emptyState.style.display = 'flex'; }

function sendUserMsg(text) { if (!text.trim()) return; text = text.trim().substring(0, 2000); const msg = { mid: _nextMsgId(), sender: 'user', type: 'text', text, time: Date.now() }; if (pendingQuote) { msg.quote = { text: pendingQuote.text, sender: pendingQuote.sender, quoteMid: pendingQuote.quoteMid }; pendingQuote = null; quotePreviewBar.classList.remove('show'); quotePreviewText.textContent = ''; } chatHistory.push(msg); saveHistory(); saveLastActive(); checkDate(); appendBubble('user', text, msg.time, true, 'text', null, msg.quote || null, msg.annotation || null, msg.mid); messageInput.value = ''; messageInput.focus(); userMsgCount++; saveStatusData(); checkStatusChangeOnMsg(); showTyping(); scheduleReply(); }

function sendLoverMsgs(isActive) { removeTyping();
    if (_replyLock) return;
    if (!wordBank.length && !loverStickerBank.length) return;
    _replyLock = true;
    const count = Math.floor(Math.random() * 5) + 1;
    const msgs = [];
    for (let i = 0; i < count; i++) {
        let msgData;
        if (loverStickerBank.length > 0 && Math.random() < 0.1) {
            msgData = { type: 'sticker', content: loverStickerBank[Math.floor(Math.random() * loverStickerBank.length)], text: '' };
        } else if (wordBank.length > 0) {
            msgData = { type: 'text', text: wordBank[Math.floor(Math.random() * wordBank.length)] };
        } else continue;
        let quote = null;
        if (Math.random() < 0.20) {
            const userMsgsWithIndex = [];
            chatHistory.forEach((m, idx) => { if (m.sender === 'user' && (m.type === 'text' || m.type === 'image' || m.type === 'sticker')) { userMsgsWithIndex.push({ msg: m, index: idx }); } });
            if (userMsgsWithIndex.length > 0) {
                const selected = userMsgsWithIndex[Math.floor(Math.random() * userMsgsWithIndex.length)];
                const qText = selected.msg.type === 'text' ? selected.msg.text : (selected.msg.type === 'image' ? '[图片]' : '[表情]');
                quote = { text: userNickname + ': ' + qText, sender: selected.msg.sender, quoteMid: selected.msg.mid };
            }
        }
        msgData.quote = quote;
        msgs.push(msgData);
    }
    let idx = 0;
    function next() {
        if (idx >= msgs.length) { _replyLock = false; return; }
        const m = msgs[idx];
        const msg = { mid: _nextMsgId(), sender: 'lover', type: m.type, text: m.type === 'text' ? m.text : '', content: m.type !== 'text' ? m.content : null, time: Date.now(), isActive };
        if (m.quote) { msg.quote = m.quote; }
        chatHistory.push(msg);
        saveHistory();
        saveLastActive();
        checkDate();
        appendBubble('lover', msg.text, msg.time, true, m.type, m.content, msg.quote || null, null, msg.mid);
        if (idx === 0) sendBrowserNotification(loverNickname, m.type === 'text' ? m.text : '[表情]');
        idx++;
        if (idx < msgs.length) setTimeout(next, 300 + Math.random() * 1200);
        else _replyLock = false;
    }
    next();
}

// Bug #8: 定时器触发后从 replyTimers 中移除，避免内存泄漏
function scheduleReply() {
    const delay = (replyDelayMin + Math.random() * (replyDelayMax - replyDelayMin)) * 1000;
    const timer = setTimeout(() => {
        const i = replyTimers.indexOf(timer);
        if (i !== -1) replyTimers.splice(i, 1);
        sendLoverMsgs(false);
    }, delay);
    replyTimers.push(timer);
}

function scheduleActive() {
    if (activeMessageTimer) clearTimeout(activeMessageTimer);
    const interval = Math.max(1, Number(activeReplyInterval) || 60);
    const jitter = Math.max(0, Math.random() * interval * 30 * 1000);
    const delay = interval * 60 * 1000 + jitter;
    activeMessageTimer = setTimeout(() => {
        try {
            // 概率保持不变：15% 主动文字/表情消息 + 10% 主动拍一拍
            if (Math.random() < 0.15) sendLoverMsgs(true);
            if (Math.random() < 0.10) doPat(false);
        } catch (e) { console.warn('scheduleActive action error:', e); }
        scheduleActive();
    }, delay);
}

function checkMissedNotification() {
    try {
        if (typeof Notification === 'undefined') return;
        if (Notification.permission !== 'granted') return;
        const last = parseInt(localStorage.getItem(STORAGE_KEYS.lastActive) || '0');
        if (!last) return;
        const diff = Date.now() - last;
        // 离开超过 5 分钟，弹一条"想你"通知
        if (diff > 5 * 60 * 1000) {
            const msg = `${loverNickname}：想你了，回来了吗？`;
            sendBrowserNotification(loverNickname, msg);
        }
    } catch (e) {}
}

function checkMissed() { const last = localStorage.getItem(STORAGE_KEYS.lastActive); if (last && Date.now() - parseInt(last) > 120000 && Math.random() < 0.25) setTimeout(() => sendLoverMsgs(true), 3000 + Math.random() * 8000); saveLastActive(); }

function getDateKey(y, m, d) { return `${y}-${String(m).padStart(2,'0')}-${String(d).padStart(2,'0')}`; }

function getTodayStr() { const d = new Date(); return `${d.getFullYear()}-${d.getMonth()+1}-${d.getDate()}`; }

function formatPatContent(template, isUserAction) { let result = template; if (isUserAction) result = result.replace(/\{user\}/g, '你').replace(/\{lover\}/g, loverNickname); else result = result.replace(/\{user\}/g, userNickname).replace(/\{lover\}/g, loverNickname); return result; }

function addSystemMsg(text) { const msg = { sender: 'system', type: 'system', text, time: Date.now() }; chatHistory.push(msg); saveHistory(); saveLastActive(); checkDate(); appendSystemBubble(text, msg.time); }

function appendSystemBubble(text, time) { const row = document.createElement('div'); row.className = 'msg-row system'; const span = document.createElement('span'); span.className = 'msg-system-text'; span.textContent = text; row.appendChild(span); messagesArea.appendChild(row); scrollBottom(); emptyState.style.display = 'none'; }

function getRandomPatTemplate(isUserAction) { if (isUserAction) { if (patUserBank.length > 0) return patUserBank[Math.floor(Math.random() * patUserBank.length)]; return patUserContent; } else { if (patLoverBank.length > 0) return patLoverBank[Math.floor(Math.random() * patLoverBank.length)]; return patLoverContent; } }

function doPat(isUserAction) {
    let template = getRandomPatTemplate(isUserAction);
    let displayText = formatPatContent(template, isUserAction);
    addSystemMsg(displayText);
    if (!isUserAction) {
        sendBrowserNotification(loverNickname, displayText);
    }
    if (isUserAction && Math.random() < 0.3) {
        setTimeout(() => doPat(false), 2000 + Math.random() * 3000);
    }
}

function scrollToMsg(targetId) {
    if (targetId === null || targetId === undefined) {
        toast('消息引用无效');
        return;
    }
    if (_scrollTimer) {
        cancelAnimationFrame(_scrollTimer);
        _scrollTimer = null;
    }
    document.querySelectorAll('.msg-row.msg-quote-highlight').forEach(el => {
        el.classList.remove('msg-quote-highlight');
        el.style.backgroundColor = '';
    });
    _scrollTimer = requestAnimationFrame(() => {
        _scrollTimer = null;
        _doScrollToMsg(targetId);
    });
}

function _doScrollToMsg(targetId) {
    const idStr = String(targetId);
    let targetEl = document.getElementById('msg-' + idStr);
    if (!targetEl) {
        const allRows = messagesArea.querySelectorAll('.msg-row');
        for (let i = 0; i < allRows.length; i++) {
            if (allRows[i].dataset.mid === idStr) {
                targetEl = allRows[i];
                break;
            }
        }
    }
    if (!targetEl) {
        const allRows = messagesArea.querySelectorAll('.msg-row');
        for (let i = 0; i < allRows.length; i++) {
            if (allRows[i].id === 'msg-' + idStr) {
                targetEl = allRows[i];
                break;
            }
        }
    }
    if (!targetEl) {
        toast('无法定位原消息');
        return;
    }
    targetEl.classList.add('msg-quote-highlight');
    targetEl.style.backgroundColor = 'rgba(255, 255, 255, 1)';
    const containerTop = messagesArea.getBoundingClientRect().top;
    const elTop = targetEl.getBoundingClientRect().top;
    const offset = elTop - containerTop - messagesArea.clientHeight * 0.35;
    messagesArea.scrollBy({ top: offset, behavior: 'smooth' });
    setTimeout(() => {
        if (targetEl && document.body.contains(targetEl)) {
            targetEl.classList.remove('msg-quote-highlight');
            targetEl.style.backgroundColor = '';
        }
    }, 2000);
}

/* ============== 贴纸面板 ============== */
function renderStickerPanel() { renderStickerContent(); }

function renderStickerContent() { const myGrid = document.getElementById('stickerGridMy'); const loverGrid = document.getElementById('stickerGridLover'); const patArea = document.getElementById('patQuickListInSticker'); const batchActions = document.getElementById('stickerBatchActions'); myGrid.style.display = stickerPanelTab === 'my' ? 'flex' : 'none'; loverGrid.style.display = stickerPanelTab === 'lover' ? 'flex' : 'none'; patArea.style.display = stickerPanelTab === 'pat' ? 'flex' : 'none'; if (stickerPanelTab === 'pat') { patArea.style.flexDirection = 'column'; batchActions.style.display = 'none'; btnBatchDeleteSticker.style.display = 'none'; } else { btnBatchDeleteSticker.style.display = 'inline-flex'; batchActions.style.display = stickerBatchMode ? 'flex' : 'none'; } if (stickerPanelTab === 'my') { if (stickerBank.length > 20) { renderStickerGridSplit(myGrid, stickerBank); } else { renderStickerGrid(myGrid, stickerBank); } } else if (stickerPanelTab === 'lover') renderStickerGrid(loverGrid, loverStickerBank); else if (stickerPanelTab === 'pat') { patArea.innerHTML = ''; if (!patUserBank.length) { patArea.innerHTML = '<div class="sticker-empty">还没有拍一拍内容，去设置里添加吧</div>'; return; } patUserBank.forEach(template => { const item = document.createElement('div'); item.className = 'pat-quick-item'; const preview = formatPatContent(template, true); item.textContent = preview; item.title = preview; item.addEventListener('click', () => { sendQuickPat(template); }); patArea.appendChild(item); }); } }

function renderStickerGrid(grid, bank) { grid.style.flexDirection = ''; grid.style.gap = ''; grid.style.maxHeight = ''; grid.innerHTML = ''; if (!bank.length) { grid.innerHTML = '<div class="sticker-empty">空空的</div>'; return; } bank.forEach((b64, idx) => { const item = createStickerItem(b64, bank); grid.appendChild(item); }); }

function renderStickerGridSplit(grid, bank) { grid.innerHTML = ''; grid.style.flexDirection = 'column'; grid.style.gap = '0px'; grid.style.maxHeight = '240px'; if (!bank.length) { grid.innerHTML = '<div class="sticker-empty">空空的</div>'; return; } const wrapper = document.createElement('div'); wrapper.className = 'sticker-section-wrapper'; const sorted = bank.slice().sort((a, b) => (stickerUsage[b] || 0) - (stickerUsage[a] || 0)); const top20 = sorted.slice(0, 20); const commonLabel = document.createElement('div'); commonLabel.className = 'sticker-section-label'; commonLabel.textContent = '常用表情'; wrapper.appendChild(commonLabel); const commonGrid = document.createElement('div'); commonGrid.className = 'sticker-section-grid'; top20.forEach(b64 => { const item = createStickerItem(b64, bank); commonGrid.appendChild(item); }); wrapper.appendChild(commonGrid); const divider = document.createElement('div'); divider.className = 'sticker-section-divider'; wrapper.appendChild(divider); const allLabel = document.createElement('div'); allLabel.className = 'sticker-section-label'; const allLabelText = document.createElement('span'); allLabelText.textContent = '全部表情 (' + bank.length + ')'; const toggleBtn = document.createElement('button'); toggleBtn.className = 'sticker-section-toggle'; toggleBtn.textContent = '展开'; allLabel.appendChild(allLabelText); allLabel.appendChild(toggleBtn); wrapper.appendChild(allLabel); const allCollapsed = document.createElement('div'); allCollapsed.className = 'sticker-section-collapsed'; const allGrid = document.createElement('div'); allGrid.className = 'sticker-section-grid'; bank.forEach(b64 => { const item = createStickerItem(b64, bank); allGrid.appendChild(item); }); allCollapsed.appendChild(allGrid); wrapper.appendChild(allCollapsed); toggleBtn.addEventListener('click', () => { const collapsed = allCollapsed.classList.contains('show'); if (collapsed) { allCollapsed.classList.remove('show'); toggleBtn.textContent = '展开'; grid.style.maxHeight = '240px'; } else { allCollapsed.classList.add('show'); toggleBtn.textContent = '收起'; grid.style.maxHeight = '450px'; } }); grid.appendChild(wrapper); }

function createStickerItem(b64, bank) { const item = document.createElement('div'); item.className = 'sticker-item'; if (stickerBatchMode) { item.classList.add('batch-mode'); if (stickerBatchSelected.has(b64)) item.classList.add('batch-selected'); const img = document.createElement('img'); img.src = b64; img.style.pointerEvents = 'none'; item.appendChild(img); const cb = document.createElement('input'); cb.type = 'checkbox'; cb.className = 'sticker-batch-checkbox'; cb.checked = stickerBatchSelected.has(b64); cb.addEventListener('change', () => { if (cb.checked) { stickerBatchSelected.add(b64); item.classList.add('batch-selected'); } else { stickerBatchSelected.delete(b64); item.classList.remove('batch-selected'); } }); item.appendChild(cb); item.addEventListener('click', (e) => { if (e.target === cb) return; cb.checked = !cb.checked; if (cb.checked) { stickerBatchSelected.add(b64); item.classList.add('batch-selected'); } else { stickerBatchSelected.delete(b64); item.classList.remove('batch-selected'); } }); } else { const img = document.createElement('img'); img.src = b64; item.appendChild(img); item.addEventListener('click', () => { sendSticker(b64); closeStickerPanel(); }); } return item; }

function toggleStickerBatchMode() {
    if (stickerPanelTab === 'pat') return;
    stickerBatchMode = !stickerBatchMode;
    if (!stickerBatchMode) stickerBatchSelected.clear();
    btnBatchDeleteSticker.textContent = stickerBatchMode ? '退出批量' : '🗑 批量删除';
    renderStickerPanel();
}

function confirmBatchDeleteStickers() {
    if (stickerBatchSelected.size === 0) { toast('请先选择要删除的贴纸'); return; }
    const targetBank = stickerPanelTab === 'lover' ? loverStickerBank : stickerBank;
    let removed = 0;
    stickerBatchSelected.forEach(b64 => {
        const idx = targetBank.indexOf(b64);
        if (idx !== -1) { targetBank.splice(idx, 1); removed++; }
    });
    stickerBatchSelected.clear();
    stickerBatchMode = false;
    btnBatchDeleteSticker.textContent = '🗑 批量删除';
    saveStickers();
    renderStickerPanel();
    toast('已删除 ' + removed + ' 个贴纸');
}

function cancelBatchMode() {
    stickerBatchMode = false;
    stickerBatchSelected.clear();
    btnBatchDeleteSticker.textContent = '🗑 批量删除';
    renderStickerPanel();
}

function addStickers(files) { if (!files || !files.length) return; let processed = 0; const total = files.length; const targetBank = stickerPanelTab === 'lover' ? loverStickerBank : stickerBank; const batchInfo = document.getElementById('stickerBatchInfo'); batchInfo.style.display = 'block'; batchInfo.textContent = `正在处理 0/${total}...`; Array.from(files).forEach(file => { compressImage(file, 120, 0.6, b64 => { if (!targetBank.includes(b64)) targetBank.push(b64); processed++; batchInfo.textContent = `正在处理 ${processed}/${total}...`; if (processed === total) { saveStickers(); renderStickerPanel();
                batchInfo.textContent = `✅ 已导入 ${total} 个表情`; setTimeout(() => { batchInfo.style.display = 'none'; }, 2500); toast(`已导入 ${total} 个表情`); } }); }); }

function sendSticker(b64) { const msg = { mid: _nextMsgId(), sender: 'user', type: 'sticker', text: '', content: b64, time: Date.now() }; chatHistory.push(msg); saveHistory(); saveLastActive(); checkDate(); appendBubble('user', '', msg.time, false, 'sticker', b64, null, null, msg.mid); incrementStickerUsage(b64); userMsgCount++; saveStatusData(); checkStatusChangeOnMsg(); showTyping(); scheduleReply(); }

function sendImage(b64) { const msg = { mid: _nextMsgId(), sender: 'user', type: 'image', text: '', content: b64, time: Date.now() }; chatHistory.push(msg); saveHistory(); saveLastActive(); checkDate(); appendBubble('user', '', msg.time, false, 'image', b64, null, null, msg.mid); userMsgCount++; saveStatusData(); checkStatusChangeOnMsg(); showTyping(); scheduleReply(); }

function openStickerPanel() { stickerPanel.classList.add('show'); renderStickerPanel(); }

function closeStickerPanel() { stickerPanel.classList.remove('show'); stickerBatchMode = false; stickerBatchSelected.clear(); btnBatchDeleteSticker.textContent = '🗑 批量删除'; }

function sendQuickPat(template) {
    const displayText = formatPatContent(template, true);
    addSystemMsg(displayText);
    closeStickerPanel();
    if (Math.random() < 0.3) setTimeout(() => doPat(false), 2000 + Math.random() * 3000);
}

stickerTabs.forEach(btn => { btn.addEventListener('click', () => { stickerPanelTab = btn.dataset.tab; stickerTabs.forEach(b => b.classList.remove('active')); btn.classList.add('active'); stickerBatchMode = false; stickerBatchSelected.clear(); btnBatchDeleteSticker.textContent = '🗑 批量删除'; renderStickerPanel(); if (stickerPanelTab === 'pat') { btnAddSticker.style.display = 'none'; } else { btnAddSticker.style.display = 'inline-flex'; } }); });
btnAddSticker.addEventListener('click', () => { if (stickerPanelTab === 'pat') return; stickerFileInput.click(); });
btnBatchDeleteSticker.addEventListener('click', toggleStickerBatchMode);
const btnConfirmBatchDelete = document.getElementById('btnConfirmBatchDelete');
const btnCancelBatch = document.getElementById('btnCancelBatch');
btnConfirmBatchDelete.addEventListener('click', confirmBatchDeleteStickers);
btnCancelBatch.addEventListener('click', cancelBatchMode);
btnSticker.addEventListener('click', () => { if (stickerPanel.classList.contains('show')) { closeStickerPanel(); } else { openStickerPanel(); } });

/* ============== 拍一拍词库管理 ============== */
function getActivePatBank() { return patActiveTab === 'user' ? patUserBank : patLoverBank; }

function setActivePatBank(bank) { if (patActiveTab === 'user') patUserBank = bank; else patLoverBank = bank; savePatBanks(); }

function getActivePatDefault() { return patActiveTab === 'user' ? ['{user}拍了拍{lover}', '{user}轻轻地拍了拍{lover}的肩膀', '{user}戳了戳{lover}', '{user}温柔地拍了拍{lover}'] : ['{lover}拍了拍{user}', '{lover}轻轻地拍了拍{user}的肩膀', '{lover}戳了戳{user}', '{lover}温柔地拍了拍{user}']; }

function updatePatUI(filter = '') { const bank = getActivePatBank(); const term = (filter || patSearch.value || '').trim().toLowerCase(); const filtered = term ? bank.filter(w => w.toLowerCase().includes(term)) : bank; patList.innerHTML = filtered.length ? '' : '<div style="padding:20px;text-align:center;color:#c8bcc4;">暂无匹配条目</div>'; filtered.forEach(w => { const item = document.createElement('div'); item.className = 'pat-item'; const span = document.createElement('span'); span.className = 'pat-item-text'; span.textContent = w; span.title = w; const del = document.createElement('button'); del.className = 'btn-danger-sm'; del.textContent = '删除'; del.onclick = (e) => { e.stopPropagation(); const b = getActivePatBank(); const i = b.indexOf(w); if (i > -1) { b.splice(i, 1); setActivePatBank(b); updatePatUI(); } }; item.appendChild(span); item.appendChild(del); patList.appendChild(item); }); patCount.textContent = `共 ${bank.length} 条`; updatePatPreview(); }

function updatePatPreview() { const bank = getActivePatBank(); const template = bank.length > 0 ? bank[0] : (patActiveTab === 'user' ? patUserContent : patLoverContent); const preview = formatPatContent(template, patActiveTab === 'user');
        patPreviewText.textContent = preview; }

function addPatEntry(w) { if (!w.trim()) return; w = w.trim().substring(0, 120); const bank = getActivePatBank(); if (bank.includes(w)) { toast('条目已存在'); return; } bank.push(w); setActivePatBank(bank); updatePatUI();
        patAddInput.value = ''; }

function resetActivePatBank() { const def = getActivePatDefault(); setActivePatBank([...def]); updatePatUI(); toast('已恢复默认'); }

function batchImportPat() { const raw = patBatchImportTextarea.value.trim(); if (!raw) return toast('请粘贴内容'); const lines = raw.split(/[\n\r]+/).map(l => l.trim()).filter(l => l.length); if (!lines.length) return toast('未检测到有效行'); const bank = getActivePatBank(); let added = 0; lines.forEach(l => { if (!bank.includes(l)) { bank.push(l); added++; } }); if (added) { setActivePatBank(bank); updatePatUI();
        patBatchImportTextarea.value = ''; toast(`导入 ${added} 条`); } else toast('所有行都已存在'); }

function exportPatTxt() { const bank = getActivePatBank(); const content = bank.join('\n'); const filename = patActiveTab === 'user' ? '拍一拍_用户.txt' : '拍一拍_联系人.txt'; const blob = new Blob(['\uFEFF' + content], { type: 'text/plain;charset=utf-8' }); downloadFile(blob, filename); toast('已导出: ' + filename); }
