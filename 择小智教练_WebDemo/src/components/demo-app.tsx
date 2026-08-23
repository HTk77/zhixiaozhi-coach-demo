'use client';

import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { useCallback, useSyncExternalStore, useState } from 'react';
import {
  ArrowLeft, ArrowRight, BookOpenCheck, CheckCircle2, ChevronRight, CircleAlert,
  ClipboardCheck, Clock3, Database, FileCheck2, FilePlus2, FolderKanban, Info,
  Building2, Layers3, ListChecks, LoaderCircle, LockKeyhole, LogOut, ShieldCheck, Sparkles,
  Target, UserRoundCheck,
  X,
} from 'lucide-react';
import {
  aiInitialResult, coach, createInitialState, DEFAULT_ANSWER, DEMO_STORAGE_KEY,
  learner, reviewCase, trainingPlan, trainingTask,
} from '../data/mock';
import type { DemoState, Role, ScoreDimensions } from '../types/domain';

type View = 'today' | 'task' | 'feedback' | 'profile' | 'reviews' | 'review-detail' | 'library' | 'library-new' | 'library-batch';

function readStoredState(): DemoState {
  if (typeof window === 'undefined') return createInitialState();
  try {
    const saved = window.sessionStorage.getItem(DEMO_STORAGE_KEY);
    return saved ? { ...createInitialState(), ...JSON.parse(saved) } : createInitialState();
  } catch {
    return createInitialState();
  }
}

const serverDemoState: DemoState | null = null;
let demoStateCache: DemoState | null = null;
const demoStateListeners = new Set<() => void>();

function getClientSnapshot(): DemoState {
  if (!demoStateCache) demoStateCache = readStoredState();
  return demoStateCache;
}

function subscribeToDemoState(listener: () => void) {
  demoStateListeners.add(listener);
  return () => demoStateListeners.delete(listener);
}

function persistDemoState(next: DemoState) {
  demoStateCache = next;
  window.sessionStorage.setItem(DEMO_STORAGE_KEY, JSON.stringify(next));
  demoStateListeners.forEach((listener) => listener());
}

function useDemoStore() {
  const state = useSyncExternalStore(subscribeToDemoState, getClientSnapshot, () => serverDemoState);

  const update = useCallback((recipe: (current: DemoState) => DemoState) => {
    persistDemoState(recipe(getClientSnapshot()));
  }, []);

  const reset = useCallback((next: DemoState) => {
    persistDemoState(next);
  }, []);

  return { state, update, reset };
}

const dimensionMeta: { key: keyof ScoreDimensions; label: string; max: number }[] = [
  { key: 'accuracy', label: '准确性', max: 40 },
  { key: 'completeness', label: '完整性', max: 30 },
  { key: 'riskAwareness', label: '风险意识', max: 20 },
  { key: 'communication', label: '沟通表达', max: 10 },
];

const scoringStages = ['正在提交作答', '正在检索关联业务规则', '正在依据评分细则生成初评'];
const generationStages = ['正在保存种子题', '正在按字段 Schema 泛化候选题', '正在创建本批抽检任务'];
const publishingStages = ['正在记录教练抽检结论', '正在校验批次发布条件', '正在写入运行题库'];

function buildCandidateQuestions(seed: DemoState['seedQuestion']) {
  const subject = seed?.title || trainingTask.title;
  const kp = seed?.kp || 'KP-052 · 混采区动线';
  const difficulty = seed?.difficulty || '进阶';
  return [
    { id: 'candidate-01', title: `围绕「${subject}」，先确认哪几类责任方？`, note: `${kp} · ${difficulty} · 场景判断` },
    { id: 'candidate-02', title: `当「${subject}」与现场安全边界冲突时，应如何判断替代方案？`, note: `${kp} · ${difficulty} · 风险边界` },
    { id: 'candidate-03', title: `请说明「${subject}」的判断前提与不可跳过的确认项。`, note: `${kp} · 基础 · 规则依据` },
  ];
}

function navigateTo(router: ReturnType<typeof useRouter>, href: string) {
  router.push(href);
}

function AppShell({ role, title, children, state, onCloseToast, onLogout }: {
  role: Role; title: string; children: React.ReactNode; state: DemoState; onCloseToast: () => void; onLogout: () => void;
}) {
  const learnerNav = [
    { label: '今日训练', href: '/learner/today', icon: Target },
    { label: '成长档案', href: '/learner/profile', icon: UserRoundCheck },
  ];
  const coachNav = [
    { label: '复审中心', href: '/coach/reviews', icon: ClipboardCheck },
    { label: '题库建设', href: '/coach/library', icon: Database },
  ];
  const nav = role === 'learner' ? learnerNav : coachNav;

  return <main className="product-shell">
    <aside className="product-sidebar">
      <Link className="product-brand" href="/" aria-label="返回登录页">
        <span className="brand-square">Z</span>
        <span><strong>择小智</strong><small>带教 Agent</small></span>
      </Link>
      <div className="workspace-label">
        <span>当前工作台</span>
        <strong>{role === 'learner' ? '新人训练周期' : '教练复审工作台'}</strong>
      </div>
      <nav className="product-nav" aria-label="当前角色导航">
        <span className="nav-caption">{role === 'learner' ? '我的训练' : '教练工作'}</span>
        {nav.map(({ label, href, icon: Icon }) => {
          const active = title === label || (title === '开始作答' && label === '今日训练') || (title === '训练反馈' && label === '今日训练') || (label === '题库建设' && ['录入种子题', '批次抽检'].includes(title));
          return <Link key={href} className={`nav-link ${active ? 'active' : ''}`} href={href}>
            <Icon size={17} /><span>{label}</span>
          </Link>;
        })}
      </nav>
      <div className="sidebar-status"><span className="status-dot" />本地演示数据</div>
    </aside>
    <section className="product-main">
      <header className="product-topbar">
        <div><p className="breadcrumb">择小智 / {role === 'learner' ? '学员端' : '教练端'}</p><h1>{title}</h1></div>
        <button className="demo-exit" onClick={onLogout}><LogOut size={15} /> 退出登录</button>
      </header>
      <section className="product-content">{children}</section>
    </section>
    {state.toast && <div className="app-toast" role="status"><CheckCircle2 size={18} /><span>{state.toast}</span><button onClick={onCloseToast} aria-label="关闭提示"><X size={15} /></button></div>}
  </main>;
}

