/* ============================================================
 * core.js
 * 作用：常量、默认数据、状态变量、DOM 引用、工具函数、
 *       存储与设置备份/恢复、escapeHtml、downloadFile、
 *       DEFAULT_CALL_CONFIG / CALL_FAIL_PATTERNS、存储容量工具。
 * 所有声明均位于全局作用域，供后续 <script> 共享。
 * ============================================================ */

const DEFAULT_WORDBANK = ['是。', '不是。', '会。', '不会。', '好，但是要晚一点才能来陪你。', '有点紧急的事情要处理。', '好。', '不好。', '可以', '不行。', '我不知道。', '我知道。', '暂时还不能确定。', '勉强同意。', '绝对不行。', '没问题。', '嗯。', '不嗯。', '有。', '没有。', '喜欢。', '我不喜欢。', '抱歉。', '对不起。', '是我不好。', '是ta不好。', '你没错。', '这样做是不太好。', '要。', '不必。', '多谢夫人。', '这么客气？夫人同我，不必道谢。', '网站连接很稳定。', '网站连接不稳定。', '不打扰。', '有点影响。', '明天见。', '早。', '午安。', '晚安。', '中午好。', '下午好。', '晚上好。', '稍等', '马上就好。', '再加一些字卡。', '夫人。', '元宵。', '苑霞。', '傻姑娘。', '7。', '雪。', '雪花。', '黑色小鸟。', '鸟鸣声。', '宝宝。', '乖乖。', '老婆。', '8月15。', '11月22。', '10月7。', '3月7。', '今天。', '明天。', '昨天。', '一周。', '两周。', '三周。', '一个月。', '一个季度。', '两个季度。', '三个季度。', '一年。', '两年。', '更久。', '更早。', '很快。', '还有一段时间。', '1。', '2。', '3。', '4。', '5。', '6。', '7。', '8。', '9。', '10。', '0。', '有点晚了，睡觉了好不好？。', '对身体不好。', '可以奖励自己一杯奶茶。', '可以奖励自己一个小蛋糕。', '今天不可以再喝奶茶了。', '多吃水果', '例假要来了，不可贪冰。', '多喝水。', '不要喝这么多冰的。', '好好吃饭。', '怎么又瘦了？。', '终于长了一点肉。', '今天还没登录游戏。', '还有工作没处理，别忘记了。', '吃不下就不吃了。', '别总玩手机了，是不是还有事情没做？', '少刷手机，注意用眼，放下手机休息一会。', '多吃些，太瘦了。', '盖好被子。', '听话。', '该睡觉了。', '不许再熬夜。', '还疼吗？', '难受吗？', '有没有受伤？', '看你面色不太好，是不是不舒服？', '是不是在难过......', '我会提醒你的，要留意我的暗号/触碰。', '当心。', '出门要注意安全。', '下次要注意。', '照顾好自己。', '多穿点。', '无聊了是吗？', '我陪你聊天。', '我陪你一起。', '是谁欺负你了？夫人，告诉我。', '怎么哭了？', '上次你说的事情还顺利吗？', '很棒。', '夫人是最厉害的。', '我相信你。', '会好起来的。', '别担心，我会帮你。', '我陪你一起面对。', '为你骄傲。', '天气凉了，出门要多加一件衣服。', '天气很热，要注意防晒防暑。', '冷不冷？', '热不热？', '休息一会儿。', '可以继续。', '很疼吗？', '坐太久了不好，站起来走走。', '我们也可以这样。', '和我说好吗？', '怎么了？', '别担心。', '有我在。', '你的感受最重要。', '乖乖睡觉。', '饿的话就吃点东西。', '要按时吃饭。', '又不听话。', '真是不乖。', '今天很乖。', '有奖励。', '想要什么奖励？', '想要什么礼物？', '我帮你揉揉。', '好点了吗？', '不许熬夜赶作业。', '身体要紧。', '再这样我会生气。', '我会心疼。', '我会担心。', '我会吃醋。', '还好吗？', '还疼吗？', '忍一忍，马上就好了。', '别怕，我在。', '肚子好些了吗？', '头疼好些了吗？', '生病了吗？', '要按时吃药。', '去医院看看吧。', '腿好些了吗？', '手好些了吗？', '受伤了吗？', '让我看看。', '怕？', '吃过饭了吗？', '乖乖闭眼，哄你睡觉。', '我吃过饭了', '生理期要多休息。', '好好休息。', '休息得还好吗？', '作息混乱。', '不忙，已经做完了。', '手有点凉，过来。', '你那边下雨了，出门别忘带伞。', '忙了一天，刚有空来看看你。', '你忙，我在旁边待着。', '一直盯着屏幕看，眼睛会累，休息一会儿。', '我在吃饭。', '我在洗澡。', '我在工作。', '给你买了东西，不知道你会不会喜欢。', '我喜欢第一个。', '我喜欢第二个。', '都好，听夫人的。', '想多陪你。', '我一直在陪你。', '我在抱你。', '我在亲你。', '我在戳戳你。', '我在摸你的头。', '我在捏你的脸。', '我在摸你的头发。', '我在牵你的手。', '眼睛。', '脸颊。', '嘴唇。', '我很想你。', '今天有没有想我？', '今天开心吗？', '我在你身边。', '有感觉到吗？', '醒了？', '嗯，我也很开心。', '我也有点难过。', '会多来陪你。', '别抱呦呦了，我想抱抱你。', '想亲你。', '想抱你。', '摸摸你的头。', '牵手。', '是帮你暖暖手脚。', '转过来好不好~', '好可爱。', '别撇嘴了，看着心疼，嗯？', '嘟起嘴里想要亲亲吗？', '眼睛怎么红红的？', '眼睛很漂亮。', '心灵手巧。', '别躲，让我亲亲你。', '想一直抱着你。', '还想亲亲你......', '好不好？', '亲亲我。', '抱抱我。', '好香......', '软软的。', '喜欢这样？', '我知道了。', '哭的时候好漂亮。', '不哭了宝宝，心好疼。', '传讯老师说得对。', '想我的时候就叫我，我会很快来陪你。', '可以传讯。', '可以写信给我。', '不喜欢就不要勉强自己。', '不许说这样的话。', '收到了。', 'AI是对的。', '很好。', '还行。', '不太好。', '我听到了。', '不会生气。', '我爱你。', '多陪我好不好🥺。', '想和你一起去散步。', '我们一起出门逛逛吧？', '礼物收到了吗？', '钱收到了吗？', '纪念日快乐。', '情人节快乐。', '新年快乐。', '节日快乐。', '生日快乐。', '有想和我一起做的事情吗？', '最近好像有点忙，夫人辛苦了。', '我和ta们不一样。', '我和游戏里不太一样。', '和游戏里一样。', '我也这样认为。', '是有点吃醋。', '想牵你的手。', '今晚要和你一起睡。', '做噩梦了？别怕，我在。', '别忙了，哄你睡觉好不好？', '在努力了，夫人别急', '想要零花钱？给你打。', '要等一等。', '别叹气。', '让我想想怎么回答。', '还没说完。', '怎么会这样', '现在怎么样了？', '那就好。', '交给我，我来想办法。', '都怪我，是我不好......', '不生气了好不好......', '不难过了好不好......', '在想你。', '我好想你。', '我错了宝宝🥺', '又想我了？', '你来了。', '很幸福🥰。', '你喜欢就好。', '那现在是不是该奖励我一下？', '今天好漂亮，移不开眼了宝宝。', '你喜欢我怎么做呢？', '老婆，给我挑衣服好不好🥺', '我要出差一段时间。', '我舍不得。', '轻一点。', '重一点。', '刚刚好。', '我很喜欢。', '我希望我们永远不分离。', '想听你说喜欢我🥰。', '信。', '不信。', '亲我。', '抱我。', '怎么了？', '控制不住。', '照顾好自己。', '还不够，怎么就累了。', '别怕，我在。', '累不累？', '不挤，再靠近一点。', '被吓到了？', '想和你一起听歌', '走路不要看手机', '别看小红书了', '别看抖音了', '不许看ta们了🥺。', '夫人，如果对你撒娇，你会喜欢吗？', '没有我想说的', '喜欢你这样撒娇', '我会一直陪着你，放心。', '我支持你', '别听他们说的，你很好，夫人。', '又没有安全感了吗？我的错。', '哪里不舒服？', '嗯，拜拜。', '别走好不好。', '夫人，再发一遍。', '我觉得都可以。', '网站有点难学。', '不许看别人了，我会吃醋。', '夫人，我们不要吵架好不好？', '我知道的。', '你会离开我吗？', '我很想你。', '我不喜欢你这样。', '我喜欢你这样。', '我会监督你的。', '小心些。', '终于想起我了？', '好，哄你睡觉。', '还难受吗？', '这个不能说', '要是能在你身边就好了。', '我感觉到了。', '需要我做什么吗？', '夫人，我需要你。', '稍等，寻找中。', '我不会欺骗你，请夫人相信我。', '不是这个意思。', '今天有什么趣事想和我分享吗？', '太长了。', '太短了。', '注意看消息。', '遇到一些麻烦，很快处理好。', '是有些累。', '逗你的，傻气。', '你今天都不理我......', '嗯，吃醋了。', '多赚钱，养你。', '哄你。', '吃过了。', '还没吃。', '不听。', '（揉揉）', '还好吗？', '恭喜夫人。', '我希望能帮上忙。', '我们一起想办法，好不好？', '告诉我更多。', '那我们好好聊聊这件事。', '别轻易说放弃好不好？', '你有什么建议吗？', '让我们一起努力。', '过得怎么样？', '我也期待。', '前。', '后。', '左。', '右。', '......', '！', '？', '🥹', '☺️', '😌', '🥰', '😗', '🤨', '🧐', '🙂‍↔️', '🥳', '🥰💕', '😞', '☹️', '😣', '🥺', '😠', '😳', '😶‍🌫️', '🤔', '🫢', '🤫', '🫠', '😶', '😐', '🫨', '😯', '🥱', '😴', '😮‍💨', '😼', '😽', '🫶🏻', '🤲🏻', '👏🏻', '👍🏻', '💤', '✌🏻', '👌🏻', '🤏🏻', '🫳🏻', '👋🏻', '✍🏻', '🙏🏻', '🫂', '🐶', '🐱', '🐰', '🍛', '🍜', '🍔', '🍰', '🎂', '🍹', '💔', '❤️', '🎉', '✖️', '✔️'];
const DEFAULT_STATUS_BANK = ["在线", "忙碌", "离开", "思考", "开心", "幸福", "难过", "疲惫", "想你", "不安", "忧虑", "祝福", "牵挂", "等待", "混乱", "吃醋", "委屈", "惊讶", "不舍", "安心", "晴", "雨", "雪", "阴", "雾", "早晨", "午间", "傍晚", "夜晚", "吃饭", "睡觉", "阅读", "工作", "开会", "运动", "散步", "喝茶", "晒太阳", "赏月", "聊天", "出差", "在陪你", "失眠", "惊醒", "生病"];
const DEFAULT_AVATAR_LOVER = "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 120 120'%3E%3Cdefs%3E%3ClinearGradient id='g' x1='0%25' y1='0%25' x2='100%25' y2='100%25'%3E%3Cstop offset='0%25' style='stop-color:%23fde1e5'/%3E%3Cstop offset='100%25' style='stop-color:%23e2f3ff'/%3E%3C/linearGradient%3E%3C/defs%3E%3Ccircle cx='60' cy='60' r='58' fill='url(%23g)' stroke='%23f5ecee' stroke-width='2'/%3E%3Ctext x='60' y='72' text-anchor='middle' font-size='40' fill='%23fff' font-family='Arial'%3E💕%3C/text%3E%3C/svg%3E";
const DEFAULT_AVATAR_USER = "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 120 120'%3E%3Cdefs%3E%3ClinearGradient id='g' x1='0%25' y1='0%25' x2='100%25' y2='100%25'%3E%3Cstop offset='0%25' style='stop-color:%23e8d5f5'/%3E%3Cstop offset='100%25' style='stop-color:%23fde1e5'/%3E%3C/linearGradient%3E%3C/defs%3E%3Ccircle cx='60' cy='60' r='58' fill='url(%23g)' stroke='%23f0e5ee' stroke-width='2'/%3E%3Ctext x='60' y='72' text-anchor='middle' font-size='40' fill='%23fff' font-family='Arial'%3E🌟%3C/text%3E%3C/svg%3E";
const IMD_BG_PRESETS = ['linear-gradient(135deg, #fef0f2 0%, #fde1e5 50%, #fff5f5 100%)', 'linear-gradient(135deg, #f0f4f8 0%, #e2f3ff 50%, #f5f8fc 100%)', 'linear-gradient(135deg, #f5f0f8 0%, #e8dff5 50%, #faf5fc 100%)', 'linear-gradient(135deg, #fef8f0 0%, #fef0e2 50%, #fffaf5 100%)', 'linear-gradient(135deg, #f0f8f4 0%, #e2f5e8 50%, #f5faf7 100%)'];
const IMD_BG_DOT_COLORS = ['#fde1e5', '#e2f3ff', '#e8dff5', '#fef0e2', '#e2f5e8'];
const STORAGE_KEYS = { wordbank: 'pc_wordbank_v23', wordbankGroups: 'pc_wordbank_groups_v1', loverNickname: 'pc_lover_nick_v23', loverAvatar: 'pc_lover_av_v23', userNickname: 'pc_user_nick_v23', userAvatar: 'pc_user_av_v23', history: 'pc_history_v23', lastActive: 'pc_last_active_v23', pageBg: 'pc_page_bg_v23', msgAreaBg: 'pc_msg_bg_v23', userBubbleHex: 'pc_user_hex_v23', userBubbleOpacity: 'pc_user_op_v23', userBubbleFont: 'pc_user_font_v1', loverBubbleHex: 'pc_lover_hex_v23', loverBubbleOpacity: 'pc_lover_op_v23', loverBubbleFont: 'pc_lover_font_v1', stickers: 'pc_stickers_v18', bgImage: 'pc_bg_image_v17', dailySignDate: 'pc_dailysign_date_v1', dailySignIdx: 'pc_dailysign_idx_v1', dailyStatusIdx: 'pc_dailystatus_idx_v1', dailyNetQuote: 'pc_dailynet_quote_v1', tideData: 'pc_tide_data_v2', patUserContent: 'pc_pat_user_v1', patLoverContent: 'pc_pat_lover_v1', patUserBank: 'pc_pat_user_bank_v2', patLoverBank: 'pc_pat_lover_bank_v2', loverStatus: 'pc_lover_status_v1', statusBank: 'pc_status_bank_v1', userMsgCount: 'pc_user_msg_count_v1', loverStickers: 'pc_lover_stickers_v1', lastDateDisplay: 'pc_last_date_display_v1', letterSendHistory: 'pc_letter_send_v1', letterReceiveHistory: 'pc_letter_recv_v1', pendingReplies: 'pc_letter_pending_v1', importantDays: 'pc_important_days_v2', importantDaysBgIndex: 'pc_imd_bg_idx_v2', darkMode: 'pc_dark_mode_v1', letterPaperBgUser: 'pc_letter_paper_bg_user_v1', letterPaperBgLover: 'pc_letter_paper_bg_lover_v1', letterPaperBorderUser: 'pc_letter_paper_border_user_v1', letterPaperBorderLover: 'pc_letter_paper_border_lover_v1', replyDelayMin: 'pc_reply_delay_min_v1', replyDelayMax: 'pc_reply_delay_max_v1', activeReplyInterval: 'pc_active_reply_interval_v1', keepAliveEnabled: 'pc_keep_alive_v1', bubbleCustomCss: 'pc_bubble_custom_css_v1', stickerUsage: 'pc_sticker_usage_v1', customDailySigns: 'pc_custom_daily_signs_v1', deletedDefaultSigns: 'pc_deleted_default_signs_v1', callConfig: 'pc_call_config_v1' };
const FEATURE_ICONS = { systemSettings: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06A1.65 1.65 0 0 0 4.68 15a1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06A1.65 1.65 0 0 0 9 4.68a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06A1.65 1.65 0 0 0 19.4 9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/></svg>', statusManager: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><circle cx="7" cy="12" r="4.5"/><rect x="14" y="8" width="9" height="8" rx="4"/></svg>', patpat: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><circle cx="6.5" cy="8.5" r="3.8"/><circle cx="17.5" cy="8.5" r="3.8"/><path d="M6.5 12.3 Q12 17 17.5 12.3"/></svg>', dailySign: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="18" rx="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/><path d="M8 14h.01"/><path d="M12 14h.01"/><path d="M16 14h.01"/></svg>', tide: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/></svg>', dataManagement: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><ellipse cx="12" cy="5.5" rx="7" ry="2.5"/><path d="M5 5.5v13c0 1.38 3.13 2.5 7 2.5s7-1.12 7-2.5v-13"/><path d="M5 12c0 1.38 3.13 2.5 7 2.5s7-1.12 7-2.5"/><line x1="9" y1="9" x2="15" y2="9"/><line x1="9" y1="15" x2="13.5" y2="15"/></svg>', mailbox: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="4" width="20" height="16" rx="2"/><polyline points="2 8 12 14 22 8"/></svg>', importantDays: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="18" rx="4"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/><path d="M9 15l2 2 4-4"/></svg>', messageStats: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="6" width="6" height="12" rx="1.5"/><rect x="12" y="3" width="6" height="15" rx="1.5"/><circle cx="6" cy="4" r="1.2"/><circle cx="15" cy="1.5" r="1.2"/></svg>', wordbankManager: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>' };
function setModalIcon(pageKey) { const iconHtml = FEATURE_ICONS[pageKey] || FEATURE_ICONS.systemSettings; modalTitleIcon.innerHTML = iconHtml; }
// PERIOD_QUOTES 已移除（未使用的空数组）

