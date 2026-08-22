'use client';

import {
  ArrowLeft, ArrowRight, BarChart3, BookOpen, Check, ChevronDown, CircleAlert,
  CircleCheck, ClipboardCheck, Clock3, FilePlus2, FileText, Filter, LayoutDashboard,
  LibraryBig, LoaderCircle, Plus, RotateCcw, Search, Send, ShieldCheck,
  SlidersHorizontal, Sparkles, UsersRound, X,
} from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';

type Role = 'learner' | 'coach' | 'manager';
type Route = 'today' | 'task' | 'feedback' | 'profile' | 'reviews' | 'questions' | 'learners' | 'overview';
type QuestionStatus = 'seed' | 'candidate' | 'running' | 'returned';
type QuestionTab = 'seed' | 'candidate' | 'running';
type FeedbackStatus = 'pending_review' | 'coach_confirmed';

type QuestionAsset = {
  id: string; title: string; kp: string; difficulty: string; source: string;
  status: QuestionStatus; updatedAt: string; standard: string; tags: string[];
};

const trainingQuestion = {
  id: 'TR-052-01',
  title: 'FOP 区域是否一定要存在混合采访区域？',
  scenario: '某赛事场馆的 FOP 区域空间紧张，赛事方希望取消混合采访区域，把采访全部安排到看台外通道。作为新人项目经理，你需要判断这个方案是否可行，并说明需要补充确认的关键条件。',
  kp: 'KP-052 · 混采区动线', difficulty: 'L2 · 场景判断', duration: '预计 8 分钟',
};

const initialAssets: QuestionAsset[] = [
  { id: 'Q-052-001', title: trainingQuestion.title, kp: 'KP-052', difficulty: 'L2', source: '教练种子题', status: 'running', updatedAt: '今天 09:20', standard: '确认赛事规程、媒体动线、转播权益与安保边界后，才能判断混采区是否可替代或取消。', tags: ['FOP', '媒体运行', '高风险'] },
  { id: 'Q-052-014', title: '混采区替代动线如何完成跨方确认？', kp: 'KP-052', difficulty: 'L2', source: 'AI 泛化', status: 'candidate', updatedAt: '今天 10:12', standard: '将确认顺序拆为规则、责任方、动线影响与不可逆风险四步。', tags: ['变体', '动线'] },
  { id: 'Q-064-008', title: '颁奖台周边临时物料如何处理？', kp: 'KP-064', difficulty: 'L2', source: 'AI 泛化', status: 'candidate', updatedAt: '今天 09:45', standard: '先确认转播机位、清场边界与物料责任人，再讨论摆放方案。', tags: ['颁奖', '物料'] },
  { id: 'Q-031-003', title: '转播机位与临时引导牌发生冲突时如何决策？', kp: 'KP-031', difficulty: 'L3', source: '教练种子题', status: 'seed', updatedAt: '昨天 16:30', standard: '以转播权益与安全红线为先，形成多方确认记录。', tags: ['转播', '边界'] },
  { id: 'Q-064-001', title: '临时物料变更如何确认责任边界？', kp: 'KP-064', difficulty: 'L1', source: '教练种子题', status: 'seed', updatedAt: '昨天 14:10', standard: '明确提出、审批、执行、验收四方责任。', tags: ['物料', '责任'] },
];

const initialReviews = [
  { id: 'RV-2026-052', learner: '陈雨', title: trainingQuestion.title, kp: 'KP-052', risk: '依据不足', waiting: '已等待 26 分钟', answer: '我认为可以取消混合采访区域，把采访放到场馆外通道，只要媒体能进入即可。这样可以节省 FOP 内的空间，也不影响比赛本身。', aiScore: 62, revisedScore: 62, note: '缺少对赛事规程、媒体动线、转播权益与安保边界的判断。' },
  { id: 'RV-2026-064', learner: '林哲', title: '颁奖台周边临时物料如何处理？', kp: 'KP-064', risk: '规则冲突', waiting: '已等待 42 分钟', answer: '先按现场剩余空间摆放，后续再协调安保和转播团队。', aiScore: 55, revisedScore: 55, note: '未先确认转播机位与清场边界，存在不可逆风险。' },
];

const learnerSeed = [
  { id: 'L-001', name: '陈雨', initials: '陈', progress: '第 01 / 05 题', status: '需关注', kind: 'amber' as const, weak: ['KP-052 · 混采区动线', 'KP-064 · 临时物料边界'], suggestion: '优先安排“规则—动线—责任”判断型训练，并关注本次复审结果。', recent: '今日：FOP 混采区动线判断已进入复审。' },
  { id: 'L-002', name: '林哲', initials: '林', progress: '第 03 / 05 题', status: '观察中', kind: 'neutral' as const, weak: ['KP-031 · 转播协同'], suggestion: '保持当前训练节奏，下一轮补充跨方协同案例。', recent: '今天：完成临时物料边界训练。' },
  { id: 'L-003', name: '周宁', initials: '周', progress: '第 05 / 05 题', status: '进展稳定', kind: 'green' as const, weak: ['KP-018 · 现场变更记录'], suggestion: '可进入一次综合情境训练，验证规则迁移能力。', recent: '昨天：完成本周期训练。' },
];

const navByRole: Record<Role, { id: Route; label: string; icon: typeof LayoutDashboard }[]> = {
  learner: [{ id: 'today', label: '今日训练', icon: LayoutDashboard }, { id: 'profile', label: '成长档案', icon: BarChart3 }],
  coach: [{ id: 'reviews', label: '复审中心', icon: ClipboardCheck }, { id: 'questions', label: '题库运营', icon: LibraryBig }, { id: 'learners', label: '学员带教', icon: UsersRound }],
  manager: [{ id: 'overview', label: '带教看板', icon: BarChart3 }],
};
const roleName: Record<Role, string> = { learner: '学员视角', coach: '教练视角', manager: '管理视角' };
const pageTitle: Record<Route, string> = { today: '今日训练', task: '开始作答', feedback: '本题反馈', profile: '成长档案', reviews: '复审中心', questions: '题库运营', learners: '学员带教', overview: '带教看板' };