function Gate({ requiredRole, state, children }: { requiredRole: Role; state: DemoState; children: React.ReactNode }) {
  if (state.activeRole === requiredRole) return <>{children}</>;
  return <main className="access-gate"><section><LockKeyhole size={28} /><span>访问已拦截</span><h1>当前账号没有此页面权限</h1><p>学员与教练使用独立工作台。请退出当前账号后重新登录。</p><Link href="/" className="button primary">返回登录页 <ArrowRight size={16} /></Link></section></main>;
}

export function DemoEntry() {
  const { state, reset, update } = useDemoStore();
  const router = useRouter();
  const search = useSearchParams();
  const [account, setAccount] = useState<Role>('learner');
  if (!state) return <LoadingScreen />;
  const continueLearner = search.get('continue') === 'learner' && state.taskStatus === 'final_feedback';

  const signIn = () => {
    const next = createInitialState();
    next.activeRole = account;
    if (account === 'coach') {
      next.taskStatus = 'pending_review';
      next.answer = DEFAULT_ANSWER;
    }
    reset(next);
    navigateTo(router, account === 'learner' ? '/learner/today' : '/coach/reviews');
  };
  const openFinal = () => {
    update((current) => ({ ...current, activeRole: 'learner', toast: '教练复审已完成，以下为学员端最终反馈。' }));
    navigateTo(router, '/learner/feedback/submission-001');
  };

  return <main className="login-page">
    <section className="login-intro"><div className="entry-mark">Z</div><span className="eyebrow">择小智带教 Agent · 内部工作台</span><h1>让 AI 扛训练量，<br />让教练做最终判断。</h1><p>面向赛事行业新人项目经理的训练与经验沉淀系统。账号登录后，系统依据角色权限自动进入对应工作台。</p><div className="entry-rule"><ShieldCheck size={18} /><span>学员只访问个人训练与画像；教练只访问题库建设和分配给自己的复审单。</span></div></section>
    <section className="login-area"><form className="login-panel" onSubmit={(event) => { event.preventDefault(); signIn(); }}><div className="login-panel-mark"><Building2 size={20} /></div><span className="eyebrow">企业身份验证</span><h2>登录择小智工作台</h2><p>演示环境通过账号角色模拟统一登录与权限分流，不在产品首页暴露“双端入口”。</p><label htmlFor="demo-account">演示账号<select id="demo-account" value={account} onChange={(event) => setAccount(event.target.value as Role)}><option value="learner">陈雨 · 新人项目经理</option><option value="coach">周教练 · 资深项目经理</option></select></label><button className="button primary full" type="submit">登录并进入工作台 <ArrowRight size={16} /></button><small>本地演示数据 · 账号角色仅用于交互验证</small></form>{continueLearner && <button className="continue-banner login-continue" onClick={openFinal}><CheckCircle2 size={18} /><span><strong>复审已完成</strong> · 用学员账号查看最终反馈与画像更新</span><ArrowRight size={18} /></button>}</section>
  </main>;
}

export function DemoApp({ view }: { view: View }) {
  const { state, update, reset } = useDemoStore();
  const router = useRouter();
  if (!state) return <LoadingScreen />;
  const closeToast = () => update((current) => ({ ...current, toast: null }));
  const logout = () => { reset(createInitialState()); navigateTo(router, '/'); };

  if (view === 'today') return <Gate requiredRole="learner" state={state}><AppShell role="learner" title="今日训练" state={state} onCloseToast={closeToast} onLogout={logout}><LearnerToday state={state} update={update} router={router} /></AppShell></Gate>;
  if (view === 'task') return <Gate requiredRole="learner" state={state}><AppShell role="learner" title="开始作答" state={state} onCloseToast={closeToast} onLogout={logout}><LearnerTask state={state} update={update} router={router} /></AppShell></Gate>;
  if (view === 'feedback') return <Gate requiredRole="learner" state={state}><AppShell role="learner" title="训练反馈" state={state} onCloseToast={closeToast} onLogout={logout}><LearnerFeedback state={state} router={router} /></AppShell></Gate>;
  if (view === 'profile') return <Gate requiredRole="learner" state={state}><AppShell role="learner" title="成长档案" state={state} onCloseToast={closeToast} onLogout={logout}><LearnerProfile state={state} router={router} /></AppShell></Gate>;
  if (view === 'reviews') return <Gate requiredRole="coach" state={state}><AppShell role="coach" title="复审中心" state={state} onCloseToast={closeToast} onLogout={logout}><CoachReviews state={state} router={router} /></AppShell></Gate>;
  if (view === 'library') return <Gate requiredRole="coach" state={state}><AppShell role="coach" title="题库建设" state={state} onCloseToast={closeToast} onLogout={logout}><CoachLibrary state={state} update={update} router={router} /></AppShell></Gate>;
  if (view === 'library-new') return <Gate requiredRole="coach" state={state}><AppShell role="coach" title="录入种子题" state={state} onCloseToast={closeToast} onLogout={logout}><CoachSeedForm update={update} router={router} /></AppShell></Gate>;
  if (view === 'library-batch') return <Gate requiredRole="coach" state={state}><AppShell role="coach" title="批次抽检" state={state} onCloseToast={closeToast} onLogout={logout}><CoachBatchInspection state={state} update={update} router={router} /></AppShell></Gate>;
  return <Gate requiredRole="coach" state={state}><AppShell role="coach" title="复审详情" state={state} onCloseToast={closeToast} onLogout={logout}><CoachReviewDetail state={state} update={update} router={router} /></AppShell></Gate>;
}

