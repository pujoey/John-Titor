# John Titor: The Time Traveler — 完整开发计划

> 汇总日期：2026-12-12
> 仓库：https://github.com/pujoey/John-Titor
> 开发分支：`restart/phase-0-engine`（master 保持 2016 原版不动，head = 2e3a240）
> 分支进度：92a19a9（角色说明）→ 6567c4d / 3b0200a（新角色素材）→ 693080b（Phase 0 引擎）→ d016167（存档码）

---

## 一、现在的游戏机制逻辑（Phase 0 引擎，当前实际运行的规则）

### 核心循环
> 注：资源名称已定案改为 **Tokens（算力 token）**（见定案 9），代码与文案尚未改，下文仍以 RP 记述现行版本。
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
- [x] **真机试玩验收 — 已完成（2026-12-12 晚，待办 2 结案）**：真 Chromium（Patchright）驱动完整流程全过 — 开机标题、intro 对话真点击推进 16 句、点电脑 +1×5 且被动 +0.17/秒如实累积、商店图标渲染、买 lab 设施（扣款、速率 0.17→10.17、背景切换）、买 tech1、重复购买与买不起的拒绝、存档码 UI 生成 JT1- 码（287 字符）并回滚验证（抹掉进度 → 导入 → 恢复到生成码那一刻的快照）、reload 后存档持久化（设施/科技/余额都在）。**零 console error、零 page error、零 404**。截图与报告在 `playtest-shots/`（01–07 + report.json），脚本 `playtest.py`。试玩站点是本地合并树（master 全部图片 + Phase 0 代码/新素材），等同分支内容；注：Patchright 的 evaluate 在隔离世界看不到页面全局，脚本用注入 probe 驱动 Game API — 这是工具特性，不是游戏 bug。

### Phase 1 — 真正的科技树与双结局（2026-12-12 grill 定案，见下方定案记录）
- 科技加前置条件（requires）：如 Information Networks → Advanced Subatomic Theory → Applied Physics → 引力扭曲分支；Hoax 线 Social Psych → Intellectual Integrity / Secrets of the Human Brain → Ethical Calculus → 揭穿。
- 两条线**可以一直双轨推进，不硬锁**：不关掉另一条线、不做路线锁定；取舍的重量只用**剧情警告**表达（Amelia 提醒玩家正在两边下注、John 的态度随之变化），不靠惩罚机制。
- 每条线各加一个**顶点科技**，作为通往各自结局的明确门票（名称与效果已定，见定案 14）：Time Travel 线 = **C204 Gravity Distortion Unit（C204 重力扭曲单元）**，效果 = 解锁时光机的建造；Hoax 线 = **The Smoking Gun（决定性证据）**，效果 = 把一路上收集到的帖子与矛盾点拼成完整证据链，在游戏里**秀给玩家看**（证据链展示界面），并解锁当面拆穿 John 的对峙场景。
- 每个科技给**独特效果**，不再是清一色 +速率：如 Information Networks = 点击加成 + 解锁论坛事件；Advanced Subatomic Theory = 设施速率 ×2；Social Psych = 显示路线成本 / NPC 提示。
- **时间旅行结局**（已有骨架）：玩家亲手把时光机造出来，触发结局。
- **补 Hoax 结局**（新定）：玩家集齐证据后**当面拆穿 John** → 风波平息，生活回到原来安稳的日常轨道 → Amelia 以一句带感悟的旁白点题（这场 hoax 背后有一课），作为全线收尾。
- **不设坏结局**：玩家永远能走到某个结局；选择不同只影响结局内容与细节，代价最多是多花研究点数，不会卡死。

### Phase 2 — 经济系统
- 设施可重复购买/升级，成本 ×1.15^已拥有（经典放置游戏曲线），图标不再消失。
- **双节奏模式（2026-12-12 定案）**：测试/开发模式保持短平快，方便开发时快速验证全流程；正式版再平衡到一局 **30–45 分钟**。两套节奏共用同一套机制，只差数值配置。
- 正式版平衡目标：科技速率达到同层设施收入的 20–40%，再加其独特效果。
- 研究改为**耗时进行 + 可花 RP 加速**，制造放置游戏的决策张力。

### Phase 3 — 随机事件与重开（2015 README 冰盒的剩余部分）
- 随机世界线事件（每几分钟）：如「Divergence +0.0001%」，选择弹窗（花 RP 调查 / 忽略），影响速率与剧情旗标，并喂给结局判定。
- Divergence（世界线变动率）作为第二个可见资源：Time Travel 行为提高它，Hoax 行为降低它，结局变体由其最终值决定。
- 声望系统 New Worldline：重置换「世界线钥匙」永久强化某条路线，让两条线都值得重玩。

### Phase 4 — 现代化收尾
- 保持静态 GitHub Pages 部署（2015 年的发行方式），无构建步骤或按需引入。
- 移动端触控优先：图标、对话框在手机尺寸实测。

---

## 二之二、Grill 定案记录（2026-12-12 晚，Joey 逐项确认）

> **工作方式（Joey 2026-12-12 晚指示）**：设计讨论阶段不要每定一项就 commit / push 到 GitHub；先在本地文档累积，全部 gameplay 讨论完、做完总结后，再一次性推送。