function StatusTag({ children, kind = 'neutral' }: { children: React.ReactNode; kind?: 'neutral' | 'blue' | 'amber' | 'green' | 'red' }) {
  return <span className={`status-tag status-${kind}`}>{children}</span>;
}
function ScoreItem({ label, score, weight }: { label: string; score: number; weight: string }) {
  return <div className="score-row"><div className="score-meta"><span>{label}</span><span>{weight}</span></div><div className="score-line"><span style={{ width: `${score}%` }} /></div><strong>{score}</strong></div>;
}

export default function Home() {
  const [role, setRole] = useState<Role>('learner');
  const [route, setRoute] = useState<Route>('today');
  const [answer, setAnswer] = useState('');
  const [saveState, setSaveState] = useState<'ready' | 'saving' | 'saved'>('ready');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [submissionStatus, setSubmissionStatus] = useState<'not_started' | 'submitted'>('not_started');
  const [feedbackStatus, setFeedbackStatus] = useState<FeedbackStatus>('pending_review');
  const [finalScore, setFinalScore] = useState(62);
  const [reviews, setReviews] = useState(initialReviews);
  const [selectedReviewId, setSelectedReviewId] = useState(initialReviews[0].id);
  const [reviewScore, setReviewScore] = useState(initialReviews[0].revisedScore);
  const [reviewNote, setReviewNote] = useState(initialReviews[0].note);
  const [reviewEditing, setReviewEditing] = useState(false);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [isLeaving, setIsLeaving] = useState(false);
  const [pendingRole, setPendingRole] = useState<Role | null>(null);
  const [toast, setToast] = useState<string | null>(null);
  const [reviewSearch, setReviewSearch] = useState('');
  const [filterActive, setFilterActive] = useState(false);
  const [assets, setAssets] = useState(initialAssets);
  const [assetTab, setAssetTab] = useState<QuestionTab>('candidate');
  const [assetQuery, setAssetQuery] = useState('');
  const [assetFilter, setAssetFilter] = useState(false);
  const [selectedAssetId, setSelectedAssetId] = useState<string | null>(null);
  const [seedDialogOpen, setSeedDialogOpen] = useState(false);
  const [seedTitle, setSeedTitle] = useState('');
  const [seedKp, setSeedKp] = useState('KP-052');
  const [learnerFilter, setLearnerFilter] = useState(false);
  const [selectedLearnerId, setSelectedLearnerId] = useState(learnerSeed[0].id);
  const [arrangedLearnerIds, setArrangedLearnerIds] = useState<string[]>([]);
  const [cycle, setCycle] = useState<'本周期' | '上一周期'>('本周期');

  const selectedReview = useMemo(() => reviews.find((item) => item.id === selectedReviewId) ?? reviews[0], [reviews, selectedReviewId]);
  const visibleReviews = useMemo(() => reviews.filter((item) => {
    const matchSearch = `${item.learner} ${item.title} ${item.kp}`.toLowerCase().includes(reviewSearch.toLowerCase());
    return matchSearch && (!filterActive || item.kp === 'KP-052');
  }), [reviews, reviewSearch, filterActive]);
  const visibleAssets = useMemo(() => assets.filter((item) => {
    const tabMatch = assetTab === 'seed' ? item.status === 'seed' : assetTab === 'candidate' ? item.status === 'candidate' : item.status === 'running';
    const queryMatch = `${item.title} ${item.kp}`.toLowerCase().includes(assetQuery.toLowerCase());
    return tabMatch && queryMatch && (!assetFilter || item.kp === 'KP-052');
  }), [assets, assetTab, assetQuery, assetFilter]);
  const selectedAsset = useMemo(() => assets.find((item) => item.id === selectedAssetId) ?? null, [assets, selectedAssetId]);
  const selectedLearner = learnerSeed.find((item) => item.id === selectedLearnerId) ?? learnerSeed[0];

  useEffect(() => { if (!toast) return; const timer = window.setTimeout(() => setToast(null), 3500); return () => window.clearTimeout(timer); }, [toast]);
  useEffect(() => {
    if (!answer || submissionStatus === 'submitted') return;
    setSaveState('saving');
    const timer = window.setTimeout(() => setSaveState('saved'), 850);
    return () => window.clearTimeout(timer);
  }, [answer, submissionStatus]);

  const goTo = (next: Route) => {
    if (route === 'task' && answer && submissionStatus !== 'submitted' && next !== 'task') { setIsLeaving(true); return; }
    setRoute(next);
  };
  const switchRole = (nextRole: Role) => {
    if (route === 'task' && answer && submissionStatus !== 'submitted') { setPendingRole(nextRole); setIsLeaving(true); return; }
    setRole(nextRole); setRoute(navByRole[nextRole][0].id);
  };
  const handleSubmit = () => {
    if (answer.trim().length < 24) { setSubmitError('请补充你的判断依据或风险考虑后再提交。'); return; }
    setSubmitError(null); setIsSubmitting(true);
    window.setTimeout(() => { setIsSubmitting(false); setSubmissionStatus('submitted'); setSaveState('saved'); setFeedbackStatus('pending_review'); setFinalScore(62); setRoute('feedback'); setToast('已生成初步反馈，并同步进入教练复审队列。'); }, 950);
  };
  const pickReview = (reviewId: string) => {
    if (reviewEditing) { setToast('当前修订尚未确认，请先完成、取消，或继续处理本单。'); return; }
    const review = reviews.find((item) => item.id === reviewId);
    if (!review) return;
    setSelectedReviewId(reviewId); setReviewScore(review.revisedScore); setReviewNote(review.note);
  };
  const cancelReviewEdit = () => {
    if (!selectedReview) return;
    setReviewScore(selectedReview.revisedScore); setReviewNote(selectedReview.note); setReviewEditing(false); setToast('已取消本次未保存的修订。');
  };
  const resolveReview = () => {
    if (!selectedReview) return;
    const next = reviews.filter((item) => item.id !== selectedReview.id);
    setReviews(next); setSelectedReviewId(next[0]?.id ?? '');
    if (next[0]) { setReviewScore(next[0].revisedScore); setReviewNote(next[0].note); }
    if (selectedReview.id === 'RV-2026-052') {
      setFinalScore(reviewScore); setFeedbackStatus('coach_confirmed'); setSubmissionStatus('submitted');
    }
    setReviewEditing(false); setConfirmOpen(false);
    setToast('已完成复审并回流：反馈、画像与错因记录已同步更新。');
  };
  const publishCandidate = (id: string) => {
    setAssets((items) => items.map((item) => item.id === id ? { ...item, status: 'running', updatedAt: '刚刚' } : item));
    setSelectedAssetId(null); setToast('候选题已通过质检并发布到运行题库。');
  };
  const returnCandidate = (id: string) => {
    const current = assets.find((item) => item.id === id);
    setAssets((items) => [
      ...items.map((item) => item.id === id ? { ...item, status: 'returned', updatedAt: '刚刚' } : item),
      ...(current ? [{ ...current, id: `${current.id}-R`, title: `${current.title}（重生成变体）`, status: 'candidate' as const, updatedAt: '刚刚', tags: [...current.tags, '重生成'] }] : []),
    ]);
    setSelectedAssetId(null); setToast('该候选题已退回，不进入运行题库；可重新生成变体。');
  };
  const generateCandidates = (id: string) => {
    const current = assets.find((item) => item.id === id);
    if (!current) return;
    setAssets((items) => [...items, { ...current, id: `${current.id}-G`, title: `${current.title}（场景变体）`, source: 'AI 泛化', status: 'candidate', updatedAt: '刚刚', tags: [...current.tags, '待质检'] }]);
    setAssetTab('candidate'); setSelectedAssetId(null); setToast('已基于该种子题生成 1 条候选变体，等待教练质检。');
  };
  const createSeed = () => {
    if (!seedTitle.trim()) { setToast('请先填写种子题题干。'); return; }
    setAssets((items) => [{ id: `Q-SEED-${Date.now()}`, title: seedTitle.trim(), kp: seedKp, difficulty: 'L2', source: '教练种子题', status: 'seed', updatedAt: '刚刚', standard: '待教练补充标准答案要点。', tags: ['新建种子题'] }, ...items]);
    setSeedTitle(''); setSeedKp('KP-052'); setSeedDialogOpen(false); setAssetTab('seed'); setToast('种子题已建立。下一步可补充标准要点后发起 AI 泛化。');
  };
  const arrangeTraining = () => { setArrangedLearnerIds((ids) => ids.includes(selectedLearner.id) ? ids : [...ids, selectedLearner.id]); setToast(`已为${selectedLearner.name}标记下一轮巩固方向：${selectedLearner.weak[0]}。`); };

  const renderPage = () => {
    if (route === 'today') return <TodayPage completed={submissionStatus === 'submitted'} onStart={() => goTo('task')} onProfile={() => goTo('profile')} onFeedback={() => goTo('feedback')} />;
    if (route === 'task') return <TaskPage answer={answer} onAnswer={(value) => { setAnswer(value); setSubmitError(null); }} saveState={saveState} onSubmit={handleSubmit} isSubmitting={isSubmitting} onBack={() => goTo('today')} error={submitError} />;
    if (route === 'feedback') return <FeedbackPage status={feedbackStatus} score={finalScore} onNext={() => { setAnswer(''); setSubmissionStatus('not_started'); setRoute('today'); }} onProfile={() => goTo('profile')} />;
    if (route === 'profile') return <ProfilePage coachRevision={feedbackStatus === 'coach_confirmed'} score={finalScore} onFeedback={() => goTo('feedback')} onTrain={() => goTo('today')} />;
    if (route === 'reviews') return <ReviewsPage reviews={visibleReviews} total={reviews.length} selected={selectedReview} selectedId={selectedReviewId} onPick={pickReview} score={reviewScore} setScore={(value) => { setReviewScore(value); setReviewEditing(true); }} note={reviewNote} setNote={(value) => { setReviewNote(value); setReviewEditing(true); }} editing={reviewEditing} onCancelEdit={cancelReviewEdit} onConfirm={() => setConfirmOpen(true)} search={reviewSearch} setSearch={setReviewSearch} filterActive={filterActive} setFilterActive={setFilterActive} />;
    if (route === 'questions') return <QuestionsPage assets={visibleAssets} allAssets={assets} tab={assetTab} setTab={setAssetTab} query={assetQuery} setQuery={setAssetQuery} filter={assetFilter} setFilter={setAssetFilter} selected={selectedAsset} onSelect={setSelectedAssetId} onClose={() => setSelectedAssetId(null)} onNew={() => setSeedDialogOpen(true)} onPublish={publishCandidate} onReturn={returnCandidate} onGenerate={generateCandidates} />;
    if (route === 'learners') return <LearnersPage learners={learnerSeed} selected={selectedLearner} filter={learnerFilter} setFilter={setLearnerFilter} onSelect={setSelectedLearnerId} onArrange={arrangeTraining} arranged={arrangedLearnerIds.includes(selectedLearner.id)} />;
    return <OverviewPage cycle={cycle} setCycle={setCycle} onFocusKP={() => { setRole('coach'); setRoute('learners'); setLearnerFilter(true); }} />;
  };

  return <main className="app-root">
    <aside className="sidebar"><div className="brand-block"><div className="brand-mark">Z</div><div><strong>择小智</strong><span>带教 Agent</span></div></div><div className="sidebar-context"><span className="eyebrow">当前工作区</span><strong>{role === 'learner' ? '新人训练周期' : role === 'coach' ? '教练复审工作区' : '带教运营概览'}</strong></div><nav className="side-nav" aria-label="主导航"><span className="nav-label">{role === 'learner' ? '我的训练' : role === 'coach' ? '教练工作台' : '管理工作台'}</span>{navByRole[role].map((item) => { const Icon = item.icon; const active = route === item.id || ((route === 'task' || route === 'feedback') && item.id === 'today'); return <button key={item.id} className={`nav-item ${active ? 'active' : ''}`} onClick={() => goTo(item.id)}><Icon size={17} strokeWidth={1.8} /><span>{item.label}</span></button>; })}</nav><div className="sidebar-footer"><span className="live-dot" /><span>本地演示模式</span></div></aside>
    <section className="app-content"><header className="topbar"><div><span className="breadcrumb">择小智 / {roleName[role]}</span><h1>{pageTitle[route]}</h1></div><div className="role-switcher" aria-label="演示角色切换"><span>演示角色</span><div className="role-buttons">{(['learner', 'coach', 'manager'] as Role[]).map((item) => <button key={item} className={role === item ? 'selected' : ''} onClick={() => switchRole(item)}>{item === 'learner' ? '学员' : item === 'coach' ? '教练' : '管理'}</button>)}</div><button className="avatar-button" aria-label="账户菜单">HT <ChevronDown size={14} /></button></div></header><section className="page-area">{renderPage()}</section></section>
    {toast && <div className="toast-flag" role="status"><CircleCheck size={18} /><span>{toast}</span><button onClick={() => setToast(null)} aria-label="关闭提示"><X size={16} /></button></div>}
    {confirmOpen && <div className="overlay"><section className="dialog" role="dialog" aria-modal="true" aria-labelledby="confirm-title"><span className="dialog-icon"><ShieldCheck size={22} /></span><h2 id="confirm-title">确认将本次修订回流？</h2><p>本次修订会更新学员画像、错因记录，以及本题的待优化候选信息。AI 初判会被保留为审计记录。</p><div className="dialog-impact"><span>影响对象</span><ul><li>学员 KP 掌握记录</li><li>本题错因记录</li><li>题目资产候选项</li></ul></div><div className="dialog-actions"><button className="button ghost" onClick={() => setConfirmOpen(false)}>继续编辑</button><button className="button primary" onClick={resolveReview}>确认并回流 <ArrowRight size={16} /></button></div></section></div>}
    {isLeaving && <div className="overlay"><section className="dialog compact" role="dialog" aria-modal="true"><h2>保存草稿后离开？</h2><p>当前作答尚未提交，保存后可从“今日训练”继续。</p><div className="dialog-actions"><button className="button ghost" onClick={() => { setPendingRole(null); setIsLeaving(false); }}>留在本页</button><button className="button primary" onClick={() => { setSaveState('saved'); setIsLeaving(false); if (pendingRole) { setRole(pendingRole); setRoute(navByRole[pendingRole][0].id); setPendingRole(null); } else { setRoute('today'); } }}>保存并离开</button></div></section></div>}
    {seedDialogOpen && <SeedDialog title={seedTitle} setTitle={setSeedTitle} kp={seedKp} setKp={setSeedKp} onClose={() => setSeedDialogOpen(false)} onCreate={createSeed} />}
  </main>;
}

