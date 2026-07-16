/* ============================================================
 * settings.js
 * 作用：模态管理、系统设置、词库 UI、头像/背景上传、颜色与气泡
 *       CSS、保活、浏览器通知、数据导出/导入、信箱导出、字卡
 *       导出导入、信件撰写/查看/回复、信件删除、拍一拍词库事件。
 * 依赖 core.js 中的全局变量/常量/工具函数，messaging.js 中的
 *       贴纸/拍一拍渲染函数，features.js 中的页面切换函数。
 * 注意：hexToRgba / downloadFile / escapeHtml / DEFAULT_CALL_CONFIG /
 *       CALL_FAIL_PATTERNS 已在 core.js 中声明，此处不再重复定义。
 * Bug 修复：
 *   #5 importAllData 补充 userBubbleFontHex / loverBubbleFontHex 字段恢复。
 *   #6 callCfgBgImage 增加文件类型验证（仅允许图片）。
 *   #7 dmImportWordcards 增加 Array.isArray 校验，避免非数组数据导致异常。
 * ============================================================ */

/* ============== 模态管理 ============== */
function openModal() { createBackup(); showCards(); modalOverlay.style.display = 'flex'; document.body.style.overflow = 'hidden'; settingsDirty = false; }

function closeModal(force) { if (settingsDirty && !force) { const overlay = document.createElement('div'); overlay.className = 'modal-overlay'; overlay.style.display = 'flex'; overlay.style.zIndex = '150'; const card = document.createElement('div'); card.style.cssText = 'background:#fffdfc;border-radius:18px;width:300px;padding:24px;text-align:center;box-shadow:0 16px 48px rgba(0,0,0,0.16);'; if (darkMode) card.style.background = '#2a2c34'; card.innerHTML = '<p style="margin:0 0 20px;font-size:15px;color:var(--text-dark);">有未保存的修改，确定放弃吗？</p><div style="display:flex;gap:10px;justify-content:center;"><button class="btn-sm btn-ghost" id="cancelCloseModal">取消</button><button class="btn-sm btn-pink" id="confirmCloseModal">放弃修改</button></div>'; overlay.appendChild(card); document.body.appendChild(overlay); overlay.addEventListener('click', e => { if (e.target === overlay) overlay.remove(); }); card.querySelector('#cancelCloseModal').addEventListener('click', () => overlay.remove()); card.querySelector('#confirmCloseModal').addEventListener('click', () => { overlay.remove(); restoreBackup(); doClose(); }); } else if (settingsDirty && force) { restoreBackup(); doClose(); } else doClose(); }

function doClose() { modalOverlay.classList.add('closing'); modalDialog.classList.add('closing'); setTimeout(() => { modalOverlay.style.display = 'none'; modalOverlay.classList.remove('closing'); modalDialog.classList.remove('closing'); document.body.style.overflow = '';
                    settingsBackup = null; }, 220); }

function commitSave() { loverNickname = loverNicknameInput.value.trim() || 'lover';
                userNickname = userNicknameInput.value.trim() || '我';
                pageBg = colorPageBg.value;
                msgAreaBg = colorMsgAreaBg.value;
                userBubbleHex = colorUserBubble.value;
                userBubbleOpacity = parseFloat(rangeUserOpacity.value);
                loverBubbleHex = colorLoverBubble.value;
                loverBubbleOpacity = parseFloat(rangeLoverOpacity.value); if (isNaN(userBubbleOpacity) || userBubbleOpacity < 0.1) userBubbleOpacity = 1; if (isNaN(loverBubbleOpacity) || loverBubbleOpacity < 0.1) loverBubbleOpacity = 1;
                letterPaperBgUser = colorLetterBgUser.value;
                letterPaperBgLover = colorLetterBgLover.value;
                letterPaperBorderUser = colorLetterBorderUser.value;
                letterPaperBorderLover = colorLetterBorderLover.value; saveAllSettings(); applyAllColors(); applyUI(); refreshAvatars(); updateStatusUI();
                settingsDirty = false; toast('✅ 所有设置已保存'); showCards(); }

/* ============== 系统设置 ============== */
function initSettingCollapse() {
    document.querySelectorAll('#settingsContent .setting-section').forEach(sec => {
        const label = sec.querySelector('.section-label');
        if (!label) return;
        if (sec.dataset.collapsibleInit === '1') return;
        sec.dataset.collapsibleInit = '1';
        if (!label.querySelector('.collapse-icon')) {
            const icon = document.createElement('span');
            icon.className = 'collapse-icon';
            icon.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="6 9 12 15 18 9"/></svg>';
            label.appendChild(icon);
        }
        const children = Array.from(sec.children);
        const body = document.createElement('div');
        body.className = 'setting-body';
        children.forEach(child => {
            if (child !== label && !child.classList.contains('setting-body')) {
                body.appendChild(child);
            }
        });
        sec.appendChild(body);
        body.classList.add('collapsed');
        const collapseIcon = label.querySelector('.collapse-icon');
        if (collapseIcon) collapseIcon.classList.add('collapsed');
        label.addEventListener('click', () => {
            body.classList.toggle('collapsed');
            if (collapseIcon) collapseIcon.classList.toggle('collapsed');
        });
    });
}

function showSystemSettings() { hideAllPages();
        systemSettingsPage.style.display = 'flex'; modalTitleText.textContent = '系统设置'; setModalIcon('systemSettings'); setTimeout(initSettingCollapse, 50); applyColorUI(); updateWordbankUI();
        replyDelayMinEl.value = replyDelayMin; replyDelayMinValEl.textContent = replyDelayMin + 's';
        replyDelayMaxEl.value = replyDelayMax; replyDelayMaxValEl.textContent = replyDelayMax + 's';
        activeReplyIntEl.value = activeReplyInterval; activeReplyIntValEl.textContent = activeReplyInterval + 'min';
        if (keepAliveEnabled) { keepAliveStatusEl.textContent = '已开启'; btnToggleKeepAliveEl.textContent = '关闭'; } else { keepAliveStatusEl.textContent = '已关闭'; btnToggleKeepAliveEl.textContent = '开启'; }
        try {
        if (typeof Notification !== 'undefined') {
            if (Notification.permission === 'granted') {
                notificationStatusEl.textContent = '已启用';
                btnEnableNotifEl.textContent = '已启用';
            } else if (Notification.permission === 'denied') {
                notificationStatusEl.textContent = '已拒绝';
                btnEnableNotifEl.textContent = '启用通知';
            } else {
                notificationStatusEl.textContent = '';
                btnEnableNotifEl.textContent = '启用通知';
            }
        } else {
            notificationStatusEl.textContent = '不支持';
            btnEnableNotifEl.textContent = '不支持';
        }
    } catch (e) {
        notificationStatusEl.textContent = '';
        btnEnableNotifEl.textContent = '启用通知';
    } fillCallCfgUI(); }

/* ============== 一一 设置表单 ============== */
const callCfgName = $('callCfgName');
const callCfgSuccessRate = $('callCfgSuccessRate');
const callCfgLineDur = $('callCfgLineDur');
const callCfgPatDur = $('callCfgPatDur');
const callCfgCountdown = $('callCfgCountdown');
const callCfgSuccessText = $('callCfgSuccessText');
const callCfgFailText = $('callCfgFailText');
const callCfgBgType = $('callCfgBgType');
const callCfgBgColor = $('callCfgBgColor');
const callCfgBgImage = $('callCfgBgImage');
const callCfgClearBg = $('callCfgClearBg');
const callCfgLineColor = $('callCfgLineColor');
const callCfgSuccessColor = $('callCfgSuccessColor');
const callCfgFailColor = $('callCfgFailColor');
const btnSaveCallCfg = $('btnSaveCallCfg');
const btnResetCallCfg = $('btnResetCallCfg');

function fillCallCfgUI() {
    loadCallConfig();
    callCfgName.value = callConfig.contactName;
    callCfgSuccessRate.value = callConfig.successRate;
    callCfgLineDur.value = callConfig.lineDuration;
    callCfgPatDur.value = callConfig.patternDuration;
    callCfgCountdown.value = callConfig.countdownSeconds;
    callCfgSuccessText.value = callConfig.successText;
    callCfgFailText.value = callConfig.failText;
    callCfgBgType.value = callConfig.bgType;
    callCfgBgColor.value = callConfig.bgColor;
    callCfgLineColor.value = callConfig.lineColor;
    callCfgSuccessColor.value = callConfig.successColor;
    callCfgFailColor.value = callConfig.failColor;
}
function readCallCfgUI() {
    callConfig.contactName = (callCfgName.value || '').trim() || '一一';
    callConfig.successRate = Math.max(0, Math.min(100, parseInt(callCfgSuccessRate.value) || 50));
    callConfig.lineDuration = Math.max(0.5, parseFloat(callCfgLineDur.value) || 3);
    callConfig.patternDuration = Math.max(1, parseFloat(callCfgPatDur.value) || 4);
    callConfig.countdownSeconds = Math.max(1, Math.min(10, parseInt(callCfgCountdown.value) || 3));
    callConfig.successText = (callCfgSuccessText.value || '').trim() || DEFAULT_CALL_CONFIG.successText;
    callConfig.failText = (callCfgFailText.value || '').trim() || DEFAULT_CALL_CONFIG.failText;
    callConfig.bgType = (callCfgBgType.value === 'image') ? 'image' : 'color';
    callConfig.bgColor = callCfgBgColor.value || DEFAULT_CALL_CONFIG.bgColor;
    callConfig.lineColor = callCfgLineColor.value || DEFAULT_CALL_CONFIG.lineColor;
    callConfig.successColor = callCfgSuccessColor.value || DEFAULT_CALL_CONFIG.successColor;
    callConfig.failColor = callCfgFailColor.value || DEFAULT_CALL_CONFIG.failColor;
}
if (btnSaveCallCfg) btnSaveCallCfg.addEventListener('click', () => { readCallCfgUI(); saveCallConfig(); toast('已保存「一一」配置'); });
if (btnResetCallCfg) btnResetCallCfg.addEventListener('click', () => { callConfig = { ...DEFAULT_CALL_CONFIG }; saveCallConfig(); fillCallCfgUI(); toast('已恢复默认配置'); });
// Bug #6: callCfgBgImage 增加文件类型验证（仅允许图片）
if (callCfgBgImage) callCfgBgImage.addEventListener('change', (e) => {
    const f = e.target.files && e.target.files[0];
    if (!f) return;
    if (!f.type.startsWith('image/')) { toast('请选择图片文件'); e.target.value = ''; return; }
    if (f.size > 2 * 1024 * 1024) { toast('图片需小于 2MB'); e.target.value = ''; return; }
    const reader = new FileReader();
    reader.onload = () => {
        callConfig.bgImage = reader.result;
        callConfig.bgType = 'image';
        saveCallConfig();
        fillCallCfgUI();
        toast('已上传背景图片');
    };
    reader.readAsDataURL(f);
});
if (callCfgClearBg) callCfgClearBg.addEventListener('click', () => { callConfig.bgImage = ''; callConfig.bgType = 'color'; saveCallConfig(); fillCallCfgUI(); toast('已清除背景图片'); });

