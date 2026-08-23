# 择小智带教 Agent · 高保真前端实施 Spec v1

> **适用范围已更新（2026-08-22）**：本文件只作为前端表现和高保真颗粒度参考；功能、角色、路由、状态机与验收的唯一依据已切换为 `PRD_择小智教练_VibeCoding_v1.0.md`。其中“管理者第三端、固定五题、应用内身份切换”均不再实现。
>
> 与参考 Spec 的差异：参考产品是移动音乐 App，因此要求 iPhone 画框、底部 Tab、iframe 平铺；择小智已确定为**桌面 Web B 端工作台**，应使用多路由应用、桌面栅格和真实业务状态，不复制移动端形式。
>
> 唯一事实边界：这是本地可交互 Demo。人物、分数、进度、复审单、趋势均为 Mock 数据，严禁表述为真实生产环境、真实模型调用或真实业务运营数据。

---

## 1. 用户体验分析（UX Analysis）

### 1.1 产品任务

择小智不是“AI 问答工具”，而是面向赛事行业新人项目经理的带教工作台。它要让三类用户完成不同但闭环关联的任务：

| 角色 | 真实目标 | 最短关键路径 | 成功感知 |
|---|---|---|---|
| 学员 | 知道今天练什么、如何作答、哪里需要补 | 今日训练 → 作答 → 反馈 → 下一步 | 我知道自己错在什么、下一步练什么 |
| 教练 | 把精力集中在 AI 拿不准的少数问题上 | 复审队列 → 看题/答案/依据 → 修订 → 回流 | 我的一次修订会影响后续训练，而不是只改一题 |
| 管理者 | 识别带教能力和风险是否健康 | 看板 → 复审负荷 / 高频薄弱点 → 聚合风险 | 我知道应关注哪个能力缺口，不接触隐私原文 |

### 1.2 核心交互逻辑

```text
教练沉淀题目
  → 学员被安排训练任务
  → 学员提交判断与依据
  → 系统生成反馈
      ├─ 有把握：最终反馈 → 更新画像
      └─ 不确定：暂定反馈 → 进入教练复审
                           → 修订确认 → 反馈 / 画像 / 错因记录同步更新
```

### 1.3 UX 优先级

| 优先级 | 体验原则 | 页面体现 |
|---|---|---|
| P0 | 下一步极明确 | 学员首屏只有一个一级 CTA：开始训练 |
| P0 | 人机边界可信 | 学员看到“待教练复核”，教练能看到为什么被转入复审 |
| P0 | 反馈可行动 | 反馈必须包含做得好、需要修正、依据、下一步 |
| P0 | 状态不丢失 | 作答自动保存；提交失败保留原文；离开时二次选择 |
| P1 | 信息不越权 | 管理端只看聚合；教练只在被分配复审单看原文 |
| P1 | 高效处理 | 复审中心默认队列 + 详情并置，不频繁跳页 |

### 1.4 反模式（绝不允许）

- 不把 RAG、Agent、12 个库、Token 成本当用户常用功能入口。
- 不用“AI 正在思考”长动画、逐字输出或 CoT 原文制造假智能。
- 不用彩色 KPI 卡、大圆进度盘、红紫渐变和满屏阴影做视觉噱头。
- 不让教练在“学员带教”中直接浏览全部作答原文。
- 不让管理者通过看板跳转到个人隐私数据。

---

## 2. 产品界面规划（Information & Screen Plan）

### 2.1 产品形态

| 项目 | 决定 |
|---|---|
| 端 | Desktop-first Web App |
| 最佳展示画布 | 1440 × 960 px 浏览器窗口 |
| 最小完整支持 | 1024 px 宽度 |
| 小屏策略 | 学员训练可用；教练复审降级为“队列 → 全屏详情” |
| 入口 | `/` 默认进入学员 · 今日训练 |
| Demo 角色切换 | Topbar 右上角；只用于演示权限，不代表真实登录机制 |
| 路由方式 | React / Next 应用内路由状态；**不使用 iframe 平铺页面** |

### 2.2 页面总览