function TodayPage({ completed, onStart, onProfile, onFeedback }: { completed: boolean; onStart: () => void; onProfile: () => void; onFeedback: () => void }) {
  return <div className="page-grid learner-grid"><section className="focus-panel"><div className="panel-topline"><StatusTag kind={completed ? 'green' : 'blue'}>{completed ? '本周期第 01 题已完成' : '第 01 题 / 共 05 题'}</StatusTag><span>训练任务 · 自适应选题</span></div><div className="focus-copy"><p className="eyebrow">{completed ? '当前训练已回流' : '今日需要巩固'}</p><h2>{completed ? '本题已完成，正在等待下一轮训练规划。' : trainingQuestion.title}</h2><p>{completed ? '系统会依据本题结果和你的画像重新安排后续训练；本 Demo 不会虚构下一道题。' : trainingQuestion.scenario}</p></div>{completed ? <div className="reason-box"><CircleCheck size={17} /><div><strong>已留下训练证据</strong><span>本题的反馈、错因与学习画像已进入本周期记录。</span></div></div> : <div className="reason-box"><Sparkles size={17} /><div><strong>为什么是这道题</strong><span>你在最近一次训练中，对“业务规则与空间边界”的判断依据不够完整。</span></div></div>}<div className="meta-row"><StatusTag>{trainingQuestion.kp}</StatusTag><StatusTag>{trainingQuestion.difficulty}</StatusTag><span><Clock3 size={15} /> {trainingQuestion.duration}</span></div>{completed ? <><button className="button primary large" onClick={onFeedback}>查看本题反馈 <ArrowRight size={17} /></button><button className="button ghost slim" onClick={onProfile}>查看成长档案</button></> : <button className="button primary large" onClick={onStart}>开始训练 <ArrowRight size={17} /></button>}</section><aside className="context-column"><section className="side-card"><div className="card-heading"><span>本周期进度</span><strong>{completed ? '1 / 5' : '0 / 5'}</strong></div><div className="progress-track"><span style={{ width: completed ? '20%' : '4%' }} /></div><p>完成当前训练后，系统会根据你的作答更新下一题难度。</p></section><section className="side-card"><div className="card-heading"><span>当前需巩固</span><button onClick={onProfile}>查看档案</button></div><ul className="weak-list"><li><span>混采区动线</span><StatusTag kind="amber">需巩固</StatusTag></li><li><span>临时物料边界</span><StatusTag kind="amber">需巩固</StatusTag></li><li><span>转播协同</span><StatusTag>观察中</StatusTag></li></ul></section><section className="coach-note"><ShieldCheck size={18} /><p><strong>教练提示</strong>先判断规则与责任边界，再讨论空间能否压缩。</p></section></aside></div>;
}