/* ============== 词库 UI ============== */
function updateWordbankUI() {
    const container = $('wordbankGroupsContainer');
    if (!container) return;
    container.innerHTML = '';
    wordBankGroups.forEach((group, groupIdx) => {
        const card = document.createElement('div');
        card.className = 'wb-group-card' + (group.collapsed ? '' : ' open');
        const header = document.createElement('div');
        header.className = 'wb-group-header';
        const expandSpan = document.createElement('span');
        expandSpan.className = 'wb-group-expand';
        expandSpan.innerHTML = '<svg viewBox="0 0 24 24"><polyline points="9 18 15 12 9 6"/></svg>';
        const titleSpan = document.createElement('span');
        titleSpan.className = 'wb-group-title';
        titleSpan.textContent = group.name;
        const countSpan = document.createElement('span');
        countSpan.className = 'wb-group-count';
        countSpan.textContent = group.items.length + '条';
        const actionsSpan = document.createElement('span');
        actionsSpan.className = 'wb-group-actions';
        const renameBtn = document.createElement('button');
        renameBtn.type = 'button';
        renameBtn.className = 'wb-btn-rename';
        renameBtn.title = '重命名';
        renameBtn.innerHTML = '<svg viewBox="0 0 24 24" width="13" height="13"><path d="M12 20h9"/><path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z"/></svg>';
        const deleteBtn = document.createElement('button');
        deleteBtn.type = 'button';
        deleteBtn.className = 'wb-btn-delete';
        deleteBtn.title = '删除分组';
        deleteBtn.innerHTML = '<svg viewBox="0 0 24 24" width="13" height="13"><polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/></svg>';
        actionsSpan.appendChild(renameBtn);
        actionsSpan.appendChild(deleteBtn);
        header.appendChild(expandSpan);
        header.appendChild(titleSpan);
        header.appendChild(countSpan);
        header.appendChild(actionsSpan);
        expandSpan.addEventListener('click', (e) => {
            e.stopPropagation();
            group.collapsed = !group.collapsed;
            saveWordBankGroups();
            updateWordbankUI();
        });
        header.addEventListener('click', () => {
            group.collapsed = !group.collapsed;
            saveWordBankGroups();
            updateWordbankUI();
        });
        renameBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            const input = document.createElement('input');
            input.type = 'text';
            input.value = group.name;
            input.maxLength = 20;
            input.style.cssText = 'font-size:14px;font-weight:600;color:var(--text-dark);border:1.5px solid #f5cdd4;border-radius:8px;padding:2px 8px;flex:1;min-width:0;background:#fff;font-family:var(--font);outline:none;';
            titleSpan.style.display = 'none';
            header.insertBefore(input, countSpan);
            input.focus();
            input.select();
            const finishRename = () => {
                const newName = input.value.trim();
                header.removeChild(input);
                titleSpan.style.display = '';
                if (newName && newName !== group.name) {
                    if (wordBankGroups.some((g, i) => i !== groupIdx && g.name === newName)) {
                        toast('分组名称已存在');
                        return;
                    }
                    group.name = newName;
                    titleSpan.textContent = newName;
                    saveWordBankGroups();
                    updateWordbankUI();
                }
            };
            input.addEventListener('blur', finishRename);
            input.addEventListener('keydown', (ke) => {
                if (ke.key === 'Enter') { input.blur(); }
                if (ke.key === 'Escape') { input.value = group.name; input.blur(); }
            });
        });
        deleteBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            actionsSpan.innerHTML = '<button class="wb-btn-confirm-yes" style="width:auto;height:22px;padding:0 8px;border-radius:6px;border:none;background:#e2889a;color:#fff;cursor:pointer;font-size:11px;font-family:var(--font);">确认</button><button class="wb-btn-confirm-no" style="width:auto;height:22px;padding:0 8px;border-radius:6px;border:1px solid #ccc;background:#fff;color:#666;cursor:pointer;font-size:11px;font-family:var(--font);margin-left:4px;">取消</button>';
            const yesBtn = actionsSpan.querySelector('.wb-btn-confirm-yes');
            const noBtn = actionsSpan.querySelector('.wb-btn-confirm-no');
            yesBtn.addEventListener('click', (e2) => {
                e2.stopPropagation();
                wordBankGroups.splice(groupIdx, 1);
                delete wordbankBatchMode[groupIdx];
                delete wordbankBatchSelected[groupIdx];
                saveWordBankGroups();
                updateWordbankUI();
            });
            noBtn.addEventListener('click', (e2) => {
                e2.stopPropagation();
                updateWordbankUI();
            });
        });
        const body = document.createElement('div');
        body.className = 'wb-group-body';
        const groupSearchId = 'wbSearch_' + groupIdx;
        const groupListId = 'wbList_' + groupIdx;
        const groupAddId = 'wbAdd_' + groupIdx;
        const groupBatchId = 'wbBatch_' + groupIdx;
        body.innerHTML = `
            <div class="wordbank-header">
                <div class="search-icon-wrapper">
                    <svg viewBox="0 0 24 24"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>
                    <input type="text" class="wordbank-search" id="${groupSearchId}" placeholder="搜索本组...">
                </div>
                <span class="wordbank-count" id="${groupSearchId}Count"></span>
            </div>
            <div class="wordbank-list" id="${groupListId}" style="max-height:150px;"></div>
            <div class="wordbank-add-row">
                <input type="text" id="${groupAddId}" placeholder="添加新词条..." maxlength="500">
                <button class="btn-sm btn-blue wb-add-btn" data-group="${groupIdx}" data-input="${groupAddId}"><svg viewBox="0 0 24 24"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>添加</button>
            </div>
            <div class="batch-import-wrapper">
                <svg viewBox="0 0 24 24"><path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2"/><rect x="8" y="2" width="8" height="4" rx="1"/></svg>
                <textarea class="batch-import-textarea" id="${groupBatchId}" rows="2" placeholder="将分行的字卡粘贴在这里..."></textarea>
            </div>
            <div style="display:flex;gap:8px;margin-top:4px;">
                <button class="btn-sm btn-pink wb-batch-btn" data-group="${groupIdx}" data-batch="${groupBatchId}"><svg viewBox="0 0 24 24"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>批量导入</button>
                <span style="font-size:12px;color:#b0a6b4;">自动去重</span>
            </div>
            <div class="wb-batch-delete-row" style="display:flex;gap:8px;margin-top:4px;">
                <button class="btn-sm btn-ghost wb-batch-del-btn" data-group="${groupIdx}"><svg viewBox="0 0 24 24"><polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/><line x1="10" y1="11" x2="10" y2="17"/><line x1="14" y1="11" x2="14" y2="17"/></svg>批量删除</button>
            </div>
            <div class="wb-batch-actions" id="wbBatchActions_${groupIdx}" style="display:none;"></div>`;
        card.appendChild(header);
        card.appendChild(body);
        container.appendChild(card);
        const renderGroupList = (filter = '') => {
            const listEl = document.getElementById(groupListId);
            if (!listEl) return;
            const countEl = document.getElementById(groupSearchId + 'Count');
            let items = group.items;
            if (filter) {
                const f = filter.toLowerCase();
                items = items.filter(w => w.toLowerCase().includes(f));
            }
            if (countEl) countEl.textContent = '共 ' + items.length + ' 条';
            listEl.innerHTML = '';
            const isBatchMode = wordbankBatchMode[groupIdx] === true;
            if (!wordbankBatchSelected[groupIdx]) wordbankBatchSelected[groupIdx] = new Set();
            const selectedSet = wordbankBatchSelected[groupIdx];
            items.forEach((w, i) => {
                const idx = group.items.indexOf(w);
                const div = document.createElement('div');
                div.className = 'wordbank-item';
                if (isBatchMode) {
                    const isChecked = selectedSet.has(idx);
                    div.innerHTML = `<input type="checkbox" class="wb-batch-checkbox" data-idx="${idx}" ${isChecked ? 'checked' : ''}><span>${escapeHtml(w)}</span><button class="wordbank-item-del" data-group="${groupIdx}" data-idx="${idx}">✕</button>`;
                    div.querySelector('.wb-batch-checkbox').addEventListener('click', (e) => {
                        e.stopPropagation();
                        if (e.target.checked) {
                            selectedSet.add(idx);
                        } else {
                            selectedSet.delete(idx);
                        }
                        updateBatchActionsUI(groupIdx, group.items.length);
                    });
                    div.addEventListener('click', (e) => {
                        if (e.target.classList.contains('wb-batch-checkbox') || e.target.classList.contains('wordbank-item-del')) return;
                        const cb = div.querySelector('.wb-batch-checkbox');
                        if (cb) {
                            cb.checked = !cb.checked;
                            if (cb.checked) {
                                selectedSet.add(idx);
                            } else {
                                selectedSet.delete(idx);
                            }
                            updateBatchActionsUI(groupIdx, group.items.length);
                        }
                    });
                } else {
                    div.innerHTML = `<span>${escapeHtml(w)}</span><button class="wordbank-item-del" data-group="${groupIdx}" data-idx="${idx}">✕</button>`;
                    div.querySelector('.wordbank-item-del').addEventListener('click', (e) => {
                        e.stopPropagation();
                        group.items.splice(idx, 1);
                        saveWordBankGroups();
                        updateWordbankUI();
                    });
                }
                listEl.appendChild(div);
            });
            if (isBatchMode) {
                listEl.classList.add('wb-batch-mode');
                updateBatchActionsUI(groupIdx, group.items.length);
                const batchDelRow = body.querySelector('.wb-batch-delete-row');
                if (batchDelRow) batchDelRow.style.display = 'none';
            } else {
                listEl.classList.remove('wb-batch-mode');
                const batchDelRow = body.querySelector('.wb-batch-delete-row');
                if (batchDelRow) batchDelRow.style.display = 'flex';
                const actionsEl = document.getElementById('wbBatchActions_' + groupIdx);
                if (actionsEl) actionsEl.style.display = 'none';
            }
        };
        const updateBatchActionsUI = (gIdx, totalItems) => {
            const actionsEl = document.getElementById('wbBatchActions_' + gIdx);
            if (!actionsEl) return;
            const selectedSet = wordbankBatchSelected[gIdx] || new Set();
            const count = selectedSet.size;
            actionsEl.innerHTML = `
                <label class="wb-batch-select-all"><input type="checkbox" id="wbSelectAll_${gIdx}" ${count === totalItems && totalItems > 0 ? 'checked' : ''}> 全选/取消全选</label>
                <button class="btn-sm btn-pink" id="wbBatchDelExec_${gIdx}" ${count === 0 ? 'disabled' : ''}><svg viewBox="0 0 24 24"><polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/></svg>删除选中 (${count})</button>
                <button class="btn-sm btn-ghost" id="wbBatchCancel_${gIdx}">取消</button>
            `;
            actionsEl.style.display = 'flex';
            const selectAllCb = document.getElementById('wbSelectAll_' + gIdx);
            if (selectAllCb) {
                selectAllCb.addEventListener('change', (e) => {
                    const selSet = wordbankBatchSelected[gIdx] || new Set();
                    if (e.target.checked) {
                        group.items.forEach((_, i) => selSet.add(i));
                    } else {
                        selSet.clear();
                    }
                    renderGroupList(searchInput ? searchInput.value : '');
                });
            }
            const execBtn = document.getElementById('wbBatchDelExec_' + gIdx);
            if (execBtn) {
                execBtn.addEventListener('click', () => {
                    const selSet = wordbankBatchSelected[gIdx];
                    if (!selSet || selSet.size === 0) return;
                    const toDelete = [...selSet].sort((a, b) => b - a);
                    toDelete.forEach(idx => group.items.splice(idx, 1));
                    delete wordbankBatchMode[gIdx];
                    delete wordbankBatchSelected[gIdx];
                    saveWordBankGroups();
                    updateWordbankUI();
                    toast('已删除 ' + toDelete.length + ' 条');
                });
            }
            const cancelBtn = document.getElementById('wbBatchCancel_' + gIdx);
            if (cancelBtn) {
                cancelBtn.addEventListener('click', () => {
                    delete wordbankBatchMode[gIdx];
                    delete wordbankBatchSelected[gIdx];
                    updateWordbankUI();
                });
            }
        };
        renderGroupList();
        const searchInput = document.getElementById(groupSearchId);
        if (searchInput) {
            searchInput.addEventListener('input', () => renderGroupList(searchInput.value));
        }
        const addInput = document.getElementById(groupAddId);
        const addBtns = body.querySelectorAll('.wb-add-btn');
        addBtns.forEach(btn => {
            btn.addEventListener('click', () => {
                if (!addInput) return;
                const val = addInput.value.trim();
                if (!val) return;
                if (group.items.includes(val)) { toast('该词条已存在，自动跳过'); return; }
                group.items.push(val);
                saveWordBankGroups();
                addInput.value = '';
                updateWordbankUI();
            });
        });
        if (addInput) {
            addInput.addEventListener('keydown', (e) => {
                if (e.key === 'Enter') {
                    const val = addInput.value.trim();
                    if (!val) return;
                    if (group.items.includes(val)) { toast('该词条已存在，自动跳过'); addInput.value = ''; return; }
                    group.items.push(val);
                    saveWordBankGroups();
                    addInput.value = '';
                    updateWordbankUI();
                }
            });
        }
        const batchBtns = body.querySelectorAll('.wb-batch-btn');
        batchBtns.forEach(btn => {
            btn.addEventListener('click', () => {
                const batchId = btn.dataset.batch;
                const batchTextarea = document.getElementById(batchId);
                if (!batchTextarea) return;
                const raw = batchTextarea.value.trim();
                if (!raw) { toast('请粘贴内容'); return; }
                const lines = raw.split(/[\n\r]+/).map(l => l.trim()).filter(l => l.length);
                let added = 0, skipped = 0;
                lines.forEach(l => {
                    if (!group.items.includes(l)) { group.items.push(l); added++; }
                    else { skipped++; }
                });
                saveWordBankGroups();
                batchTextarea.value = '';
                updateWordbankUI();
                toast('导入 ' + added + ' 条' + (skipped > 0 ? '，跳过重复 ' + skipped + ' 条' : ''));
            });
        });
        const batchDelBtns = body.querySelectorAll('.wb-batch-del-btn');
        batchDelBtns.forEach(btn => {
            btn.addEventListener('click', () => {
                const gIdx = parseInt(btn.dataset.group);
                wordbankBatchMode[gIdx] = true;
                wordbankBatchSelected[gIdx] = new Set();
                updateWordbankUI();
            });
        });
    });
}

function resetWordbank() { wordBankGroups = [{ name: '默认', items: [...DEFAULT_WORDBANK], collapsed: true }]; delete wordbankBatchMode[0]; delete wordbankBatchSelected[0]; saveWordBankGroups(); updateWordbankUI(); toast('已恢复默认词库（含分组）'); }

function clearHistory() { const overlay = document.createElement('div'); overlay.className = 'modal-overlay'; overlay.style.display = 'flex'; overlay.style.zIndex = '140'; const card = document.createElement('div'); card.style.cssText = 'background:#fffdfc;border-radius:18px;width:280px;padding:24px;text-align:center;box-shadow:0 16px 48px rgba(0,0,0,0.16);'; if (darkMode) card.style.background = '#2a2c34'; card.innerHTML = '<p style="margin:0 0 20px;font-size:15px;color:var(--text-dark);">清空聊天记录？<br><span style="font-size:12px;color:var(--text-medium);">此操作不可撤销</span></p><div style="display:flex;gap:10px;justify-content:center;"><button class="btn-sm btn-ghost" id="cancelClear">取消</button><button class="btn-sm btn-pink" id="confirmClear">确认清空</button></div>'; overlay.appendChild(card); document.body.appendChild(overlay); overlay.addEventListener('click', e => { if (e.target === overlay) overlay.remove(); }); card.querySelector('#cancelClear').addEventListener('click', () => overlay.remove()); card.querySelector('#confirmClear').addEventListener('click', () => { chatHistory = []; saveHistory(); messagesArea.querySelectorAll('.msg-row,.date-divider,.typing-indicator').forEach(e => e.remove()); removeTyping(); emptyState.style.display = 'flex'; toast('聊天记录已清空'); overlay.remove(); }); }