| ID | 页面 / 路由 | 角色 | 页面目的 | 优先级 |
|---|---|---|---|---|
| S01 | 今日训练 `/learner/today` | 学员 | 开始当天任务 | P0 |
| S02 | 作答工作区 `/learner/task/:id` | 学员 | 写出判断与依据 | P0 |
| S03 | 评分反馈 `/learner/feedback/:id` | 学员 | 理解反馈并进入下一步 | P0 |
| S04 | 成长档案 `/learner/profile` | 学员 | 查看薄弱点与训练轨迹 | P0 |
| S05 | 复审中心 `/coach/reviews` | 教练 | 修改并回流低置信结果 | P0 |
| S06 | 题库运营 `/coach/questions` | 教练 | 管理题目状态 | P1 |
| S07 | 学员带教 `/coach/learners` | 教练 | 识别需要关注的学员 | P1 |
| S08 | 带教看板 `/manager/overview` | 管理者 | 观察聚合风险 | P1 |

### 2.3 关键页面流转

```text
S01 → S02 → S03 → S01（下一题）
               ↓
              S04

S03（待复核） → S05 → 回流成功
                    ├→ S03（状态更新：教练已确认）
                    └→ S04（画像新增修订证据）
```

---

## 3. 高保真 UI 设计规范（Hi-fi UI System）

### 3.1 视觉合成方向

系统采用此前确认的融合方向：

```text
A 精密赛事评估台：应用结构、效率、信息优先级
  + B 赛事知识档案室：规则依据、教练批阅、阅读体验
  + C 高风险交付指挥舱：仅用于风险 / 复审 / 状态提醒
```

**记忆锚点：** 深墨色的工作外壳内，是一张能被教练审阅、能被学员读懂的纸白评估台。

### 3.2 画布与栅格

```text
1440px viewport
├─ Sidebar：240px 固定
└─ Content：1200px
   ├─ Topbar：72px 高
   └─ Page padding：32px
      └─ 12-column grid / gap 24px

学员 P0 页面：8 列主任务区 + 4 列辅助区
教练复审页面：3 列队列 + 6 列详情 + 3 列影响面板
```

| 断点 | 页面行为 |
|---|---|
| ≥ 1280 px | 完整桌面布局，三栏复审 |
| 1024–1279 px | 侧栏缩窄；复审影响面板下移至详情底部 |
| 768–1023 px | 学员端单列；复审变为横向队列 + 详情 |
| < 768 px | 只保证学员训练可操作；教练页面以队列和详情分段呈现 |

### 3.3 色彩令牌

```css
:root {
  --bg-app: #F7F8F8;         /* Web 页面背景 */
  --bg-surface: #FFFFFF;     /* 内容工作面 */
  --bg-subtle: #F4F4F4;      /* 低层级容器 / 表头 */
  --bg-hover: #E8E8E8;       /* hover */
  --sidebar: #161616;        /* 深墨色应用外壳 */

  --text-primary: #161616;
  --text-secondary: #525252;
  --text-muted: #6F6F6F;
  --border-subtle: #E0E0E0;
  --border-strong: #C6C6C6;

  --action-primary: #0F62FE;
  --action-hover: #0353E9;
  --status-success: #198038;
  --status-success-bg: #DEFBE6;
  --status-warning: #8A6300;
  --status-warning-bg: #FFF1C2;
  --status-danger: #DA1E28;
  --status-danger-bg: #FFF1F1;
}
```

颜色语义：

- 蓝色仅代表“主操作、当前选中、键盘焦点”。
- 黄色代表“待判断 / 待复核”，不能代表普通提醒。
- 绿色代表“已完成 / 已回流”。
- 红色只代表真实风险或不可逆操作，不能用作品牌主色。

### 3.4 字体、间距与形状

```css
--font-ui: "IBM Plex Sans", "PingFang SC", "Microsoft YaHei", sans-serif;
--font-mono: "IBM Plex Mono", "SFMono-Regular", Menlo, monospace;
--space-1: 4px; --space-2: 8px; --space-3: 12px;
--space-4: 16px; --space-5: 24px; --space-6: 32px;
--radius-control: 2px; --radius-panel: 6px; --radius-overlay: 8px;
```