9. **货币改名：Research Points → Tokens（算力 token）**（Joey 提出）：把核心资源从「研究点」改成 AI 时代的 **token** — 点击 = 用算力（显卡/GPU）生成 token；设施 = 更大的算力来源；研究科技与购买 = 消耗 token 当钱花。整个游戏的包装从「做研究攒点数」变成「用算力产 token、再拿 token 做研究」，贴合现代 AI 观念。实现时同步改：HUD 标示、设施/科技成本与说明文字、剧情台词里的 Research Point 字样。数值机制不变（仍是同一条速率/成本曲线）。
10. **对话与文案全面 AI 化**（Joey 补充）：台词与说明里用现代 AI 产业的语言 — token generation、AI factory、算力经济；token 的花法带一点 Bitcoin 式「挖出来、当钱花」的味道。设施介绍同步改写：小设施 = 小规模产 token，大设施 = 像 data center 一样大量产 token。
11. **家用设备升级线**（Joey 提出）：设施线加入一条「在家升级」的成长线 — 普通 laptop → 换 gaming 显卡 → workstation → 在家 self-hosted server → 顶点 AI server（GB300 NVL72 级别）。玩家能随时看到自己当前设备的 spec，升级 = 花 token 买更强的算力、产更多 token。这条线与原有 lab / CERN / time machine 设施如何并存或替换，待设计细化。
12. **剧情 обогащение：open model vs closed model 之争**（Joey 提出）：把当下 AI 圈的开放模型 vs 闭源模型辩论写进 storyline / 对话，让角色为路线与做法争论，呼应 token 经济与两条科技线。
13. **Hoax 线加入真实世界素材**（Joey 提出）：把现实中网络上关于 John Titor 的真实讨论带进游戏 — 当年的论坛 post、social media 内容截图作为游戏 asset，在玩家走 Hoax 线时呈现；并收录知名人物/分析者对 Titor 的不同立场（相信他是时间旅人 vs 认为是 hoax），支撑两个方向的论证。需要先做 research：谁说过什么、原话与出处，再决定收录哪些。**收录清单已定（Joey 2026-12-12 晚拍板：照推荐的证据链主线）** — 证据链核心组（编号见 research/titor-real-world-sources.md）：怀疑方 **S7** 预言全灭清单、**S8** 5110 口误 + 5100 秘密再检视、**S5** 加来道雄「迷你黑洞没有弯曲时间的力量」、**S3** Razimus 88 个小号分析、**S6** Matheny「文学实验」说法；相信方反衬 **B5** Dubke 证实 5100 隐藏功能（但本人不信 Titor）、**B3** Pamela 与秘密歌曲；John 的反击用他自己的 **P9** 多重世界线 / 2.5% 偏差。这 8 条就是 The Smoking Gun 证据链展示界面的内容顺序。Haber 指控（S2）**不进**核心组；将来若要用，必须连 S10 本人否认一起呈现、只写「调查者指控」。
14. **顶点科技定名（Joey，2026-12-12 晚确认）**：Time Travel 线顶点 = **C204 Gravity Distortion Unit（C204 重力扭曲单元）** — C204 是 John 原帖中时光机的型号，双微型奇点驱动；效果：解锁时光机建造（通往时间旅行结局的门票）。Hoax 线顶点 = **The Smoking Gun（决定性证据）**；效果：把玩家一路上收集的论坛帖子、截图与矛盾点拼成一条完整证据链，并在游戏界面里**展示给玩家看**（证据链界面，与待办 6 的科技解锁弹窗一起设计），随后解锁当面拆穿 John 的对峙场景。

1. **范围**：先集中 Phase 1（科技树 + 双结局）这一条主线；UI、音乐、背景等主线定了再另开一轮。
2. **节奏**：双模式 — 测试模式短平快（开发验证用），正式版一局 30–45 分钟。
3. **双线规则**：Time Travel 与 Hoax 两条线可以一直双轨推进，**不锁定、不关闭**另一条；选择的分量只通过剧情警告表达。
4. **顶点科技**：每条线各加一个顶点科技，作为通往各自结局的门票（名称/效果 2026-12-12 晚已定，见定案 14）。
5. **坏结局**：不设。玩家永远能走到某个结局，差别只在内容与细节。
6. **平台**：先以桌面浏览器为主；手机能玩即可，不专门适配（Phase 4 再补）。
7. **Hoax 结局内容**：当面拆穿 John → 生活回到安稳的日常轨道 → Amelia 一句带感悟的旁白点出这场 hoax 背后的教训。
8. **时间旅行结局内容**：玩家亲手建成时光机触发（现有骨架保留）。

---

## 三、待办清单（2026-12-12 晚与 Joey 讨论后定序）

| 优先级 | 事项 | 说明 |
|---|---|---|
| 1 | ✅ 透明角色素材已替换进游戏（2026-12-12 晚 Joey 看图后拍板「直接用」） | 六个素材已接入本地代码：静图换成 RGBA WebP、动画换成 VP9-alpha WebM（旧 .mp4 已删），肖像层去掉边框改 contain 底部对齐；Safari 不支持 VP9-alpha 时自动退回静图（已写进 showPortrait 的 canPlayType 检查）。语法 + stub 测试通过。**尚未 push**（按 Joey 的规则最后统一推；二进制文件届时走网页上传）。John 动画黑洞与静图的出入、Amelia 发丝绿边 — Joey 已接受现状 |
| 2 | Phase 0 真机试玩验收 | 在真实浏览器完整玩一遍：画面、（透明）头像、存档、存档码 — 地基验收，后续改动都建在它上面 |
| 3 | Phase 1 科技树 | 前置条件、双线可并行（只用剧情警告、不硬锁）、每线一个顶点科技、每个科技独特效果 — 设计已 grill 定案；顶点科技名称/效果也已定案（C204 重力扭曲单元 / The Smoking Gun，见定案 14） |
| 4 | 补 Hoax 结局 | 已定方向：当面拆穿 John → 生活回归安稳日常 → Amelia 感悟旁白收尾；与 3 一起实现 |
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

---

## 五、设计草稿（2026-12-12，待 Joey 过目）

> 本节是草稿，不是定案。设施改版与家用升级线落实定案 10、11；辩论节拍落实定案 12。数值沿用现行曲线（测试模式），正式版 30–45 分钟节奏下再整体放大。

### 5.1 设施改版：AI 产业化命名（成本/速率不变）