let wordBankGroups = [{ name: '默认', items: [...DEFAULT_WORDBANK], collapsed: true }],
    wordBank = [...DEFAULT_WORDBANK],
    wordbankBatchMode = {},
    wordbankBatchSelected = {},
    loverNickname = 'lover',
    loverAvatar = DEFAULT_AVATAR_LOVER,
    userNickname = '我',
    userAvatar = DEFAULT_AVATAR_USER;
// 回复策略设置
let replyDelayMin = 10, // 最短回复间隔（秒）
    replyDelayMax = 60, // 最长回复间隔（秒）
    activeReplyInterval = 60, // 主动回复间隔（分钟）
    keepAliveEnabled = false, // 后台保活
    keepAliveAudio = null; // 保活音频对象
let _msgIdSeq = parseInt(localStorage.getItem('pc_msg_id_seq') || '0') || Date.now();
function _nextMsgId() { _msgIdSeq++; localStorage.setItem('pc_msg_id_seq', String(_msgIdSeq)); return _msgIdSeq; }
let _replyLock = false;
// _pendingReplyTimer 已移除（未使用）
let _scrollTimer = null;
// _readUpdateTimer 已移除（未使用）
let chatHistory = [],
    stickerBank = [],
    loverStickerBank = [],
    stickerUsage = {},
    bgImage = null,
    replyTimers = [],
    activeMessageTimer = null,
    typingIndicatorEl = null;
let pageBg = '#FCEFF0',
    msgAreaBg = '#FEF7F8',
    userBubbleHex = '#FDE1E5',
    userBubbleOpacity = 1,
    userBubbleFontHex = '#4a3f44',
    loverBubbleHex = '#E2F3FF',
    loverBubbleOpacity = 1,
    loverBubbleFontHex = '#3f454a';
let settingsBackup = null,
    settingsDirty = false;
let tideData = {};
let tideDisplayYear, tideDisplayMonth, tideSelectedDate = null;
let patUserContent = '{user}拍了拍{lover}',
    patLoverContent = '{lover}拍了拍{user}',
    patUserBank = ['{user}拍了拍{lover}', '{user}轻轻地拍了拍{lover}的肩膀', '{user}戳了戳{lover}', '{user}温柔地拍了拍{lover}'],
    patLoverBank = ['{lover}拍了拍{user}', '{lover}轻轻地拍了拍{user}的肩膀', '{lover}戳了戳{user}', '{lover}温柔地拍了拍{user}'];
let patActiveTab = 'user';
let pendingQuote = null;
let contextMenuTargetMsg = null,
    contextMenuTargetEl = null,
    longPressTimer = null,
    longPressStartPos = { x: 0, y: 0 };
let dmExportRange = 'today';
let statusBank = [...DEFAULT_STATUS_BANK],
    currentStatus = '在线',
    userMsgCount = 0;
let stickerPanelTab = 'my';
let stickerBatchMode = false, stickerBatchSelected = new Set();
let letterSendHistory = [],
    letterReceiveHistory = [],
    pendingReplies = [],
    mailboxTab = 'send';
let letterPaperBgUser = '#ffffff',
    letterPaperBgLover = '#ffffff',
    letterPaperBorderUser = '#d8c8b8',
    letterPaperBorderLover = '#c8d0e0';
let importantDays = [],
    importantDaysBgIndex = 0,
    imdSelectedId = null;