function TaskPage({ answer, onAnswer, saveState, onSubmit, isSubmitting, onBack, error }: { answer: string; onAnswer: (value: string) => void; saveState: 'ready' | 'saving' | 'saved'; onSubmit: () => void; isSubmitting: boolean; onBack: () => void; error: string | null }) {
  const saveLabel = answer ? saveState === 'saving' ? '正在自动保存' : '已自动保存 · 刚刚' : '未开始作答';
  return <div className="page-grid learner-grid task-layout"><section className="answer-panel"><div className="task-toolbar"><button className="back-button" onClick={onBack}><ArrowLeft size={16} /> 返回今日训练</button><span>第 01 / 05 题</span><span className={`save-state ${saveState}`}><span />{saveLabel}</span></div><div className="question-block"><span className="eyebrow">业务情境判断</span><h2>{trainingQuestion.title}</h2><p>{trainingQuestion.scenario}</p></div><details className="reference-disclosure"><summary><BookOpen size={16} /> 查看关联参考资料 <ChevronDown size={16} /></summary><div><strong>参考方向</strong><p>确认赛事规程、媒体动线、转播权益与安保边界后，才能判断混采区是否可替代或取消。</p></div></details><label className="answer-field"><span>你的判断与依据</span><textarea value={answer} onChange={(event) => onAnswer(event.target.value)} placeholder="请说明：你的结论是什么？需要确认哪些规则、角色和风险？" disabled={isSubmitting} aria-invalid={Boolean(error)} /><small>{answer.length} 字 · 建议先给结论，再补充判断依据</small>{error && <span className="inline-error"><CircleAlert size={15} /> {error}</span>}</label><div className="answer-action"><p><CircleAlert size={16} /> AI 会依据评分细则与业务规则摘要生成反馈；不确定的情况将交由教练复核。</p><button className="button primary" onClick={onSubmit} disabled={isSubmitting}>{isSubmitting ? <><LoaderCircle className="spin" size={16} /> 正在生成反馈</> : <>提交作答 <ArrowRight size={16} /></>}</button></div></section><aside className="context-column"><section className="side-card"><span className="eyebrow">本题考点</span><h3>{trainingQuestion.kp}</h3><p>{trainingQuestion.difficulty}</p></section><section className="side-card"><div className="card-heading"><span>评分说明</span><StatusTag>共 100 分</StatusTag></div><ul className="rubric-list"><li><span>准确性</span><strong>40%</strong></li><li><span>完整性</span><strong>30%</strong></li><li><span>风险意识</span><strong>20%</strong></li><li><span>沟通表达</span><strong>10%</strong></li></ul></section><section className="side-card"><div className="card-heading"><span>任务进度</span><strong>01 / 05</strong></div><div className="progress-track"><span style={{ width: '20%' }} /></div></section></aside></div>;
}