/* ============== 头像 / 背景上传 ============== */
function handleAvatarUpload(input, preview, isLover) { const f = input.files[0]; if (!f) return; compressImage(f, 200, 0.75, b64 => { if (isLover) { loverAvatar = b64; headerAvatarImg.src = b64; } else userAvatar = b64;
            preview.src = b64; dirty(); refreshAvatars(); }); input.value = ''; }

function handleBgUpload(file) { if (!file) return; compressImage(file, 800, 0.8, b64 => { bgImage = b64; applyBgImage(); dirty(); toast('背景已预览'); }); }

function resetBg() { bgImage = null; applyBgImage(); dirty(); toast('背景已恢复默认'); }

/* ============== 颜色 / 主题 ============== */
function onColorChange() { pageBg = colorPageBg.value; msgAreaBg = colorMsgAreaBg.value; userBubbleHex = colorUserBubble.value; userBubbleOpacity = parseFloat(rangeUserOpacity.value); loverBubbleHex = colorLoverBubble.value; loverBubbleOpacity = parseFloat(rangeLoverOpacity.value); if (colorUserFont) userBubbleFontHex = colorUserFont.value; if (colorLoverFont) loverBubbleFontHex = colorLoverFont.value; if (colorLetterBgUser) letterPaperBgUser = colorLetterBgUser.value; if (colorLetterBgLover) letterPaperBgLover = colorLetterBgLover.value; if (colorLetterBorderUser) letterPaperBorderUser = colorLetterBorderUser.value; if (colorLetterBorderLover) letterPaperBorderLover = colorLetterBorderLover.value; swatchPageBg.style.background = pageBg; swatchMsgAreaBg.style.background = msgAreaBg; swatchUserBubble.style.background = userBubbleHex; swatchLoverBubble.style.background = loverBubbleHex; labelUserOpacity.textContent = userBubbleOpacity.toFixed(2); labelLoverOpacity.textContent = loverBubbleOpacity.toFixed(2); if (swatchUserFont) swatchUserFont.style.background = userBubbleFontHex; if (swatchLoverFont) swatchLoverFont.style.background = loverBubbleFontHex; if (swatchLetterBgUser) swatchLetterBgUser.style.background = letterPaperBgUser; if (swatchLetterBgLover) swatchLetterBgLover.style.background = letterPaperBgLover; if (swatchLetterBorderUser) swatchLetterBorderUser.style.background = letterPaperBorderUser; if (swatchLetterBorderLover) swatchLetterBorderLover.style.background = letterPaperBorderLover; applyAllColors(); dirty(); }

colorPageBg.addEventListener('input', onColorChange);
colorMsgAreaBg.addEventListener('input', onColorChange);
colorUserBubble.addEventListener('input', onColorChange);
colorLoverBubble.addEventListener('input', onColorChange);
rangeUserOpacity.addEventListener('input', onColorChange);
rangeLoverOpacity.addEventListener('input', onColorChange); if (colorUserFont) colorUserFont.addEventListener('input', onColorChange); if (colorLoverFont) colorLoverFont.addEventListener('input', onColorChange); if (colorLetterBgUser) colorLetterBgUser.addEventListener('input', onColorChange); if (colorLetterBgLover) colorLetterBgLover.addEventListener('input', onColorChange); if (colorLetterBorderUser) colorLetterBorderUser.addEventListener('input', onColorChange); if (colorLetterBorderLover) colorLetterBorderLover.addEventListener('input', onColorChange);
btnUploadBg.addEventListener('click', () => bgFileInput.click());
bgFileInput.addEventListener('change', () => { const f = bgFileInput.files[0]; if (f) handleBgUpload(f); bgFileInput.value = ''; });
btnResetBg.addEventListener('click', resetBg);

/* ============== 气泡自定义 CSS ============== */
const bubbleShapePreset = document.getElementById('bubbleShapePreset');
const bubbleFontFamilyEl = document.getElementById('bubbleFontFamily');
const btnCopyBubbleCss = document.getElementById('btnCopyBubbleCss');
const bubblePreviewUser = document.getElementById('bubblePreviewUser');
const bubblePreviewLover = document.getElementById('bubblePreviewLover');
// 注：hexToRgba 已在 core.js 中声明，此处直接引用全局函数
function buildBubbleCssFromState() {
    const shape = bubbleShapePreset ? bubbleShapePreset.value : 'rounded';
    const fontFam = bubbleFontFamilyEl ? bubbleFontFamilyEl.value : '';
    let borderRadius = '18px';
    if (shape === 'pill') borderRadius = '24px';
    else if (shape === 'square') borderRadius = '4px';
    else if (shape === 'soft') borderRadius = '14px';
    else if (shape === 'bubble-tail') borderRadius = '18px';
    const uBg = hexToRgba(userBubbleHex, userBubbleOpacity);
    const lBg = hexToRgba(loverBubbleHex, loverBubbleOpacity);
    const fontFamCss = fontFam ? `\n    font-family: ${fontFam};` : '';
    return `/* 用户气泡 */
.msg-row.user .msg-bubble {
    background-color: ${uBg};
    color: ${userBubbleFontHex || '#4a3f44'};
    border-bottom-right-radius: ${shape === 'bubble-tail' ? '4px' : '6px'};${fontFamCss}
}
/* 对方气泡 */
.msg-row.lover .msg-bubble {
    background-color: ${lBg};
    color: ${loverBubbleFontHex || '#3f454a'};
    border-bottom-left-radius: ${shape === 'bubble-tail' ? '4px' : '6px'};${fontFamCss}
}
/* 通用气泡 */
.msg-bubble {
    padding: 10px 15px;
    border-radius: ${borderRadius};
    font-size: 14.5px;
    line-height: 1.55;${fontFamCss}
}`;
}
function updateBubblePreview() {
    if (!bubblePreviewUser || !bubblePreviewLover) return;
    bubblePreviewUser.style.background = hexToRgba(userBubbleHex, userBubbleOpacity);
    bubblePreviewUser.style.color = userBubbleFontHex || '#4a3f44';
    bubblePreviewLover.style.background = hexToRgba(loverBubbleHex, loverBubbleOpacity);
    bubblePreviewLover.style.color = loverBubbleFontHex || '#3f454a';
    const shape = bubbleShapePreset ? bubbleShapePreset.value : 'rounded';
    const fontFam = bubbleFontFamilyEl ? bubbleFontFamilyEl.value : '';
    let r = '16px';
    if (shape === 'pill') r = '24px';
    else if (shape === 'square') r = '4px';
    else if (shape === 'soft') r = '12px';
    bubblePreviewUser.style.borderRadius = r;
    bubblePreviewLover.style.borderRadius = r;
    if (fontFam) {
        bubblePreviewUser.style.fontFamily = fontFam;
        bubblePreviewLover.style.fontFamily = fontFam;
    } else {
        bubblePreviewUser.style.fontFamily = '';
        bubblePreviewLover.style.fontFamily = '';
    }
    if (bubbleCustomCss) {
        const ta = bubbleCustomCss.value.trim();
        if (!ta || ta === bubbleCustomCss.dataset.lastBuilt) {
            const built = buildBubbleCssFromState();
            bubbleCustomCss.value = built;
            bubbleCustomCss.dataset.lastBuilt = built;
        }
    }
}
function loadBubbleStateFromUI() {
    const saved = (() => { try { return JSON.parse(localStorage.getItem('pc_bubble_state_v1') || '{}'); } catch(e){ return {}; } })();
    if (bubbleShapePreset && saved.shape) bubbleShapePreset.value = saved.shape;
    if (bubbleFontFamilyEl && saved.fontFamily) bubbleFontFamilyEl.value = saved.fontFamily;
}
function saveBubbleState() {
    try {
        localStorage.setItem('pc_bubble_state_v1', JSON.stringify({
            shape: bubbleShapePreset ? bubbleShapePreset.value : 'rounded',
            fontFamily: bubbleFontFamilyEl ? bubbleFontFamilyEl.value : ''
        }));
    } catch(e){}
}
loadBubbleStateFromUI();
if (bubbleShapePreset) bubbleShapePreset.addEventListener('change', () => { saveBubbleState(); updateBubblePreview(); });
if (bubbleFontFamilyEl) bubbleFontFamilyEl.addEventListener('change', () => { saveBubbleState(); updateBubblePreview(); });
const _oldOnColorChange = onColorChange;
const onColorChangeWithPreview = function() { _oldOnColorChange.apply(this, arguments); updateBubblePreview(); };
if (colorUserBubble) { colorUserBubble.removeEventListener('input', _oldOnColorChange); colorUserBubble.addEventListener('input', onColorChangeWithPreview); }
if (colorLoverBubble) { colorLoverBubble.removeEventListener('input', _oldOnColorChange); colorLoverBubble.addEventListener('input', onColorChangeWithPreview); }
if (rangeUserOpacity) { rangeUserOpacity.removeEventListener('input', _oldOnColorChange); rangeUserOpacity.addEventListener('input', onColorChangeWithPreview); }
if (rangeLoverOpacity) { rangeLoverOpacity.removeEventListener('input', _oldOnColorChange); rangeLoverOpacity.addEventListener('input', onColorChangeWithPreview); }
if (colorUserFont) { colorUserFont.removeEventListener('input', _oldOnColorChange); colorUserFont.addEventListener('input', onColorChangeWithPreview); }
if (colorLoverFont) { colorLoverFont.removeEventListener('input', _oldOnColorChange); colorLoverFont.addEventListener('input', onColorChangeWithPreview); }
if (btnCopyBubbleCss) btnCopyBubbleCss.addEventListener('click', () => {
    const css = buildBubbleCssFromState();
    try {
        if (navigator.clipboard) {
            navigator.clipboard.writeText(css).then(() => toast('已复制当前 CSS')).catch(() => {
                bubbleCustomCss.value = css; toast('已写入 CSS 文本框，请手动复制');
            });
        } else {
            bubbleCustomCss.value = css; toast('已写入 CSS 文本框，请手动复制');
        }
    } catch (e) {
        bubbleCustomCss.value = css; toast('已写入 CSS 文本框');
    }
});
setTimeout(updateBubblePreview, 200);

btnApplyBubbleCss.addEventListener('click', () => {
    const css = bubbleCustomCss.value.trim();
    let styleEl = document.getElementById('bubbleCustomStyle');
    if (!styleEl) { styleEl = document.createElement('style'); styleEl.id = 'bubbleCustomStyle'; document.head.appendChild(styleEl); }
    styleEl.textContent = css;
    localStorage.setItem(STORAGE_KEYS.bubbleCustomCss, css);
    localStorage.setItem(STORAGE_KEYS.userBubbleHex, userBubbleHex);
    localStorage.setItem(STORAGE_KEYS.userBubbleOpacity, String(userBubbleOpacity));
    localStorage.setItem(STORAGE_KEYS.loverBubbleHex, loverBubbleHex);
    localStorage.setItem(STORAGE_KEYS.loverBubbleOpacity, String(loverBubbleOpacity));
    if (STORAGE_KEYS.userBubbleFont) localStorage.setItem(STORAGE_KEYS.userBubbleFont, userBubbleFontHex);
    if (STORAGE_KEYS.loverBubbleFont) localStorage.setItem(STORAGE_KEYS.loverBubbleFont, loverBubbleFontHex);
    toast('新预设已保存 - 气泡颜色、字体颜色及样式已覆盖');
});
btnResetBubbleCss.addEventListener('click', () => {
    userBubbleHex = '#FDE1E5';
    userBubbleOpacity = 1;
    userBubbleFontHex = '#4a3f44';
    loverBubbleHex = '#E2F3FF';
    loverBubbleOpacity = 1;
    loverBubbleFontHex = '#3f454a';
    colorUserBubble.value = '#FDE1E5';
    rangeUserOpacity.value = '1';
    if (colorUserFont) colorUserFont.value = '#4a3f44';
    colorLoverBubble.value = '#E2F3FF';
    rangeLoverOpacity.value = '1';
    if (colorLoverFont) colorLoverFont.value = '#3f454a';
    swatchUserBubble.style.background = '#FDE1E5';
    labelUserOpacity.textContent = '1.00';
    if (swatchUserFont) swatchUserFont.style.background = '#4a3f44';
    swatchLoverBubble.style.background = '#E2F3FF';
    labelLoverOpacity.textContent = '1.00';
    if (swatchLoverFont) swatchLoverFont.style.background = '#3f454a';
    bubbleCustomCss.value = '';
    const styleEl = document.getElementById('bubbleCustomStyle');
    if (styleEl) styleEl.remove();
    localStorage.removeItem(STORAGE_KEYS.bubbleCustomCss);
    applyAllColors();
    localStorage.setItem(STORAGE_KEYS.userBubbleHex, '#FDE1E5');
    localStorage.setItem(STORAGE_KEYS.userBubbleOpacity, '1');
    if (STORAGE_KEYS.userBubbleFont) localStorage.setItem(STORAGE_KEYS.userBubbleFont, '#4a3f44');
    localStorage.setItem(STORAGE_KEYS.loverBubbleHex, '#E2F3FF');
    localStorage.setItem(STORAGE_KEYS.loverBubbleOpacity, '1');
    if (STORAGE_KEYS.loverBubbleFont) localStorage.setItem(STORAGE_KEYS.loverBubbleFont, '#3f454a');
    toast('已恢复所有气泡预设');
});