function LearnerToday({ state, update, router }: { state: DemoState; update: ReturnType<typeof useDemoStore>['update']; router: ReturnType<typeof useRouter> }) {
  const pending = state.taskStatus === 'pending_review';
  const final = state.taskStatus === 'final_feedback';
  const begun = state.taskStatus === 'answering';
  const begin = () => {
    update((current) => ({ ...current, taskStatus: 'answering', toast: '本次训练计划已开启。作答内容会在本地自动保存。' }));
    navigateTo(router, '/learner/task/task-001');
  };
  return <div className="learner-layout">
    <section className="training-focus">
      <div className="panel-header"><span className="eyebrow">本次训练计划 · {trainingPlan.id}</span><span className={`state-chip ${pending ? 'warning' : final ? 'success' : 'blue'}`}>{pending ? '等待教练复核' : final ? '本轮已完成' : '已生成'}</span></div>
      <div className="focus-body">
        <p className="mono-label">{String(1).padStart(2, '0')} / {String(trainingPlan.plannedCount).padStart(2, '0')} · 动态计划</p>
        <h2>{trainingTask.title}</h2>
        <p className="scenario-copy">{trainingTask.scenario}</p>
        <div className="plan-reason"><Sparkles size={18} /><div><span>为什么是这道题</span><p>{trainingPlan.reasonSummary}</p></div></div>
        <div className="task-meta"><span><BookOpenCheck size={15} /> {trainingPlan.targetKp} · {trainingPlan.targetKpName}</span><span><FolderKanban size={15} /> {trainingPlan.difficulty}</span><span><Clock3 size={15} /> 预计 {trainingPlan.estimatedMinutes} 分钟</span></div>
        {!pending && !final && <button className="button primary" onClick={begin}>{begun ? '继续作答' : '开始本次训练'} <ArrowRight size={16} /></button>}
        {pending && <button className="button secondary" onClick={() => navigateTo(router, '/learner/feedback/submission-001')}>查看 AI 初评状态 <ChevronRight size={16} /></button>}
        {final && <button className="button primary" onClick={() => navigateTo(router, '/learner/feedback/submission-001')}>查看最终反馈 <ChevronRight size={16} /></button>}
      </div>
    </section>
    <aside className="context-stack">
      <section className="side-panel"><span className="eyebrow">本周期进度</span><strong>{final ? '1 / 1' : '0 / 1'}</strong><div className="progress-track"><span style={{ width: final ? '100%' : '0%' }} /></div><p>{final ? '本周期训练已完成' : '当前计划由近期画像生成'}</p></section>
      <section className="side-panel"><span className="eyebrow">当前需巩固</span><ul className="weak-list"><li><span>KP-052</span><strong>混采区动线</strong><small>掌握证据不足</small></li><li><span>KP-064</span><strong>临时物料边界</strong><small>待下轮训练</small></li></ul></section>
      <button className="side-link" onClick={() => navigateTo(router, '/learner/profile')}>查看成长档案 <ArrowRight size={15} /></button>
    </aside>
  </div>;
}