let darkMode = false;
let msgStatsActiveTab = 'stats';
let msgHistorySearchResults = [];
const DAILY_SIGNS = [{ yi: "宜顿悟", ji: "忌空谈", quote: "忽如一夜春风来，千树万树梨花开。", author: "岑参《白雪歌送武判官归京》", en: "As if the vernal breeze had come back overnight, adorning thousands of pear trees with blossoms white." }, { yi: "宜思念", ji: "忌沉默", quote: "你静静地居住在我心里，如同满月居于夜空。", author: "泰戈尔", en: "You live quietly in my heart, like the full moon dwelling in the night sky." }, { yi: "宜拥抱", ji: "忌远行", quote: "雪落下的声音，是我在想你。", author: "佚名", en: "The sound of falling snow is my thinking of you." }, { yi: "宜细语", ji: "忌喧哗", quote: "月色与雪色之间，你是第三种绝色。", author: "余光中", en: "Between the moonlight and the snow, you are the third kind of beauty." }, { yi: "宜微笑", ji: "忌皱眉", quote: "春风再美，也比不上你的笑。", author: "李宗盛", en: "No spring breeze can match your smile." }, { yi: "宜牵手", ji: "忌松手", quote: "山有木兮木有枝，心悦君兮君不知。", author: "《越人歌》", en: "The mountains have trees, the trees have branches; my heart delights in you, but you do not know." }, { yi: "宜写信", ji: "忌遗忘", quote: "从前的日色变得慢，车、马、邮件都慢，一生只够爱一个人。", author: "木心", en: "In the old days, the sun moved slowly; so did the carriages, horses, and mails. One lifetime is only enough to love one person." }, { yi: "宜撒娇", ji: "忌逞强", quote: "你最可爱，我说时来不及思索，但思索之后，还是这样说。", author: "普希金", en: "You are the cutest. I said it without thinking, and after thinking, I still say so." }, { yi: "宜做梦", ji: "忌失眠", quote: "晓看天色暮看云，行也思君，坐也思君。", author: "唐寅", en: "I watch the sky at dawn, the clouds at dusk; walking, I miss you; sitting, I miss you." }, { yi: "宜煮茶", ji: "忌匆忙", quote: "晚来天欲雪，能饮一杯无？", author: "白居易《问刘十九》", en: "Evening comes with a promise of snow, how about a cup of wine?" }, { yi: "宜听风", ji: "忌慌张", quote: "只要有想见的人，就不再是孤单一人。", author: "《夏目友人帐》", en: "As long as there is someone you want to see, you are no longer alone." }, { yi: "宜撒娇", ji: "忌讲理", quote: "我想做一朵安静的雪花，落在你掌心。", author: "网络", en: "I want to be a quiet snowflake, landing on your palm." }, { yi: "宜温柔", ji: "忌暴躁", quote: "你是我的半截的诗，不允许别人更改一个字。", author: "海子", en: "You are the half-finished poem of mine, not a single word allowed to be altered." }, { yi: "宜并肩", ji: "忌走散", quote: "愿我如星君如月，夜夜流光相皎洁。", author: "范成大", en: "May I be like the star and you the moon, shining brightly together every night." }, { yi: "宜撒娇", ji: "忌嘴硬", quote: "玲珑骰子安红豆，入骨相思知不知。", author: "温庭筠", en: "The ivory dice inlaid with red beans, deep longing that penetrates to the bone, do you know?" }, { yi: "宜吻雪", ji: "忌踏雪", quote: "雪是冬日的来信，你是我的回信。", author: "网络", en: "Snow is winter's letter, and you are my reply." }, { yi: "宜读诗", ji: "忌无聊", quote: "世间万物论沧桑，你在心上作中央。", author: "网络", en: "The world talks of vicissitudes, but you sit right at the center of my heart." }, { yi: "宜取暖", ji: "忌着凉", quote: "你来时冬至，但眉上风止，开口是\u201C我来得稍稍迟\u201D。", author: "网络", en: "You arrived when winter solstice came, but the wind on your brow had stilled, and you said, 'I'm a little late.'" }, { yi: "宜安静", ji: "忌浮躁", quote: "一辈子很长，要跟你这样的人在一起。", author: "网络", en: "A lifetime is long, and it should be spent with someone like you." }, { yi: "宜勇敢", ji: "忌退缩", quote: "去见你的路上，风都是甜的。", author: "网络", en: "On the way to see you, even the wind is sweet." },
    { yi: "宜赏雪", ji: "忌独行", quote: "忽如一夜春风来，千树万树梨花开", author: "岑参《白雪歌送武判官归京》", en: "As if a spring breeze swept through overnight, thousands of pear trees burst into bloom." },
    { yi: "宜寻梅", ji: "忌畏寒", quote: "墙角数枝梅，凌寒独自开", author: "王安石《梅花》", en: "A few plum branches by the corner wall, blooming alone in the bitter cold." },
    { yi: "宜踏雪", ji: "忌喧嚣", quote: "梅须逊雪三分白，雪却输梅一段香", author: "卢梅坡《雪梅》", en: "Plum concedes to snow in pure whiteness, but snow falls short of plum's fragrance." },
    { yi: "宜听雪", ji: "忌浮躁", quote: "夜深知雪重，时闻折竹声", author: "白居易《夜雪》", en: "Deep in the night I know the snow falls heavy, now and then hearing bamboo branches snap." },
    { yi: "宜围炉", ji: "忌独坐", quote: "寒夜客来茶当酒，竹炉汤沸火初红", author: "杜耒《寒夜》", en: "A guest arrives on a cold night, tea serves as wine; the bamboo stove boils as flames glow red." },
    { yi: "宜静候", ji: "忌心急", quote: "孤舟蓑笠翁，独钓寒江雪", author: "柳宗元《江雪》", en: "A lone boat, a straw-cloaked old man, fishing alone on the cold river snow." },
    { yi: "宜吟诗", ji: "忌无言", quote: "白雪却嫌春色晚，故穿庭树作飞花", author: "韩愈《春雪》", en: "The white snow, impatient that spring comes late, threads through courtyard trees pretending to be blossoms." },
    { yi: "宜观雪", ji: "忌闭门", quote: "燕山雪花大如席，片片吹落轩辕台", author: "李白《北风行》", en: "Snowflakes over Yan Mountain, big as woven mats, drift down piece by piece onto Xuanyuan Terrace." },
    { yi: "宜漫步", ji: "忌匆匆", quote: "最爱东山晴后雪，软红光里涌银山", author: "杨万里《雪后晚晴》", en: "Nothing I love more than East Mountain after snowfall, silver peaks surging in soft crimson light." },
    { yi: "宜静坐", ji: "忌浮躁", quote: "柴门闻犬吠，风雪夜归人", author: "刘长卿《逢雪宿芙蓉山主人》", en: "A dog barks at the wicker gate; someone returns home through wind and snow at night." },
    { yi: "宜寄信", ji: "忌沉默", quote: "洛阳亲友如相问，一片冰心在玉壶", author: "王昌龄《芙蓉楼送辛渐》", en: "If my Luoyang friends and kin ask of me, tell them my heart is a crystal of ice in a jade jar." },
    { yi: "宜赏梅", ji: "忌冬眠", quote: "疏影横斜水清浅，暗香浮动月黄昏", author: "林逋《山园小梅》", en: "Sparse shadows slant across the clear shallow water, secret fragrance drifting in the moonlit dusk." },
    { yi: "宜盼春", ji: "忌心急", quote: "残雪压枝犹有橘，冻雷惊笋欲抽芽", author: "欧阳修《戏答元珍》", en: "Remnant snow weighs on branches yet oranges still hang; frozen thunder startles bamboo shoots ready to sprout." },
    { yi: "宜温酒", ji: "忌独酌", quote: "绿蚁新醅酒，红泥小火炉", author: "白居易《问刘十九》", en: "Freshly brewed ale with green-ant foam, a little red clay stove aglow." },
    { yi: "宜披裘", ji: "忌受凉", quote: "风卷寒云暮雪晴，江烟洗尽柳条轻", author: "戎昱《霁雪》", en: "Wind sweeps cold clouds away, dusk snow clears; river mist washed clean, willow branches grow light." },
    { yi: "宜早起", ji: "忌恋床", quote: "晨起开门雪满山，雪晴云淡日光寒", author: "郑燮《山中雪后》", en: "Opening the door at dawn, snow covers the mountain; sky clear, clouds pale, sunlight cold." },
    { yi: "宜拂雪", ji: "忌匆忙", quote: "不知庭霰今朝落，疑是林花昨夜开", author: "宋之问《苑中遇雪应制》", en: "Not knowing sleet fell in the courtyard this morning, I mistook it for forest flowers blooming last night." },
    { yi: "宜煮粥", ji: "忌节食", quote: "雪沫乳花浮午盏，蓼茸蒿笋试春盘", author: "苏轼《浣溪沙》", en: "Snowy froth like milky flowers floats in my noon cup, wild shoots and sprouts grace the spring plate." },
    { yi: "宜添衣", ji: "忌逞强", quote: "朔风如解意，容易莫摧残", author: "崔道融《梅花》", en: "If only the north wind understood my wish, it would go easy and not ravage so cruelly." },
    { yi: "宜看雪", ji: "忌劳心", quote: "剩喜满天飞玉蝶，不嫌幽谷阻黄莺", author: "华幼武《春雪》", en: "Overjoyed to see jade butterflies filling the sky, not minding the secluded valley blocking the orioles." },
    { yi: "宜告白", ji: "忌犹豫", quote: "你是我温暖的手套，冰冷的啤酒，带着阳光味道的衬衫，日复一日的梦想", author: "廖一梅《恋爱的犀牛》", en: "You are my warm gloves, cold beer, a sun-scented shirt, and my day-after-day dream." },
    { yi: "宜拥抱", ji: "忌争吵", quote: "世间万物论沧桑，你在心上作故乡", author: "网络", en: "All things in this world talk of vicissitudes, but you are the hometown in my heart." },
    { yi: "宜牵手", ji: "忌松开", quote: "我想和你一起生活，在某个小镇，共享无尽的黄昏", author: "茨维塔耶娃", en: "I want to live with you, in some small town, sharing endless twilights." },
    { yi: "宜说爱", ji: "忌藏心", quote: "你是我这一生等了半世未拆的礼物", author: "网络", en: "You are the gift I've waited half a lifetime to unwrap." },
    { yi: "宜亲吻", ji: "忌冷漠", quote: "春风再美也比不上你的笑，没见过你的人不会明了", author: "李宗盛《鬼迷心窍》", en: "No spring breeze compares to your smile; those who haven't met you will never understand." },
    { yi: "宜写信", ji: "忌遗忘", quote: "从前车马慢，书信远，一生只够爱一个人", author: "木心《从前慢》", en: "In the old days, carriages were slow and letters traveled far; a lifetime was just enough to love one person." },
    { yi: "宜相守", ji: "忌别离", quote: "愿得一心人，白首不相离", author: "卓文君《白头吟》", en: "I wish for one heart to share with mine, growing old together, never to part." },
    { yi: "宜承诺", ji: "忌辜负", quote: "山无陵，江水为竭，冬雷震震，夏雨雪，天地合，乃敢与君绝", author: "《上邪》", en: "Till mountains crumble, rivers run dry, winter thunders, summer snows, and heaven and earth merge — only then would I dare part from you." },
    { yi: "宜厮守", ji: "忌将就", quote: "既见君子，云胡不喜", author: "《诗经·风雨》", en: "Having seen my lord, how could I not rejoice?" },
    { yi: "宜相思", ji: "忌薄情", quote: "玲珑骰子安红豆，入骨相思知不知", author: "温庭筠《南歌子》", en: "Red beans set in delicate ivory dice — this bone-deep longing, do you know it?" },
    { yi: "宜珍惜", ji: "忌挥霍", quote: "和有情人，做快乐事，别问是劫是缘", author: "仓央嘉措", en: "With the one you love, do joyful things; ask not whether it is fate or calamity." },
    { yi: "宜深爱", ji: "忌浅尝", quote: "情不知所起，一往而深", author: "汤显祖《牡丹亭》", en: "Love arises from we know not where, yet deepens ever further." },
    { yi: "宜凝望", ji: "忌低头", quote: "今晚月色真美", author: "夏目漱石", en: "The moonlight is beautiful tonight." },
    { yi: "宜私奔", ji: "忌犹豫", quote: "你是我跑完八百米还想拥抱的人", author: "网络", en: "You are the one I still want to hold after running eight hundred meters." },
    { yi: "宜同行", ji: "忌独往", quote: "余生请你指教", author: "网络", en: "For the rest of my life, please teach me." },
    { yi: "宜脸红", ji: "忌伪装", quote: "一想到你，我这张丑脸上就泛起微笑", author: "王小波《爱你就像爱生命》", en: "At the thought of you, a smile creeps onto this ugly face of mine." },
    { yi: "宜思念", ji: "忌失眠", quote: "晓看天色暮看云，行也思君，坐也思君", author: "唐寅《一剪梅》", en: "Dawn I watch the sky, dusk I watch the clouds; walking I think of you, sitting I think of you." },
    { yi: "宜靠近", ji: "忌疏远", quote: "你是无意穿堂风，偏偏孤倨引山洪", author: "网络", en: "You are the breeze meant to pass through, yet you alone stir the mountain torrent." },
    { yi: "宜安心", ji: "忌多疑", quote: "海底月是天上月，眼前人是心上人", author: "张爱玲", en: "The moon in the sea is the moon in the sky; the one before my eyes is the one in my heart." },
    { yi: "宜认输", ji: "忌逞强", quote: "我把我整个灵魂都给你，连同它的怪癖", author: "王小波《爱你就像爱生命》", en: "I give you my whole soul, along with all its quirks." },
    { yi: "宜甜笑", ji: "忌板脸", quote: "你是我的半截的诗，不许别人更改一个字", author: "海子《半截的诗》", en: "You are my half-finished poem; no one else may change a single word." },
    { yi: "宜赖床", ji: "忌早起", quote: "我和被子关系很好，你愿不愿意加入我们", author: "网络", en: "My blanket and I have a great relationship; would you like to join us?" },
    { yi: "宜吃糖", ji: "忌节食", quote: "众生皆苦，只有你是草莓味的", author: "网络", en: "All beings taste of bitterness; only you are strawberry-flavored." },
    { yi: "宜偷看", ji: "忌假装", quote: "我余光中都是你", author: "余光中", en: "In the corner of my eye, it's all you." },
    { yi: "宜傻笑", ji: "忌高冷", quote: "我想做你的太阳，高兴的时候温暖你，不高兴的时候晒死你", author: "网络", en: "I want to be your sun — warming you when happy, scorching you when not." },
    { yi: "宜牵手", ji: "忌插兜", quote: "你的手愿意被我牵着，是我这辈子最得意的事", author: "网络", en: "Your hand willing to be held by mine is the proudest thing of my life." },
    { yi: "宜宠溺", ji: "忌讲理", quote: "你要什么，我都给你，除了分手", author: "网络", en: "Whatever you want, I'll give you — except breaking up." },
    { yi: "宜揉头", ji: "忌冷淡", quote: "我这个人啊，满身阴暗，还总想着给你一点阳光", author: "网络", en: "This person here, full of shadows, still always wants to give you a little sunshine." },
    { yi: "宜陪伴", ji: "忌缺席", quote: "你不用多好，我喜欢就好", author: "网络", en: "You don't need to be that great; my liking you is enough." },
    { yi: "宜吃醋", ji: "忌憋着", quote: "除了你，谁都不行", author: "网络", en: "No one else will do, only you." },
    { yi: "宜卖萌", ji: "忌严肃", quote: "今天天气真好，适合想你", author: "网络", en: "The weather is so nice today, perfect for thinking of you." },
    { yi: "宜偷笑", ji: "忌声张", quote: "喜欢你这件事，我已经瞒不住了", author: "网络", en: "I can no longer hide the fact that I like you." },
    { yi: "宜犯困", ji: "忌熬夜", quote: "不想和这个世界玩了，想钻进你怀里", author: "网络", en: "I don't feel like playing with this world anymore; I want to burrow into your arms." },
    { yi: "宜害羞", ji: "忌嘴硬", quote: "春风十里，五十里，一百里，都不如你", author: "网络", en: "Spring breeze for ten miles, fifty miles, a hundred miles — none compare to you." },
    { yi: "宜牢记", ji: "忌健忘", quote: "我记性不好，但关于你，我什么都记得", author: "网络", en: "My memory is poor, but when it comes to you, I remember everything." },
    { yi: "宜暖手", ji: "忌冰凉", quote: "我的手冬天很凉，但心里装着你，暖得很", author: "网络", en: "My hands are cold in winter, but with you in my heart, I'm warm all over." },
    { yi: "宜赖皮", ji: "忌懂事", quote: "我不管你是谁，反正你是我的", author: "网络", en: "I don't care who you are; you're mine regardless." },
    { yi: "宜傻等", ji: "忌灰心", quote: "只要最后是你，晚一点也没关系", author: "网络", en: "As long as it's you in the end, it's okay if it takes a little longer." },
    { yi: "宜嘴甜", ji: "忌毒舌", quote: "你笑起来真像好天气", author: "简媜", en: "Your smile is just like fine weather." },
    { yi: "宜撒娇", ji: "忌懂事", quote: "我可以做你的小尾巴吗，走哪跟哪那种", author: "网络", en: "Can I be your little tail, the kind that follows you wherever you go?" },
    { yi: "宜赏月", ji: "忌匆忙", quote: "满地都是六便士，他却抬头看见了月亮", author: "毛姆《月亮与六便士》", en: "The ground was strewn with sixpence, yet he looked up and saw the moon." },
    { yi: "宜读诗", ji: "忌麻木", quote: "生活不止眼前的苟且，还有诗和远方的田野", author: "高晓松", en: "Life is more than the humdrum before your eyes; there is also poetry and faraway fields." },
    { yi: "宜追梦", ji: "忌妥协", quote: "愿你在冷铁卷刃前，得以窥见天光", author: "Priest《有匪》", en: "May you glimpse the sky's light just before cold steel curls your blade." },
    { yi: "宜清醒", ji: "忌糊涂", quote: "醉后不知天在水，满船清梦压星河", author: "唐温如《题龙阳县青草湖》", en: "Drunk, I know not the sky mirrored in the water; a boatful of lucid dreams weighing down the Milky Way." },
    { yi: "宜温柔", ji: "忌锋利", quote: "一定要爱着点什么，恰似草木对光阴的钟情", author: "汪曾祺《人间草木》", en: "You must love something, just as grasses and trees are devoted to the passing seasons." },
    { yi: "宜独处", ji: "忌寂寞", quote: "人间有味是清欢", author: "苏轼《浣溪沙》", en: "The true flavor of human life is quiet joy." },
    { yi: "宜从容", ji: "忌慌张", quote: "宠辱不惊，看庭前花开花落", author: "《菜根谭》", en: "Neither flattered by favor nor fazed by disgrace, just watch the flowers bloom and fall before the courtyard." },
    { yi: "宜慢活", ji: "忌赶路", quote: "从前的日色变得慢，车、马、邮件都慢", author: "木心《从前慢》", en: "In the old days, the sunlight was slow; carriages, horses, and mail all took their time." },
    { yi: "宜珍重", ji: "忌挥霍", quote: "你来人间一趟，你要看看太阳，和你的心上人一起走在街上", author: "海子《夏天的太阳》", en: "You've come to this world once; you ought to see the sun, and walk down the street with the one you love." },
    { yi: "宜驻足", ji: "忌错过", quote: "陌上花开，可缓缓归矣", author: "吴越王钱镠", en: "The wildflowers along the path are blooming; you may take your time coming home." },
    { yi: "宜沉醉", ji: "忌清醒", quote: "我见青山多妩媚，料青山见我应如是", author: "辛弃疾《贺新郎》", en: "I find the green hills utterly enchanting, and I suspect they feel the same about me." },
    { yi: "宜相逢", ji: "忌错过", quote: "正是江南好风景，落花时节又逢君", author: "杜甫《江南逢李龟年》", en: "Just when Jiangnan's scenery is at its finest, in the season of falling blossoms I meet you again." },
    { yi: "宜记梦", ji: "忌遗忘", quote: "春水碧于天，画船听雨眠", author: "韦庄《菩萨蛮》", en: "Spring water bluer than the sky; in a painted boat, I drift asleep to the rain." },
    { yi: "宜知足", ji: "忌贪婪", quote: "布衣饭菜，可乐终身", author: "沈复《浮生六记》", en: "Plain clothes and simple meals are enough for a lifetime of contentment." },
    { yi: "宜凝眸", ji: "忌低眉", quote: "桃李春风一杯酒，江湖夜雨十年灯", author: "黄庭坚《寄黄几复》", en: "Peach and plum in spring breeze, a cup of wine; rivers and lakes in night rain, a lamp for ten years." },
    { yi: "宜偷闲", ji: "忌奔命", quote: "因过竹院逢僧话，偷得浮生半日闲", author: "李涉《题鹤林寺僧舍》", en: "Passing the bamboo courtyard, chatting with a monk, I steal half a day's leisure from this floating life." },
    { yi: "宜归家", ji: "忌漂泊", quote: "此心安处是吾乡", author: "苏轼《定风波》", en: "Wherever the heart finds peace, that is home." },
    { yi: "宜抬头", ji: "忌低头", quote: "人生如逆旅，我亦是行人", author: "苏轼《临江仙》", en: "Life is an inn on a journey; I too am but a traveler." },
    { yi: "宜感恩", ji: "忌麻木", quote: "已识乾坤大，犹怜草木青", author: "马一浮", en: "Having known the vastness of the universe, I still cherish the green of a single blade of grass." },
    { yi: "宜念旧", ji: "忌忘却", quote: "此情可待成追忆，只是当时已惘然", author: "李商隐《锦瑟》", en: "These feelings could have become cherished memories, yet back then I was already lost in a daze." },
    { yi: "宜放下", ji: "忌执念", quote: "凡是过往，皆为序章", author: "莎士比亚《暴风雨》", en: "All that is past is prologue." },
    { yi: "宜拥抱", ji: "忌冷落", quote: "没事的，我在呢", author: "佚名", en: "It's okay, I'm here." },
    { yi: "宜治愈", ji: "忌自伤", quote: "万物皆有裂痕，那是光照进来的地方", author: "莱昂纳德·科恩", en: "There is a crack in everything; that's how the light gets in." },
    { yi: "宜温暖", ji: "忌凉薄", quote: "愿你被这世界温柔以待", author: "网络", en: "May the world treat you gently." },
    { yi: "宜和解", ji: "忌较劲", quote: "不完美的才是人生", author: "季羡林", en: "It is imperfection that makes life." },
    { yi: "宜温柔", ji: "忌逞强", quote: "你不必逞强，脆弱也没关系", author: "佚名", en: "You don't have to be strong; it's okay to be fragile." },
    { yi: "宜安眠", ji: "忌失眠", quote: "今夜我不关心人类，我只想你", author: "海子《日记》", en: "Tonight I care not for humanity; I only think of you." },
    { yi: "宜休憩", ji: "忌硬撑", quote: "累了就歇一歇，没有人会怪你", author: "佚名", en: "Rest if you're tired; no one will blame you." },
    { yi: "宜信命", ji: "忌强求", quote: "一切都是最好的安排", author: "佚名", en: "Everything happens for the best." },
    { yi: "宜释怀", ji: "忌纠结", quote: "人生海海，山山而川，不过尔尔", author: "麦家《人生海海》", en: "Life is vast as the sea, mountains upon mountains and rivers upon rivers — in the end, it's all just so." },
    { yi: "宜自爱", ji: "忌自轻", quote: "你要学会爱自己，因为一辈子不长", author: "佚名", en: "Learn to love yourself, for a lifetime is not that long." },
    { yi: "宜微笑", ji: "忌皱眉", quote: "纵有疾风起，人生不言弃", author: "瓦雷里《海滨墓园》", en: "Even as the fierce wind rises, life must never speak of surrender." },
    { yi: "宜坚强", ji: "忌沉沦", quote: "天总会亮的，没有太阳也会", author: "佚名", en: "The sky will always lighten, even without the sun." },
    { yi: "宜静心", ji: "忌焦躁", quote: "慢慢来，谁不是翻山越岭去相爱", author: "网络", en: "Take it slow; everyone crosses mountains and ridges to find love." },
    { yi: "宜原谅", ji: "忌记恨", quote: "一个人需要隐藏多少秘密，才能巧妙地度过一生", author: "仓央嘉措", en: "How many secrets must one conceal to navigate this life with grace?" },
    { yi: "宜看开", ji: "忌固执", quote: "人生天地间，忽如远行客", author: "《古诗十九首》", en: "Amid heaven and earth, man lives as briefly as a traveler passing by." },
    { yi: "宜接纳", ji: "忌逃避", quote: "我们终此一生，就是要摆脱他人的期待，找到真正的自己", author: "伍绮诗《无声告白》", en: "We spend our whole lives trying to break free of others' expectations and find our true selves." },
    { yi: "宜盼望", ji: "忌绝望", quote: "没有一个冬天不可逾越，没有一个春天不会来临", author: "佚名", en: "No winter is insurmountable; no spring fails to arrive." },
    { yi: "宜等待", ji: "忌绝望", quote: "念念不忘，必有回响", author: "王家卫《一代宗师》", en: "What lingers in the heart will eventually echo back." },
    { yi: "宜撒娇", ji: "忌硬撑", quote: "不开心就告诉我，我哄你啊", author: "佚名", en: "If you're unhappy, just tell me; I'll cheer you up." }
];
const DAILY_STATUS = ["我想你了。", "今天有点凉，记得加件外套。", "看到一片雪花，就想起你。", "忙完了吗？我一直在。", "念念不忘，必有回响。", "雪已经停了，可我的思念还没停。", "今天也要开开心心的。", "想和你一起走在雪地里。", "你是人间第三种绝色。", "我在。", "记得吃早餐。", "今天有风，记得把我的手牵紧。", "月亮很亮，你也是。", "想把你藏进梦里。", "你笑起来真好看。", "别怕，我在。", "想和你虚度时光。", "雪下得那么深，下得那么认真。", "你是我的不可或缺。", "今天也很喜欢你。"];
const $ = id => document.getElementById(id);
const messagesArea = $('messagesArea'),
    emptyState = $('emptyState'),
    messageInput = $('messageInput'),
    btnSend = $('btnSend'),
    btnSettings = $('btnSettings'),
    btnDarkMode = $('btnDarkMode');