| 元素 | 尺寸 / 字重 | 规则 |
|---|---|---|
| 页面标题 | 18px / 600 | Topbar 内，不能与页面区标题重复抢层级 |
| 页面主标题 | 24–31px / 400–500 | 每页最多一个 |
| 区块标题 | 16–20px / 500–600 | 用于题目、复审详情等 |
| 正文 | 14–15px / 400 | 行高 1.6–1.7 |
| 辅助说明 | 11–12px / 400 | 色彩使用 secondary / muted |
| 数据标签 | 10–12px / 400–600 | 使用 mono，禁止整段正文使用等宽字体 |
| 主按钮 | 40px 高；关键页 48px 高 | 直角或 2px 圆角 |
| 输入框 | 最低 40px；作答框 320px | 边框状态比阴影更重要 |
| 卡片/面板 | 0–6px 圆角，无默认阴影 | 用背景层级和 1px 边界区分 |

### 3.5 组件清单与精确状态

#### A. App Shell

```text
Sidebar / Topbar / Main

Sidebar 240px：深墨色；每一角色最多 3 个导航入口。
Topbar 72px：面包屑 + 页面名；右侧角色切换和账号按钮。
Main：最大宽度 1540px，居中，padding 32px。
```

状态：

- 导航默认：`#C6C6C6`；hover 背景 `rgba(255,255,255,.06)`。
- 导航选中：左侧 `2px #0F62FE`，背景 `rgba(15,98,254,.18)`。
- 移动端：只保留图标导航，不能隐藏当前选中态。

#### B. 主按钮 / 次按钮

| 类型 | 样式 | 行为 |
|---|---|---|
| Primary | `#0F62FE` 白字，40/48px 高 | 每页最多一个；hover `#0353E9` |
| Secondary / Ghost | 白底，1px 灰边 | 用于返回、查看档案、继续编辑 |
| Danger | 红色仅用于确认归档等不可逆操作 | 需二次确认 |
| Disabled | opacity 0.55 + `cursor:not-allowed` | 必须解释禁用原因或在附近给出提示 |

#### C. StatusTag

```text
默认：灰色（普通元信息）
蓝色：当前 / 选中
黄色：待复核 / 待质检 / 需巩固
绿色：已完成 / 已回流 / 运行中
红色：真实风险
```

Tag 不是装饰物：一张卡内不超过 3 个；状态文字不可省略。

#### D. Loading / Toast / Dialog

| 组件 | 出现场景 | 视觉与行为 |
|---|---|---|
| Skeleton | 首次读取数据、提交后生成反馈 | 仅内容区出现，0.8–1.2 秒；无“AI 思考链” |
| Toast Flag | 保存、回流、发布完成 | 右下角深色浮条；3.5 秒自动消失；可手动关闭 |
| Dialog | 回流、归档、离开未提交作答 | 黑色 48% 遮罩；焦点锁定在弹窗；明确操作影响 |
| Inline error | 空作答、提交失败、筛选无结果 | 就地显示，保留已输入内容，给明确重试动作 |

### 3.6 图标

- 使用 `lucide-react`，线宽 `1.8`，默认 16–18px。
- 图标只辅助动作或状态，不可单独承担信息含义。
- 禁止 emoji、假图片、装饰性大图标。

### 3.7 动效

```css
--motion-hover: 100ms ease-out;
--motion-enter: 180ms cubic-bezier(.2,.8,.2,1);
--motion-overlay: 220ms cubic-bezier(.2,.8,.2,1);
--motion-progress: 300ms cubic-bezier(.2,.8,.2,1);
```

- 只允许 `opacity` 和 `transform` 参与动效。
- 不使用背景流光、粒子、渐变动画表现 AI。
- `prefers-reduced-motion: reduce` 下全部动效置为 0ms。

---

## 4. 逐页高保真原型要求（Screen-by-Screen Brief）

## S01｜今日训练

**第一眼优先级：** 今天的题是什么 → 为什么是它 → 点击开始。

```text
左 8 列（Focus Panel）
1. 顶部：第 01 题 / 共 05 题 + “训练任务 · 自适应选题”
2. 主文：今日需要巩固 / 题目标题（31px）/ 情境摘要
3. 理由框：蓝色左边线，说明该题与哪个薄弱点关联
4. 底部：KP、难度、预计用时
5. 唯一一级 CTA：开始训练

右 4 列（Context）
1. 本周期进度：文字 1/5 + 横向进度条
2. 当前需巩固：3 条以内
3. 教练提示：深色短提示卡
```