function FeedbackPage({ status, score, onNext, onProfile }: { status: FeedbackStatus; score: number; onNext: () => void; onProfile: () => void }) {
  const confirmed = status === 'coach_confirmed';
  return <div className="page-grid learner-grid"><section className="feedback-panel"><div className="feedback-status"><StatusTag kind={confirmed ? 'green' : 'amber'}>{confirmed ? '教练已确认' : '已同步教练复核'}</StatusTag><span>{confirmed ? '反馈已依据教练修订更新' : '当前反馈供你先参考，教练复核后会更新最终结论'}</span></div><div className="feedback-score"><div><span className="eyebrow">本题得分</span><strong>{score}</strong><span>/ 100</span></div><p>{confirmed ? '结论方向正确，但需要补全赛事规则、媒体动线和责任边界的确认动作。' : '你的结论有方向，但当前判断依据不足以支撑方案落地。'}</p></div><section className="score-card"><ScoreItem label="准确性" score={confirmed ? 60 : 68} weight="40%" /><ScoreItem label="完整性" score={confirmed ? 48 : 56} weight="30%" /><ScoreItem label="风险意识" score={confirmed ? 55 : 60} weight="20%" /><ScoreItem label="沟通表达" score={68} weight="10%" /></section><div className="feedback-columns"><section><h3>做得好的点</h3><ul><li>识别到了 FOP 空间紧张这一现实约束。</li><li>提出了将采访区域外移的备选方向。</li></ul></section><section><h3>需要修正的点</h3><ul><li>不能仅以“媒体能进入”判断方案可行。</li><li>需先确认赛事规程、转播权益与安保边界。</li><li>应补充替代动线是否影响赛后媒体流程。</li></ul></section></div><details className="reference-disclosure"><summary><FileText size={16} /> 查看判分依据 <ChevronDown size={16} /></summary><div><strong>标准要点</strong><p>混采区是否存在并非单一空间问题，必须结合赛事规程、媒体运行、转播及安保边界共同判断。</p><strong>关联规则</strong><p>涉及媒体动线变更时，应先完成赛事方、媒体运行、转播与安保多方确认。</p></div></details></section><aside className="context-column"><section className="side-card"><span className="eyebrow">本题考点</span><h3>混采区动线</h3><p>当前掌握状态：<StatusTag kind="amber">需巩固</StatusTag></p></section><section className="side-card"><span className="eyebrow">下一步建议</span><h3>先补全“规则—动线—责任”判断顺序</h3><p>下一题将由 Planner 基于更新后的画像重新选择。</p></section><button className="button primary full" onClick={onNext}>返回训练首页 <ArrowRight size={16} /></button><button className="button ghost full" onClick={onProfile}>查看成长档案</button></aside></div>;
}