/* ============== 分组 / 词库 / 清空记录 ============== */
btnAddGroup.addEventListener('click', () => {
    const name = newGroupNameInput.value.trim();
    if (!name) { toast('请输入分组名称'); return; }
    if (wordBankGroups.some(g => g.name === name)) { toast('分组名称已存在'); return; }
    wordBankGroups.push({ name, items: [], collapsed: true });
    saveWordBankGroups();
    newGroupNameInput.value = '';
    updateWordbankUI();
});
btnResetWordbank.addEventListener('click', resetWordbank);
btnClearChat.addEventListener('click', clearHistory);

/* ============== 回复延迟设置 ============== */
replyDelayMinEl.addEventListener('input', () => { replyDelayMin = parseInt(replyDelayMinEl.value); replyDelayMinValEl.textContent = replyDelayMin + 's'; localStorage.setItem(STORAGE_KEYS.replyDelayMin, replyDelayMin); });
replyDelayMaxEl.addEventListener('input', () => { replyDelayMax = parseInt(replyDelayMaxEl.value); replyDelayMaxValEl.textContent = replyDelayMax + 's'; localStorage.setItem(STORAGE_KEYS.replyDelayMax, replyDelayMax); });
activeReplyIntEl.addEventListener('input', () => { activeReplyInterval = parseInt(activeReplyIntEl.value); activeReplyIntValEl.textContent = activeReplyInterval + 'min'; localStorage.setItem(STORAGE_KEYS.activeReplyInterval, activeReplyInterval); });

/* ============== 保活 ============== */
function startKeepAlive() { try { const ctx = new (window.AudioContext || window.webkitAudioContext)(); const buf = ctx.createBuffer(1, 1, 22050); const src = ctx.createBufferSource(); src.buffer = buf; src.loop = true; src.connect(ctx.destination); src.start(0); keepAliveAudio = { ctx, src }; keepAliveEnabled = true; localStorage.setItem(STORAGE_KEYS.keepAliveEnabled, 'true'); keepAliveStatusEl.textContent = '已开启'; btnToggleKeepAliveEl.textContent = '关闭'; } catch (e) { keepAliveStatusEl.textContent = '不支持'; } }
function stopKeepAlive() { if (keepAliveAudio) { try { keepAliveAudio.src.stop(); keepAliveAudio.ctx.close(); } catch (e) {} keepAliveAudio = null; } keepAliveEnabled = false; localStorage.setItem(STORAGE_KEYS.keepAliveEnabled, 'false'); keepAliveStatusEl.textContent = '已关闭'; btnToggleKeepAliveEl.textContent = '开启'; }
btnToggleKeepAliveEl.addEventListener('click', () => { if (keepAliveEnabled) stopKeepAlive(); else startKeepAlive(); });

/* ============== 浏览器通知 ============== */
function sendBrowserNotification(title, body) {
    try {
        if (typeof Notification === 'undefined') return;
        if (Notification.permission !== 'granted') return;
        try {
            const options = {
                body: body || '',
                icon: DEFAULT_AVATAR_LOVER || '',
                badge: DEFAULT_AVATAR_LOVER || '',
                tag: 'pc-chat-' + Date.now(),
                requireInteraction: false,
                silent: false
            };
            if ('vibrate' in navigator) {
                options.vibrate = [200, 100, 200];
            }
            var n = new Notification(title, options);
            n.onclick = function() {
                window.focus();
                if (window.parent) window.parent.focus();
                n.close();
            };
            n.onerror = function() { if (n && !n.closed) n.close(); };
            setTimeout(function() { if (n && !n.closed) n.close(); }, 6000);
        } catch (e) {
            console.warn('Notification failed:', e);
        }
    } catch (e) {}
}
btnEnableNotifEl.addEventListener('click', function() {
    try {
        if (typeof Notification === 'undefined') {
            notificationStatusEl.textContent = '当前浏览器不支持通知';
            btnEnableNotifEl.textContent = '不支持';
            toast('当前浏览器不支持通知功能');
            return;
        }
        if (Notification.permission === 'granted') {
            notificationStatusEl.textContent = '已启用';
            btnEnableNotifEl.textContent = '已启用';
            toast('浏览器通知已启用');
            if (navigator.vibrate) navigator.vibrate(50);
            return;
        }
        if (Notification.permission === 'denied') {
            notificationStatusEl.textContent = '已被拒绝，请在浏览器设置中开启';
            btnEnableNotifEl.textContent = '启用通知';
            toast('通知已被拒绝，请在浏览器设置中手动开启通知权限');
            return;
        }
        if (navigator.vibrate) navigator.vibrate(30);
        if (typeof Notification.requestPermission === 'function') {
            Notification.requestPermission().then(function(result) {
                if (result === 'granted') {
                    notificationStatusEl.textContent = '已启用';
                    btnEnableNotifEl.textContent = '已启用';
                    toast('浏览器通知已启用');
                    if (navigator.vibrate) navigator.vibrate([50, 30, 50]);
                    try {
                        var notifOptions = {
                            body: '通知功能已成功启用！',
                            tag: 'pc-test',
                            badge: 'data:image/svg+xml,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><circle cx="12" cy="12" r="12" fill="#e2a8b0"/></svg>'),
                            icon: 'data:image/svg+xml,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><circle cx="12" cy="12" r="12" fill="#e2a8b0"/></svg>'),
                            requireInteraction: true,
                            vibrate: [100, 50, 100],
                            renotify: true
                        };
                        var testN = new Notification('通知测试', notifOptions);
                        setTimeout(function() { if (testN) testN.close(); }, 3000);
                    } catch(e) {}
                } else {
                    notificationStatusEl.textContent = result === 'denied' ? '已拒绝' : '未授权';
                    btnEnableNotifEl.textContent = '启用通知';
                    if (result === 'denied') {
                        toast('通知已被拒绝，请在浏览器设置中手动开启');
                    } else {
                        toast('通知权限请求失败');
                    }
                }
            }).catch(function(err) {
                notificationStatusEl.textContent = '请求失败';
                btnEnableNotifEl.textContent = '启用通知';
                toast('通知权限请求出错');
                console.warn('requestPermission error:', err);
            });
        } else {
            notificationStatusEl.textContent = '当前浏览器不支持请求通知权限';
            btnEnableNotifEl.textContent = '不支持';
            toast('当前浏览器不支持通知权限请求');
        }
    } catch (e) {
        notificationStatusEl.textContent = '出错';
        btnEnableNotifEl.textContent = '启用通知';
        toast('启用通知时发生错误');
        console.warn('Notification error:', e);
    }
});

/* ============== 图片 / 表情按钮 ============== */
btnImage.addEventListener('click', () => { const inp = document.createElement('input'); inp.type = 'file'; inp.accept = 'image/*'; inp.addEventListener('change', () => { const f = inp.files[0]; if (f) compressImage(f, 400, 0.8, b64 => sendImage(b64)); }); inp.click(); });
stickerFileInput.addEventListener('change', () => { if (stickerFileInput.files.length) addStickers(stickerFileInput.files); stickerFileInput.value = ''; });

/* ============== 数据导出 / 导入 ============== */
function getFilteredHistory(range) { const now = Date.now(); let startTime = 0; if (range === 'today') { const d = new Date(); d.setHours(0, 0, 0, 0); startTime = d.getTime(); } else if (range === 'threeDays') { startTime = now - 3 * 24 * 60 * 60 * 1000; } else if (range === 'thisWeek') { const d = new Date(); const day = d.getDay(); const diff = (day === 0 ? -6 : 1) - day; d.setDate(d.getDate() + diff); d.setHours(0, 0, 0, 0); startTime = d.getTime(); } return chatHistory.filter(m => m.time >= startTime); }

function generatePrintHtml(range) { const filtered = getFilteredHistory(range); const rangeLabel = { today: '当日', threeDays: '近三日', thisWeek: '本周', all: '全部记录' } [range]; const nowStr = new Date().toLocaleString('zh-CN'); let userBubbleBg = hexToRgba(userBubbleHex, userBubbleOpacity); let loverBubbleBg = hexToRgba(loverBubbleHex, loverBubbleOpacity); let bgStyle = bgImage ? `background-image: url(${bgImage}); background-size: cover; background-position: center;` : `background-color: ${msgAreaBg};`; const origIndexToNewIndex = {}; const midToNewIndex = {}; filtered.forEach((m, i) => { if (m._origIndex !== undefined) origIndexToNewIndex[m._origIndex] = i; if (m.mid) midToNewIndex[String(m.mid)] = i; }); let html = `<!DOCTYPE html><html lang="zh-CN"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>顾时夜的絮语 · 聊天记录</title><style>body{font-family:'PingFang SC','Microsoft YaHei',sans-serif;background:${pageBg};color:#333;padding:20px;max-width:800px;margin:0 auto;scroll-behavior:smooth;}.print-header{text-align:center;border-bottom:2px solid #e0d8dc;padding-bottom:15px;margin-bottom:20px;}.print-header h1{font-size:22px;color:#4a4458;margin:0 0 5px;}.print-header .info{font-size:13px;color:#999;}.chat-bg{${bgStyle} border-radius:16px;padding:16px;margin-bottom:20px;}.msg-row{display:flex;gap:10px;margin-bottom:16px;align-items:flex-start;page-break-inside:avoid;border-radius:14px;padding:4px 6px;margin:-2px 0;transition:background-color 0.3s ease;scroll-margin-top:60px;}.msg-row:target{background-color:rgba(255,255,255,1);animation:targetHighlight 0.5s ease 2;}@keyframes targetHighlight{0%,100%{background-color:rgba(255,255,255,1);}50%{background-color:rgba(255,255,255,1);}}.msg-row.user{flex-direction:row-reverse;}.msg-row.system{justify-content:center;}.msg-avatar{width:30px;height:30px;border-radius:50%;background:#f0e0e5;flex-shrink:0;display:flex;align-items:center;justify-content:center;font-size:11px;color:#fff;font-weight:700;overflow:hidden;}.msg-avatar img{width:100%;height:100%;object-fit:cover;}.msg-body{max-width:70%;}.msg-sender{font-size:11px;color:#b0a6b4;margin-bottom:3px;}.msg-bubble{padding:9px 15px;border-radius:16px;font-size:14px;line-height:1.55;word-break:break-word;white-space:pre-wrap;}.msg-row.system .msg-bubble{background:#f5f0f2;color:#8a7d85;text-align:center;font-size:12px;padding:5px 18px;border-radius:12px;}.msg-image{max-width:180px;max-height:180px;border-radius:10px;display:block;}.msg-sticker{width:65px;height:auto;border-radius:8px;display:block;}.quote-block{background:rgba(0,0,0,0.04);border-left:3px solid rgba(0,0,0,0.12);padding:5px 10px;border-radius:6px;font-size:12px;margin-bottom:6px;color:#666;cursor:pointer;text-decoration:none;display:block;transition:background 0.2s;}.quote-block.has-link{text-decoration:underline;text-decoration-style:dotted;text-underline-offset:3px;text-decoration-color:rgba(0,0,0,0.25);}.quote-block.has-link:hover{background:rgba(0,0,0,0.08);}.annotation-block{margin-top:6px;padding:6px 10px;background:rgba(0,0,0,0.03);border-radius:8px;font-size:11.5px;color:#8a8294;letter-spacing:0.2px;display:flex;align-items:center;gap:6px;}.annotation-block svg{width:13px;height:13px;flex-shrink:0;}.date-divider{text-align:center;font-size:12px;color:#bfb2ba;margin:18px 0 10px;}.msg-time{font-size:10px;color:#ccc;margin:0 4px;white-space:nowrap;align-self:flex-end;padding-bottom:2px;display:flex;align-items:center;gap:3px;}@media print{body{padding:10px;}.msg-row{page-break-inside:avoid;}}</style></head><body><div class="print-header"><h1>💕 顾时夜的絮语 · 聊天记录</h1><div class="info">导出时间：${nowStr} | 范围：${rangeLabel} | 共 ${filtered.length} 条</div></div><div class="chat-bg">`; if (!filtered.length) html += '<p style="text-align:center;color:#ccc;">暂无聊天记录</p>'; else { let lastDate = '';
                filtered.forEach((m, newIndex) => { const d = new Date(m.time); const dateStr = fdate(d); const timeStr = ftime(d); if (dateStr !== lastDate) { lastDate = dateStr; html += `<div class="date-divider">${dateStr}</div>`; } const senderLabel = m.sender === 'user' ? (userNickname || '我') : (loverNickname || 'lover'); const avatarSrc = m.sender === 'user' ? userAvatar : loverAvatar; const isRead = m.sender === 'user' && m.read;
                    html += `<div class="msg-row ${m.sender}" id="export-msg-${newIndex}" style="${m.sender==='user'?'flex-direction:row-reverse;':''}${m.sender==='system'?'justify-content:center;':''}">`; if (m.sender !== 'system') html += `<div class="msg-avatar"><img src="${avatarSrc}" onerror="this.style.display='none';this.parentElement.textContent='${m.sender==='user'?'我':'TA'}';"></div>`;
                    html += `<div class="msg-body">`; if (m.sender !== 'system') html += `<div class="msg-sender">${senderLabel}</div>`; if (m.quote) { const quoteTargetNewIndex = (m.quote.quoteMid !== undefined && m.quote.quoteMid !== null && midToNewIndex[m.quote.quoteMid] !== undefined) ? midToNewIndex[m.quote.quoteMid] : ((m.quote.msgIndex !== undefined && m.quote.msgIndex !== null && origIndexToNewIndex[m.quote.msgIndex] !== undefined) ? origIndexToNewIndex[m.quote.msgIndex] : null); const hasLink = quoteTargetNewIndex !== null;
                        html += `<${hasLink?'a href="#export-msg-'+quoteTargetNewIndex+'"':'span'} class="quote-block${hasLink?' has-link':''}"${hasLink?' title="点击跳转到原消息"':''}>${m.quote.text}</${hasLink?'a':'span'}>`; } if (m.annotation) { html += `<div class="annotation-block"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 20h9"/><path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z"/></svg><span>${m.annotation}</span></div>`; } if (m.type === 'text') html += `<div class="msg-bubble" style="background-color:${m.sender==='user'?userBubbleBg:loverBubbleBg};">${m.text||''}</div>`; else if (m.type === 'image') html += `<div class="msg-bubble" style="background-color:${m.sender==='user'?userBubbleBg:loverBubbleBg};"><img class="msg-image" src="${m.content}" alt="图片"></div>`; else if (m.type === 'sticker') html += `<div class="msg-bubble" style="background-color:${m.sender==='user'?userBubbleBg:loverBubbleBg};"><img class="msg-sticker" src="${m.content}" alt="表情"></div>`; else if (m.type === 'system') html += `<div class="msg-bubble">${m.text||''}</div>`;
                    html += `</div>`; if (m.sender !== 'system') { html += `<div class="msg-time">${timeStr}`;
                        html += `</div>`; } html += `</div>`; }); } html += `</div></body></html>`; return html; }