交互：

- 点击 `开始训练` → S02。
- 点击 `查看档案` → S04。
- 若存在草稿，按钮改为 `继续训练`，回到上次输入内容。
- 若任务为空，显示“本周期训练已完成”，不能无中生有生成新题。

## S02｜作答工作区

**第一眼优先级：** 题目与情境 → 输入 → 提交；评分细则是辅助信息。

```text
左 8 列
1. 58px Task Toolbar：返回 / 第 01-05 题 / 自动保存状态
2. Question Block：题型、题目、情境
3. Reference Disclosure：默认关闭，展开后显示 1 段参考方向
4. Answer Textarea：最低 320px；字数与写作提示
5. Action Row：判分说明 + 提交作答

右 4 列
1. 本题考点：KP、难度
2. 评分说明：准确性 40 / 完整性 30 / 风险 20 / 表达 10
3. 当前进度：文字 + 进度条
```

交互状态：

| 用户动作 | 控件变化 | 页面数据变化 |
|---|---|---|
| 开始输入 | 保存点变黄，文字“正在自动保存” | 本地草稿更新 |
| 3 秒未输入 | 保存点变绿，文字“已自动保存 · 刚刚” | 无页面跳转 |
| 空答案提交 | 输入框下就地提示 | 焦点回输入框 |
| 正常提交 | 输入锁定、按钮变 Loading | 0.8–1.2 秒后进入 S03 |
| 提交失败 | 保留原文、可重试 | 不丢草稿 |
| 有草稿离开 | Dialog：保存并离开 / 留在本页 | 只有确认才路由切换 |

## S03｜评分反馈

**第一眼优先级：** 当前结果是最终还是暂定 → 得分与结论 → 具体要改什么。

```text
左 8 列
1. Feedback Status：教练已确认 / 已同步教练复核
2. Score Block：总分、100 分制、1 句结论
3. Score Card：四维分项，每项为文字 + 横线 + 分数
4. Two Columns：做得好的点 / 需要修正的点
5. 判分依据：默认关闭的展开区

右 4 列
1. 当前考点与掌握状态
2. 下一步建议
3. CTA：继续下一题
4. Secondary：查看成长档案
```

置信分支：

- **最终反馈**：绿色标签 `本题反馈已完成`。
- **待复核**：黄色标签 `已同步教练复核`；文字是“当前反馈供你先参考”，不展示模型置信度数字。
- **复核完成**：绿色标签 `教练已确认`；呈现修订后的分数和一句补充结论。

## S04｜成长档案

**第一眼优先级：** 当前总体方向 → 哪些 KP 要补 → 最近训练证据。

```text
顶部 Profile Hero
左：画像标题、行动性结论、解释文字
右：准备度数值、横向进度条、当前优先补强方向

下方 2 列
左：训练轨迹（最多 5 条）
右：薄弱点 TOP 3（KP + 原因 + 优先级）

底部：教练修订记录；没有时使用中性空状态
```

交互：训练轨迹项 → S03；薄弱 KP 点击后就地展开“为什么判断为薄弱”；去训练 → S01。

## S05｜复审中心

**第一眼优先级：** 我有几条待办 → 当前这条为什么要我看 → 我改完会影响什么。

```text
Header：待处理数量 / 搜索 / 筛选 / 清除全部

左 3 列 Queue
- 一条复审单：风险状态、等待时长、题目、学员、KP
- 选中项：蓝色左边线 + 浅蓝底

中 6 列 Detail
1. 权限提示：仅限本单复审用途，不提供导出或复制
2. 题目与标准要点
3. 学员作答（只读 blockquote）
4. AI 初判：总分 + 4 个维度 + 依据摘要
5. 教练修订：最终总分 input + 错因/建议 textarea

右 3 列 Impact Panel
- 关联 KP
- 三条回流影响
- 主 CTA：确认并回流
```

交互状态：