function LearnerTask({ state, update, router }: { state: DemoState; update: ReturnType<typeof useDemoStore>['update']; router: ReturnType<typeof useRouter> }) {
  const [answer, setAnswer] = useState(state.answer);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [processingStep, setProcessingStep] = useState(0);
  const submit = () => {
    if (answer.trim().length < 40) { setError('请补充你的判断依据或风险考虑后再提交。'); return; }
    setSubmitting(true);
    setProcessingStep(0);
    window.setTimeout(() => setProcessingStep(1), 420);
    window.setTimeout(() => setProcessingStep(2), 980);
    window.setTimeout(() => {
      update((current) => ({ ...current, answer, taskStatus: 'pending_review', reviewStatus: 'assigned', toast: 'AI 已完成初评。本题因风险边界判断不足，已进入教练复审。' }));
      navigateTo(router, '/learner/feedback/submission-001');
    }, 1750);
  };
  if (submitting) return <ProcessingScreen eyebrow="学员训练 · 本次提交" title="正在生成 AI 初评" description="系统会先对齐相关规则与评分细则，再判断是否需要转交教练复审。" steps={scoringStages} activeStep={processingStep} />;
  return <div className="answer-workspace">
    <div className="answer-toolbar"><button onClick={() => navigateTo(router, '/learner/today')}><ArrowLeft size={15} /> 返回今日训练</button><span className="mono-label">01 / {String(trainingPlan.plannedCount).padStart(2, '0')}</span><span className="save-indicator"><span /> {answer ? '已自动保存 · 刚刚' : '等待作答'}</span></div>
    <div className="answer-columns">
      <section className="question-zone"><p className="eyebrow">{trainingPlan.targetKp} · {trainingPlan.targetKpName}</p><h2>{trainingTask.title}</h2><p className="scenario-copy">{trainingTask.scenario}</p><div className="answer-prompt"><Info size={16} /><span>{trainingTask.prompt}</span></div><details className="rule-disclosure"><summary><BookOpenCheck size={16} /> 相关业务规则摘要 <ChevronRight size={15} /></summary><p>{trainingTask.ruleSummary}</p></details><label className="answer-field" htmlFor="learner-answer"><span>你的作答</span><textarea id="learner-answer" value={answer} onChange={(event) => { const nextAnswer = event.target.value; setAnswer(nextAnswer); setError(null); update((current) => ({ ...current, answer: nextAnswer })); }} placeholder="请输入你的判断与依据…" disabled={submitting} /><small>{answer.length} 字 · 本地自动保存</small></label>{error && <p className="field-error"><CircleAlert size={15} /> {error}</p>}<div className="submit-row"><p>提交后系统会依据评分细则生成初评；涉及高风险或依据不足的答案会进入教练复审。</p><button className="button primary" onClick={submit} disabled={submitting}>{submitting ? '正在生成初评…' : '提交作答'} <ArrowRight size={16} /></button></div></section>
      <aside className="task-context"><section><span className="eyebrow">本题考点</span><strong>{trainingPlan.targetKp}</strong><p>{trainingPlan.targetKpName}</p></section><section><span className="eyebrow">评分说明</span>{dimensionMeta.map((item) => <div className="mini-score" key={item.key}><span>{item.label}</span><strong>{item.max}%</strong></div>)}</section><section><span className="eyebrow">训练边界</span><p>不需要给出最终施工方案；重点说明判断依据、影响范围和需确认责任方。</p></section></aside>
    </div>
  </div>;
}

function LearnerFeedback({ state, router }: { state: DemoState; router: ReturnType<typeof useRouter> }) {
  const final = state.taskStatus === 'final_feedback' && state.finalScore !== null;
  const score = final ? state.finalScore ?? aiInitialResult.score : state.aiScore;
  const dimensions = final && state.finalDimensions ? state.finalDimensions : aiInitialResult.dimensions;
  return <div className="feedback-page">
    <section className="feedback-hero"><div><span className={`state-chip ${final ? 'success' : 'warning'}`}>{final ? '教练已确认 · 最终反馈' : 'AI 初评完成 · 等待复审'}</span><h2>{final ? '这次判断已经有了清晰边界。' : '系统已发现需要教练确认的风险点。'}</h2><p>{final ? '教练已给出最终结论，下面的反馈会成为你下一轮训练的画像证据。' : 'AI 初评不会直接作为最终结论。复审完成后，你会看到教练修订与回流影响。'}</p></div><div className="score-block"><span>{final ? '最终得分' : 'AI 初评'}</span><strong>{score}</strong><small>/ 100</small>{final && <em>AI 初评 {state.aiScore}</em>}</div></section>
    <section className="feedback-grid"><article className="white-panel score-panel"><div className="panel-title"><span>四维反馈</span><small>{final ? '教练最终评分' : 'AI 初评'}</small></div>{dimensionMeta.map((item) => { const value = dimensions[item.key]; return <div className="score-line" key={item.key}><div><span>{item.label}</span><small>{value} / {item.max}</small></div><div className="meter"><span style={{ width: `${(value / item.max) * 100}%` }} /></div></div>; })}</article><article className="white-panel"><div className="panel-title"><span>依据摘要</span><small>不展示模型思维链</small></div><ul className="evidence-list">{aiInitialResult.evidence.map((item) => <li key={item.id}><span>{item.id}</span><p>{item.summary}</p></li>)}</ul></article></section>
    <section className={`decision-panel ${final ? 'is-final' : ''}`}><div className="decision-icon">{final ? <ShieldCheck size={21} /> : <Clock3 size={21} />}</div><div><span className="eyebrow">{final ? '教练最终结论' : '复审状态'}</span><h3>{final ? state.coachNote : aiInitialResult.reviewReason}</h3><p>{final ? `已标注错因：${state.coachErrorTags.join('、')}。AI 初评会保留为审计记录，不会覆盖教练结论。` : '当前不需要你重复提交。教练只会在被分配的这张复审单中查看本题作答。'}</p></div></section>
    <div className="feedback-actions"><button className="button secondary" onClick={() => navigateTo(router, '/learner/profile')}>查看成长档案 <UserRoundCheck size={16} /></button>{final ? <button className="button primary" onClick={() => navigateTo(router, '/learner/today')}>返回今日训练 <ArrowRight size={16} /></button> : <Link className="button ghost-link" href="/demo">在演示入口体验教练复审 <ArrowRight size={16} /></Link>}</div>
  </div>;
}