// 注：downloadFile 已在 core.js 中声明，此处直接引用全局函数
function exportChatHtml() {
    try {
        const range = dmExportRange || 'today';
        const htmlContent = generatePrintHtml(range);
        const rangeLabel = { today: '当日', threeDays: '近三日', thisWeek: '本周', all: '全部记录' }[range];
        const now = new Date();
        const dateStr = now.getFullYear() + '年' + (now.getMonth() + 1) + '月' + now.getDate() + '日';
        const filename = dateStr + '顾时夜的絮语聊天记录_' + rangeLabel + '.html';
        const blob = new Blob([htmlContent], { type: 'text/html;charset=utf-8' });
        downloadFile(blob, filename);
        toast('已下载 ' + rangeLabel + ' 聊天记录 (HTML)');
    } catch(e) {
        console.error('exportChatHtml error:', e);
        toast('导出失败');
    }
}

function exportChatJson() {
    try {
        const range = dmExportRange || 'today';
        const filtered = getFilteredHistory(range);
        const json = JSON.stringify(filtered, null, 2);
        const rangeLabel = { today: '当日', threeDays: '近三日', thisWeek: '本周', all: '全部记录' }[range];
        const now = new Date();
        const dateStr = now.getFullYear() + '年' + (now.getMonth() + 1) + '月' + now.getDate() + '日';
        const filename = dateStr + '顾时夜的絮语聊天记录_' + rangeLabel + '.json';
        const blob = new Blob([json], { type: 'application/json;charset=utf-8' });
        downloadFile(blob, filename);
        toast('已导出 ' + rangeLabel + ' 聊天记录 (JSON)');
    } catch(e) {
        console.error('exportChatJson error:', e);
        toast('导出失败');
    }
}

function exportAllData() {
    try {
        const allData = { version: '1.1', exportDate: new Date().toISOString(), exportDateStr: new Date().toISOString().slice(0, 10).replace(/-/g, ''), data: { wordbankGroups: wordBankGroups, wordbank: wordBank, loverNickname: loverNickname, loverAvatar: loverAvatar, userNickname: userNickname, userAvatar: userAvatar, history: chatHistory, pageBg: pageBg, msgAreaBg: msgAreaBg, userBubbleHex: userBubbleHex, userBubbleOpacity: userBubbleOpacity, loverBubbleHex: loverBubbleHex, loverBubbleOpacity: loverBubbleOpacity, bgImage: bgImage, stickers: stickerBank, loverStickers: loverStickerBank, stickerUsage: stickerUsage, tideData: tideData, patUserContent: patUserContent, patLoverContent: patLoverContent, patUserBank: patUserBank, patLoverBank: patLoverBank, statusBank: statusBank, currentStatus: currentStatus, userMsgCount: userMsgCount, dailySignDate: localStorage.getItem(STORAGE_KEYS.dailySignDate) || '', dailySignIdx: localStorage.getItem(STORAGE_KEYS.dailySignIdx) || '0', dailyStatusIdx: localStorage.getItem(STORAGE_KEYS.dailyStatusIdx) || '0', dailyNetQuote: localStorage.getItem(STORAGE_KEYS.dailyNetQuote) || '', usedSigns: localStorage.getItem('pc_used_signs') || '[]', usedStatus: localStorage.getItem('pc_used_status') || '[]', lastActive: localStorage.getItem(STORAGE_KEYS.lastActive) || '', letterSendHistory: letterSendHistory, letterReceiveHistory: letterReceiveHistory, pendingReplies: pendingReplies, importantDays: importantDays, importantDaysBgIndex: importantDaysBgIndex, darkMode: darkMode ? '1' : '0', letterPaperBgUser: letterPaperBgUser, letterPaperBgLover: letterPaperBgLover, letterPaperBorderUser: letterPaperBorderUser, letterPaperBorderLover: letterPaperBorderLover, customDailySigns: getCustomDailySigns(), deletedDefaultSigns: getDeletedDefaultIndices(), callConfig: callConfig } };
        const json = JSON.stringify(allData, null, 2);
        const now = new Date();
        const dateStr = now.getFullYear() + '年' + (now.getMonth() + 1) + '月' + now.getDate() + '日';
        const filename = dateStr + '顾时夜的絮语全部数据.json';
        const blob = new Blob([json], { type: 'application/json;charset=utf-8' });
        downloadFile(blob, filename);
        toast('已导出全部数据');
    } catch(e) {
        console.error('exportAllData error:', e);
        toast('导出失败');
    }
}

// Bug #5: importAllData 补充缺失字段（userBubbleFontHex / loverBubbleFontHex）恢复
function importAllData() { importAllFileInput.click(); }
importAllFileInput.addEventListener('change', () => { const file = importAllFileInput.files[0]; if (!file) return; const reader = new FileReader(); reader.onload = () => { try { const allData = JSON.parse(reader.result); if (!allData.data) throw new Error('数据格式不正确'); const d = allData.data; if (!confirm(`确定导入此数据文件吗？\n\n导出日期：${allData.exportDateStr||'未知'}\n聊天记录：${d.history?d.history.length:0} 条\n词库：${d.wordbank?d.wordbank.length:0} 条\n\n⚠️ 导入将覆盖当前全部数据，不可撤销。建议先导出备份。`)) { importAllFileInput.value = ''; return; } if (d.wordbankGroups) { try { const parsed = JSON.parse(JSON.stringify(d.wordbankGroups)); if (Array.isArray(parsed) && parsed.length > 0) { wordBankGroups = parsed; wordBankGroups.forEach(g => { if (g.collapsed === undefined) g.collapsed = true; }); } } catch(e) {} } else if (d.wordbank && Array.isArray(d.wordbank)) { wordBankGroups = [{ name: '默认', items: [...d.wordbank], collapsed: true }]; } syncWordBankFromGroups(); if (d.loverNickname !== undefined) loverNickname = d.loverNickname; if (d.loverAvatar) loverAvatar = d.loverAvatar; if (d.userNickname !== undefined) userNickname = d.userNickname; if (d.userAvatar) userAvatar = d.userAvatar; if (d.history && Array.isArray(d.history)) chatHistory = [...d.history]; if (d.pageBg) pageBg = d.pageBg; if (d.msgAreaBg) msgAreaBg = d.msgAreaBg; if (d.userBubbleHex) userBubbleHex = d.userBubbleHex; if (d.userBubbleOpacity !== undefined) userBubbleOpacity = d.userBubbleOpacity; if (d.loverBubbleHex) loverBubbleHex = d.loverBubbleHex; if (d.loverBubbleOpacity !== undefined) loverBubbleOpacity = d.loverBubbleOpacity;
                    // Bug #5: 补充气泡字体颜色字段恢复（之前缺失）
                    if (d.userBubbleFontHex) userBubbleFontHex = d.userBubbleFontHex;
                    if (d.loverBubbleFontHex) loverBubbleFontHex = d.loverBubbleFontHex;
                    bgImage = d.bgImage || null; if (d.stickers && Array.isArray(d.stickers)) stickerBank = [...d.stickers]; if (d.loverStickers && Array.isArray(d.loverStickers)) loverStickerBank = [...d.loverStickers]; if (d.stickerUsage && typeof d.stickerUsage === 'object') { stickerUsage = { ...d.stickerUsage }; saveStickerUsage(); } if (d.tideData && typeof d.tideData === 'object') tideData = { ...d.tideData }; if (d.patUserContent) patUserContent = d.patUserContent; if (d.patLoverContent) patLoverContent = d.patLoverContent; if (d.patUserBank && Array.isArray(d.patUserBank)) patUserBank = [...d.patUserBank]; if (d.patLoverBank && Array.isArray(d.patLoverBank)) patLoverBank = [...d.patLoverBank]; if (d.statusBank && Array.isArray(d.statusBank)) statusBank = [...d.statusBank]; if (d.currentStatus) currentStatus = d.currentStatus; if (d.userMsgCount !== undefined) userMsgCount = d.userMsgCount; if (d.dailySignDate) localStorage.setItem(STORAGE_KEYS.dailySignDate, d.dailySignDate); if (d.dailySignIdx !== undefined) localStorage.setItem(STORAGE_KEYS.dailySignIdx, String(d.dailySignIdx)); if (d.dailyStatusIdx !== undefined) localStorage.setItem(STORAGE_KEYS.dailyStatusIdx, String(d.dailyStatusIdx)); if (d.dailyNetQuote) localStorage.setItem(STORAGE_KEYS.dailyNetQuote, d.dailyNetQuote); if (d.usedSigns) localStorage.setItem('pc_used_signs', d.usedSigns); if (d.usedStatus) localStorage.setItem('pc_used_status', d.usedStatus); if (d.lastActive) localStorage.setItem(STORAGE_KEYS.lastActive, d.lastActive); if (d.letterSendHistory && Array.isArray(d.letterSendHistory)) letterSendHistory = [...d.letterSendHistory]; if (d.letterReceiveHistory && Array.isArray(d.letterReceiveHistory)) letterReceiveHistory = [...d.letterReceiveHistory]; if (d.pendingReplies && Array.isArray(d.pendingReplies)) pendingReplies = [...d.pendingReplies]; if (d.importantDays && Array.isArray(d.importantDays)) importantDays = [...d.importantDays]; if (d.importantDaysBgIndex !== undefined) importantDaysBgIndex = d.importantDaysBgIndex; if (d.letterPaperBgUser) letterPaperBgUser = d.letterPaperBgUser; if (d.letterPaperBgLover) letterPaperBgLover = d.letterPaperBgLover; if (d.letterPaperBorderUser) letterPaperBorderUser = d.letterPaperBorderUser; if (d.letterPaperBorderLover) letterPaperBorderLover = d.letterPaperBorderLover; if (d.customDailySigns && Array.isArray(d.customDailySigns)) saveCustomDailySigns(d.customDailySigns); if (d.deletedDefaultSigns && Array.isArray(d.deletedDefaultSigns)) saveDeletedDefaultIndices(d.deletedDefaultSigns); if (d.callConfig && typeof d.callConfig === 'object') { callConfig = Object.assign({}, DEFAULT_CALL_CONFIG, d.callConfig); saveCallConfig(); } if (d.darkMode !== undefined) { darkMode = d.darkMode === '1'; if (darkMode) { document.body.classList.add('dark-mode'); } else { document.body.classList.remove('dark-mode'); } updateDarkModeIcon(); saveDarkMode(); } if (importantDays.length > 0) imdSelectedId = importantDays[0].id; else imdSelectedId = null;
                    chatHistory.forEach(m => { if (m.sender === 'user' && m.read === undefined) m.read = true; if (!m.mid) { m.mid = _nextMsgId(); } }); chatHistory.forEach(m => { if (m.quote && m.quote.msgIndex !== undefined && !m.quote.quoteMid) { const target = chatHistory[m.quote.msgIndex]; if (target && target.mid) { m.quote.quoteMid = target.mid; } } }); saveAllSettings(); applyAllColors(); applyUI(); refreshAvatars(); renderHistory(); renderStickerPanel(); updatePatUI(); updateStatusUI(); emptyState.style.display = chatHistory.length ? 'none' : 'flex'; toast('✅ 数据导入成功！页面已恢复'); showCards(); } catch (e) { toast('❌ 数据格式错误，无法导入'); console.error(e); } importAllFileInput.value = ''; }; reader.readAsText(file); });

function initDmExportOptions() { const opts = dmExportTimeRange.querySelectorAll('.dm-export-opt'); opts.forEach(opt => { opt.classList.remove('active'); if (opt.dataset.range === dmExportRange) opt.classList.add('active'); }); }
dmExportTimeRange.addEventListener('click', (e) => { const opt = e.target.closest('.dm-export-opt'); if (!opt) return; dmExportRange = opt.dataset.range; initDmExportOptions(); });
btnExportChatHtml.addEventListener('click', exportChatHtml);
btnExportChatJson.addEventListener('click', exportChatJson);
btnExportAll.addEventListener('click', exportAllData);
btnImportAll.addEventListener('click', importAllData);
btnDeleteAllChat.addEventListener('click', handleDeleteAllChat);
btnDeleteAllData.addEventListener('click', handleDeleteAllData);