| 事件 | 状态 | 必须反馈 |
|---|---|---|
| 打开复审单 | `assigned` | 列表当前态、详情更新 |
| 编辑分数或备注 | `editing` | 标签改为 `未回流`，CTA 可用 |
| 切换另一条 | `editing` | 阻止直接切换，提示先确认或取消 |
| 确认并回流 | `confirmation_pending` | Dialog 列出画像、错因、题目资产 3 个影响对象 |
| 确认成功 | `resolved` | 队列数减少、下一条自动选中、Toast 成功提示 |
| 队列清空 | `empty` | 中性成功空状态，不能留空白白页 |

## S06｜题库运营（P1）

```text
Page Header：题库运营 + 新建种子题
Tabs：种子题 / 候选题 / 运行中
Toolbar：搜索、KP、难度、状态、清除筛选
Table：题目、KP、难度、来源、状态
Drawer：题目详情、标准要点、标签、版本、审核意见
```

- 三种题目状态是 Tab，不是 Sidebar 导航。
- 首版可展示“候选题 → 通过发布”的状态，但不接真实 AI 泛化。

## S07｜学员带教（P1）

```text
学员摘要列表：姓名、训练状态、薄弱 KP、需关注状态
带教摘要：进度、当前薄弱点、最近反馈、建议动作
```

- 不展示完整原始作答。
- 只有 S05 的“被分配复审单”可以查看原文。

## S08｜带教看板（P1）

```text
4 个决策指标：训练完成率 / 待复审负荷 / 高频薄弱 KP / 就绪状态
1 个趋势区：待复审与已解决（示意柱状趋势）
1 句数据范围说明：聚合数据，不包含个人原文
```

- 不展示“Token、模型调用次数、RAG 命中”等技术监控项。
- 任何数据图表都要有可行动的管理解释。

---

## 5. HTML / 前端原型实现要求（Implementation Spec）

### 5.1 技术栈

```text
Framework：Next / React + TypeScript
Style：CSS Variables + 单一 globals.css（或 CSS Modules）
Icons：lucide-react
Data：本地 Mock State；不使用外部 API / 后端 / 真实模型
Preview：本地浏览器预览
```

### 5.2 文件拆分（必须执行）

本项目不采用“所有页面塞进 index.html + iframe”的参考方案；Web App 的可用性和状态联动要求真实组件与路由结构。

```text
择小智教练_WebDemo/
├─ app/
│  ├─ layout.tsx                 # 页面语言、metadata、全局样式入口
│  ├─ page.tsx                   # App Shell、路由状态、Demo orchestrator
│  └─ globals.css                # Design Tokens、组件和响应式规则
├─ src/                           # 第二阶段拆分目标
│  ├─ data/mock.ts                # 所有 Mock 数据唯一来源
│  ├─ types/domain.ts             # Task / Submission / ReviewCase / Profile
│  ├─ components/
│  │  ├─ shell/                   # Sidebar / Topbar
│  │  ├─ training/                # TaskCard / AnswerWorkspace / ScoreReport
│  │  ├─ review/                  # ReviewQueue / ReviewDetail / ImpactPanel
│  │  └─ ui/                      # Button / StatusTag / Toast / Dialog
│  └─ pages/                      # learner / coach / manager 页面组件
├─ public/                        # 静态图标；不放真实业务资料
├─ package.json
└─ README.md
```

**实现节奏：** 第一版可将交互编排先放在 `app/page.tsx`，但在 P0 功能稳定后，必须按上述目录拆分，避免单文件失控。

### 5.3 必要 Mock 数据

```ts
type TrainingTask = {
  id: string;
  title: string;
  scenario: string;
  kp: string;
  difficulty: string;
  status: 'not_started' | 'in_progress' | 'submitted';
};

type Submission = {
  id: string;
  taskId: string;
  answer: string;
  score: number;
  feedbackStatus: 'final_feedback' | 'pending_review' | 'coach_confirmed';
};

type ReviewCase = {
  id: string;
  submissionId: string;
  learnerName: string;
  assignedCoach: string;
  reason: string;
  status: 'assigned' | 'editing' | 'confirmation_pending' | 'resolved';
};
```

数据联动硬规则：