| 原设施 | 新名 | 一句介绍（token 语言） | 成本 | 速率 |
|---|---|---|---|---|
| computer | **Everyday Laptop** | 你日常用的笔电，核显慢慢生成 token — 一边写作业一边攒。（= 家用升级线第 1 级） | 0（点击启动） | +0.17/秒 |
| lab | **Data Center（数据中心）** | **原 lab 设施直接改名（Joey 2026-12-12 晚纠正定案：不要 Lab 了，lab 就是 Data Center，图标/素材沿用 lab 的换名即可，不另设一层）**。你自己的数据中心：整柜 **GB300 NVL72** 液冷机架装在这里（18× 计算托盘、72× B300、36× Grace）— GB300 不进家门，进数据中心。设施层级：家用线之上、CERN 之下。 | 待正式版平衡定（原 lab 槽位 30 / +10 是旧假设，新内容物是 GB300 机柜，数值重定） | 待定（B 曲线，介于 Lv4 与 CERN 之间） |
| CERN | **AI Factory (CERN)** | 不是普通算力设施：现实中的 CERN 是粒子对撞研究机构（环形轨道加速器）。剧情定位（Joey 2026-12-12 晚定案）：CERN 是**比 Data Center 更高一级**的设施 — 在这里做的是微型奇点 / 迷你黑洞（micro singularity）的对撞研究，正是 Titor 设定里时光机双微型奇点的来源，所以它是通往 C204 / 时光机的关键一步，不只是一个更大的 token 工厂。 | 100 | +300/秒（旧尺；新尺待平衡） |
| timeMachine | **The Time Machine** | 双微型奇点装置本体。驱动它所需的算力阵列本身就是一座工厂，溢出的算力仍在产 token — 但你买它不是为了 token。 | 1,000 | +2,000/秒（触发结局） |

改版原则：小设施 = 个人算力、涓涓细流；越往上越是工业规模（家用线 → Data Center → CERN）。时间机器保留原名（剧情核心），只把介绍 AI 化。**设施总名单（最终）：家用升级线 4 级 + Data Center（原 lab 改名）+ CERN + Time Machine — 没有 Lab 这一层。**

### 5.2 家用升级线（新增，4 级）+ 设施 Data Center / CERN

玩家在家里一路升级自己的设备，每一级都能在购买区看到当前设备的 spec（呼应待办 5 的购买区改版：名字 + spec + 价格 + 产出，一眼看懂）。每级是「换机」：买下即替换上一级，**速率只算当前这台机器的**（2026-12-12 Joey 定案 — 不叠加，符合真实换机逻辑；设施 Data Center / CERN 的速率则照旧叠加）。

每一级在购买区都显示成一个 **spec 框 / BOM 清单**（CPU / GPU / Memory / Storage 逐项列出），不是一句模糊描述 — 这是 Joey 2026-12-12 的明确要求：前几级不能 arbitrary，要像真的在看一台机器的配置单。GPU 型号用真实型号：第 2 级 2× RTX 5090（Joey 定案雙卡）、第 3 级 4× RTX PRO 6000 Workstation（Joey 2026-12-12 改定，取代先前的 1× RTX PRO 5000；更早的「不要 RTX PRO 4000」已被這次改定覆蓋）。

**UI 呈现定案（Joey，2026-12-12 晚）**：这些详细 spec 不是只写在计划文档里 — 玩家在游戏界面里升级电脑时就要能直接看到。升级面板必须同时显示：① 你当前这台机器的完整 spec 框；② 下一级的完整 spec 框（每个零件带数量，如 2× 32 GB、4× 3.84 TB，并标出和当前机器的差异）；③ 下一级的价格（tokens）和升级后的产出（当前 → 升级后）；④ 买得起才亮起的升级按钮。这条并入待办 5（购买区改版）一起做，spec 框就是购买区的核心内容，不是装饰。

| 级 | 设备 | Spec 框（BOM 清单，显示在购买区） | 成本 (Tokens) | 速率 |
|---|---|---|---|---|
| 1 | **AI Laptop** | CPU: **1×** Intel Core Ultra 9 285H (16 核) · GPU: **1× NVIDIA GeForce RTX 5080 Laptop 16 GB GDDR7** · NPU: **1×** Intel AI Boost 13 TOPS · Memory: **2× 32 GB** LPDDR5X = 64 GB · Storage: **1× 2 TB** NVMe SSD · Battery/PSU: 1× 240 W — 2026 年正經的 AI 筆電（Joey 2026-12-12 定案，取代原 Everyday Laptop / Iris Xe 核顯版）：主角本來就是玩本地模型的人，起家設備不再是破筆電；真實吞吐 ~150 tok/s（單流 7B 級），是原核顯版（~8 tok/s）的 16–20 倍 | 0（初始） | +0.17/秒 |
| 2 | **Gaming Rig** | CPU: **1×** AMD Ryzen 7 9800X3D (8C/16T) · GPU: **2× NVIDIA GeForce RTX 5090 32 GB GDDR7 = 64 GB**（Joey 2026-12-12 定案改雙卡 — AI 玩家的 rig 本來就插兩張：64 GB 顯存合起來正好塞得下 70B 量化模型，這是這一級的故事點）· Memory: **2× 32 GB** DDR5-6000 = 64 GB · Storage: **1× 2 TB** PCIe Gen5 NVMe SSD · PSU: **1×** 1600 W（雙 5090 滿載 ~1,150 W，1000 W 不夠 — spec 框已同步修正）· Cooling: **1×** 360 mm 一体水冷 — 本地跑得动正经的 open model 了 | 8 | +1/秒 |
| 3 | **W775 Workstation** | **真机型（Joey 2026-12-13 改定）：GIGABYTE W775-V10-L01** 桌边 AI 超算 · CPU: **1×** NVIDIA Grace 72 核（GB300 Grace Blackwell Ultra Desktop Superchip）· GPU: **1×** NVIDIA Blackwell Ultra · **252 GB HBM3e**（7.1 TB/s）· Memory: **496 GB LPDDR5X** + 252 GB HBM3e = **748 GB** 一致性内存 · Storage: **2×** M.2 Gen6 x4 + **2×** M.2 Gen5 x4 · Network: **2× 400 Gb/s** QSFP（ConnectX-8）+ 10 GbE · PSU: **1× 1600 W** Platinum，闭环液冷 — 真实性能 **20 PFLOPS FP4** 峰值（官网口径）；舞台视频/poster 已换成真机照片生成的旋转视频（金色竖栅前面板就是辨识特征）。先前 Threadripper PRO 9975WX + 4× RTX PRO 6000 WE 的虚构配置已被本条覆盖 | 25 | +4/秒 |
| 4 | **G894 Home Server** | **真机型（Joey 2026-12-13 改定）：GIGABYTE G894-ZD3-AAX7** 8U HGX B300 风冷服务器 · CPU: **2×** AMD EPYC 9555（9005 系列）· GPU: **8× NVIDIA B300 SXM（HGX）** · **288 GB HBM3e/颗 = 2,304 GB** · Memory: **24× 32 GB** DDR5 ECC RDIMM = 768 GB（24 槽全满）· Storage: **4× 3.84 TB** U.2 Gen5 NVMe（8 盘位）+ **2×** M.2 · Network: ConnectX-8 板载 · **8× 800 Gb/s OSFP**，NVLink GPU 互连 **1.8 TB/s** · PSU: **12× 3000 W** Titanium 冗余 — 舞台视频/poster 已换成真机照片生成的旋转视频。（同日早上曾短暂提议 XL44-SX2-AAS1，Joey 随即作罢，最终定 G894。）先前 8× RTX PRO 6000 SE 的虚构配置已被本条覆盖；真实吞吐锚点随 GPU 更换待正式版平衡时重定 | 60 | +25/秒 |
**结构修正（Joey，2026-12-12 晚定案，含当晚后续纠正）**：GB300 NVL72 **不放在家里** — 家用线到第 4 级 Home Server 为止。**Data Center 不是家用线的第 5 级，而是原 lab 设施直接改名**（Joey 纠正：不要 Lab 这一层，lab 改成 Data Center 就好，图标/素材沿用 lab 的换名）：玩家走出家门、租下/建起自己的数据中心，**GB300 NVL72 机柜装在 Data Center 里面**。GB300 spec 框（18× 计算托盘 + 9× switch 托盘、72× B300 288 GB HBM3e、36× Grace、NVLink 5 ~130 TB/s、液冷 + 1× in-rack CDU）就是 Data Center 设施的内容物；其成本/速率待正式版平衡时定（真实吞吐单柜 MLPerf 实测 1,136,100 tok/s）。Data Center 与 CERN 的关系已定：**CERN 在 Data Center 之上** — Data Center 是玩家自己的工业算力（GB300 机柜），CERN 则是研究微型奇点/迷你黑洞的对撞设施，是造时光机的前置关键，层级最高。