function LearnerProfile({ state, router }: { state: DemoState; router: ReturnType<typeof useRouter> }) {
  const updated = state.taskStatus === 'final_feedback';
  return <div className="profile-page"><section className="profile-hero"><div><span className="eyebrow">{learner.phase} · {learner.name}</span><h2>成长档案不是分数墙，而是下一轮训练的依据。</h2><p>本页只展示本人画像。每一条变化都应能追溯到具体训练与教练最终结论。</p></div><div className="mastery-card"><span>KP-052 掌握状态</span><strong>{state.profileMastery}<small>/100</small></strong><div className="progress-track"><span style={{ width: `${state.profileMastery}%` }} /></div><p>{updated ? `已于 ${state.profileUpdatedAt} 根据本次复审更新` : '等待本次训练的最终结论'}</p></div></section><section className="profile-columns"><article className="white-panel"><div className="panel-title"><span>本轮学习证据</span><small>按训练记录生成</small></div><div className="evidence-timeline"><div><span className="timeline-dot blue" /><section><strong>训练计划生成</strong><p>因“混采区动线”近期掌握证据不足，安排单题纠偏。</p></section><time>本次</time></div><div><span className={`timeline-dot ${updated ? 'green' : 'gray'}`} /><section><strong>{updated ? '教练复审已回流' : '等待教练复审'}</strong><p>{updated ? '最终结论已写入掌握记录与易错点。' : 'AI 初评不会直接更新最终画像。'}</p></section><time>{updated ? '刚刚' : '待处理'}</time></div></div></article><article className="white-panel"><div className="panel-title"><span>当前易错点</span><small>最多展示 3 条</small></div><ul className="weak-list profile-weak"><li><span>KP-052</span><strong>遗漏安全边界确认</strong><small>{updated ? '本轮已获得教练反馈' : '等待最终结论'}</small></li><li><span>KP-064</span><strong>临时物料责任边界</strong><small>待下一轮训练验证</small></li></ul></article></section><div className="feedback-actions"><button className="button secondary" onClick={() => navigateTo(router, '/learner/feedback/submission-001')}>查看本次反馈 <FileCheck2 size={16} /></button><button className="button primary" onClick={() => navigateTo(router, '/learner/today')}>回到今日训练 <ArrowRight size={16} /></button></div></div>;
}

function CoachReviews({ state, router }: { state: DemoState; router: ReturnType<typeof useRouter> }) {
  const open = state.reviewStatus !== 'resolved';
  return <div className="reviews-page"><section className="reviews-header"><div><span className="eyebrow">仅显示分配给 {coach.name} 的复审任务</span><h2>把时间留给 AI 拿不准的判断。</h2><p>带教学员摘要不会展示原答；只有进入被分配的复审单详情，才会按最小权限打开本题材料。</p></div><div className="review-counter"><span>待处理</span><strong>{open ? '01' : '00'}</strong></div></section>{open ? <section className="review-list"><button className="review-record" onClick={() => navigateTo(router, '/coach/reviews/review-001')}><div className="record-top"><span className="state-chip warning">需复审</span><small>指派给我 · 26 分钟前</small></div><h3>{reviewCase.taskTitle}</h3><p><span>{reviewCase.learnerName}</span> · {reviewCase.taskKp} · {reviewCase.riskReason}</p><ChevronRight size={19} /></button></section> : <section className="empty-review"><CheckCircle2 size={27} /><h2>当前没有待处理复审单</h2><p>本案例已完成回流。教练带教摘要将在 P1 补齐。</p><Link className="button secondary" href="/demo">返回演示入口</Link></section>}</div>;
}