```text
学员提交低置信答案
→ Submission.feedbackStatus = pending_review
→ 新增 ReviewCase

教练确认回流
→ ReviewCase = resolved
→ Submission.feedbackStatus = coach_confirmed
→ Profile 中对应 KP 增加教练修订证据
→ Toast 成功提示
```

### 5.4 可访问性与质量底线

- 正文文字与背景对比度 ≥ 4.5:1。
- 所有可点元素均可 `Tab` 聚焦，使用 `:focus-visible` 2px 蓝色描边。
- Dialog 打开时焦点进入 Dialog，关闭后返回触发按钮。
- 所有图标按钮必须有 `aria-label`。
- 不用颜色作为唯一状态信息；风险/成功/待复核必须同时有文字。
- 所有 Loading、失败、空数据均有明确文案。
- 1440px / 1024px / 768px 三个宽度都需检查，无横向溢出。

---

## 6. 本地验收与版本管理

### 6.1 本地验收顺序

```text
1. 编译通过
2. 本地打开首屏，检查 1440px 视觉层级
3. 走通 J1：训练 → 作答 → 提交 → 待复核反馈
4. 切换教练，走通 J2：复审 → 编辑 → Dialog → 回流
5. 返回学员，确认反馈和画像同步变化
6. 检查 1024px / 768px 响应式
7. 再决定是否提交本地 Git
8. 赫庭确认“可展示”后，才推送 GitHub
```

### 6.2 本地 Git 提交节点

| 节点 | Commit 示例 | 推送规则 |
|---|---|---|
| M0 | `chore: initialize demo specs and scaffold` | 已完成，作为远程基线 |
| M1 | `feat: build learner training flow` | 只本地提交，不推送 |
| M2 | `feat: complete coach review loop` | 只本地提交，不推送 |
| M3 | `feat: add dashboard and responsive states` | 只本地提交，不推送 |
| M4 | `docs: finalize demo readme and acceptance notes` | 赫庭确认后统一推送 |

### 6.3 上线前检查

- [ ] 无真实业务资料、原始题库、个人数据、密钥和 `.env`。
- [ ] README 写清产品定位、核心路径、技术边界和本地启动方式。
- [ ] Demo 页面中可明确识别 Mock 数据边界。
- [ ] 浏览器实际点过 P0 两条主旅程。
- [ ] 本地 `git status` 干净，版本标签明确。
- [ ] 赫庭确认视觉、交互和公开范围后，才 push / deploy。

---

## 7. 交给其他 AI 的执行提示词（可直接复制）

```text
你正在实现“择小智带教 Agent”的 Desktop-first Web Demo。

先完整阅读以下文件，任何设计和交互都以它们为唯一依据：
1. 00_视觉与交互设计Spec_v1.md
2. 01_逐页页面_用户旅程_交互状态规范_v1.md
3. 02_高保真前端实施Spec_v1.md

目标不是制作营销官网、AI 炫技大屏或通用后台模板，而是完成一个可体验的 B 端带教工作台：
- 学员：今日训练 → 作答 → 待复核反馈 → 成长档案
- 教练：复审队列 → 编辑评分 → 二次确认 → 回流

严格遵守：
- Desktop-first，1440px 使用深墨色 Sidebar、纸白工作面、12 列栅格。
- 只用蓝色表示主操作与焦点；黄/绿/红只服务语义状态。
- 不使用紫色渐变、过度圆角、彩色 KPI 卡、emoji 或伪造 AI 思维链。
- 角色权限必须真实影响导航和页面数据。
- 低置信分支的回流必须同步改变：复审队列、学员反馈、成长档案。
- 所有数据为 Mock，不接真实 API，不声称真实生产数据。
- 写完后必须运行构建并通过浏览器逐项点击验收。

先实现 P0，再实现 P1；不要跳过本地视觉和交互验收。
```

---

## 8. 冻结结论

代码阶段必须遵守以下结论，若需更改，先更新 Spec：

1. Web 桌面工作台，而不是移动 App 或 iframe 平铺原型。
2. A 做整体骨架、B 做批阅阅读、C 只做风险状态。
3. P0 永远优先于 P1：学员训练和教练复审闭环优先。
4. UI 前台不展示技术架构；技术作为面试追问层，而非导航层。
5. 先本地完成和验收，再由赫庭决定 GitHub 推送与线上部署。