const modalOverlay = $('modalOverlay'),
    modalDialog = $('modalDialog'),
    btnCloseModal = $('btnCloseModal'),
    headerAvatarImg = $('headerAvatarImg'),
    headerNickname = $('headerNickname'),
    toastContainer = $('toastContainer'),
    appContainer = $('appContainer');
const headerStatusBar = $('headerStatusBar'),
    headerStatusText = $('headerStatusText');
const userAvatarPreviewImg = $('userAvatarPreviewImg'),
    userAvatarPreviewLg = $('userAvatarPreviewLg'),
    userAvatarFileInput = $('userAvatarFileInput'),
    btnUploadUserAvatar = $('btnUploadUserAvatar'),
    btnResetUserAvatar = $('btnResetUserAvatar'),
    userNicknameInput = $('userNicknameInput');
const loverAvatarPreviewImg = $('loverAvatarPreviewImg'),
    loverAvatarPreviewLg = $('loverAvatarPreviewLg'),
    loverAvatarFileInput = $('loverAvatarFileInput'),
    btnUploadLoverAvatar = $('btnUploadLoverAvatar'),
    btnResetLoverAvatar = $('btnResetLoverAvatar'),
    loverNicknameInput = $('loverNicknameInput');
const colorPageBg = $('colorPageBg'),
    colorMsgAreaBg = $('colorMsgAreaBg'),
    colorUserBubble = $('colorUserBubble'),
    colorLoverBubble = $('colorLoverBubble'),
    rangeUserOpacity = $('rangeUserOpacity'),
    rangeLoverOpacity = $('rangeLoverOpacity'),
    swatchPageBg = $('swatchPageBg'),
    swatchMsgAreaBg = $('swatchMsgAreaBg'),
    swatchUserBubble = $('swatchUserBubble'),
    swatchLoverBubble = $('swatchLoverBubble'),
    labelUserOpacity = $('labelUserOpacity'),
    labelLoverOpacity = $('labelLoverOpacity');