function CoachReviewDetail({ state, update, router }: { state: DemoState; update: ReturnType<typeof useDemoStore>['update']; router: ReturnType<typeof useRouter> }) {
  const [dimensions, setDimensions] = useState<ScoreDimensions>(state.finalDimensions ?? aiInitialResult.dimensions);
  const [note, setNote] = useState(state.coachNote);
  const [confirming, setConfirming] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const finalScore = dimensionMeta.reduce((total, item) => total + dimensions[item.key], 0);
  if (state.reviewStatus === 'resolved') return <div className="empty-review"><CheckCircle2 size={27} /><h2>该复审单已完成</h2><p>教练结论已成为最终结果，并已生成回流记录。</p><Link className="button primary" href="/coach/reviews">回到复审中心</Link></div>;
  const isReviewValid = () => {
    const invalid = dimensionMeta.some((item) => Number.isNaN(dimensions[item.key]) || dimensions[item.key] < 0 || dimensions[item.key] > item.max);
    if (!note.trim() || invalid) { setError('请补全每个评分维度，并确保分数未超过对应上限。'); return false; }
    return true;
  };
  const resolve = () => {
    if (!isReviewValid()) return;
    update((current) => ({ ...current, finalScore, finalDimensions: dimensions, coachNote: note.trim(), coachErrorTags: ['遗漏安全边界确认'], taskStatus: 'final_feedback', reviewStatus: 'resolved', profileMastery: 58, profileUpdatedAt: '刚刚', toast: '复审已确认：最终反馈、错因记录和学员画像已同步回流。' }));
    navigateTo(router, '/demo?continue=learner');
  };
  const setDimension = (key: keyof ScoreDimensions, value: string) => {
    const parsed = value === '' ? 0 : Number(value);
    setDimensions((current) => ({ ...current, [key]: parsed }));
    setError(null);
  };
  return <div className="review-detail-page"><section className="privacy-banner"><LockKeyhole size={16} /><span>仅限复审用途：此页显示的是分配给你的单题原答，不可导出或用于带教列表浏览。</span></section><div className="review-grid"><article className="review-reading"><section><span className="eyebrow">复审单 · {reviewCase.id}</span><h2>{reviewCase.taskTitle}</h2><p className="scenario-copy">{trainingTask.scenario}</p></section><section className="answer-record"><span className="eyebrow">学员作答 · {reviewCase.learnerName}</span><blockquote>{state.answer || DEFAULT_ANSWER}</blockquote></section><section><div className="panel-title"><span>AI 初评</span><small>保留，不会被覆盖</small></div><div className="ai-summary"><strong>{state.aiScore}<small>/100</small></strong><div>{dimensionMeta.map((item) => <span key={item.key}>{item.label} {aiInitialResult.dimensions[item.key]}/{item.max}</span>)}</div></div><ul className="evidence-list compact">{aiInitialResult.evidence.map((item) => <li key={item.id}><span>{item.id}</span><p>{item.summary}</p></li>)}</ul></section></article><aside className="review-form"><span className="eyebrow">教练最终裁决</span><h3>确认或修订本题结论</h3><div className="final-score-summary"><span>教练最终得分</span><strong>{finalScore}<small>/100</small></strong><p>由四维评分自动汇总；AI 初评不会被覆盖。</p></div><fieldset className="rubric-editor"><legend>最终四维评分</legend>{dimensionMeta.map((item) => <label key={item.key}><span>{item.label}<small>上限 {item.max}</small></span><input value={dimensions[item.key]} onChange={(event) => setDimension(item.key, event.target.value)} inputMode="numeric" aria-label={`${item.label}最终得分`} /></label>)}</fieldset><label>最终结论与修订说明<textarea value={note} onChange={(event) => { setNote(event.target.value); setError(null); }} /></label>{error && <p className="field-error"><CircleAlert size={15} /> {error}</p>}<div className="return-impact"><span>确认回流后会发生什么</span><ul><li>生成学员最终反馈</li><li>更新 KP-052 掌握记录与易错点</li><li>创建题目/规则改进候选记录</li></ul></div><button className="button primary full" onClick={() => { if (isReviewValid()) setConfirming(true); }} disabled={!note.trim()}>确认并回流 <ArrowRight size={16} /></button><Link className="button ghost-link compact-link" href="/coach/reviews">返回复审中心</Link></aside></div>{confirming && <div className="modal-backdrop"><section className="confirm-modal" role="dialog" aria-modal="true"><ShieldCheck size={24} /><h2>确认将教练结论设为最终结果？</h2><p>最终得分由四维评分自动汇总。AI 初评会被保留为审计记录，当前结论将写入学员反馈、画像和 Bad Case 回流记录。</p><div><button className="button secondary" onClick={() => setConfirming(false)}>继续编辑</button><button className="button primary" onClick={resolve}>确认回流 <ArrowRight size={16} /></button></div></section></div>}</div>;
}

function CoachLibrary({ state, update, router }: { state: DemoState; update: ReturnType<typeof useDemoStore>['update']; router: ReturnType<typeof useRouter> }) {
  const batchReady = state.libraryFlowStatus === 'awaiting_sampling';
  const published = state.libraryFlowStatus === 'published';
  const createSeed = () => {
    update((current) => ({ ...current, libraryFlowStatus: 'idle', sampleDecisions: {}, sampleNotes: {} }));
    navigateTo(router, '/coach/library/new');
  };
  return <div className="library-page">
    <section className="library-hero"><div><span className="eyebrow">教练知识供给工作台</span><h2>用种子题定义边界，<br />让 AI 扩大训练量。</h2><p>教练负责高价值判断和批次抽检；AI 只能在预定义字段与已确认规则内泛化候选题。</p></div><button className="button primary" onClick={createSeed}><FilePlus2 size={16} /> 录入种子题</button></section>
    <section className="library-metrics"><article><span>种子题库</span><strong>126</strong><small>教练确认的金本位题目</small></article><article><span>泛化候选</span><strong>{batchReady ? '12' : '00'}</strong><small>{batchReady ? '本批等待抽检' : '当前无待抽检批次'}</small></article><article><span>运行题库</span><strong>{published ? '8,024' : '8,012'}</strong><small>{published ? '刚发布 12 道候选题' : '仅已通过抽检的题目'}</small></article></section>
    {batchReady && <section className="library-alert"><ListChecks size={20} /><div><span>批次 batch-2026-001 等待抽检</span><p>本批基于「{state.seedQuestion?.title || trainingTask.title}」生成，尚未进入运行题库。完成抽检后，教练可决定发布或退回重生成。</p></div><button className="button secondary" onClick={() => navigateTo(router, '/coach/library/batch/batch-2026-001')}>进入抽检 <ArrowRight size={16} /></button></section>}
    {published && <section className="library-alert success"><CheckCircle2 size={20} /><div><span>本批候选题已发布</span><p>发布记录与抽检结论已写入本地演示数据。运行中的 Planner 只能从已发布题目中选题。</p></div><button className="button ghost-link" onClick={createSeed}>继续录入种子题 <ArrowRight size={16} /></button></section>}
    <section className="library-rule-grid"><article><Layers3 size={20} /><h3>先定义字段</h3><p>题干、参考要点、KP、场景、难度和反常识标签由教练预定义，不让模型自由补字段。</p></article><article><ShieldCheck size={20} /><h3>每批必抽检</h3><p>泛化题不允许直接入运行题库。抽检不通过时，批次退回重生成或人工修正。</p></article><article><Target size={20} /><h3>运行库只供选题</h3><p>Planner 做自适应选择，不做临时出题；训练端只使用已通过质量门的运行题。</p></article></section>
  </div>;
}

