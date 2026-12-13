# John Titor: The Time Traveler — 完整开发计划

> 汇总日期：2026-12-12
> 仓库：https://github.com/pujoey/John-Titor
> 开发分支：`restart/phase-0-engine`（master 保持 2016 原版不动，head = 2e3a240）
> 分支进度：92a19a9（角色说明）→ 6567c4d / 3b0200a（新角色素材）→ 693080b（Phase 0 引擎）→ d016167（存档码）

---

## 一、现在的游戏机制逻辑（Phase 0 引擎，当前实际运行的规则）

### 核心循环
1. 点击电脑图标：**+1 研究点（RP）**。第一次点击启动被动速率（Amelia 的协助，+0.17/秒）。
2. 被动收入：主循环每帧按速率累积 RP。速率以 **RP/秒** 诚实标示（2015 原版是每 100ms 加一次、数值 ×10 换算，成本与相对平衡不变）。
3. 花 RP 买**设施**（换背景 + 大幅加速率）或研究**科技**（小幅加速率 + 剧情/解说弹窗）。
4. 买下时间机器 → 触发唯一结局（时间旅行结局）。

### 设施（买一次，买后图标消失，背景切换）
| 设施 | 成本 (RP) | 速率加成 (/秒) | 背景 |
|---|---|---|---|
| 电脑 computer | 0（点击启动） | +0.17 | bg03a4（家） |
| 实验室 lab | 30 | +10 | lab3 |
| CERN | 100 | +300 | cern |
| 时间机器 timeMachine | 1,000 | +2,000 | timemachine（触发结局） |

显示规则：RP ≥ 成本时图标出现；购买前先验钱（修掉了原版「钱不够也扣钱加成」的 bug）。

### 科技（7 个，图标在 RP ≥ 成本一半时以半透明预告出现，满额可买）
| 科技 | 成本 | 速率加成 | 路线 Track | 买后剧情 |
|---|---|---|---|---|
| Information Networks | 5 | +0.05 | Time Travel | 场景 afterTech1（John 公布零件清单） |
| Advanced Subatomic Theory | 20 | +0.12 | Time Travel | — |
| Social Psych | 40 | +0.12 | Hoax | 场景 afterHoaxTech（Amelia 解释两条路线） |
| Applied Physics | 50 | +0.12 | Time Travel | — |
| Intellectual Integrity | 50 | +0.12 | Hoax | — |
| Secrets of the Human Brain | 60 | +0.12 | Hoax | — |
| Ethical Calculus | 70 | +0.12 | Hoax | — |

购买科技会弹出解说卡：科技图标 + 名言引文（Alpha Centauri 风格）+ 对应语音旁白片段。

### 剧情系统
- 剧情 = 按名字索引的**场景**（`intro`、`afterTech1`、`afterHoaxTech`、`endingTimeTravel`），每场是一串 `{角色, 台词}`，点对话框推进。
- 说话者显示其头像：会动的版本（.mp4）+ 静图（.webp）作海报图；John 说话时垫播他的「声音」——GW150914 双黑洞合并的真实引力波声波（LIGO/GWOSC，CC BY 4.0）循环。
- 角色只有 3 个：You（主角，用 Joey 的 headshots 生成）、Amelia（妹妹，用阿朵头像生成）、John Titor（兜帽剪影，脸是两个相撞的黑洞 — 对应其设定中的双微型奇点）。

### 存档系统
- **自动存档**：浏览器 localStorage（键 `johnTitorPhase0SaveV1`），每 5 秒 + 关页面时存；内容 = RP、速率、已购设施、已研科技、已看剧情、当前背景、时间戳。
- **离线收益**：重开游戏按速率补发离线期间的 RP，上限 8 小时，对话框会告知补发数量。
- **存档码**：左下角 Save code 把整个状态生成一串 `JT1-` 开头的代码；任何设备/浏览器用 Enter code 粘回即可原样续玩（已做往返验证；非法代码会被拒绝，外来 ID 会被过滤）。
- **Reset save**：一键清档重开。

### 声音现状
- 大部分游玩时间**静音**（原版如此，非 bug）。
- 有声音的时刻：科技解说卡的语音旁白；John 说话时的黑洞声波。
- 标题的 `openingMenu.wav` 自动播放在 Phase 0 已移除（现代浏览器会拦截无互动自动播放）。
- 仓库里另有从未被代码引用过的素材：`fac*.mp3`（疑似设施语音）、`peace.mp3`。

### 已知设计缺陷（分析确认，未修，见待办）
- 科技不是科技树：无前置、无分支，Track 只是文字标签，两条线从不冲突。
- **Hoax 线没有结局**（只有时间旅行结局）。
- 科技经济上无意义：+0.05~0.12/秒 vs 设施 +10/+300/+2000。
- 设施一次性：对话写「升级」但买完图标消失，无重复购买/涨价机制。
- 节奏断崖：速率 0.17 → 10 → 300 → 2000，整局几分钟结束。
- 背景只用 4 张，仓库里 21 张 bg 系列闲置（见待办 8）。

---

## 二、开发计划（Phase 0–4）

### Phase 0 — 引擎重建
- [x] 状态收进单一 state 对象；剧情改数据驱动场景（弃用魔法数字 gameCounter / initScript）
- [x] 单一 delta 主循环，移除 3 个轮询 setInterval 与重复绑定的点击事件
- [x] 速率改为诚实 RP/秒标示
- [x] localStorage 存档 + 离线收益（8 小时上限）+ Reset
- [x] 存档码（跨设备搬家）
- [x] 移除 jQuery 2.1.4 与失效的 Universal Analytics
- [x] 修设施购买 bug（扣钱/加成移出判断外）与角色加载 bug（charReady）
- [x] 新角色素材接入对话框头像层（静图 + 会动版 + John 黑洞声）
- [] **真机试玩验收（未做 — 待办 2）**