// 信箱导出 tab / 月份导航
dmMailTabSend.addEventListener('click', () => { dmMailTabSend.classList.add('active'); dmMailTabReceive.classList.remove('active'); dmMailExportMode = 'send'; dmMailSelectedDates.clear(); updateDmMailCalendar(); });
dmMailTabReceive.addEventListener('click', () => { dmMailTabReceive.classList.add('active'); dmMailTabSend.classList.remove('active'); dmMailExportMode = 'receive'; dmMailSelectedDates.clear(); updateDmMailCalendar(); });
dmMailPrevMonth.addEventListener('click', () => { dmMailMonthOffset--; dmMailSelectedDates.clear(); updateDmMailCalendar(); });
dmMailNextMonth.addEventListener('click', () => { dmMailMonthOffset++; dmMailSelectedDates.clear(); updateDmMailCalendar(); });
btnDmMailExportAllSend.addEventListener('click', () => dmExportAllLetters('send'));
btnDmMailExportAllReceive.addEventListener('click', () => dmExportAllLetters('receive'));
btnDmMailExportSelected.addEventListener('click', dmExportSelectedLetters);
// 字卡导出导入
btnDmWordcardExport.addEventListener('click', dmExportWordcards);
btnDmWordcardImport.addEventListener('click', () => wordcardImportFileInput.click());
wordcardImportFileInput.addEventListener('change', dmImportWordcards);

function handleDeleteAllChat() { const overlay = document.createElement('div'); overlay.className = 'modal-overlay'; overlay.style.display = 'flex'; overlay.style.zIndex = '140'; const card = document.createElement('div'); card.style.cssText = 'background:#fffdfc;border-radius:18px;width:300px;padding:24px;text-align:center;box-shadow:0 16px 48px rgba(0,0,0,0.16);'; if (darkMode) card.style.background = '#2a2c34'; const cnt = chatHistory.length; card.innerHTML = '<p style="margin:0 0 6px;font-size:15px;color:var(--text-dark);">删除全部聊天记录？</p><p style="margin:0 0 18px;font-size:12px;color:var(--text-medium);">当前共 ' + cnt + ' 条消息，操作不可撤销<br>建议先导出聊天记录再删除</p><div style="display:flex;gap:10px;justify-content:center;"><button class="btn-sm btn-ghost" id="cancelDelChat">取消</button><button class="btn-sm btn-pink" id="confirmDelChat" style="background:#d47878;">确认删除</button></div>'; overlay.appendChild(card); document.body.appendChild(overlay); overlay.addEventListener('click', e => { if (e.target === overlay) overlay.remove(); }); card.querySelector('#cancelDelChat').addEventListener('click', () => overlay.remove()); card.querySelector('#confirmDelChat').addEventListener('click', () => { chatHistory = []; saveHistory(); messagesArea.querySelectorAll('.msg-row,.date-divider,.typing-indicator').forEach(e => e.remove()); removeTyping(); emptyState.style.display = 'flex'; toast('已删除全部聊天记录'); overlay.remove(); }); }

function handleDeleteAllData() { const overlay = document.createElement('div'); overlay.className = 'modal-overlay'; overlay.style.display = 'flex'; overlay.style.zIndex = '140'; const card = document.createElement('div'); card.style.cssText = 'background:#fffdfc;border-radius:18px;width:300px;padding:24px;text-align:center;box-shadow:0 16px 48px rgba(0,0,0,0.16);'; if (darkMode) card.style.background = '#2a2c34'; card.innerHTML = '<p style="margin:0 0 6px;font-size:15px;color:var(--text-dark);">删除全部数据并恢复出厂？</p><p style="margin:0 0 18px;font-size:12px;color:var(--text-medium);">将清空所有聊天记录、词库、表情包、设置等<br>操作不可撤销，强烈建议先导出备份</p><div style="display:flex;gap:10px;justify-content:center;"><button class="btn-sm btn-ghost" id="cancelDelAll">取消</button><button class="btn-sm btn-pink" id="confirmDelAll" style="background:#d47878;">确认恢复出厂</button></div>'; overlay.appendChild(card); document.body.appendChild(overlay); overlay.addEventListener('click', e => { if (e.target === overlay) overlay.remove(); }); card.querySelector('#cancelDelAll').addEventListener('click', () => overlay.remove()); card.querySelector('#confirmDelAll').addEventListener('click', () => { try { Object.keys(localStorage).forEach(k => { if (k.startsWith('pc_') || k === 'pc_used_signs' || k === 'pc_used_status') localStorage.removeItem(k); }); } catch (e) {} toast('已恢复出厂设置，页面将刷新'); setTimeout(() => location.reload(), 800); overlay.remove(); }); }

/* ===== 信箱导出功能 ===== */
function getLetterDataForMode(mode) { return mode === 'send' ? letterSendHistory : letterReceiveHistory; }
function getLetterDatesForMode(mode) { const data = getLetterDataForMode(mode); const set = new Set(); data.forEach(entry => { const d = new Date(entry.time); set.add(d.getFullYear() + '-' + String(d.getMonth()+1).padStart(2,'0') + '-' + String(d.getDate()).padStart(2,'0')); }); return set; }
function getSendDates() { const set = new Set(); letterSendHistory.forEach(entry => { const d = new Date(entry.time); set.add(d.getFullYear() + '-' + String(d.getMonth()+1).padStart(2,'0') + '-' + String(d.getDate()).padStart(2,'0')); }); return set; }
function getReceiveDates() { const set = new Set(); letterReceiveHistory.forEach(entry => { const d = new Date(entry.time); set.add(d.getFullYear() + '-' + String(d.getMonth()+1).padStart(2,'0') + '-' + String(d.getDate()).padStart(2,'0')); }); return set; }

function updateDmMailCalendar() {
    const now = new Date(); const year = now.getFullYear(); const month = now.getMonth() + dmMailMonthOffset;
    const displayMonth = month < 0 ? (month % 12 + 12) % 12 : month % 12;
    const displayYear = year + Math.floor(month / 12);
    const actualMonth = displayMonth, actualYear = displayYear;
    dmMailMonthTitle.textContent = actualYear + '年 ' + (actualMonth + 1) + '月';
    const firstDay = new Date(actualYear, actualMonth, 1).getDay();
    const daysInMonth = new Date(actualYear, actualMonth + 1, 0).getDate();
    const prevMonthDays = new Date(actualYear, actualMonth, 0).getDate();
    const sendDates = getSendDates(), receiveDates = getReceiveDates();
    const todayStr = now.getFullYear() + '-' + String(now.getMonth()+1).padStart(2,'0') + '-' + String(now.getDate()).padStart(2,'0');

    dmMailDaysGrid.innerHTML = '';
    for (let i = firstDay - 1; i >= 0; i--) {
        const day = prevMonthDays - i; const d = new Date(actualYear, actualMonth - 1, day);
        const ds = d.getFullYear() + '-' + String(d.getMonth()+1).padStart(2,'0') + '-' + String(day).padStart(2,'0');
        const cell = createDmMailDayCell(day, ds, false, sendDates, receiveDates, todayStr); cell.classList.add('other-month');
        dmMailDaysGrid.appendChild(cell);
    }
    for (let day = 1; day <= daysInMonth; day++) {
        const d = new Date(actualYear, actualMonth, day);
        const ds = d.getFullYear() + '-' + String(d.getMonth()+1).padStart(2,'0') + '-' + String(day).padStart(2,'0');
        dmMailDaysGrid.appendChild(createDmMailDayCell(day, ds, true, sendDates, receiveDates, todayStr));
    }
    const remaining = 42 - (firstDay + daysInMonth);
    for (let day = 1; day <= remaining; day++) {
        const d = new Date(actualYear, actualMonth + 1, day);
        const ds = d.getFullYear() + '-' + String(d.getMonth()+1).padStart(2,'0') + '-' + String(day).padStart(2,'0');
        const cell = createDmMailDayCell(day, ds, false, sendDates, receiveDates, todayStr); cell.classList.add('other-month');
        dmMailDaysGrid.appendChild(cell);
    }
    updateDmMailSelectedUI();
}

function createDmMailDayCell(day, dateStr, isCurrentMonth, sendDates, receiveDates, todayStr) {
    const cell = document.createElement('div'); cell.className = 'dm-mail-day-cell';
    if (dateStr === todayStr) cell.classList.add('today');
    const hasSend = sendDates.has(dateStr), hasReceive = receiveDates.has(dateStr);
    if (hasSend && hasReceive) cell.classList.add('has-both');
    else if (hasSend) cell.classList.add('has-send');
    else if (hasReceive) cell.classList.add('has-receive');
    if (dmMailSelectedDates.has(dateStr)) cell.classList.add('selected');
    cell.textContent = day;
    if (hasSend) { const dot = document.createElement('span'); dot.className = 'dm-mail-day-dot send'; cell.appendChild(dot); }
    if (hasReceive) { const dot = document.createElement('span'); dot.className = 'dm-mail-day-dot receive'; cell.appendChild(dot); }
    if (isCurrentMonth) {
        cell.addEventListener('click', () => {
            if (dmMailSelectedDates.has(dateStr)) { dmMailSelectedDates.delete(dateStr); }
            else { dmMailSelectedDates.add(dateStr); }
            updateDmMailCalendar();
        });
    }
    return cell;
}

function updateDmMailSelectedUI() {
    if (dmMailSelectedDates.size === 0) { dmMailSelected.style.display = 'none'; return; }
    dmMailSelected.style.display = 'flex';
    const sorted = [...dmMailSelectedDates].sort();
    dmMailSelectedText.textContent = '已选 ' + dmMailSelectedDates.size + ' 天：' + sorted.join(', ');
}

function dmpLetterHtml(entry, isReceive) {
    const bgColor = isReceive ? letterPaperBgLover : letterPaperBgUser;
    const borderColor = isReceive ? letterPaperBorderLover : letterPaperBorderUser;
    const content = entry.content;
    const dateStr = fdate(new Date(entry.time)) + ' ' + ftime(new Date(entry.time));
    let bodyHtml = '';
    if (!isReceive) {
        const lines = content.split('\n').map(l => l.trim()).filter(l => l);
        if (lines.length === 0) lines.push(content.trim());
        bodyHtml = '<div class="letter-body">' + lines.map(p => '<p>' + escapeHtml(p) + '</p>').join('') + '</div>';
    } else {
        const lines = content.split('\n');
        let greeting = '', firstSentence = '', bodyLines = [], signoff = '', signature = '', dateLine = '', mode = 'greeting';
        for (let line of lines) {
            line = line.trim();
            if (!line) continue;
            if (mode === 'greeting' && line.includes('夫人：')) { greeting = line; mode = 'first'; }
            else if (mode === 'first' && line.includes('见字如晤')) { firstSentence = line; mode = 'body'; }
            else if (line.includes('情长纸短') || line.includes('不尽依依')) { signoff = line; mode = 'signoff'; }
            else if (line.includes('顾时夜')) { signature = line; mode = 'signature'; }
            else if (mode === 'signature' && /^\d{4}年/.test(line)) { dateLine = line; }
            else { if (mode !== 'signature') bodyLines.push(line); }
        }
        if (greeting) bodyHtml += '<div class="letter-greeting">' + escapeHtml(greeting) + '</div>';
        if (firstSentence) bodyHtml += '<div class="letter-first-sentence">' + escapeHtml(firstSentence) + '</div>';
        if (bodyLines.length) bodyHtml += '<div class="letter-body">' + bodyLines.map(p => '<p>' + escapeHtml(p) + '</p>').join('') + '</div>';
        if (signoff) bodyHtml += '<div class="letter-signoff">' + escapeHtml(signoff) + '</div>';
        if (signature) bodyHtml += '<div class="letter-signature">' + escapeHtml(signature) + '</div>';
        if (dateLine) bodyHtml += '<div class="letter-date">' + escapeHtml(dateLine) + '</div>';
    }
    return '<div class="letter-box" style="background:' + bgColor + ';border-color:' + borderColor + ';">'
        + '<div class="letter-box-date">' + escapeHtml(dateStr) + '</div>'
        + '<div class="letter-box-content" style="border-color:' + borderColor + ';outline-color:' + borderColor + ';">'
        + bodyHtml + '</div></div>';
}

function dmExportAllLetters(mode) {
    const data = getLetterDataForMode(mode);
    if (!data.length) { toast('没有可导出的信件'); return; }
    const isReceive = mode === 'receive';
    const label = isReceive ? '回信' : '投递的信';
    const title = isReceive ? '💌 他的回信' : '📨 我投递的信';
    const lettersHtml = [...data].reverse().map(entry => dmpLetterHtml(entry, isReceive)).join('\n');
    const html = dmpLetterPageHtml(title, lettersHtml, isReceive);
    downloadHtml(html, '信箱_' + label + '_' + new Date().toISOString().slice(0,10) + '.html');
    toast(label + '已导出（共 ' + data.length + ' 封）');
}

function dmExportSelectedLetters() {
    if (dmMailSelectedDates.size === 0) { toast('请先在月历中选择日期'); return; }
    const mode = dmMailExportMode; const data = getLetterDataForMode(mode);
    const selected = data.filter(entry => {
        const d = new Date(entry.time); return dmMailSelectedDates.has(d.getFullYear() + '-' + String(d.getMonth()+1).padStart(2,'0') + '-' + String(d.getDate()).padStart(2,'0'));
    });
    if (!selected.length) { toast('选中日期内没有信件'); return; }
    const isReceive = mode === 'receive';
    const label = isReceive ? '回信' : '投递的信';
    const title = isReceive ? '💌 他的回信' : '📨 我投递的信';
    const lettersHtml = [...selected].reverse().map(entry => dmpLetterHtml(entry, isReceive)).join('\n');
    const html = dmpLetterPageHtml(title, lettersHtml, isReceive);
    downloadHtml(html, '信箱_' + label + '_' + [...dmMailSelectedDates].sort().join('_') + '.html');
    toast(label + '已导出（共 ' + selected.length + ' 封）');
}