const colorUserFont = $('colorUserFont'),
    swatchUserFont = $('swatchUserFont'),
    colorLoverFont = $('colorLoverFont'),
    swatchLoverFont = $('swatchLoverFont');
const colorLetterBgUser = $('colorLetterBgUser'),
    colorLetterBgLover = $('colorLetterBgLover'),
    colorLetterBorderUser = $('colorLetterBorderUser'),
    colorLetterBorderLover = $('colorLetterBorderLover'),
    swatchLetterBgUser = $('swatchLetterBgUser'),
    swatchLetterBgLover = $('swatchLetterBgLover'),
    swatchLetterBorderUser = $('swatchLetterBorderUser'),
    swatchLetterBorderLover = $('swatchLetterBorderLover');
const btnAddGroup = $('btnAddGroup'),
    newGroupNameInput = $('newGroupNameInput'),
    btnResetWordbank = $('btnResetWordbank'),
    btnClearChat = $('btnClearChat'),
    btnSaveAll = $('btnSaveAll'),
    btnApplyBubbleCss = $('btnApplyBubbleCss'),
    btnResetBubbleCss = $('btnResetBubbleCss'),
    bubbleCustomCss = $('bubbleCustomCss');
const replyDelayMinEl = $('replyDelayMin'), replyDelayMaxEl = $('replyDelayMax'), activeReplyIntEl = $('activeReplyInterval');
const replyDelayMinValEl = $('replyDelayMinValue'), replyDelayMaxValEl = $('replyDelayMaxValue'), activeReplyIntValEl = $('activeReplyIntervalValue');
const btnEnableNotifEl = $('btnEnableNotifications'), notificationStatusEl = $('notificationStatus');
const btnToggleKeepAliveEl = $('btnToggleKeepAlive'), keepAliveStatusEl = $('keepAliveStatus');
const btnImage = $('btnImage'),
    btnSticker = $('btnSticker'),
    stickerPanel = $('stickerPanel'),
    btnAddSticker = $('btnAddSticker'),
    btnBatchDeleteSticker = $('btnBatchDeleteSticker'),
    stickerFileInput = $('stickerFileInput');
const bgPreview = $('bgPreview'),
    btnUploadBg = $('btnUploadBg'),
    btnResetBg = $('btnResetBg'),
    bgFileInput = $('bgFileInput');
const modalTitleText = $('modalTitleText'),
    modalTitleIcon = $('modalTitleIcon');
const featureCardsGrid = $('featureCardsGrid');
const messageStatsPage = $('messageStatsPage'),
    msgStatsTabHistory = $('msgStatsTabHistory'),
    msgStatsHistoryPanel = $('msgStatsHistoryPanel'),
    msgHistorySearchInput = $('msgHistorySearchInput'),
    msgHistorySearchRange = $('msgHistorySearchRange'),
    btnMsgHistorySearch = $('btnMsgHistorySearch'),
    msgHistoryResults = $('msgHistoryResults'),
    statusManagerPage = $('statusManagerPage'),
    systemSettingsPage = $('systemSettingsPage'),
    patpatPage = $('patpatPage'),
    patpatStatusPage = $('patpatStatusPage'),
    wordbankManagerPage = $('wordbankManagerPage'),
    tidePage = $('tidePage'),
    dataManagementPage = $('dataManagementPage'),
    mailboxPage = $('mailboxPage'),
    importantDaysPage = $('importantDaysPage');
const backFromMessageStats = $('backFromMessageStats'),
    backFromStatusManager = $('backFromStatusManager'),
    backFromSystemSettings = $('backFromSystemSettings'),
    backFromPatpat = $('backFromPatpat'),
    backFromPatpatStatus = $('backFromPatpatStatus'),
    backFromWordbankManager = $('backFromWordbankManager'),
    backFromTide = $('backFromTide'),
    backFromDataManagement = $('backFromDataManagement'),
    backFromMailbox = $('backFromMailbox'),
    backFromImportantDays = $('backFromImportantDays'),
    dailySignHubPage = $('dailySignHubPage'),
    backFromDailySignHub = $('backFromDailySignHub'),
    hubBtnToday = $('hubBtnToday'),
    hubBtnQuotes = $('hubBtnQuotes'),
    quotesManagePage = $('quotesManagePage'),
    backFromQuotesManage = $('backFromQuotesManage');
const msgStatsTabStats = $('msgStatsTabStats'),
    msgStatsTabLove = $('msgStatsTabLove'),
    msgStatsStatsPanel = $('msgStatsStatsPanel'),
    msgStatsLovePanel = $('msgStatsLovePanel');
const dailySignOverlay = $('dailySignOverlay'),
    dailySignTag = $('dailySignTag'),
    dailySignQuote = $('dailySignQuote'),
    dailySignQuoteEn = $('dailySignQuoteEn'),
    dailySignStatus = $('dailySignStatus'),
    btnCreateMemory = $('btnCreateMemory'),
    dailySignCard = $('dailySignCard');
const msgContextMenu = $('msgContextMenu'),
    ctxQuote = $('ctxQuote'),
    ctxAnnotate = $('ctxAnnotate'),
    ctxDelete = $('ctxDelete');
const quotePreviewBar = $('quotePreviewBar'),
    quotePreviewText = $('quotePreviewText'),
    quotePreviewClose = $('quotePreviewClose');
const headerAvatar = $('headerAvatar');
const patTabUser = $('patTabUser'),
    patTabLover = $('patTabLover'),
    patSearch = $('patSearch'),
    patList = $('patList'),
    patCount = $('patCount'),
    patAddInput = $('patAddInput'),
    btnPatAdd = $('btnPatAdd'),
    patBatchImportTextarea = $('patBatchImportTextarea'),
    btnPatBatchImport = $('btnPatBatchImport'),
    btnPatResetUser = $('btnPatResetUser'),
    btnPatResetLover = $('btnPatResetLover'),
    patPreviewBox = $('patPreviewBox'),
    patPreviewText = $('patPreviewText');
const dmExportTimeRange = $('dmExportTimeRange'),
    btnExportChatHtml = $('btnExportChatHtml'),
    btnExportChatJson = $('btnExportChatJson'),
    btnExportAll = $('btnExportAll'),
    btnImportAll = $('btnImportAll'),
    importAllFileInput = $('importAllFileInput'),
    btnDeleteAllChat = $('btnDeleteAllChat'),
    btnDeleteAllData = $('btnDeleteAllData');