曲线位置：第 2–3 级填上现行 0.17 → 10 之间的大坑（解决「节奏断崖」的一部分）；第 4 级插在 lab（+10）与 CERN（+300）之间；第 5 级 Data Center 是玩家自己的工业级算力 — 不用再借任何机构的机时。

#### 5.2.1 Token 产出怎么算（2026-12-12 Joey 追问后补）

**先说实话**：上表原速率（0.17 / 1 / 4 / 25 / 280）不是从 spec 算出来的 — 它是沿用原游戏设施曲线（0.17 → lab 10 → CERN 300 → time machine 2000）再人工插值填的，所以 Joey 觉得 arbitrary 是对的。

**提议公式（待 Joey 拍板）**：产出只看 GPU 总显存，因为能跑多大的模型先被显存卡住：
`tokens/秒 = 全机 GPU 显存合计 (GB) ÷ 32`，基准锚点 = 1× RTX 5090 (32 GB) = 1.00/秒；核显例外：共享内存按 1/3 效率折算。

| 级 | 显存计算 | 公式产出 | 原草案 | 差异 |
|---|---|---|---|---|
| 1 Laptop | 16 GB 共享 × 1/3 = 5.3 GB | **0.17/秒** | 0.17 | 不变（正好吻合） |
| 2 Gaming Rig | 1× 32 GB = 32 GB | **1.00/秒** | 1 | 不变（锚点） |
| 3 Workstation | 1× 72 GB = 72 GB | **2.25/秒** | 4 | ↓ 需改 |
| 4 Home Server | 8× 96 GB = 768 GB | **24.00/秒** | 25 | ≈ 不变 |
| 5 GB300 NVL72 | 72× 288 GB = 20,736 GB | **648.00/秒** | 280 | ↑ 需改（且会超过 CERN 的 300 — CERN 是机构设施，其 300 同样是旧曲线数字，若采用本公式，机构线也要用同一把尺重算） |

（显存公式已被下方的真实吞吐重算取代，仅留作对照。）

**真实吞吐重算 — 已完成（2026-12-12 晚，提案，未进代码）**：按 Joey 定案用公开 benchmark 的真实 token 吞吐做锚 — 统一口径 = MLPerf Inference Llama 2 70B Offline（Lv4/Lv5 为同口径实测），统一缩放 **÷2,000**。新提案速率：Lv1 **0.004**（Iris Xe 实测 ~8 tok/s，单流口径）/ Lv2 **0.68**（RTX 5090 实测 1,361，27B 批量口径）/ Lv3 **0.97**（RTX PRO 5000 ≈1,930，**估算** — 由 PRO 6000 每卡 MLPerf 按 AI TOPS 比例推导）/ Lv4 **15.0**（8× PRO 6000 SE MLPerf 实测 29,908）/ Lv5 **568**（GB300 NVL72 MLPerf 实测 1,136,100；DeepSeek-R1 口径则为 337）。机构线同尺（配置为**假设**，Joey 可改）：Lab 假设 4× PRO 6000 SE → **7.5**；CERN 假设 10× GB300 机柜 → **5,680**（机构速率照旧叠加在家用当前机器之上）。主要警告：Lv1 的 0.004 让纯挂机开局要 33 分钟（点击开局不受影响；离线收益规则需另定），Lv4→Lv5 仅 12 秒偏快 — 都留给正式版再平衡。完整来源、推导、对照表与开放问题见 **research/token-throughput-recalc.md**。（注：本段是 A 尺提案的历史记录，其中 Lv1/Lv2/Lv3 的 spec 与 Lab 假设均已被当晚后续定案覆盖 — Lv1 改 AI Laptop、Lv2 改双 5090、Lv3 改 4× PRO 6000、Lab 改名 Data Center 且内容物改为 GB300 机柜；现行口径以 5.2 的算力总表为准。）

**速率曲线定案（Joey，2026-12-12 晚）：选 B — 对数压缩版，不用 A 严格线性（÷2,000）。** 玩法速率用按真实吞吐拟合的对数曲线：各级强弱与对数比例仍来自真实数据，但把现实五个数量级的鸿沟压进可玩范围。理由：A 版 Lv1 只有 0.004，纯挂机开局要 ~33 分钟，玩家会以为游戏坏了；且 Lv3 相对 Lv2 的真实优势（约 1.4×）体感太弱。呈现方式：**spec 框照常印真实吞吐**（给懂行玩家看），钱包/产出数字用 B 曲线。B 的逐级最终数字在正式版平衡时定，届时 CERN 与时光机必须用同一把尺一起重想（A 尺下 CERN 5,680 会把成本 1,000、产出 2,000 的时光机吞掉 — 这个警告对 B 同样成立，只是程度较轻）。本定案只记本地文档，未进代码、未 push（按本项目工作规则，讨论期决定先攒本地，最后总结时一次推）。