function dmpLetterPageHtml(title, lettersHtml, isReceive) {
    const bgColor = isReceive ? letterPaperBgLover : letterPaperBgUser;
    const borderColor = isReceive ? letterPaperBorderLover : letterPaperBorderUser;
    return '<!DOCTYPE html><html lang="zh-CN"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>' + title + '</title>'
        + '<style>'
        + '*{box-sizing:border-box;margin:0;padding:0}'
        + 'body{font-family:"KaiTi","STKaiti","楷体",serif;background:#f5f0ec;color:#4a3f44;padding:24px 16px 40px;display:flex;flex-direction:column;align-items:center;gap:20px}'
        + 'h1{font-size:18px;color:#8a7d85;font-weight:400;letter-spacing:2px;margin-bottom:8px;text-align:center}'
        + '.letter-box{width:100%;max-width:480px;background:' + bgColor + ';border-radius:18px;padding:18px 18px 22px;box-shadow:0 8px 28px rgba(0,0,0,0.08);border:1px solid ' + borderColor + ';display:flex;flex-direction:column;gap:10px}'
        + '.letter-box-date{font-size:12px;color:#b0a6b4;text-align:right;letter-spacing:0.3px;padding-right:2px}'
        + '.letter-box-content{font-size:15px;line-height:2.0;letter-spacing:0.4px;padding:20px 18px;border:3px solid ' + borderColor + ';outline:2px dashed ' + borderColor + ';outline-offset:6px;border-radius:8px;margin:4px 2px;white-space:pre-wrap;word-break:break-word}'
        + '.letter-box-content .letter-greeting,.letter-box-content .letter-first-sentence,.letter-box-content .letter-signoff,.letter-box-content .letter-signature,.letter-box-content .letter-date{color:#5a7a9a;font-weight:500}'
        + '.letter-box-content .letter-body p{margin:0 0 4px 0;line-height:1.8}'
        + '.letter-box-content .letter-signoff{text-align:center;font-style:italic;margin-top:8px}'
        + '.letter-box-content .letter-signature,.letter-box-content .letter-date{text-align:right;margin-top:4px}'
        + '@media(prefers-color-scheme:dark){body{background:#1e1e24;color:#c8ccd4}h1{color:#9a95a4}}'
        + '</style></head><body><h1>' + title + '</h1>' + lettersHtml + '</body></html>';
}

function downloadHtml(data, filename) { const blob = new Blob(['\ufeff' + data], { type: 'text/html;charset=utf-8' }); const url = URL.createObjectURL(blob); const a = document.createElement('a'); a.href = url; a.download = filename; a.click(); URL.revokeObjectURL(url); }