function ProfilePage({ coachRevision, score, onFeedback, onTrain }: { coachRevision: boolean; score: number; onFeedback: () => void; onTrain: () => void }) {
  const [openKP, setOpenKP] = useState<string | null>(null);
  const weak = [{ kp: 'KP-052 · 混采区动线', why: '规则确认不足，容易把空间判断当成唯一前提。', priority: '优先' }, { kp: 'KP-064 · 临时物料边界', why: '风险判断不完整，未形成跨方确认顺序。', priority: '优先' }, { kp: 'KP-031 · 转播协同', why: '需要更多案例练习验证迁移能力。', priority: '观察' }];
  return <div className="profile-page"><section className="profile-hero"><div><span className="eyebrow">个人训练画像</span><h2>下一步，把判断依据补完整。</h2><p>顶岗准备度由训练表现、KP 掌握情况和教练修订共同构成，不是单次得分。</p></div><div className="readiness"><span>顶岗准备度</span><strong>{coachRevision ? '56' : '57'}<small>/ 100</small></strong><div className="progress-track"><span style={{ width: coachRevision ? '56%' : '57%' }} /></div><p>当前优先补强：空间边界与跨方协同</p></div></section><div className="profile-grid"><section className="content-card"><div className="card-heading"><h3>本周期训练轨迹</h3><StatusTag>最近 5 次</StatusTag></div><div className="timeline"><button onClick={onFeedback}><span className="timeline-dot amber" /><div><strong>{trainingQuestion.title}</strong><small>{coachRevision ? `教练已确认 · ${score} 分 · 今日` : '待教练复核 · 今日'}</small></div><ArrowRight size={16} /></button><div><span className="timeline-dot" /><div><strong>临时物料变更确认</strong><small>已完成 · 昨日</small></div></div><div><span className="timeline-dot" /><div><strong>FOP 区域基础认知</strong><small>已完成 · 3 天前</small></div></div></div></section><section className="content-card"><div className="card-heading"><h3>当前需巩固</h3><button onClick={onTrain}>去训练</button></div><ul className="profile-weak">{weak.map((item) => <li key={item.kp} className={openKP === item.kp ? 'expanded' : ''}><button className="weak-button" onClick={() => setOpenKP(openKP === item.kp ? null : item.kp)}><div><strong>{item.kp}</strong><span>{openKP === item.kp ? item.why : item.priority === '优先' ? '点击查看判断依据' : '需要更多案例练习'}</span></div><StatusTag kind={item.priority === '优先' ? 'amber' : 'neutral'}>{item.priority}</StatusTag></button></li>)}</ul></section></div>{coachRevision ? <section className="coach-revision"><CircleCheck size={20} /><div><span className="eyebrow">最近一次教练修订</span><h3>已补充“媒体动线与责任边界”作为本题必答判断项</h3><p>该修订已更新到你的 KP-052 学习证据中，并会影响后续选题。</p></div></section> : <section className="coach-revision muted"><Clock3 size={20} /><div><span className="eyebrow">人工复审状态</span><h3>当前暂无已完成的教练修订</h3><p>若本题需要人工判断，教练确认后会在这里显示对你画像的影响。</p></div></section>}</div>;
}

function ReviewsPage({ reviews, total, selected, selectedId, onPick, score, setScore, note, setNote, editing, onCancelEdit, onConfirm, search, setSearch, filterActive, setFilterActive }: { reviews: typeof initialReviews; total: number; selected: typeof initialReviews[number] | undefined; selectedId: string; onPick: (id: string) => void; score: number; setScore: (value: number) => void; note: string; setNote: (value: string) => void; editing: boolean; onCancelEdit: () => void; onConfirm: () => void; search: string; setSearch: (value: string) => void; filterActive: boolean; setFilterActive: (value: boolean) => void }) {
  if (total === 0) return <section className="empty-state"><CircleCheck size={28} /><h2>当前没有待复审单</h2><p>已分配给你的复审任务已处理完成。新的高风险或低置信任务会在这里出现。</p></section>;
  return <div className="review-page"><div className="review-tools"><div><span className="eyebrow">教练工作台</span><h2>待处理 <strong>{total}</strong> 项</h2></div><div className="toolbar-actions"><label className="search-box"><Search size={16} /><input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="搜索题目、KP 或学员" /></label><button className={`filter-button ${filterActive ? 'active' : ''}`} onClick={() => setFilterActive(!filterActive)}><Filter size={16} /> {filterActive ? 'KP-052' : '筛选'} {filterActive && <span>1</span>}</button>{filterActive && <button className="clear-filter" onClick={() => setFilterActive(false)}>清除全部</button>}</div></div>{reviews.length === 0 ? <section className="empty-state compact-empty"><Search size={24} /><h2>没有匹配的复审单</h2><p>调整关键词或清除筛选后再试。</p></section> : <div className="review-workspace"><aside className="review-queue">{reviews.map((review) => <button key={review.id} className={`review-item ${review.id === selectedId ? 'selected' : ''}`} onClick={() => onPick(review.id)}><div><StatusTag kind="amber">{review.risk}</StatusTag><span>{review.waiting}</span></div><strong>{review.title}</strong><p>{review.learner} · {review.kp}</p></button>)}</aside>{selected && <section className="review-detail"><div className="privacy-notice"><ShieldCheck size={16} /> 仅限本单复审用途，不提供导出或复制。</div><div className="review-section"><span className="eyebrow">题目与标准要点</span><h2>{selected.title}</h2><p>需先判断赛事规程、媒体动线、转播权益与安保边界，再决定是否可以采用替代方案。</p></div><div className="review-section"><span className="eyebrow">学员作答 · 只读</span><blockquote>{selected.answer}</blockquote></div><div className="review-section score-review"><div><span className="eyebrow">AI 初判</span><h3>{selected.aiScore} / 100</h3><p>{selected.note}</p></div><div className="ai-score-grid"><span>准确性 68</span><span>完整性 56</span><span>风险意识 60</span><span>表达 68</span></div></div><div className="review-edit"><div className="card-heading"><div><span className="eyebrow">教练修订</span><h3>{editing ? '修订中' : '等待确认'}</h3></div><StatusTag kind={editing ? 'blue' : 'neutral'}>{editing ? '未回流' : '未修改'}</StatusTag></div><label>最终总分<input type="number" min="0" max="100" value={score} onChange={(event) => setScore(Number(event.target.value))} /></label><label>错因与补充建议<textarea value={note} onChange={(event) => setNote(event.target.value)} /></label>{editing && <button className="text-action" onClick={onCancelEdit}>取消本次修订</button>}</div></section>}<aside className="impact-panel"><span className="eyebrow">回流影响</span><h3>确认后将更新</h3><ul><li><Check size={15} /> 学员 KP 掌握记录</li><li><Check size={15} /> 本题错因记录</li><li><Check size={15} /> 题目资产候选项</li></ul><p>AI 初判与本次修订会同时保留，便于后续回溯。</p><button className="button primary full" onClick={onConfirm} disabled={!editing}>确认并回流 <ArrowRight size={16} /></button></aside></div>}</div>;
}