**全线算力总表（2026-12-12 晚，含 Joey 当晚的 Lv1/Lv2/Lv3 改定）**：

| 级 | 设备 | GPU 配置 | 总显存 | 真实吞吐 (tok/s) | 游戏产出（B 曲线草案） | 成本 |
|---|---|---|---|---|---|---|
| Lv1 | AI Laptop | 1× RTX 5080 Laptop 16 GB | 16 GB | ~150（单流 7B 级实测口径） | +0.17/秒 | 0（初始） |
| Lv2 | Gaming Rig | 2× RTX 5090 32 GB | 64 GB | ~2,600（估算：单卡批量实测 1,361 × 2 线性外推） | +1/秒 | 8 |
| Lv3 | W775 Workstation（2026-12-13 改真机型，见 5.1） | 1× Blackwell Ultra · 252 GB HBM3e | 748 GB 一致性内存 | 20 PFLOPS FP4 峰值（官网口径，非 tok/s 口径） | +4/秒 | 25 |
| Lv4 | G894 Home Server（2026-12-13 改真机型，见 5.1） | 8× B300 SXM | 2,304 GB HBM3e | 待正式版重定（原 29,908 是已替换掉的 RTX PRO 配置实测） | +25/秒 | 60 |
| 设施 | Data Center（叠加，原 lab 改名） | 1× GB300 NVL72 机柜（72× B300） | 20,736 GB HBM3e | **1,136,100（MLPerf 实测）** | 待正式版平衡定（介于 Lv4 与 CERN 之间） | 待定 |
| 设施 | CERN（叠加，假设配置） | 10× GB300 NVL72 机柜 | — | 11,361,000（实测 × 10 柜） | +300/秒 | 100 |

口径提醒：Lv1 是单流口径、Lv2 起是批量 serving 口径，跨级倍数只能当量级参考；B 曲线最终数字在正式版平衡时以本表真实吞吐重拟合。

**家用线与设施的共存方式（2026-12-12 Joey 定案：并存）**：家用线负责前期成长（卧室 → 车库），Data Center 和 CERN 是后期「走出家门」的设施级台阶，时间机器仍是终局。玩家路线自然是：家里攒 token → 升级设备 → 建自己的 Data Center（GB300 NVL72）→ CERN 奇点研究 → 造时间机器。「自己的算力一路长大 vs 机构的对撞设施」形成对照，喂给 5.3 的辩论。设施层级已定：家里（4 级）→ Data Center（自己的 GB300，原 lab 改名）→ CERN（奇点研究，最高级，通往时光机）。

### 5.3 Open model vs Closed model 辩论 — 对话节拍草案

立场（按角色性格）：**John = closed / 管制**（军人出身、保密文化：技术必须受控，信息按 need-to-know 分发）；**Amelia = open**（研究者本能：成果要公开、要能被检验才可信）；**You = 夹在中间**（既需要 John 的知识，又靠 Amelia 的方法验证他）。这场辩论同时是两条科技线的剧情警告载体（定案 3）：不锁路线，只用对话让玩家感到两边都在拉他。

| # | 挂载点 | 谁 | 节拍要点 |
|---|---|---|---|
| 1 | intro | Amelia | 种子：Amelia 习惯把自己的研究笔记和数据全贴上论坛 — 「看不懂的东西，先公开让大家一起看。」 |
| 2 | intro | John | 反种子：John 第一次明确拒绝公开零件清单细节 — 在他的年代，模型与技术是国家管制的，说得越少越安全。 |
| 3 | afterTech1（购 Information Networks 后） | Amelia vs John | 信息网络本身就是开放的产物：没有公开交换，就没有网络，也没人能验证 John 的任何一句话。John 反问：开放的通道同样是假消息的通道。 |
| 4 | afterTech1 | You | 中间人的第一次为难：你发现自己同时在用 Amelia 的开放方法，查 John 保密的东西 — 两边都不好得罪。 |
| 5 | 新场景 `debateEscalates`（建议购 Advanced Subatomic Theory 后） | John | John 升级论点：2036 年的教训是失控的技术先于失控的战争 — closed 不是怕，是负责。语气第一次露出真实经历感（不只是说教）。 |
| 6 | afterHoaxTech（购 Social Psych 后） | Amelia | Hoax 线的题眼：骗局最怕的就是公开检验；一个经不起 open review 的故事，本身就说明了问题。这句话同时是对玩家的温和警告（定案 3 的剧情警告）。 |
| 7 | afterHoaxTech | John → Amelia | 反转一刀：John 指出 — 正因为他什么都不肯公开，你们永远证实不了他，也证伪不了他；保密既是他的护甲，也是他最大的嫌疑。Amelia 沉默一拍。 |
| 8 | 新场景 `theOpenChoice`（任一顶点科技购入后、结局前） | You | 收束：最后的设计/模型成果要不要公开，由你按下按钮 — 只影响结局文案的细节（公开版 vs 保密版台词），不改变走不走得到结局（定案 5：不设坏结局）。 |

样例台词（3 条，其余按上表要点写）：

- 节拍 2 — John：`"In 2036, a model like that is a state secret. You don't publish the keys to a weapon and call it science. Need-to-know. That's how people stay alive."`
- 节拍 3 — Amelia：`"Everything we used to check his story — the forums, the archives, the math — somebody published it for free. Open is the only reason we can test him at all."` / John：`"And open is how a thousand fakes learned to sound exactly like me."`
- 节拍 6 — Amelia：`"Here's the thing about a hoax: it can't survive being looked at. If his story only works in the dark, that tells you what it is."`