function downloadJson(data, filename) { const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' }); const url = URL.createObjectURL(blob); const a = document.createElement('a'); a.href = url; a.download = filename; a.click(); URL.revokeObjectURL(url); }

/* ===== 字卡导出导入功能 ===== */
function renderDmWordcardGroups() {
    dmWordcardGroupList.innerHTML = '';
    wordBankGroups.forEach((group, idx) => {
        const row = document.createElement('div'); row.className = 'dm-wordcard-group-row';
        const label = document.createElement('label');
        const cb = document.createElement('input'); cb.type = 'checkbox'; cb.value = idx; cb.checked = true; cb.dataset.idx = idx;
        label.appendChild(cb);
        label.appendChild(document.createTextNode(group.name + '（' + (group.items ? group.items.length : 0) + ' 张）'));
        row.appendChild(label);
        dmWordcardGroupList.appendChild(row);
    });
}

function dmExportWordcards() {
    const checkboxes = dmWordcardGroupList.querySelectorAll('input[type="checkbox"]:checked');
    if (!checkboxes.length) { toast('请至少选择一个分组'); return; }
    const exportData = { version: '1.0', type: 'wordcard', exportedAt: new Date().toISOString(), groups: [] };
    checkboxes.forEach(cb => {
        const idx = parseInt(cb.dataset.idx);
        if (idx >= 0 && idx < wordBankGroups.length) {
            exportData.groups.push({ name: wordBankGroups[idx].name, items: [...(wordBankGroups[idx].items || [])] });
        }
    });
    downloadJson(exportData, '字卡库_' + new Date().toISOString().slice(0,10) + '.json');
    toast('字卡已导出（共 ' + exportData.groups.length + ' 个分组）');
}

// Bug #7: dmImportWordcards 增加 Array.isArray 校验，避免非数组 items 导致异常
function dmImportWordcards(e) {
    const file = e.target.files[0]; if (!file) return;
    const reader = new FileReader();
    reader.onload = function(ev) {
        try {
            const data = JSON.parse(ev.target.result);
            if (data.type !== 'wordcard' || !data.groups || !Array.isArray(data.groups)) { toast('无效的字卡库文件'); return; }
            let importedGroups = 0, importedWords = 0;
            data.groups.forEach(importedGroup => {
                if (!importedGroup || typeof importedGroup !== 'object') return;
                let items = importedGroup.items || importedGroup.words || [];
                // Bug #7: 校验 items 为数组，避免字符串/对象等导致 forEach 异常
                if (!Array.isArray(items)) items = [];
                let existing = wordBankGroups.find(g => g.name === importedGroup.name);
                if (existing) {
                    const existingItems = existing.items || [];
                    const existingSet = new Set(existingItems.map(w => String(w).trim().toLowerCase()));
                    items.forEach(w => { if (!existingSet.has(String(w).trim().toLowerCase())) { existingItems.push(w); importedWords++; } });
                    existing.items = existingItems;
                } else {
                    wordBankGroups.push({ name: importedGroup.name, items: [...items], collapsed: true });
                    importedWords += items.length;
                }
                importedGroups++;
            });
            saveWordBankGroups();
            renderDmWordcardGroups();
            if (typeof updateWordbankUI === 'function') updateWordbankUI();
            toast('已导入 ' + importedGroups + ' 个分组，共 ' + importedWords + ' 张新字卡');
        } catch (err) { toast('文件解析失败：' + err.message); }
    };
    reader.readAsText(file);
    e.target.value = '';
}

function updateDmMailCalendarOnOpen() { dmMailMonthOffset = 0; dmMailSelectedDates.clear(); updateDmMailCalendar(); renderDmWordcardGroups(); }

/* ===== 信件删除功能 ===== */
dmMailDelTabSend.addEventListener('click', () => { dmMailDelTabSend.classList.add('active'); dmMailDelTabReceive.classList.remove('active'); dmMailDelMode = 'send'; dmMailDelSelectedDates.clear(); updateDmMailDelCalendar(); });
dmMailDelTabReceive.addEventListener('click', () => { dmMailDelTabReceive.classList.add('active'); dmMailDelTabSend.classList.remove('active'); dmMailDelMode = 'receive'; dmMailDelSelectedDates.clear(); updateDmMailDelCalendar(); });
dmMailDelPrevMonth.addEventListener('click', () => { dmMailDelMonthOffset--; dmMailDelSelectedDates.clear(); updateDmMailDelCalendar(); });
dmMailDelNextMonth.addEventListener('click', () => { dmMailDelMonthOffset++; dmMailDelSelectedDates.clear(); updateDmMailDelCalendar(); });

function updateDmMailDelCalendar() {
    const now = new Date(), year = now.getFullYear(), month = now.getMonth() + dmMailDelMonthOffset;
    const displayMonth = month < 0 ? (month % 12 + 12) % 12 : month % 12;
    const displayYear = year + Math.floor(month / 12);
    const actualMonth = displayMonth, actualYear = displayYear;
    dmMailDelMonthTitle.textContent = actualYear + '年 ' + (actualMonth + 1) + '月';
    const firstDay = new Date(actualYear, actualMonth, 1).getDay();
    const daysInMonth = new Date(actualYear, actualMonth + 1, 0).getDate();
    const prevMonthDays = new Date(actualYear, actualMonth, 0).getDate();
    const sendDates = getSendDates(), receiveDates = getReceiveDates();
    const todayStr = now.getFullYear() + '-' + String(now.getMonth()+1).padStart(2,'0') + '-' + String(now.getDate()).padStart(2,'0');

    const createDelCell = (day, dateStr, isCurrentMonth) => {
        const cell = document.createElement('div'); cell.className = 'dm-mail-day-cell';
        if (dateStr === todayStr) cell.classList.add('today');
        const hasSend = sendDates.has(dateStr), hasReceive = receiveDates.has(dateStr);
        if (hasSend && hasReceive) cell.classList.add('has-both');
        else if (hasSend) cell.classList.add('has-send');
        else if (hasReceive) cell.classList.add('has-receive');
        if (dmMailDelSelectedDates.has(dateStr)) cell.classList.add('selected');
        cell.textContent = day;
        if (hasSend) { const dot = document.createElement('span'); dot.className = 'dm-mail-day-dot send'; cell.appendChild(dot); }
        if (hasReceive) { const dot = document.createElement('span'); dot.className = 'dm-mail-day-dot receive'; cell.appendChild(dot); }
        if (isCurrentMonth) {
            cell.addEventListener('click', () => {
                if (dmMailDelSelectedDates.has(dateStr)) { dmMailDelSelectedDates.delete(dateStr); }
                else { dmMailDelSelectedDates.add(dateStr); }
                updateDmMailDelCalendar();
            });
        }
        return cell;
    };

    dmMailDelDaysGrid.innerHTML = '';
    for (let i = firstDay - 1; i >= 0; i--) {
        const day = prevMonthDays - i; const d = new Date(actualYear, actualMonth - 1, day);
        const ds = d.getFullYear() + '-' + String(d.getMonth()+1).padStart(2,'0') + '-' + String(day).padStart(2,'0');
        const cell = createDelCell(day, ds, false); cell.classList.add('other-month');
        dmMailDelDaysGrid.appendChild(cell);
    }
    for (let day = 1; day <= daysInMonth; day++) {
        const d = new Date(actualYear, actualMonth, day);
        const ds = d.getFullYear() + '-' + String(d.getMonth()+1).padStart(2,'0') + '-' + String(day).padStart(2,'0');
        dmMailDelDaysGrid.appendChild(createDelCell(day, ds, true));
    }
    const remaining = 42 - (firstDay + daysInMonth);
    for (let day = 1; day <= remaining; day++) {
        const d = new Date(actualYear, actualMonth + 1, day);
        const ds = d.getFullYear() + '-' + String(d.getMonth()+1).padStart(2,'0') + '-' + String(day).padStart(2,'0');
        const cell = createDelCell(day, ds, false); cell.classList.add('other-month');
        dmMailDelDaysGrid.appendChild(cell);
    }
    if (dmMailDelSelectedDates.size === 0) { dmMailDelSelected.style.display = 'none'; }
    else {
        dmMailDelSelected.style.display = 'flex';
        const sorted = [...dmMailDelSelectedDates].sort();
        dmMailDelSelectedText.textContent = '已选 ' + dmMailDelSelectedDates.size + ' 天：' + sorted.join(', ');
    }
}

btnDmMailDeleteSelected.addEventListener('click', () => {
    if (dmMailDelSelectedDates.size === 0) { toast('请先选择要删除的日期'); return; }
    const target = dmMailDelMode === 'send' ? '删除投递信' : '删除回信';
    if (!confirm('确定要删除这 ' + dmMailDelSelectedDates.size + ' 天内的' + target + '吗？此操作不可撤销。')) return;
    const history = dmMailDelMode === 'send' ? letterSendHistory : letterReceiveHistory;
    for (let i = history.length - 1; i >= 0; i--) {
        const d = new Date(history[i].time);
        const ds = d.getFullYear() + '-' + String(d.getMonth()+1).padStart(2,'0') + '-' + String(d.getDate()).padStart(2,'0');
        if (dmMailDelSelectedDates.has(ds)) history.splice(i, 1);
    }
    saveLetterData();
    dmMailDelSelectedDates.clear();
    updateDmMailDelCalendar();
    updateDmMailCalendar();
    toast('已删除 ' + target);
});

btnDmMailDeleteAllSend.addEventListener('click', () => {
    if (!letterSendHistory.length) { toast('没有投递信可删除'); return; }
    if (!confirm('确定要删除全部 ' + letterSendHistory.length + ' 封投递信吗？此操作不可撤销。建议先导出备份。')) return;
    letterSendHistory = []; saveLetterData();
    dmMailDelSelectedDates.clear(); updateDmMailDelCalendar(); updateDmMailCalendar();
    toast('已删除全部投递信');
});
btnDmMailDeleteAllReceive.addEventListener('click', () => {
    if (!letterReceiveHistory.length) { toast('没有回信可删除'); return; }
    if (!confirm('确定要删除全部 ' + letterReceiveHistory.length + ' 封回信吗？此操作不可撤销。建议先导出备份。')) return;
    letterReceiveHistory = []; saveLetterData();
    dmMailDelSelectedDates.clear(); updateDmMailDelCalendar(); updateDmMailCalendar();
    toast('已删除全部回信');
});

/* ============== 信件撰写 / 查看 ============== */
function openNewLetterCompose() { const overlay = document.createElement('div'); overlay.className = 'modal-overlay'; overlay.style.display = 'flex'; overlay.style.zIndex = '130'; const card = document.createElement('div'); card.style.cssText = 'background:#fffdfc;border-radius:22px;width:100%;max-width:440px;max-height:88vh;display:flex;flex-direction:column;box-shadow:0 16px 48px rgba(0,0,0,0.16);overflow:hidden;'; if (darkMode) card.style.background = '#282a32'; card.innerHTML = `<div class="modal-header"><h3><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" style="width:22px;height:22px;"><rect x="2" y="4" width="20" height="16" rx="2"/><polyline points="2 8 12 14 22 8"/></svg> 写一封信</h3><button class="btn-close-modal" id="cancelCompose">✕</button></div><div class="modal-body" style="flex:1;overflow-y:auto;padding:14px 18px 18px;display:flex;flex-direction:column;gap:14px;"><textarea class="letter-textarea" id="composeTextarea" placeholder="在这里写下你想说的话……" style="min-height:220px;"></textarea><button class="btn-sm btn-pink letter-send-btn" id="sendLetterBtn">✉️ 投递</button></div>`; overlay.appendChild(card); document.body.appendChild(overlay); const cancel = card.querySelector('#cancelCompose'); const sendBtn = card.querySelector('#sendLetterBtn'); const textarea = card.querySelector('#composeTextarea'); const closeOverlay = () => { overlay.remove(); }; cancel.addEventListener('click', closeOverlay); overlay.addEventListener('click', (e) => { if (e.target === overlay) closeOverlay(); }); sendBtn.addEventListener('click', () => { const content = textarea.value.trim(); if (!content) { toast('请写点什么再投递吧'); return; } letterSendHistory.push({ id: Date.now(), content, time: Date.now() }); const delayMs = 28800000 + Math.floor(Math.random() * 57600000); const replyTime = Date.now() + delayMs; pendingReplies.push({ id: Date.now(), sendId: letterSendHistory[letterSendHistory.length - 1].id, replyTime }); saveLetterData(); closeOverlay(); renderSendLetters(); toast('✉️ 信已投递，对方将在8-24小时内回信'); }); textarea.focus(); }

function renderSendLetters() { sendLetterList.innerHTML = ''; if (!letterSendHistory.length) { sendLetterList.innerHTML = '<div style="padding:20px;text-align:center;color:#c8bcc4;">还没有投递过信</div>'; return; } [...letterSendHistory].reverse().forEach(entry => { const item = document.createElement('div'); item.className = 'letter-item'; item.innerHTML = `<div class="letter-item-header"><span>📨 第${letterSendHistory.indexOf(entry)+1}封</span><span class="letter-item-date">${fdate(new Date(entry.time))} ${ftime(new Date(entry.time))}</span></div><div class="letter-item-preview">${entry.content.substring(0,30)}${entry.content.length>30?'...':''}</div>`; item.onclick = () => viewLetterDetail(entry.content, false); sendLetterList.appendChild(item); }); }

function renderReceiveLetters() { receiveLetterList.innerHTML = ''; if (!letterReceiveHistory.length) { receiveLetterList.innerHTML = '<div style="padding:20px;text-align:center;color:#c8bcc4;">还没有回信</div>'; return; } [...letterReceiveHistory].reverse().forEach(entry => { const item = document.createElement('div'); item.className = 'letter-item'; if (!entry.read) item.classList.add('unread'); item.innerHTML = `<div class="letter-item-header"><span>💌 ${entry.read?'已读':'未读'}回信</span><span>${entry.read?'':`<span class="unread-dot"></span>`}</span><span class="letter-item-date">${fdate(new Date(entry.time))} ${ftime(new Date(entry.time))}</span></div>`; item.onclick = () => { if (!entry.read) { entry.read = true; saveLetterData(); renderReceiveLetters(); } viewLetterDetail(entry.content, true); }; receiveLetterList.appendChild(item); }); }

// 注：escapeHtml 已在 core.js 中声明，此处直接引用全局函数
function viewLetterDetail(content, isReceive) {
    const overlay = document.createElement('div');
    overlay.className = 'letter-detail-overlay';
    const card = document.createElement('div');
    card.className = 'letter-detail-card';
    const bgColor = isReceive ? letterPaperBgLover : letterPaperBgUser;
    const borderColor = isReceive ? letterPaperBorderLover : letterPaperBorderUser;
    card.style.setProperty('--letter-paper-bg-user', bgColor);
    card.style.setProperty('--letter-paper-bg-lover', bgColor);
    card.style.setProperty('--letter-paper-border-user', borderColor);
    card.style.setProperty('--letter-paper-border-lover', borderColor);
    card.style.background = bgColor;
    if (darkMode) card.style.background = bgColor;
    const closeBtn = document.createElement('button');
    closeBtn.className = 'letter-detail-close';
    closeBtn.textContent = '✕';
    closeBtn.onclick = () => overlay.remove();
    const contentDiv = document.createElement('div');
    contentDiv.className = 'letter-detail-content';
    contentDiv.style.borderColor = borderColor;
    contentDiv.style.outlineColor = borderColor;
    if (!isReceive) {
        contentDiv.classList.add('user-letter-content');
        const lines = content.split('\n').map(l => l.trim()).filter(l => l);
        if (lines.length === 0) lines.push(content.trim());
        contentDiv.innerHTML = '<div class="letter-body">' + lines.map(p => '<p>' + escapeHtml(p) + '</p>').join('') + '</div>';
    } else {
        const lines = content.split('\n');
        let greeting = '';
        let firstSentence = '';
        let bodyLines = [];
        let signoff = '';
        let signature = '';
        let dateLine = '';
        let mode = 'greeting';
        for (let line of lines) {
            line = line.trim();
            if (!line) continue;
            if (mode === 'greeting' && line.includes('夫人：')) {
                greeting = line;
                mode = 'first';
            } else if (mode === 'first' && line.includes('见字如晤')) {
                firstSentence = line;
                mode = 'body';
            } else if (line.includes('情长纸短') || line.includes('不尽依依')) {
                signoff = line;
                mode = 'signoff';
            } else if (line.includes('顾时夜')) {
                signature = line;
                mode = 'signature';
            } else if (mode === 'signature' && /^\d{4}年/.test(line)) {
                dateLine = line;
            } else {
                if (mode !== 'signature') bodyLines.push(line);
            }
        }
        let html = '';
        if (greeting) html += '<div class="letter-greeting">' + escapeHtml(greeting) + '</div>';
        if (firstSentence) html += '<div class="letter-first-sentence">' + escapeHtml(firstSentence) + '</div>';
        if (bodyLines.length) {
            html += '<div class="letter-body">' + bodyLines.map(p => '<p>' + escapeHtml(p) + '</p>').join('') + '</div>';
        }
        if (signoff) html += '<div class="letter-signoff">' + escapeHtml(signoff) + '</div>';
        if (signature) html += '<div class="letter-signature">' + escapeHtml(signature) + '</div>';
        if (dateLine) html += '<div class="letter-date">' + escapeHtml(dateLine) + '</div>';
        contentDiv.innerHTML = html;
    }
    card.appendChild(closeBtn);
    card.appendChild(contentDiv);
    overlay.appendChild(card);
    document.body.appendChild(overlay);
    overlay.addEventListener('click', (e) => {
        if (e.target === overlay) overlay.remove();
    });
}

/* ============== 信件回复引擎 ============== */
function generateReplyContent() { if (!wordBank.length) return '夫人：\n\n见字如晤，展信舒颜。\n\n\u3000\u3000暂无回信内容。\n\n情长纸短，不尽依依。\n\n\u3000\u3000\u3000\u3000\u3000\u3000\u3000\u3000\u3000\u3000\u3000\u3000\u3000\u3000\u3000\u3000\u3000\u3000\u3000\u3000\u3000\u3000\u3000\u3000\u3000顾时夜'; const count = 15 + Math.floor(Math.random() * 26); const shuffled = [...wordBank].sort(() => Math.random() - 0.5); const selected = shuffled.slice(0, count); const sentences = []; let i = 0; while (i < selected.length) { if (Math.random() < 0.55 && i + 1 < selected.length) { sentences.push(selected[i] + '，' + selected[i + 1]); i += 2; } else { sentences.push(selected[i]); i++; } } const paragraphs = []; let para = []; for (const s of sentences) { para.push(s); if (Math.random() < 0.2 && para.length > 0) { paragraphs.push(para.join(''));
                para = []; } } if (para.length > 0) { paragraphs.push(para.join('')); } const body = paragraphs.map(p => '\u3000\u3000' + p).join('\n\n'); const now = new Date(); const dateStr = `${now.getFullYear()}年${now.getMonth()+1}月${now.getDate()}日`; return `夫人：\n\n见字如晤，展信舒颜。\n\n${body}\n\n情长纸短，不尽依依。\n\n\u3000\u3000\u3000\u3000\u3000\u3000\u3000\u3000\u3000\u3000\u3000\u3000\u3000\u3000\u3000\u3000\u3000\u3000\u3000\u3000\u3000\u3000\u3000\u3000\u3000顾时夜\n\u3000\u3000\u3000\u3000\u3000\u3000\u3000\u3000\u3000\u3000\u3000\u3000\u3000\u3000\u3000\u3000\u3000\u3000\u3000\u3000\u3000\u3000\u3000\u3000\u3000${dateStr}`; }

function processPendingReplies() { let changed = false; const now = Date.now(); const remaining = []; pendingReplies.forEach(p => { if (now >= p.replyTime) { const content = generateReplyContent(); letterReceiveHistory.push({ id: Date.now(), sendId: p.sendId, content, time: Date.now(), read: false });
            changed = true; } else { remaining.push(p); } });
        pendingReplies = remaining; if (changed) saveLetterData(); }

function checkLetterNotify() { const unread = letterReceiveHistory.filter(r => !r.read); if (unread.length > 0 && letterNotifyOverlay.style.display !== 'flex') { letterNotifyOverlay.style.display = 'flex'; } }

function closeLetterNotify() { letterNotifyOverlay.style.display = 'none'; }

function readLatestLetter() { closeLetterNotify(); openModal(); showMailboxPage(); mailboxTab = 'receive'; mailTabReceive.classList.add('active'); mailTabSend.classList.remove('active'); mailSendArea.style.display = 'none'; mailReceiveArea.style.display = 'flex'; renderReceiveLetters(); }

letterNotifyOverlay.addEventListener('click', (e) => { if (e.target === letterNotifyOverlay) closeLetterNotify(); });
btnLaterSign.addEventListener('click', closeLetterNotify);
btnReadNow.addEventListener('click', readLatestLetter);
mailTabSend.addEventListener('click', () => { mailboxTab = 'send'; mailTabSend.classList.add('active'); mailTabReceive.classList.remove('active'); mailSendArea.style.display = 'flex'; mailReceiveArea.style.display = 'none'; renderSendLetters(); });
mailTabReceive.addEventListener('click', () => { mailboxTab = 'receive'; mailTabReceive.classList.add('active'); mailTabSend.classList.remove('active'); mailSendArea.style.display = 'none'; mailReceiveArea.style.display = 'flex'; renderReceiveLetters(); });
btnNewLetter.addEventListener('click', openNewLetterCompose);

/* ============== 拍一拍词库事件监听 ============== */
const btnPatExportTxt = $('btnPatExportTxt');
patTabUser.addEventListener('click', () => { patActiveTab = 'user'; patTabUser.classList.add('active'); patTabLover.classList.remove('active'); patSearch.value = ''; updatePatUI(); document.getElementById('patResetUserWrapper').style.display = 'inline-flex'; document.getElementById('patResetLoverWrapper').style.display = 'none'; });
patTabLover.addEventListener('click', () => { patActiveTab = 'lover'; patTabLover.classList.add('active'); patTabUser.classList.remove('active'); patSearch.value = ''; updatePatUI(); document.getElementById('patResetUserWrapper').style.display = 'none'; document.getElementById('patResetLoverWrapper').style.display = 'inline-flex'; });
patSearch.addEventListener('input', () => updatePatUI(patSearch.value));
btnPatAdd.addEventListener('click', () => addPatEntry(patAddInput.value));
patAddInput.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); addPatEntry(patAddInput.value); } });
btnPatBatchImport.addEventListener('click', batchImportPat);
btnPatResetUser.addEventListener('click', () => { resetActivePatBank(); });
btnPatResetLover.addEventListener('click', () => { resetActivePatBank(); });
btnPatExportTxt.addEventListener('click', exportPatTxt);

/* ============== 头像 / 昵称事件监听 ============== */
btnUploadUserAvatar.addEventListener('click', () => userAvatarFileInput.click());
userAvatarFileInput.addEventListener('change', () => handleAvatarUpload(userAvatarFileInput, userAvatarPreviewImg, false));
userAvatarPreviewLg.addEventListener('click', () => userAvatarFileInput.click());
btnResetUserAvatar.addEventListener('click', () => { userAvatar = DEFAULT_AVATAR_USER; userAvatarPreviewImg.src = userAvatar; dirty(); refreshAvatars(); });
btnUploadLoverAvatar.addEventListener('click', () => loverAvatarFileInput.click());
loverAvatarFileInput.addEventListener('change', () => handleAvatarUpload(loverAvatarFileInput, loverAvatarPreviewImg, true));
loverAvatarPreviewLg.addEventListener('click', () => loverAvatarFileInput.click());
btnResetLoverAvatar.addEventListener('click', () => { loverAvatar = DEFAULT_AVATAR_LOVER; loverAvatarPreviewImg.src = loverAvatar; headerAvatarImg.src = loverAvatar; dirty(); refreshAvatars(); });
loverNicknameInput.addEventListener('input', () => { dirty(); headerNickname.textContent = loverNicknameInput.value.trim() || 'lover'; });
userNicknameInput.addEventListener('input', () => dirty());