function QuestionsPage({ assets, allAssets, tab, setTab, query, setQuery, filter, setFilter, selected, onSelect, onClose, onNew, onPublish, onReturn, onGenerate }: { assets: QuestionAsset[]; allAssets: QuestionAsset[]; tab: QuestionTab; setTab: (tab: QuestionTab) => void; query: string; setQuery: (value: string) => void; filter: boolean; setFilter: (value: boolean) => void; selected: QuestionAsset | null; onSelect: (id: string) => void; onClose: () => void; onNew: () => void; onPublish: (id: string) => void; onReturn: (id: string) => void; onGenerate: (id: string) => void }) {
  const count = (status: QuestionStatus) => allAssets.filter((item) => item.status === status).length;
  const statusLabel = (item: QuestionAsset) => item.status === 'seed' ? ['种子题', 'blue'] as const : item.status === 'candidate' ? ['待质检', 'amber'] as const : ['运行中', 'green'] as const;
  return <section className="table-page"><div className="table-header"><div><span className="eyebrow">教练工作台</span><h2>题库运营</h2><p>种子题定义知识边界；候选题经质检后才能进入运行题库。</p></div><button className="button primary" onClick={onNew}><Plus size={16} /> 新建种子题</button></div><div className="tabs"><button className={tab === 'seed' ? 'active' : ''} onClick={() => { setTab('seed'); onClose(); }}>种子题 <span>{count('seed')}</span></button><button className={tab === 'candidate' ? 'active' : ''} onClick={() => { setTab('candidate'); onClose(); }}>候选题 <span>{count('candidate')}</span></button><button className={tab === 'running' ? 'active' : ''} onClick={() => { setTab('running'); onClose(); }}>运行中 <span>{count('running')}</span></button></div><div className="asset-toolbar"><label className="search-box"><Search size={16} /><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="搜索题目或 KP" /></label><button className={`filter-button ${filter ? 'active' : ''}`} onClick={() => setFilter(!filter)}><Filter size={16} /> {filter ? 'KP-052' : 'KP 筛选'}</button>{filter && <button className="clear-filter" onClick={() => setFilter(false)}>清除全部</button>}</div><div className={`asset-layout ${selected ? 'with-drawer' : ''}`}><div className="data-table"> <div className="table-row head"><span>题目</span><span>KP</span><span>难度</span><span>来源</span><span>状态</span></div>{assets.length ? assets.map((item) => { const [label, kind] = statusLabel(item); return <button className={`table-row row-button ${selected?.id === item.id ? 'selected' : ''}`} key={item.id} onClick={() => onSelect(item.id)}><strong>{item.title}</strong><span>{item.kp}</span><span>{item.difficulty}</span><span>{item.source}</span><StatusTag kind={kind}>{label}</StatusTag></button>; }) : <div className="table-empty">当前筛选下没有题目。清除筛选或切换题库状态后再试。</div>}</div>{selected && <aside className="asset-drawer"><div className="drawer-head"><div><span className="eyebrow">题目详情</span><h3>{selected.title}</h3></div><button className="icon-button" onClick={onClose} aria-label="关闭题目详情"><X size={16} /></button></div><div className="drawer-section"><span className="eyebrow">标准要点</span><p>{selected.standard}</p></div><div className="drawer-section"><span className="eyebrow">元信息</span><dl><div><dt>KP</dt><dd>{selected.kp}</dd></div><div><dt>难度</dt><dd>{selected.difficulty}</dd></div><div><dt>来源</dt><dd>{selected.source}</dd></div><div><dt>更新时间</dt><dd>{selected.updatedAt}</dd></div></dl></div><div className="drawer-section"><span className="eyebrow">标签</span><div className="tag-list">{selected.tags.map((tag) => <StatusTag key={tag}>{tag}</StatusTag>)}</div></div>{selected.status === 'candidate' && <div className="drawer-actions"><button className="button primary full" onClick={() => onPublish(selected.id)}><Check size={16} /> 通过并发布</button><button className="button ghost full" onClick={() => onReturn(selected.id)}><RotateCcw size={16} /> 退回并重生成</button></div>}{selected.status === 'seed' && <div className="drawer-actions"><button className="button primary full" onClick={() => onGenerate(selected.id)}><Sparkles size={16} /> 泛化 1 条候选变体</button></div>}{selected.status === 'running' && <p className="drawer-caption">运行中的题目可作为 Planner 自适应选题的候选来源。</p>}</aside>}</div></section>;
}