function CoachSeedForm({ update, router }: { update: ReturnType<typeof useDemoStore>['update']; router: ReturnType<typeof useRouter> }) {
  const [title, setTitle] = useState('FOP 区域是否一定要存在混合采访区域？');
  const [reference, setReference] = useState('需同时核对赛事规程、媒体动线、转播权益和安保边界；任何一项未确认时，不应直接作出取消结论。');
  const [kp, setKp] = useState('KP-052 · 混采区动线');
  const [difficulty, setDifficulty] = useState('进阶');
  const [generating, setGenerating] = useState(false);
  const [processingStep, setProcessingStep] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const generate = () => {
    if (title.trim().length < 8 || reference.trim().length < 20) { setError('请补全题干与参考要点，再创建候选题批次。'); return; }
    setGenerating(true);
    setProcessingStep(0);
    update((current) => ({ ...current, libraryFlowStatus: 'generating', sampleDecisions: {}, sampleNotes: {}, seedQuestion: { title: title.trim(), reference: reference.trim(), kp, difficulty } }));
    window.setTimeout(() => setProcessingStep(1), 420);
    window.setTimeout(() => setProcessingStep(2), 980);
    window.setTimeout(() => {
      update((current) => ({ ...current, libraryFlowStatus: 'awaiting_sampling', toast: '已生成 12 道候选题。请先完成抽检，批次才可发布到运行题库。' }));
      navigateTo(router, '/coach/library/batch/batch-2026-001');
    }, 1750);
  };
  if (generating) return <ProcessingScreen eyebrow="教练入库 · 候选题批次" title="正在创建候选题批次" description="AI 只会根据教练写入的字段与规则泛化候选题。本批不会自动进入运行题库。" steps={generationStages} activeStep={processingStep} />;
  return <div className="seed-page"><div className="seed-toolbar"><button onClick={() => navigateTo(router, '/coach/library')}><ArrowLeft size={15} /> 返回题库建设</button><span className="mono-label">种子题 · 金本位</span></div><div className="seed-layout"><section className="seed-form"><span className="eyebrow">新建种子题</span><h2>先把业务边界写清楚，<br />再让 AI 帮你扩题。</h2><label htmlFor="seed-title">题干<textarea id="seed-title" value={title} onChange={(event) => { setTitle(event.target.value); setError(null); }} /></label><div className="seed-field-row"><label htmlFor="seed-kp">关联 KP<select id="seed-kp" value={kp} onChange={(event) => setKp(event.target.value)}><option>KP-052 · 混采区动线</option><option>KP-064 · 临时物料边界</option></select></label><label htmlFor="seed-difficulty">难度<select id="seed-difficulty" value={difficulty} onChange={(event) => setDifficulty(event.target.value)}><option>基础</option><option>进阶</option><option>高风险判断</option></select></label></div><label htmlFor="seed-reference">参考答案要点<textarea id="seed-reference" value={reference} onChange={(event) => { setReference(event.target.value); setError(null); }} /></label>{error && <p className="field-error"><CircleAlert size={15} /> {error}</p>}<div className="seed-action"><p>创建后，系统只生成“待抽检候选题”；教练完成抽检前，不会影响学员运行题库。</p><button className="button primary" onClick={generate}>保存并创建候选批次 <ArrowRight size={16} /></button></div></section><aside className="seed-guide"><span className="eyebrow">入库字段规范</span><ol><li><strong>题干</strong><span>必须是可判断的业务情境，不是知识点名词。</span></li><li><strong>KP 与难度</strong><span>用于 Planner 后续从运行库检索与组卷。</span></li><li><strong>参考要点</strong><span>是 AI 泛化和判分的约束，不是展示给学员的标准答案。</span></li></ol></aside></div></div>;
}