### 5.4 待 Joey 拍板的问题（本节遗留）
1. ✅ 家用线与 lab/CERN 共存 — **定案（2026-12-12）：并存**，家用线管前期、机构设施管后期。
2. ✅ 家用线速率计算 — **定案（2026-12-12）：只算当前设备的速率**（换机逻辑，不叠加）。
3. ✅ 第 5 级的名字 — **定案（2026-12-12）：直接用真名 GB300 NVL72**（Joey 本行，懂行玩家有代入感）。
4. 辩论节拍 8 的公开/保密选择 — 只改结局文案细节（本草案），还是要影响一点数值（如公开换取速率、保密换取 token）？
5. ✅ Lv1 改 AI Laptop — **定案（Joey，2026-12-12）：照提案換**。spec = Core Ultra 9 285H + **RTX 5080 Laptop 16 GB GDDR7** + NPU 13 TOPS + 2× 32 GB LPDDR5X = 64 GB + 2 TB NVMe；真實吞吐 ~150 tok/s（單流 7B 級實測口徑），是原 Iris Xe 筆電（~8 tok/s）的 16–20 倍。影響：A 尺下 Lv1 會變 0.075/秒（掛機 33 分鐘 → 不到 2 分鐘），但已選 B 曲線，實際影響主要是 spec 框真實數字與劇情合理性（主角本來就有一台正經 AI 筆電）；A 的其他問題（Lv3/Lv2 差距、CERN 吞時光機）不因此解決，B 定案不變。家用線表格 Lv1 列已同步更新。
6. ✅ Lv2 Gaming Rig 改雙卡 — **定案（Joey，2026-12-12）：2× RTX 5090 = 64 GB**，PSU 同步改 1600 W；真實吞吐估算 ~2,600 tok/s（單卡批量實測 1,361 × 2 的線性外推，未實測整機，B 曲線最終數字重擬合時一併處理）。
7. ✅ Lv3 Workstation 改 4× PRO 6000 — **定案（Joey，2026-12-12）：4× RTX PRO 6000 Blackwell Workstation Edition 96 GB = 384 GB**，取代 1× RTX PRO 5000；記憶體同步升 8× 32 GB = 256 GB ECC RDIMM，PSU 改 2× 2000 W 冗餘。真實吞吐估算 ~15,000 tok/s（PRO 6000 每卡 MLPerf ~3,738 × 4）— 正好是 Lv4（8× PRO 6000 SE 實測 29,908）的一半，階梯乾淨；與 Lv2（~2,600 估算）的真實差距約 5.7×，B 曲線重擬合時一併處理。5.2.1 里 Lv3 的 PRO 5000 估算（1,930）已被本定案覆蓋。
8. ✅ Lab 取消、直接改名 Data Center — **定案（Joey，2026-12-12 晚纠正）**：没有 Lab 这一层 — 原 lab 设施（含图标/素材）直接改名 **Data Center**，GB300 NVL72 机柜就是它的内容物；Data Center 不是家用线第 5 级，家用线到 Lv4 Home Server 封顶。设施最终名单：家用线 4 级 + Data Center + CERN + Time Machine。先前文档里「Lv5 Data Center」「Lab 假设 4× PRO 6000」等写法均已被本条覆盖，5.1 / 5.2 / 算力总表已同步改好。

---

## UI 改版 v1 — 已实装（2026-12-12 晚，Joey 试玩后点名 + mockup 核准后施工）

Joey 在 GitHub Pages 实际试玩后点名三处：① 人物图与对话框设计差；② 存档菜单占太多空间；③ 右上图标看不清。先做静态 mockup（mockup-main.png / mockup-save.png，用真素材），Joey 核准后实装：

- **对话框**：全宽底部深色渐变面板 + 角色名牌（John 紫 / Amelia 青 / You 蓝，颜色按角色）；对白文字去掉 "Name: " 前缀（名牌取代）；右下 CLICK TO CONTINUE ▼ 提示（避开商店栏位置）。
- **人物**：固定高度站在对话框后方，下缘渐隐 + 投影，不再是浮贴剪影。
- **商店栏（右上）**：常驻面板，FACILITIES + RESEARCH 两区，每项有图标、名称、副标（产出/轨道）、价格；状态三档 — OWNED/DONE（淡绿）、买得起（金边高亮）、买不起（变暗）。旧行为"买不起就藏起来"废除，改为常驻可见。对白区不再被"New Facility Available"类系统消息抢占。
- **存档菜单**：三个按钮收进左上 HUD 的 ⚙ 齿轮弹出菜单；Tokens 改为 DOM 药丸 HUD（canvas 不再画字）；存档码面板改为居中弹窗（overlay 统一 modal 样式，标题卡/科技卡/结局卡共用）。
- 设施显示名同步 AI 化：computer → **AI Laptop**、lab → **Data Center**、timeMachine → **Time Machine**（id 不变，旧存档兼容）。
- 验收：playtest.py 全流程复跑通过（齿轮菜单开合、存档码往返、购买/守卫、reload 持久化），零 console/page error。待办 5（购买区改版）与待办 7（UI 美化）第一轮结案；spec 框（§5.2 UI 定案）仍并入 Phase 1 设施线施工时做。