function LearnersPage({ learners, selected, filter, setFilter, onSelect, onArrange, arranged }: { learners: typeof learnerSeed; selected: typeof learnerSeed[number]; filter: boolean; setFilter: (value: boolean) => void; onSelect: (id: string) => void; onArrange: () => void; arranged: boolean }) {
  const visible = filter ? learners.filter((item) => item.kind === 'amber') : learners;
  return <section className="table-page"><div className="table-header"><div><span className="eyebrow">教练工作台</span><h2>学员带教</h2><p>默认看带教摘要；完整原始作答只在被分配的复审单内可见。</p></div><button className={`filter-button ${filter ? 'active' : ''}`} onClick={() => setFilter(!filter)}><SlidersHorizontal size={16} /> {filter ? '仅看需关注' : '筛选关注状态'}</button></div><div className="learner-layout"><div className="learner-list">{visible.map((learner) => <button className={`learner-record ${selected.id === learner.id ? 'selected' : ''}`} key={learner.id} onClick={() => onSelect(learner.id)}><span className="learner-avatar">{learner.initials}</span><span><strong>{learner.name}</strong><small>当前训练：{learner.progress}</small></span><StatusTag kind={learner.kind}>{learner.status}</StatusTag><em>薄弱点：{learner.weak.join('、')}</em></button>)}{visible.length === 0 && <div className="table-empty">暂无符合条件的学员，调整筛选后再查看。</div>}</div><aside className="learner-summary"><span className="eyebrow">带教摘要 · {selected.name}</span><h3>{arranged ? '已安排巩固训练' : selected.status}</h3><div className="summary-item"><span>训练进度</span><strong>{selected.progress}</strong></div><div className="summary-item"><span>当前薄弱 KP</span><ul>{selected.weak.map((item) => <li key={item}>{item}</li>)}</ul></div><div className="summary-item"><span>最近反馈</span><p>{selected.recent}</p></div><div className="summary-item"><span>建议动作</span><p>{selected.suggestion}</p></div><button className="button primary full" onClick={onArrange} disabled={arranged}>{arranged ? <><CircleCheck size={16} /> 已安排巩固训练</> : <><Send size={16} /> 安排一次巩固训练</>}</button></aside></div><p className="privacy-caption"><ShieldCheck size={15} /> 此页仅展示带教摘要；原始作答仅能在被分配的复审单内查看。</p></section>;
}

function OverviewPage({ cycle, setCycle, onFocusKP }: { cycle: '本周期' | '上一周期'; setCycle: (cycle: '本周期' | '上一周期') => void; onFocusKP: () => void }) {
  const current = cycle === '本周期';
  return <section className="overview-page"><div className="table-header"><div><span className="eyebrow">管理工作台</span><h2>带教看板</h2><p>仅展示聚合信号，不包含个人作答或教练备注原文。</p></div><div className="segmented"><button className={current ? 'active' : ''} onClick={() => setCycle('本周期')}>本周期</button><button className={!current ? 'active' : ''} onClick={() => setCycle('上一周期')}>上一周期</button></div></div><div className="metric-grid"><article><span>训练完成率</span><strong>{current ? '72%' : '64%'}</strong><p>{current ? '较上一周期 + 8%' : '上一周期聚合口径'}</p></article><article><span>待复审负荷</span><strong>{current ? '6' : '9'}</strong><p>{current ? '其中 2 项需优先处理' : '负荷较高，需关注排班'}</p></article><button className="metric-button" onClick={onFocusKP}><span>高频薄弱 KP</span><strong>KP-052</strong><p>混采区动线 · 查看需关注学员 →</p></button><article><span>就绪状态</span><strong>{current ? '稳定' : '观察'}</strong><p>需持续观察新人首轮训练</p></article></div><section className="trend-panel"><div><span className="eyebrow">风险趋势</span><h3>待复审与已解决</h3></div><div className="trend-bars"><span style={{ height: current ? '38%' : '52%' }} /><span style={{ height: current ? '56%' : '64%' }} /><span style={{ height: current ? '43%' : '58%' }} /><span className="resolved" style={{ height: current ? '70%' : '44%' }} /><span className="resolved" style={{ height: current ? '82%' : '61%' }} /></div><p>管理动作建议：优先处理待复审负荷，同时围绕 KP-052 安排规则判断型巩固训练。所有数据均为 Demo Mock 聚合口径。</p></section></section>;
}

function SeedDialog({ title, setTitle, kp, setKp, onClose, onCreate }: { title: string; setTitle: (value: string) => void; kp: string; setKp: (value: string) => void; onClose: () => void; onCreate: () => void }) {
  return <div className="overlay"><section className="dialog seed-dialog" role="dialog" aria-modal="true" aria-labelledby="seed-title"><span className="dialog-icon"><FilePlus2 size={22} /></span><h2 id="seed-title">新建种子题</h2><p>种子题用于定义行业判断边界。建立后可在后续流程中发起 AI 泛化；本 Demo 不调用真实模型。</p><label>题干<input autoFocus value={title} onChange={(event) => setTitle(event.target.value)} placeholder="例如：某赛项临时变更时如何确认责任边界？" /></label><label>关联 KP<select value={kp} onChange={(event) => setKp(event.target.value)}><option>KP-052</option><option>KP-064</option><option>KP-031</option></select></label><div className="dialog-actions"><button className="button ghost" onClick={onClose}>取消</button><button className="button primary" onClick={onCreate}>建立种子题 <ArrowRight size={16} /></button></div></section></div>;
}