function CoachBatchInspection({ state, update, router }: { state: DemoState; update: ReturnType<typeof useDemoStore>['update']; router: ReturnType<typeof useRouter> }) {
  const [publishing, setPublishing] = useState(false);
  const [processingStep, setProcessingStep] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const candidates = buildCandidateQuestions(state.seedQuestion);
  const checkedCount = candidates.filter((candidate) => state.sampleDecisions[candidate.id]).length;
  const rejected = candidates.filter((candidate) => state.sampleDecisions[candidate.id] === 'rejected');
  const hasRejected = rejected.length > 0;
  const missingRejectReason = rejected.some((candidate) => !state.sampleNotes[candidate.id]?.trim());
  const readyToPublish = checkedCount === candidates.length && !hasRejected;
  const setDecision = (id: string, decision: 'approved' | 'rejected') => {
    update((current) => ({ ...current, sampleDecisions: { ...current.sampleDecisions, [id]: decision } }));
    setError(null);
  };
  const setNote = (id: string, note: string) => {
    update((current) => ({ ...current, sampleNotes: { ...current.sampleNotes, [id]: note } }));
    setError(null);
  };
  const returnBatch = () => {
    if (!hasRejected) { setError('请先至少标记一道候选题为“退回”，再执行本批退回。'); return; }
    if (missingRejectReason) { setError('退回候选题必须填写具体原因，便于补充种子题或规则边界。'); return; }
    update((current) => ({ ...current, libraryFlowStatus: 'idle', sampleDecisions: {}, sampleNotes: {}, toast: '本批候选题已退回。退回原因已留痕，请补充种子题或规则边界后重新生成。' }));
    navigateTo(router, '/coach/library');
  };
  const publish = () => {
    if (checkedCount < candidates.length) { setError('请先为全部 3 道抽检样本记录结论。'); return; }
    if (hasRejected) { setError('本批存在退回样本，不能发布到运行题库；请退回重生成或人工修正。'); return; }
    setPublishing(true);
    setProcessingStep(0);
    update((current) => ({ ...current, libraryFlowStatus: 'publishing' }));
    window.setTimeout(() => setProcessingStep(1), 420);
    window.setTimeout(() => setProcessingStep(2), 980);
    window.setTimeout(() => {
      update((current) => ({ ...current, libraryFlowStatus: 'published', toast: '批次已通过抽检并发布到运行题库。Planner 现在可以从这批题中进行自适应选题。' }));
      navigateTo(router, '/coach/library');
    }, 1750);
  };
  if (publishing) return <ProcessingScreen eyebrow="教练入库 · 质量门" title="正在发布到运行题库" description="发布前系统会核验本批是否完成抽检。未通过质量门的题不会被 Planner 检索到。" steps={publishingStages} activeStep={processingStep} />;
  if (state.libraryFlowStatus === 'idle' || state.libraryFlowStatus === 'generating') return <div className="empty-review"><Database size={27} /><h2>当前没有可抽检批次</h2><p>请先完成种子题录入和候选题生成。</p><button className="button primary" onClick={() => navigateTo(router, '/coach/library/new')}>录入种子题</button></div>;
  if (state.libraryFlowStatus === 'published') return <div className="empty-review"><CheckCircle2 size={27} /><h2>本批已发布到运行题库</h2><p>抽检结论已完成留痕。新的训练计划可以检索本批题目。</p><button className="button secondary" onClick={() => navigateTo(router, '/coach/library')}>返回题库建设</button></div>;
  return <div className="batch-page"><section className="batch-header"><div><span className="eyebrow">候选批次 · batch-2026-001</span><h2>抽检不是点一下通过，<br />它是运行题库的质量门。</h2><p>本批基于种子题「{state.seedQuestion?.title || trainingTask.title}」生成 12 道候选题。P0 以 3 道抽检样本演示：每道题都要记录通过或退回结论。</p></div><div className="sampling-progress"><span>已抽检</span><strong>{String(checkedCount).padStart(2, '0')}<small>/03</small></strong><p>{checkedCount < candidates.length ? '还需完成样本核验' : hasRejected ? '存在退回样本，批次已锁定' : '已满足本次发布条件'}</p></div></section><section className="sampling-list">{candidates.map((candidate, index) => { const decision = state.sampleDecisions[candidate.id]; const rejectedThis = decision === 'rejected'; return <article className={`candidate-record ${decision || ''}`} key={candidate.id}><span className="candidate-index">0{index + 1}</span><div className="candidate-copy"><strong>{candidate.title}</strong><p>{candidate.note}</p></div><div className="sample-actions" aria-label={`候选题 ${index + 1} 抽检结论`}><button type="button" className={decision === 'approved' ? 'selected approved' : ''} onClick={() => setDecision(candidate.id, 'approved')}>通过</button><button type="button" className={rejectedThis ? 'selected rejected' : ''} onClick={() => setDecision(candidate.id, 'rejected')}>退回</button></div>{rejectedThis && <label className="sample-note"><span>退回原因</span><textarea value={state.sampleNotes[candidate.id] || ''} onChange={(event) => setNote(candidate.id, event.target.value)} placeholder="例如：题干未给出关键场景约束，无法判断责任边界。" /></label>}<span className="sample-status">{decision === 'approved' ? '已记录：符合发布标准' : rejectedThis ? '已记录：待补充后重生成' : '待教练记录结论'}</span></article>; })}</section><section className="batch-action"><div><span className="eyebrow">质量门结果</span><h3>{checkedCount < candidates.length ? '请先完成 3 道样本抽检' : hasRejected ? '本批存在退回样本，不能发布' : '本批已满足发布条件'}</h3><p>退回理由会反向成为补充种子题或规则边界的依据；系统不会偷偷把存在问题的候选题放进运行库。</p>{error && <p className="field-error"><CircleAlert size={15} /> {error}</p>}</div><div><button className="button secondary" onClick={returnBatch}>退回本批重生成</button><button className="button primary" onClick={publish} disabled={!readyToPublish}>确认抽检并发布 <ArrowRight size={16} /></button></div></section></div>;
}

function ProcessingScreen({ eyebrow, title, description, steps, activeStep }: { eyebrow: string; title: string; description: string; steps: string[]; activeStep: number }) {
  return <section className="processing-screen" role="status" aria-live="polite"><div className="processing-panel"><div className="processing-orbit"><LoaderCircle size={28} /><span /></div><span className="eyebrow">{eyebrow}</span><h2>{title}</h2><p>{description}</p><ol>{steps.map((step, index) => <li key={step} className={index < activeStep ? 'complete' : index === activeStep ? 'active' : ''}><span>{index < activeStep ? <CheckCircle2 size={16} /> : index === activeStep ? <LoaderCircle size={16} /> : String(index + 1).padStart(2, '0')}</span><strong>{step}</strong><small>{index < activeStep ? '已完成' : index === activeStep ? '处理中' : '等待执行'}</small></li>)}</ol><div className="processing-note"><ShieldCheck size={16} /><span>演示中展示的是流程状态；真实接入时将替换为服务端任务状态。</span></div></div></section>;
}

function LoadingScreen() { return <main className="loading-screen"><span className="brand-square">Z</span><p>正在加载本地演示状态…</p></main>; }
