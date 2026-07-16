/* ============================================================
 * main.js
 * 作用：剩余事件监听器绑定（发送/设置/模态/窗口/上下文菜单/
 *       引用预览/头像错误）以及 init() 初始化入口。
 * 依赖 core.js / messaging.js / features.js / settings.js /
 *       call.js 中的全局变量与函数。
 * 本文件为加载顺序最后一个脚本，init() 在末尾自动调用。
 * ============================================================ */

/* ============== 发送 / 输入 ============== */
btnSend.addEventListener('click', () => { const t = messageInput.value; if (t.trim()) sendUserMsg(t); });
messageInput.addEventListener('keydown', e => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); const t = messageInput.value; if (t.trim()) sendUserMsg(t); } });

/* ============== 设置 / 模态 ============== */
btnSettings.addEventListener('click', openModal);
btnDarkMode.addEventListener('click', toggleDarkMode);
btnCloseModal.addEventListener('click', () => closeModal(false));
modalOverlay.addEventListener('click', e => { if (e.target === modalOverlay) closeModal(false); });
document.addEventListener('keydown', e => { if (e.key === 'Escape' && modalOverlay.style.display === 'flex') closeModal(false); });
btnSaveAll.addEventListener('click', commitSave);

/* ============== 窗口 / 文档事件 ============== */
window.addEventListener('click', e => { if (!stickerPanel.contains(e.target) && e.target !== btnSticker && !btnSticker.contains(e.target)) closeStickerPanel(); if (!msgContextMenu.contains(e.target)) hideContextMenu(); });
headerAvatarImg.addEventListener('error', () => headerAvatarImg.src = DEFAULT_AVATAR_LOVER);
loverAvatarPreviewImg.addEventListener('error', () => loverAvatarPreviewImg.src = DEFAULT_AVATAR_LOVER);
userAvatarPreviewImg.addEventListener('error', () => userAvatarPreviewImg.src = DEFAULT_AVATAR_USER);
document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') { saveLastActive(); checkMissed(); checkMissedNotification(); scheduleActive(); } else saveLastActive(); });
window.addEventListener('beforeunload', () => { saveLastActive(); saveHistory(); if (activeMessageTimer) clearTimeout(activeMessageTimer); replyTimers.forEach(t => clearTimeout(t)); });

/* ============== 头像双击 / 上下文菜单 / 引用预览 ============== */
headerAvatar.addEventListener('dblclick', (e) => { e.preventDefault(); doPat(true); });
ctxQuote.addEventListener('click', handleQuoteMsg);
ctxAnnotate.addEventListener('click', handleAnnotateMsg);
ctxDelete.addEventListener('click', handleDeleteMsg);
quotePreviewClose.addEventListener('click', () => { pendingQuote = null; quotePreviewBar.classList.remove('show'); quotePreviewText.textContent = ''; });

/* ============== 初始化入口 ============== */
function init() { loadSettings(); loadCallConfig(); if (keepAliveEnabled) startKeepAlive(); applyAllColors(); applyUI(); updateDarkModeIcon(); processPendingReplies(); renderHistory(); emptyState.style.display = chatHistory.length ? 'none' : 'flex'; scheduleActive(); checkMissed(); checkMissedNotification(); checkDailySignAuto(); checkLetterNotify();
    messageInput.focus(); initDmExportOptions(); checkStatusChangeOnInit(); updateStatusUI(); if (importantDays.length > 0 && !importantDays.find(d => d.id === imdSelectedId)) imdSelectedId = importantDays[0].id; else if (importantDays.length === 0) imdSelectedId = null; updateImdBgDots(); applyImdTopBg(); }
init();