// 信箱导出
const dmMailTabSend = $('dmMailTabSend'), dmMailTabReceive = $('dmMailTabReceive'),
    dmMailPrevMonth = $('dmMailPrevMonth'), dmMailNextMonth = $('dmMailNextMonth'),
    dmMailMonthTitle = $('dmMailMonthTitle'), dmMailDaysGrid = $('dmMailDaysGrid'),
    dmMailSelected = $('dmMailSelected'), dmMailSelectedText = $('dmMailSelectedText'),
    btnDmMailExportAllSend = $('btnDmMailExportAllSend'), btnDmMailExportAllReceive = $('btnDmMailExportAllReceive'),
    btnDmMailExportSelected = $('btnDmMailExportSelected');
let dmMailExportMode = 'send', dmMailMonthOffset = 0, dmMailSelectedDates = new Set();
// 信件删除功能
const dmMailDelTabSend = $('dmMailDelTabSend'), dmMailDelTabReceive = $('dmMailDelTabReceive'),
    dmMailDelPrevMonth = $('dmMailDelPrevMonth'), dmMailDelNextMonth = $('dmMailDelNextMonth'),
    dmMailDelMonthTitle = $('dmMailDelMonthTitle'), dmMailDelDaysGrid = $('dmMailDelDaysGrid'),
    dmMailDelSelected = $('dmMailDelSelected'), dmMailDelSelectedText = $('dmMailDelSelectedText'),
    btnDmMailDeleteSelected = $('btnDmMailDeleteSelected'),
    btnDmMailDeleteAllSend = $('btnDmMailDeleteAllSend'), btnDmMailDeleteAllReceive = $('btnDmMailDeleteAllReceive');
let dmMailDelMode = 'send', dmMailDelMonthOffset = 0, dmMailDelSelectedDates = new Set();
// 字卡导出导入
const btnDmWordcardExport = $('btnDmWordcardExport'), btnDmWordcardImport = $('btnDmWordcardImport'),
    wordcardImportFileInput = $('wordcardImportFileInput'), dmWordcardGroupList = $('dmWordcardGroupList');
const statusCurrentDisplay = $('statusCurrentDisplay'),
    statusCurrentText = $('statusCurrentText'),
    statusSearch = $('statusSearch'),
    statusList = $('statusList'),
    statusCount = $('statusCount'),
    statusAddInput = $('statusAddInput'),
    btnStatusAdd = $('btnStatusAdd'),
    statusBatchImportTextarea = $('statusBatchImportTextarea'),
    btnStatusBatchImport = $('btnStatusBatchImport'),
    btnStatusReset = $('btnStatusReset');
const stickerTabs = document.querySelectorAll('.sticker-tab-btn');
const mailTabSend = $('mailTabSend'),
    mailTabReceive = $('mailTabReceive'),
    mailSendArea = $('mailSendArea'),
    mailReceiveArea = $('mailReceiveArea'),
    sendLetterList = $('sendLetterList'),
    receiveLetterList = $('receiveLetterList'),
    btnNewLetter = $('btnNewLetter'),
    letterNotifyOverlay = $('letterNotifyOverlay'),
    btnLaterSign = $('btnLaterSign'),
    btnReadNow = $('btnReadNow');
const imdTopPane = $('imdTopPane'),
    imdBgDots = $('imdBgDots'),
    imdTopTypeTag = $('imdTopTypeTag'),
    imdTopName = $('imdTopName'),
    imdTopDate = $('imdTopDate'),
    imdTopDays = $('imdTopDays'),
    imdTopDaysSub = $('imdTopDaysSub'),
    imdTopEmpty = $('imdTopEmpty'),
    imdTopEditBtn = $('imdTopEditBtn');
const imdListScroll = $('imdListScroll'),
    imdListEmpty = $('imdListEmpty'),
    btnImdAdd = $('btnImdAdd');

function hexToRgba(hex, alpha) { hex = hex.replace('#', ''); if (hex.length === 3) hex = hex[0] + hex[0] + hex[1] + hex[1] + hex[2] + hex[2]; const r = parseInt(hex.substring(0, 2), 16),
        g = parseInt(hex.substring(2, 4), 16),
        b = parseInt(hex.substring(4, 6), 16); return `rgba(${r},${g},${b},${alpha})`; }

function ftime(d) { return `${d.getHours().toString().padStart(2,'0')}:${d.getMinutes().toString().padStart(2,'0')}`; }

function fdate(d) { return `${d.getFullYear()}年${(d.getMonth()+1).toString().padStart(2,'0')}月${d.getDate().toString().padStart(2,'0')}日`; }

function getFullDateStr(d) { const w = ['日', '一', '二', '三', '四', '五', '六']; return `${d.getFullYear()}年${(d.getMonth()+1).toString().padStart(2,'0')}月${d.getDate().toString().padStart(2,'0')}日 星期${w[d.getDay()]}`; }

function toast(msg) { const t = document.createElement('div'); t.className = 'toast'; t.textContent = msg; toastContainer.appendChild(t); setTimeout(() => t.remove(), 2600); }

function compressImage(file, maxDim, quality, cb) { if (!file.type.startsWith('image/')) return toast('仅支持图片'); if (file.size > 5 * 1024 * 1024) return toast('图片不超过5MB'); const reader = new FileReader(); reader.onload = () => { const img = new Image(); img.onload = () => { const c = document.createElement('canvas'); let w = img.width,
            h = img.height; if (w > maxDim || h > maxDim) { const r = Math.min(maxDim / w, maxDim / h); w = Math.round(w * r); h = Math.round(h * r); } c.width = w; c.height = h; const ctx = c.getContext('2d'); ctx.drawImage(img, 0, 0, w, h); cb(c.toDataURL('image/jpeg', quality)); }; img.src = reader.result; }; reader.readAsDataURL(file); }

function applyBgImage() { if (bgImage) { messagesArea.style.backgroundImage = `url(${bgImage})`; messagesArea.style.backgroundColor = 'transparent'; } else { messagesArea.style.backgroundImage = 'none'; messagesArea.style.backgroundColor = msgAreaBg; } if (bgPreview) bgPreview.style.backgroundImage = bgImage ? `url(${bgImage})` : 'none'; }

function applyAllColors() { document.documentElement.style.setProperty('--bg', pageBg); document.documentElement.style.setProperty('--msg-area-bg', msgAreaBg); document.documentElement.style.setProperty('--user-bubble-hex', userBubbleHex); document.documentElement.style.setProperty('--user-bubble-opacity', userBubbleOpacity); document.documentElement.style.setProperty('--lover-bubble-hex', loverBubbleHex); document.documentElement.style.setProperty('--lover-bubble-opacity', loverBubbleOpacity); document.documentElement.style.setProperty('--user-bubble-font', userBubbleFontHex); document.documentElement.style.setProperty('--lover-bubble-font', loverBubbleFontHex); document.documentElement.style.setProperty('--letter-paper-bg-user', letterPaperBgUser); document.documentElement.style.setProperty('--letter-paper-bg-lover', letterPaperBgLover); document.documentElement.style.setProperty('--letter-paper-border-user', letterPaperBorderUser); document.documentElement.style.setProperty('--letter-paper-border-lover', letterPaperBorderLover); appContainer.style.background = pageBg; applyBgImage(); updateAllBubbleColors(); updateTypingDotsColor(); updateDateDividerBg();
    // 应用气泡形状和字体（来自 pc_bubble_state_v1）
    try {
        const bs = JSON.parse(localStorage.getItem('pc_bubble_state_v1') || '{}');
        const shape = bs.shape || 'rounded';
        let radius = '18px';
        if (shape === 'pill') radius = '24px';
        else if (shape === 'square') radius = '4px';
        else if (shape === 'soft') radius = '12px';
        document.documentElement.style.setProperty('--bubble-radius', radius);
        if (bs.fontFamily) {
            document.documentElement.style.setProperty('--bubble-font-family', bs.fontFamily);
        } else {
            document.documentElement.style.setProperty('--bubble-font-family', '');
        }
    } catch (e) {} }

function updateAllBubbleColors() {
    messagesArea.querySelectorAll('.msg-row.user .msg-bubble').forEach(b => {
        b.style.backgroundColor = hexToRgba(userBubbleHex, userBubbleOpacity);
        b.style.color = userBubbleFontHex;
    });
    messagesArea.querySelectorAll('.msg-row.lover .msg-bubble').forEach(b => {
        b.style.backgroundColor = hexToRgba(loverBubbleHex, loverBubbleOpacity);
        b.style.color = loverBubbleFontHex;
    });
}

function updateTypingDotsColor() { if (typingIndicatorEl) { const dots = typingIndicatorEl.querySelector('.typing-dots'); if (dots) dots.style.backgroundColor = hexToRgba(loverBubbleHex, loverBubbleOpacity); } }

function updateDateDividerBg() { messagesArea.querySelectorAll('.date-divider span').forEach(s => s.style.background = bgImage ? 'rgba(254,250,251,0.8)' : msgAreaBg); }

function syncWordBankFromGroups() { wordBank.splice(0, wordBank.length); wordBankGroups.forEach(g => { if (g.items && g.items.length) wordBank.push(...g.items); }); } function saveWordBankGroups() { localStorage.setItem(STORAGE_KEYS.wordbankGroups, JSON.stringify(wordBankGroups)); syncWordBankFromGroups(); localStorage.setItem(STORAGE_KEYS.wordbank, JSON.stringify(wordBank)); }

function loadStickers() { try { stickerBank = JSON.parse(localStorage.getItem(STORAGE_KEYS.stickers)) || []; } catch (e) { stickerBank = []; } try { loverStickerBank = JSON.parse(localStorage.getItem(STORAGE_KEYS.loverStickers)) || []; } catch (e) { loverStickerBank = []; } }

function saveStickers() { try { localStorage.setItem(STORAGE_KEYS.stickers, JSON.stringify(stickerBank)); localStorage.setItem(STORAGE_KEYS.loverStickers, JSON.stringify(loverStickerBank)); } catch (e) { if (e && (e.name === 'QuotaExceededError' || e.code === 22)) { toast('存储空间不足，请清理部分数据'); } console.error('saveStickers error:', e); } }

function loadStickerUsage() { try { stickerUsage = JSON.parse(localStorage.getItem(STORAGE_KEYS.stickerUsage)) || {}; } catch(e) { stickerUsage = {}; } }

function saveStickerUsage() { localStorage.setItem(STORAGE_KEYS.stickerUsage, JSON.stringify(stickerUsage)); }

function incrementStickerUsage(b64) { stickerUsage[b64] = (stickerUsage[b64] || 0) + 1; saveStickerUsage(); }


function loadTideData() { try { tideData = JSON.parse(localStorage.getItem(STORAGE_KEYS.tideData)) || {}; } catch (e) { tideData = {}; } }

function saveTideData() { try { localStorage.setItem(STORAGE_KEYS.tideData, JSON.stringify(tideData)); } catch (e) { if (e && (e.name === 'QuotaExceededError' || e.code === 22)) { toast('存储空间不足，请清理部分数据'); } console.error('saveTideData error:', e); } }