### UI round 2 (2026-12-12, evening — implemented & pushed)
- Fonts: Orbitron (display) + Rajdhani (UI). Title card redesigned; shows only on a fresh game.
- Shop: progressive reveal — items appear when affordable/owned, with a gold pulse; RESEARCH header waits for its first tech.
- Dialog: HOLO panel after Joey's reference photo (TV sci-fi UI) — translucent glass, glowing cut-corner edge, diamond marker, slatted side rail, scanlines. Per-speaker tint: John purple / Amelia teal / You blue. Panel hides when there's nothing to say. (Bubble design C was built first, then superseded by the holo the same evening.)
- Tech card: horizontal layout (icon tile + RESEARCHED stamp, track/rate badges, capped lore, cost footer) — can no longer overlap the dialog.
- Ending card: art header, ending eyebrow, run stats (tokens / research / facilities / run time via state.runStartedAt), Keep playing / New game buttons.
- BUG FIX (Joey's report): univ.mp3 + tech3.mp3 (and preventively all 7 tech voices) re-encoded — the 2015 rips carried encoding glitches Chrome rejects with MEDIA_ERR_DECODE (error 3) before playing a frame; ffmpeg tolerated them. Verified in-browser: all tech voices now reach 'playing'.

### UI round 3 (2026-12-12, late — implemented & pushed)
- BGM hooked up: openingMenu.wav (~48s) loops from the title click (browser gesture rule); pauses for the ending card's own play, resumes on Keep playing.
- HUD fixed-width pill (308px, rate pinned right) — the gear button no longer shifts as the token count changes.
- Overlay mode hygiene: every card shower goes through setOverlayMode() — the left panel's homeMode once leaked into the tech card and dragged it left.
- AI Laptop shop item: was stuck with makeShopItem's dimmed "cant" class forever (its refresh never set a state class) and its hover description was written once at build. Now it carries the live "can" treatment and name/rate/tooltip all track the home level.
- SPECS view, final form (supersedes both the centered card and the compact left panel): CENTER STAGE — a generated rotating-laptop video (images/laptop-rotating.mp4, 10s turntable, poster images/laptop-stage.webp) plays in the middle of the screen, and the spec sheet floats in front of it as a BLUE holographic window (Joey's reference photo): two-column CURRENT | NEXT spec tables, diff rows marked ▸, upgrade button in the window. Videos pause whenever the overlay closes or changes mode.
- Alpha swap (Joey approved after review): the stage laptop is now a transparent VP9 WebM (green-screen re-render keyed locally; the video's own faint holo panes mostly dissolve in the key — accepted, the HTML spec window is the real hologram). Safari falls back to the dark-studio MP4, same pattern as the cast animations. Note: ffprobe/PIL report yuv420p and opaque frames for WebM alpha — verify transparency IN A BROWSER (magenta test), not via ffmpeg frame dumps.
- Ghost-text final form (Joey, late evening): the blue holo window is GONE. The rotating laptop now lives on the main screen at half size (370px) and IS the token clicker (clicking the shop icon is no longer the way — the laptop click spawns a floating +1). SPECS toggles a boxless ghost-text spec sheet on the left (~55% opacity, full on hover, CSS transition); the specs overlay is click-through except the text itself, so the laptop stays clickable while specs are open.
- Specs FINAL (Joey, 2026-12-12 late): the ghost specs are PERMANENT on the left, current level only (no NEXT section). The shop item's SPECS pill is replaced by an UPGRADE pill (shows next level's cost, dims when unaffordable, MAX at Lv4) that buys the next home level directly. The overlay spec view is retired.

### Title background + per-tier stage videos (2026-12-13, Joey)
- **Title screen** uses its own backdrop now: two colliding black holes (`images/background/title-blackholes.webp`, AI-generated), shown via `#titleBg` only while the title card is up (`body.titleUp`); the room returns on begin. Joey approved the art from a composite mockup before wiring.
- **Every tier has its own rotating transparent video** on the center stage, same pipeline as the laptop (green-screen generation → key → mirrored seamless loop, 20 s): Gaming Rig (`rig-rotating-alpha.webm` — dual-GPU glass tower), Workstation (`workstation-rotating-alpha.webm`), Home Server (`server-rotating-alpha.webm`), GB300 NVL72 (`gb300-rotating-alpha.webm` — rack with cooling manifolds). Posters are keyed PNGs per tier. **Real-product stage assets (Joey, 2026-12-13):** Lv3 = GIGABYTE W775-V10-L01, Lv4 = GIGABYTE G894-ZD3-AAX7, Data Center = the real GIGAPOD GB300 NVL72 DLC rack — all built from Gigabyte product photos Joey supplied, same green-screen pipeline. Two production notes: (1) the video model kept inventing a turntable platter on v1 takes — prompts must say "no turntable/stand/floor, floats in place, small rotation, back never shown"; (2) the GB300 rack is too detailed for the video model to hold in motion (two takes both redrew it into a generic rack), so its stage video is a slow cinematic zoom on the keyed real photo instead of a rotation, and the stage narrows to 215px for the tall rack (`syncStageVideo()` sets it for the `gb300` key only). The stage always shows the best owned tier: home level video, and the GB300 rack once the Data Center is bought (`syncStageVideo()` / `currentStageKey()` in script.js; regression probe `stage_video_swaps`).

### Localization (2026-12-13, Joey)
- **Language buttons live on the TITLE card** (Joey moved them off the gear menu, 2026-12-13): English / 繁體中文 pills under the begin prompt; clicking one re-renders the whole game — title included (約翰·提托 / 時光旅人) — without dismissing the card. Traditional Chinese only for now, per Joey. In the zh-TW version Amelia is named **阿朵** (Joey, 2026-12-13). The zh-TW text writes **"token" in English** rather than 代幣 or 詞元 (Joey, 2026-12-13: neither Chinese term is familiar to players in the AI-generation sense — after checking Gigabyte's own GAIFA page, which uses 詞元產出, he still chose plain "token"). The choice persists in localStorage `jtLang`, separate from the game save.
- Text lives in **text files**: `lang/en.json` + `lang/zh-TW.json` (136 keys each, identical key sets) — UI, shop, specs, save/load, ending card, and ALL story dialogue (`dlg.<scene>.<index>`). `js/i18n.js` holds the engine with English embedded as fallback; adding a language later = one more JSON file + a SUPPORTED entry + a menu button (a zh-CN draft exists locally, not shipped). Tech-card lore quotes (Alpha Centauri) stay in English as quoted source material.

---

## Phase 1 科技树 — 提案（2026-12-13，阿朵拟，待 Joey 拍板）

结构：共享根 → 双轨并行（不锁定，Joey 定案）→ 各一个 apex。现有 7 个科技全部保留原位，只加前置关系与新节点。

**共享根**
- Information Networks（5，既有）— 两轨共同起点

**Time Travel 轨（蓝）**
- Advanced Subatomic Theory（20，既有）← Info Networks
- Applied Physics（50，既有）← Subatomic Theory
- C204 四大组件（新，全部 ← Applied Physics；名称出自 2015 原作 John 自己的对白清单 afterTech1）：
  - Magnetic Housing Units（90）— **需先拥有 CERN 设施**（全树唯一设施门槛）
  - Electron Injection Manifold（90）
  - Cooling & X-Ray Venting（110）
  - Gravity Sensors (VGL)（110）
- ★ **C204 Gravity Distortion Unit**（200，APEX）← 四组件齐 → 解锁建造 Time Machine（结局）

**Hoax 轨（橙）** — 每个节点附带解锁证据卡（research/evidence-cards.md 的 8 张）
- Social Psych（40，既有）← Info Networks → 证据：Sockpuppet Analysis (S3)
- Intellectual Integrity（50，既有）← Social Psych → 证据：Failed Predictions (S7)、The "5110" Slip (S8)
- Secrets of the Human Brain（60，既有）← Social Psych → 证据：Kaku's Verdict (S5)
- Ethical Calculus（70，既有）← Intellectual Integrity + Human Brain → 证据："Literary Experiment" Claim (S6)
- ★ **The Smoking Gun**（150，APEX）← Ethical Calculus + 核心证据集齐 → 解锁面对面对质（结局）；对质中 John 的反驳 = Worldline Divergence (P9)，信徒牌 Dubke (B5) / Pamela (B3) 作为他的辩护在对质场景中出现

注：成本全为占位数字，留给正式版平衡 pass；TT 轨总成本 ≈ 675，Hoax 轨 ≈ 375（不含共享根）。提案图已在 2026-12-13 的对话里给 Joey 看过（widget mockup）。

---

## AI Agent Swarm — 提案（2026-12-14，Joey 提出，待拍板，未实装未 push）

Joey 原话方向：Information Networks 应改得更 AI 相关；花 token 建立 AI agent swarm，每次点击 = 往 swarm 里加一个 agent。视觉参照 Cookie Clicker：agent 像 cursor 一样环绕中央的机器（AI Laptop 等 stage 机器仍是点击目标，swarm 在它周围成圈生长）。可点击 mockup 已于 2026-12-14 在对话中给 Joey 试（widget "Agent swarm mockup"），等他对观感的反馈。

提案映射（阿朵拟，待 Joey 确认）：
- Click = deploy 一个新 agent 进 swarm；机器 = swarm 的 hosting（Laptop 跑几个、G894 跑上千、GB300 rack 跑一座城），token 由 swarm 的工作产生，取代旧的 "you googling" 点击文案。
- Amelia 的 +rate = 她自己的 agents 加入 swarm（字面化她帮忙做研究）；John vs Amelia 的 open/closed 辩论随之变成 "open the swarm or seal it"，beat-8 的 publish/seal 选择也跟着改。
- 共享根科技改名候选：**Multi-Agent Systems**（阿朵首选，贴合科技树学术命名风）/ Agent Swarm / Swarm Intelligence。
- 视觉：最多两圈 sprite（~44 个），超出用 overflow chip 计数（"+N more in the swarm"），真实 agent 数另有 counter 显示；点击时 "+1 agent" pop-in + 轻微 bob。变体想法（待定）：升级后 agent 换色/换阶级，Amelia 的 agents 用金色天线点区分（本体已是 teal）。

待 Joey 拍板：
1. Swarm 何时开始 — 从第一次点击就有，还是先 solo、第一个科技才创建 swarm？（2026-12-14 已问，未答）
2. 根科技改名选哪个？
3. 机制含义（平衡关键，未问）：每个 agent 是否永久加产出率（点击变复利型 idle 生成器，需重做平衡），还是 agent 数只是视觉 + 统计、产出仍由机器/设施速率决定？Joey 的 "spending tokens to create swarm" 也可能指科技花费创建、点击免费加 agent — 需确认点击本身是否花 token。

---

## Agent Swarm 重构 — 定案（2026-12-14，Joey）

- **点击 = 部署 AI agent**：从**第一次点击**就开始（Joey 定案，不等第一个科技）。agent swarm 围绕中央机器（Cookie Clicker 式光环布局，Joey 提供了 CC 截图参考）。
- **根科技改名**：Information Networks 改为 AI 方向（候选：Multi-Agent Systems / Agent Swarm / Swarm Intelligence — 待 Joey 选定）。
- **Token 显示学 Cookie Clicker**：画面中央上方大字显示总量，词单位缩写（2.621 million tokens 式，3 位小数），下方一行 per second: xxx。取代现行左上角 pill HUD 的大数字（gear 按钮位置待配合调整）。
- **Sprite 容量**：mockup v2 实测 — 聊天 mockup 尺寸下约 3–4 环、~90 个 sprite 就满；正式版舞台更大，可容更多。超量后只显示计数 chip（+N more），不继续堆 sprite。环数/间距按舞台尺寸动态算（每环容量 = 圆周 / 28px）。
- Mockup：v1（2026-12-14 widget）环绕+点击+1 agent；v2 加了 CC 式中央大数字、per second、容量测试按钮与 Early/Mid/Late 预设（Late 预设 = 2.621 trillion tokens / per second 850.868 million，对照 Joey 的 CC 截图）。
- 连带待改（实作时）：intro 对白的点击教学行（现为 "googling" 说法）、sys.googling 行、Amelia 的 +rate 改述为她的 agent 加入 swarm。
- **Mockup v3 已核准（2026-12-14，Joey: "this mock up is good"）**：数字块（总量 + per second）锚定在机器正上方、随 swarm 群集移动；agent 环绕机器；从第一次点击开始加 agent。实作范围（待 Joey 下令）：点击机制改述、中央大数字 HUD、agent ring 渲染、intro 点击教学对白重写。根科技改名仍未定（阿朵推荐 Multi-Agent Systems）。
- **已实作并上线（2026-12-14）**：swarm + 大数字 HUD 进正式版。state.agents = 累计点击（存档/存档码都带，旧存档从 0 起算）；stage 点击浮字改为 "+1 agent"；agent 环绕机器（贴合可见机身、最多 3 环、半径上限 262px，实测容量 ≈138 个 sprite，超出进 chip）；大数字置于机器正上方（总量 + per second + Agents in swarm 行），Cookie Clicker 词单位格式（2.622 trillion tokens）；左上 pill 同步改用缩写格式防溢出。Information Networks 正式改名 **Multi-Agent Systems**（繁中：多代理系統），intro 教学行 7/17/20 与 afterTech1 前三行已改写为 swarm 版本（EN + 繁中）。本地 Patchright 全套探针通过、零 console 错误；截图 playtest-shots/swarm-40-agents-v2.png、swarm-late-v2.png。