### Phase 1 — 真正的科技树与路线之争
- 科技加前置条件（requires）：如 Information Networks → Advanced Subatomic Theory → Applied Physics → 引力扭曲分支；Hoax 线 Social Psych → Intellectual Integrity / Secrets of the Human Brain → Ethical Calculus → 揭穿。
- 两条线**互相抬价/冲突**：研究一条线会让另一条线变贵（John 变 evasive / 证据变难找）；一条线研究满 3 个后**锁定结局路线**，由 Amelia 在剧情中明确警告。
- 每个科技给**独特效果**，不再是清一色 +速率：如 Information Networks = 点击加成 + 解锁论坛事件；Advanced Subatomic Theory = 设施速率 ×2；Social Psych = 显示路线成本/ NPC 提示；Ethical Calculus = 解锁第三种「拒绝两条路」结局选项。
- **补 Hoax 结局**：揭穿 Titor、他从论坛消失、世界线回归正常的结局卡，与时间旅行结局对应。

### Phase 2 — 经济系统
- 设施可重复购买/升级，成本 ×1.15^已拥有（经典放置游戏曲线），图标不再消失。
- 整体再平衡：第一轮目标时长 **30–45 分钟**；科技速率达到同层设施收入的 20–40%，再加其独特效果。
- 研究改为**耗时进行 + 可花 RP 加速**，制造放置游戏的决策张力。

### Phase 3 — 随机事件与重开（2015 README 冰盒的剩余部分）
- 随机世界线事件（每几分钟）：如「Divergence +0.0001%」，选择弹窗（花 RP 调查 / 忽略），影响速率与剧情旗标，并喂给结局判定。
- Divergence（世界线变动率）作为第二个可见资源：Time Travel 行为提高它，Hoax 行为降低它，结局变体由其最终值决定。
- 声望系统 New Worldline：重置换「世界线钥匙」永久强化某条路线，让两条线都值得重玩。

### Phase 4 — 现代化收尾
- 保持静态 GitHub Pages 部署（2015 年的发行方式），无构建步骤或按需引入。
- 移动端触控优先：图标、对话框在手机尺寸实测。

---

## 三、待办清单（2026-12-12 晚与 Joey 讨论后定序）

| 优先级 | 事项 | 说明 |
|---|---|---|
| 1 | 透明角色素材确认 + 替换进游戏 | 六个素材已做好并验证（RGBA WebP 静图 + VP9-alpha WebM 动画，本地 `assets/transparent/`）。注意：John 动画的黑洞脸与静图略有出入（黑盘更锐利、多一个小暗球，可能重做）；Amelia 静图左侧发丝有轻微绿边；Safari 不支持 VP9-alpha WebM，需后备方案（HEVC-alpha.mov 或肖像框样式）。等 Joey 看图确认后替换并推送 |
| 2 | Phase 0 真机试玩验收 | 在真实浏览器完整玩一遍：画面、（透明）头像、存档、存档码 — 地基验收，后续改动都建在它上面 |
| 3 | Phase 1 科技树 | 前置条件、两线竞争与选边锁定、每个科技独特效果 — 先讨论设计再动手 |
| 4 | 补 Hoax 结局 | 依赖科技树路线设计，与 3 一起定 |
| 5 | 购买图标显眼化 | 买科技/设施的图标挤在右上角、又小又没标签 — 功能性问题：改成带名字+价格、买得起时高亮的购买区 |
| 6 | 科技解锁弹窗重设计 | 第一次买到科技的弹窗（语音旁白 + 解说引言）排版重做：图文排版、引言呈现、语音播放体验 |
| 7 | UI 整体美化 | 视觉小说的对话框与整体 UI 提升 — 等玩法与 5、6 定案后统一风格，避免返工 |
| 8 | 背景图扩充 | 游戏只用了 4 张背景；仓库有 21 张 bg01/bg02/bg03 系列从未引用 — 先盘点内容、按剧情/路线启用；缺的场景（卧室、论坛/Slack 画面、Hoax 结局）再新生成 |
| 9 | 背景音乐 | 现版大部分时间静音 — 加一条低音量氛围 BGM 循环，John 说话时自动压低；可启用闲置的 fac*.mp3 / peace.mp3；风格随 UI 一起定 |

---

## 四、素材清单（当前）
- 角色（已推送）：`images/characters/` — you / amelia / john-titor 的静图.webp + 会动版.mp4；`voices/john-titor-blackhole-voice.mp3` + GW150914 原始 wav。
- 角色透明版（本地待确认）：`assets/transparent/` 六个文件 + 洋红底预览图；绿幕中间产物在 `assets/greenscreen/`。
- 背景：仓库共 25 张，使用中 4 张（bg03a4、lab3、cern、timemachine），闲置 21 张（bg01*、bg02*、bg03* 系列）。
- 语音：科技旁白 7 段（angels、univ、tech3、tech4、tech37、tech44、tech48）；闲置 fac*.mp3 多段、peace.mp3、openingMenu.wav（标题，自动播放已移除）。

*本文件由 2026-12-12 的代码分析、Phase 0 实现与当晚和 Joey 的讨论汇总而成；细节版分析见 RESTART_PLAN.md。*