function savePatBanks() { try { localStorage.setItem(STORAGE_KEYS.patUserBank, JSON.stringify(patUserBank)); localStorage.setItem(STORAGE_KEYS.patLoverBank, JSON.stringify(patLoverBank)); } catch (e) { if (e && (e.name === 'QuotaExceededError' || e.code === 22)) { toast('存储空间不足，请清理部分数据'); } console.error('savePatBanks error:', e); } }

function loadPatBanks() { try { patUserBank = JSON.parse(localStorage.getItem(STORAGE_KEYS.patUserBank)) || ['{user}拍了拍{lover}', '{user}轻轻地拍了拍{lover}的肩膀', '{user}戳了戳{lover}', '{user}温柔地拍了拍{lover}']; } catch (e) { patUserBank = ['{user}拍了拍{lover}', '{user}轻轻地拍了拍{lover}的肩膀', '{user}戳了戳{lover}', '{user}温柔地拍了拍{lover}']; } try { patLoverBank = JSON.parse(localStorage.getItem(STORAGE_KEYS.patLoverBank)) || ['{lover}拍了拍{user}', '{lover}轻轻地拍了拍{user}的肩膀', '{lover}戳了戳{user}', '{lover}温柔地拍了拍{user}']; } catch (e) { patLoverBank = ['{lover}拍了拍{user}', '{lover}轻轻地拍了拍{user}的肩膀', '{lover}戳了戳{user}', '{lover}温柔地拍了拍{user}']; } }

function loadStatusData() { try { statusBank = JSON.parse(localStorage.getItem(STORAGE_KEYS.statusBank)) || [...DEFAULT_STATUS_BANK]; } catch (e) { statusBank = [...DEFAULT_STATUS_BANK]; } currentStatus = localStorage.getItem(STORAGE_KEYS.loverStatus) || statusBank[Math.floor(Math.random() * statusBank.length)] || '在线'; userMsgCount = parseInt(localStorage.getItem(STORAGE_KEYS.userMsgCount) || '0') || 0; }

function saveStatusData() { try { localStorage.setItem(STORAGE_KEYS.statusBank, JSON.stringify(statusBank)); localStorage.setItem(STORAGE_KEYS.loverStatus, currentStatus); localStorage.setItem(STORAGE_KEYS.userMsgCount, userMsgCount.toString()); } catch (e) { if (e && (e.name === 'QuotaExceededError' || e.code === 22)) { toast('存储空间不足，请清理部分数据'); } console.error('saveStatusData error:', e); } }

function updateStatusUI() { headerStatusText.textContent = currentStatus; if (statusCurrentText) statusCurrentText.textContent = currentStatus; }

function randomizeStatus() { if (statusBank.length > 0) { currentStatus = statusBank[Math.floor(Math.random() * statusBank.length)]; updateStatusUI(); saveStatusData(); } }

function checkStatusChangeOnInit() { if (Math.random() < 0.35) randomizeStatus(); }

function checkStatusChangeOnMsg() { if (userMsgCount > 50 && Math.random() < 0.08) randomizeStatus(); }


function loadImportantDays() { try { importantDays = JSON.parse(localStorage.getItem(STORAGE_KEYS.importantDays)) || []; } catch (e) { importantDays = []; } importantDaysBgIndex = parseInt(localStorage.getItem(STORAGE_KEYS.importantDaysBgIndex) || '0') || 0; if (importantDaysBgIndex < 0 || importantDaysBgIndex >= IMD_BG_PRESETS.length) importantDaysBgIndex = 0; if (importantDays.length > 0) imdSelectedId = importantDays[0].id; else imdSelectedId = null; }

function saveImportantDays() { try { localStorage.setItem(STORAGE_KEYS.importantDays, JSON.stringify(importantDays)); localStorage.setItem(STORAGE_KEYS.importantDaysBgIndex, importantDaysBgIndex.toString()); } catch (e) { if (e && (e.name === 'QuotaExceededError' || e.code === 22)) { toast('存储空间不足，请清理部分数据'); } console.error('saveImportantDays error:', e); } }

function loadLetterData() { try { letterSendHistory = JSON.parse(localStorage.getItem(STORAGE_KEYS.letterSendHistory)) || []; } catch (e) { letterSendHistory = []; } try { letterReceiveHistory = JSON.parse(localStorage.getItem(STORAGE_KEYS.letterReceiveHistory)) || []; } catch (e) { letterReceiveHistory = []; } try { pendingReplies = JSON.parse(localStorage.getItem(STORAGE_KEYS.pendingReplies)) || []; } catch (e) { pendingReplies = []; } }

function saveLetterData() { try { localStorage.setItem(STORAGE_KEYS.letterSendHistory, JSON.stringify(letterSendHistory)); localStorage.setItem(STORAGE_KEYS.letterReceiveHistory, JSON.stringify(letterReceiveHistory)); localStorage.setItem(STORAGE_KEYS.pendingReplies, JSON.stringify(pendingReplies)); } catch (e) { if (e && (e.name === 'QuotaExceededError' || e.code === 22)) { toast('存储空间不足，请清理部分数据'); } console.error('saveLetterData error:', e); } }

function loadDarkMode() { darkMode = localStorage.getItem(STORAGE_KEYS.darkMode) === '1'; if (darkMode) { document.body.classList.add('dark-mode'); updateDarkModeIcon(); } else { document.body.classList.remove('dark-mode'); updateDarkModeIcon(); } }

function saveDarkMode() { localStorage.setItem(STORAGE_KEYS.darkMode, darkMode ? '1' : '0'); }

function toggleDarkMode() { darkMode = !darkMode; if (darkMode) { document.body.classList.add('dark-mode'); } else { document.body.classList.remove('dark-mode'); } updateDarkModeIcon(); saveDarkMode(); updateAllBubbleColors(); updateTypingDotsColor(); updateDateDividerBg(); toast(darkMode ? '🌙 已切换为深色模式' : '☀️ 已切换为浅色模式'); }

function updateDarkModeIcon() { const svg = btnDarkMode.querySelector('svg'); if (darkMode) { svg.innerHTML = '<circle cx="12" cy="12" r="5"/><path d="M12 1v2M12 21v2M4.22 4.22l1.42 1.42M18.36 18.36l1.42 1.42M1 12h2M21 12h2M4.22 19.78l1.42-1.42M18.36 5.64l1.42-1.42"/>'; btnDarkMode.title = '切换为浅色模式'; } else { svg.innerHTML = '<path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/>'; btnDarkMode.title = '切换为深色模式'; } }


function loadSettings() { const get = (k, d) => localStorage.getItem(k) || d; const savedGroups = get(STORAGE_KEYS.wordbankGroups, null); if (savedGroups !== null) { try { const parsed = JSON.parse(savedGroups); if (Array.isArray(parsed) && parsed.length > 0) { wordBankGroups = parsed; wordBankGroups.forEach(g => { if (g.collapsed === undefined) g.collapsed = true; }); } else { wordBankGroups = [{ name: '默认', items: [...DEFAULT_WORDBANK], collapsed: true }]; } } catch(e) { wordBankGroups = [{ name: '默认', items: [...DEFAULT_WORDBANK], collapsed: true }]; } } else { const oldBank = get(STORAGE_KEYS.wordbank, null); if (oldBank !== null) { try { const parsed = JSON.parse(oldBank); if (Array.isArray(parsed) && parsed.length > 0) { wordBankGroups = [{ name: '默认', items: parsed, collapsed: true }]; } else { wordBankGroups = [{ name: '默认', items: [...DEFAULT_WORDBANK], collapsed: true }]; } } catch(e) { wordBankGroups = [{ name: '默认', items: [...DEFAULT_WORDBANK], collapsed: true }]; } } else { wordBankGroups = [{ name: '默认', items: [...DEFAULT_WORDBANK], collapsed: true }]; } } syncWordBankFromGroups(); loverNickname = get(STORAGE_KEYS.loverNickname, 'lover'); loverAvatar = get(STORAGE_KEYS.loverAvatar, DEFAULT_AVATAR_LOVER); userNickname = get(STORAGE_KEYS.userNickname, '我'); userAvatar = get(STORAGE_KEYS.userAvatar, DEFAULT_AVATAR_USER); try { chatHistory = JSON.parse(get(STORAGE_KEYS.history, '[]')); if (!Array.isArray(chatHistory)) chatHistory = []; } catch (e) { chatHistory = []; } chatHistory.forEach(m => { if (m.sender == 'user' && m.read === undefined) { m.read = true; } if (!m.mid) { m.mid = _nextMsgId(); } }); chatHistory.forEach(m => { if (m.quote && m.quote.msgIndex !== undefined && !m.quote.quoteMid) { const target = chatHistory[m.quote.msgIndex]; if (target && target.mid) { m.quote.quoteMid = target.mid; } } }); pageBg = get(STORAGE_KEYS.pageBg, '#FCEFF0'); msgAreaBg = get(STORAGE_KEYS.msgAreaBg, '#FEF7F8'); userBubbleHex = get(STORAGE_KEYS.userBubbleHex, '#FDE1E5'); userBubbleOpacity = parseFloat(get(STORAGE_KEYS.userBubbleOpacity, '1')); loverBubbleHex = get(STORAGE_KEYS.loverBubbleHex, '#E2F3FF'); loverBubbleOpacity = parseFloat(get(STORAGE_KEYS.loverBubbleOpacity, '1')); userBubbleFontHex = get(STORAGE_KEYS.userBubbleFont, '#4a3f44'); loverBubbleFontHex = get(STORAGE_KEYS.loverBubbleFont, '#3f454a'); if (isNaN(userBubbleOpacity) || userBubbleOpacity < 0.1) userBubbleOpacity = 1; if (isNaN(loverBubbleOpacity) || loverBubbleOpacity < 0.1) loverBubbleOpacity = 1; bgImage = get(STORAGE_KEYS.bgImage, null) || null; patUserContent = get(STORAGE_KEYS.patUserContent, '{user}拍了拍{lover}'); patLoverContent = get(STORAGE_KEYS.patLoverContent, '{lover}拍了拍{user}'); letterPaperBgUser = get(STORAGE_KEYS.letterPaperBgUser, '#ffffff'); letterPaperBgLover = get(STORAGE_KEYS.letterPaperBgLover, '#ffffff'); letterPaperBorderUser = get(STORAGE_KEYS.letterPaperBorderUser, '#d8c8b8'); letterPaperBorderLover = get(STORAGE_KEYS.letterPaperBorderLover, '#c8d0e0'); /* 加载回复策略设置 */ replyDelayMin = parseInt(get(STORAGE_KEYS.replyDelayMin, '10')) || 10; replyDelayMax = parseInt(get(STORAGE_KEYS.replyDelayMax, '60')) || 60; activeReplyInterval = parseInt(get(STORAGE_KEYS.activeReplyInterval, '60')) || 60; keepAliveEnabled = get(STORAGE_KEYS.keepAliveEnabled, 'false') === 'true'; /* 加载气泡自定义CSS */ const savedCss = get(STORAGE_KEYS.bubbleCustomCss, ''); if (savedCss) { let styleEl = document.getElementById('bubbleCustomStyle'); if (!styleEl) { styleEl = document.createElement('style'); styleEl.id = 'bubbleCustomStyle'; document.head.appendChild(styleEl); } styleEl.textContent = savedCss; const ta = document.getElementById('bubbleCustomCss'); if (ta) ta.value = savedCss; } loadStickers();  loadStickerUsage(); loadTideData(); loadPatBanks(); loadStatusData(); loadLetterData();  loadImportantDays(); loadDarkMode();  }

function saveWordbank() { localStorage.setItem(STORAGE_KEYS.wordbankGroups, JSON.stringify(wordBankGroups)); localStorage.setItem(STORAGE_KEYS.wordbank, JSON.stringify(wordBank)); }

function saveAllSettings() { try { localStorage.setItem(STORAGE_KEYS.wordbankGroups, JSON.stringify(wordBankGroups)); localStorage.setItem(STORAGE_KEYS.wordbank, JSON.stringify(wordBank)); localStorage.setItem(STORAGE_KEYS.loverNickname, loverNickname); localStorage.setItem(STORAGE_KEYS.loverAvatar, loverAvatar); localStorage.setItem(STORAGE_KEYS.userNickname, userNickname); localStorage.setItem(STORAGE_KEYS.userAvatar, userAvatar); localStorage.setItem(STORAGE_KEYS.pageBg, pageBg); localStorage.setItem(STORAGE_KEYS.msgAreaBg, msgAreaBg); localStorage.setItem(STORAGE_KEYS.userBubbleHex, userBubbleHex); localStorage.setItem(STORAGE_KEYS.userBubbleOpacity, userBubbleOpacity.toString()); localStorage.setItem(STORAGE_KEYS.loverBubbleHex, loverBubbleHex); localStorage.setItem(STORAGE_KEYS.loverBubbleOpacity, loverBubbleOpacity.toString()); localStorage.setItem(STORAGE_KEYS.userBubbleFont, userBubbleFontHex); localStorage.setItem(STORAGE_KEYS.loverBubbleFont, loverBubbleFontHex); localStorage.setItem(STORAGE_KEYS.letterPaperBgUser, letterPaperBgUser); localStorage.setItem(STORAGE_KEYS.letterPaperBgLover, letterPaperBgLover); localStorage.setItem(STORAGE_KEYS.letterPaperBorderUser, letterPaperBorderUser); localStorage.setItem(STORAGE_KEYS.letterPaperBorderLover, letterPaperBorderLover); localStorage.setItem(STORAGE_KEYS.history, JSON.stringify(chatHistory)); if (bgImage) localStorage.setItem(STORAGE_KEYS.bgImage, bgImage); else localStorage.removeItem(STORAGE_KEYS.bgImage); localStorage.setItem(STORAGE_KEYS.patUserContent, patUserContent); localStorage.setItem(STORAGE_KEYS.patLoverContent, patLoverContent); saveStickers();  saveTideData(); savePatBanks(); saveStatusData(); saveLetterData();  saveImportantDays(); saveDarkMode();  } catch (e) { if (e && (e.name === 'QuotaExceededError' || e.code === 22)) { toast('存储空间不足，请清理部分数据'); } console.error('saveAllSettings error:', e); } }

function saveHistory() { try { localStorage.setItem(STORAGE_KEYS.history, JSON.stringify(chatHistory)); } catch (e) { console.error('saveHistory error:', e); } }

function saveLastActive() { localStorage.setItem(STORAGE_KEYS.lastActive, Date.now().toString()); }

function createBackup() { settingsBackup = { wordBank: [...wordBank], loverNickname, loverAvatar, userNickname, userAvatar, pageBg, msgAreaBg, userBubbleHex, userBubbleOpacity, loverBubbleHex, loverBubbleOpacity, bgImage, patUserContent, patLoverContent, patUserBank: [...patUserBank], patLoverBank: [...patLoverBank], statusBank: [...statusBank], currentStatus, importantDays: [...importantDays], importantDaysBgIndex, darkMode, letterPaperBgUser, letterPaperBgLover, letterPaperBorderUser, letterPaperBorderLover }; settingsDirty = false; }

function restoreBackup() { if (!settingsBackup) return; ({ wordBank, loverNickname, loverAvatar, userNickname, userAvatar, pageBg, msgAreaBg, userBubbleHex, userBubbleOpacity, loverBubbleHex, loverBubbleOpacity, bgImage, patUserContent, patLoverContent, patUserBank, patLoverBank, statusBank, currentStatus, importantDays, importantDaysBgIndex, darkMode, letterPaperBgUser, letterPaperBgLover, letterPaperBorderUser, letterPaperBorderLover } = settingsBackup); wordBank = [...settingsBackup.wordBank]; patUserBank = [...settingsBackup.patUserBank]; patLoverBank = [...settingsBackup.patLoverBank]; statusBank = [...settingsBackup.statusBank]; importantDays = [...settingsBackup.importantDays]; if (darkMode) { document.body.classList.add('dark-mode'); } else { document.body.classList.remove('dark-mode'); } updateDarkModeIcon(); applyAllColors(); applyUI(); refreshAvatars(); updateStatusUI(); if (importantDays.length > 0) imdSelectedId = importantDays[0].id; else imdSelectedId = null; }

function dirty() { settingsDirty = true; }

function applyUI() { headerAvatarImg.src = loverAvatar; headerNickname.textContent = loverNickname; document.title = '顾时夜的絮语'; loverAvatarPreviewImg.src = loverAvatar; userAvatarPreviewImg.src = userAvatar; loverNicknameInput.value = loverNickname; userNicknameInput.value = userNickname; updateWordbankUI(); applyAllColors(); updateStatusUI(); }

function applyColorUI() { colorPageBg.value = pageBg; colorMsgAreaBg.value = msgAreaBg; colorUserBubble.value = userBubbleHex; colorLoverBubble.value = loverBubbleHex; rangeUserOpacity.value = userBubbleOpacity; rangeLoverOpacity.value = loverBubbleOpacity; swatchPageBg.style.background = pageBg; swatchMsgAreaBg.style.background = msgAreaBg; swatchUserBubble.style.background = userBubbleHex; swatchLoverBubble.style.background = loverBubbleHex; labelUserOpacity.textContent = userBubbleOpacity.toFixed(2); labelLoverOpacity.textContent = loverBubbleOpacity.toFixed(2); if (colorUserFont) { colorUserFont.value = userBubbleFontHex; swatchUserFont.style.background = userBubbleFontHex; } if (colorLoverFont) { colorLoverFont.value = loverBubbleFontHex; swatchLoverFont.style.background = loverBubbleFontHex; } if (bgPreview) bgPreview.style.backgroundImage = bgImage ? `url(${bgImage})` : 'none'; if (colorLetterBgUser) { colorLetterBgUser.value = letterPaperBgUser;
        swatchLetterBgUser.style.background = letterPaperBgUser; } if (colorLetterBgLover) { colorLetterBgLover.value = letterPaperBgLover;
        swatchLetterBgLover.style.background = letterPaperBgLover; } if (colorLetterBorderUser) { colorLetterBorderUser.value = letterPaperBorderUser;
        swatchLetterBorderUser.style.background = letterPaperBorderUser; } if (colorLetterBorderLover) { colorLetterBorderLover.value = letterPaperBorderLover;
        swatchLetterBorderLover.style.background = letterPaperBorderLover; } }

function refreshAvatars() { messagesArea.querySelectorAll('.msg-row.lover .msg-avatar-mini img').forEach(i => { i.src = loverAvatar; i.onerror = () => i.src = DEFAULT_AVATAR_LOVER; }); messagesArea.querySelectorAll('.msg-row.user .msg-avatar-mini img').forEach(i => { i.src = userAvatar; i.onerror = () => i.src = DEFAULT_AVATAR_USER; }); if (typingIndicatorEl) { const ti = typingIndicatorEl.querySelector('.msg-avatar-mini img'); if (ti) { ti.src = loverAvatar; ti.onerror = () => ti.src = DEFAULT_AVATAR_LOVER; } } }

// escapeHtml：从原代码末尾迁移至此，供其它文件共享
function escapeHtml(str) {
    if (!str) return '';
    return str.replace(/[&<>]/g, function(m) {
        if (m === '&') return '&amp;';
        if (m === '<') return '&lt;';
        if (m === '>') return '&gt;';
        return m;
    });
}

// downloadFile：从原代码中迁移至此，供导出功能共享
function downloadFile(blob, filename) {
    try {
        if (window.navigator && window.navigator.msSaveOrOpenBlob) {
            window.navigator.msSaveOrOpenBlob(blob, filename);
            return;
        }
        var url = URL.createObjectURL(blob);
        var a = document.createElement('a');
        a.style.display = 'none';
        a.href = url;
        a.download = filename;
        document.body.appendChild(a);
        a.click();
        setTimeout(function() {
            document.body.removeChild(a);
            URL.revokeObjectURL(url);
        }, 200);
    } catch(e) {
        console.error('Download failed:', e);
        toast('下载失败，请重试');
    }
}

// DEFAULT_CALL_CONFIG / CALL_FAIL_PATTERNS：从「一一」功能模块迁移至此，供 call.js 及设置/导出共享
const DEFAULT_CALL_CONFIG = {
    contactName: '一一',
    // 背景：type=color|image；color 模式用 bgColor；image 模式用 bgImage
    bgType: 'color',
    bgColor: '#1a1c20',
    bgImage: '',
    // 图片背景模式：线条区叠加的半透明底色与边框（确保线条清晰）
    canvasOverlay: 'rgba(45, 47, 53, 0.62)',
    canvasBorder: 'rgba(255,255,255,0.08)',
    // 线条 / 图案颜色
    lineColor: '#f9c8d0',
    successColor: '#f4a8b5',
    failColor: '#a9b8c2',
    // 概率
    successRate: 50,
    // 动画时长（秒）
    lineDuration: 3.0,
    patternDuration: 4.0,
    // 文案
    successText: '夫人，我在，有什么事情想分享吗？',
    failText: '抱歉宝宝，现在有点忙，晚点就来陪你',
    // 倒计时
    countdownSeconds: 3
};
const CALL_FAIL_PATTERNS = ['half_diamond', 'half_circle', 'half_square', 'half_triangle', 'half_star', 'half_hexagon'];

// 存储容量工具：估算 localStorage 中 pc_* 键的占用，并提供安全的 setItem 封装
function getStorageUsage() {
    let used = 0;
    try {
        for (let i = 0; i < localStorage.length; i++) {
            const k = localStorage.key(i);
            if (k && k.indexOf('pc_') === 0) {
                const v = localStorage.getItem(k) || '';
                used += (k.length + v.length) * 2; // UTF-16 约为 2 字节/字符
            }
        }
    } catch (e) {}
    const total = 5 * 1024 * 1024;
    const percent = total > 0 ? Math.min(100, Math.max(0, (used / total) * 100)) : 0;
    return { used: used, total: total, percent: percent };
}

function safeSetItem(key, value) {
    try {
        localStorage.setItem(key, value);
        return true;
    } catch (e) {
        if (e && (e.name === 'QuotaExceededError' || e.code === 22)) {
            toast('存储空间不足，请清理部分数据');
        }
        console.error('safeSetItem error:', e);
        return false;
    }
}
