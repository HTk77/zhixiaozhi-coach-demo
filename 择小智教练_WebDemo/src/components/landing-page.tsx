import Link from 'next/link';
import {
  ArrowRight, BadgeCheck, BookOpenCheck, Bot, BrainCircuit, CheckCircle2,
  ChevronRight, ClipboardCheck, Gauge, LockKeyhole, Route, ShieldCheck,
  Sparkles, Target, UserRoundCheck,
} from 'lucide-react';

const benefits = [
  {
    icon: Gauge,
    index: '01',
    title: '把重复带教交给系统',
    copy: 'AI 承担日常训练、规则依据与初评，教练把时间留给高风险判断和真正需要经验的地方。',
  },
  {
    icon: Target,
    index: '02',
    title: '让训练围绕薄弱项发生',
    copy: '训练计划不是固定题单，而是围绕知识点、难度与已知薄弱项组织下一次练习。',
  },
  {
    icon: Route,
    index: '03',
    title: '让经验变成可追溯资产',
    copy: '从种子题、候选题抽检到最终复审，每次人工判断都能成为后续训练与知识改进的依据。',
  },
];

const flow = [
  { icon: BookOpenCheck, label: '01', title: '教练定义边界', copy: '录入场景题、KP 与参考要点，先把专业判断写清楚。' },
  { icon: Sparkles, label: '02', title: 'AI 泛化候选题', copy: '只在既定字段和规则内扩题，不直接污染运行题库。' },
  { icon: ClipboardCheck, label: '03', title: '抽检后才可发布', copy: '逐题记录通过或退回；存在问题的批次不能绕过质量门。' },
  { icon: BrainCircuit, label: '04', title: '按画像组织训练', copy: '从已发布题库中选择训练题，并说明为什么轮到这道题。' },
  { icon: UserRoundCheck, label: '05', title: '教练终裁并回流', copy: 'AI 初评仅作过程记录；教练结论成为最终反馈与画像证据。' },
];

const faqs = [
  ['AI 会替教练做最终判断吗？', '不会。AI 只负责规则依据、初评与风险提示；最终评分和结论必须由被分配教练确认。'],
  ['AI 泛化题会直接进入学员训练吗？', '不会。每一批候选题都要抽检；存在退回样本时，整批发布会被锁定。'],
  ['业务规则和学员作答安全吗？', '当前为本地 Mock Demo。正式版需要企业 SSO、服务端权限、审计日志与数据保留策略，不能只靠前端隐藏。'],
];

export function LandingPage() {
  return <main className="landing-page">
    <header className="landing-header">
      <Link className="landing-brand" href="/" aria-label="择小智教练首页">
        <span className="landing-mark">Z</span>
        <span><strong>择小智教练</strong><small>AI Coaching Agent</small></span>
      </Link>
      <nav aria-label="官网导航">
        <a href="#value">为什么需要</a>
        <a href="#how-it-works">如何运转</a>
        <a href="#product-demo">产品 Demo</a>
      </nav>
      <Link className="landing-login" href="/demo">登录体验 <ArrowRight size={15} /></Link>
    </header>

    <section className="landing-hero" id="top">
      <div className="hero-copy">
        <div className="landing-kicker"><span />赛事行业新人带教 · 内部 AI 工作台</div>
        <h1>让新人先在低风险场景里，<em>练会高风险判断。</em></h1>
        <p>择小智教练把资深项目经理的判断经验，转成可训练、可复审、可回流的带教闭环。AI 扛训练量，教练做最终判断。</p>
        <div className="hero-actions">
          <Link className="landing-primary" href="/demo">体验带教闭环 <ArrowRight size={17} /></Link>
          <a className="landing-secondary" href="#how-it-works">先看它怎么工作 <ChevronRight size={17} /></a>
        </div>
        <div className="hero-assurance"><ShieldCheck size={18} /><span>不以 AI 初评替代教练结论 · 不让泛化题绕过质量门</span></div>
      </div>
      <div className="hero-product" aria-label="产品工作台示意图">
        <div className="hero-browser-bar"><span /><span /><span /><p>择小智 / 今日训练</p></div>
        <div className="hero-workbench">
          <aside><div className="mini-brand">Z</div><span className="active">◎</span><span>◫</span><span>◌</span></aside>
          <section>
            <div className="mini-title"><span>本次训练计划</span><b>01 / 01</b></div>
            <div className="mini-question"><small>KP-052 · 混采区动线</small><strong>FOP 区域是否一定要存在混合采访区域？</strong><p>系统依据近期掌握证据不足，安排本次场景判断训练。</p></div>
            <div className="mini-reason"><BrainCircuit size={16} /><span>Planner 已完成：KP、难度与题量规划</span></div>
            <div className="mini-button">开始本次训练 <ArrowRight size={14} /></div>
          </section>
        </div>
        <div className="hero-float-card"><span>AI 初评</span><strong>72<small>/100</small></strong><p>高风险判断 · 转教练复审</p></div>
      </div>
    </section>

    <section className="landing-section problem-section" id="value">
      <div className="section-heading"><span>01 / Problem & Value</span><h2>赛事带教难的，不是有没有题，<br />而是经验没法被安全地复用。</h2></div>
      <div className="problem-grid">
        <article><span>01</span><h3>师傅带不动</h3><p>资深项目经理被一线交付占满，传统师徒制难以同时覆盖更多新人。</p></article>
        <article><span>02</span><h3>新人慢不起、错不起</h3><p>赛事现场窗口短，规则与责任方复杂；很多判断一旦进入执行阶段，返工成本很高。</p></article>
        <article><span>03</span><h3>Know-how 传不下来</h3><p>业务规则、典型案例与反常识判断散落在经验和资料里，难以形成训练资产。</p></article>
      </div>
    </section>

    <section className="landing-section benefits-section">
      <div className="section-heading compact"><span>02 / Benefits</span><h2>不是堆一个 AI 功能，<br />而是把带教方式换一套。</h2></div>
      <div className="benefit-grid">{benefits.map(({ icon: Icon, index, title, copy }) => <article key={index}><div><span>{index}</span><Icon size={23} /></div><h3>{title}</h3><p>{copy}</p></article>)}</div>
    </section>

    <section className="landing-section how-section" id="how-it-works">
      <div className="section-heading"><span>03 / How It Works</span><h2>一条闭环，先管住知识质量，<br />再把训练结果带回知识系统。</h2></div>
      <ol className="flow-list">{flow.map(({ icon: Icon, label, title, copy }, index) => <li key={label}><div className="flow-index">{label}</div><div className="flow-icon"><Icon size={20} /></div><div><h3>{title}</h3><p>{copy}</p></div>{index < flow.length - 1 && <ArrowRight className="flow-arrow" size={17} />}</li>)}</ol>
    </section>

    <section className="landing-section demo-section" id="product-demo">
      <div className="demo-callout"><div><span>04 / Product Demo</span><h2>不是概念图。<br />两端工作流已经可以跑起来。</h2><p>在可交互 Demo 中，可以完成学员作答、AI 初评、教练复审、最终反馈、种子题入库与批次抽检。</p><Link className="landing-primary" href="/demo">进入可交互 Demo <ArrowRight size={17} /></Link></div><div className="demo-checks"><p><CheckCircle2 size={17} /> 学员：训练计划 → 作答 → 初评 / 最终反馈</p><p><CheckCircle2 size={17} /> 教练：种子题 → 候选批次 → 抽检 → 发布</p><p><CheckCircle2 size={17} /> 权限：原答仅在指定复审详情中打开</p></div></div>
      <div className="demo-strip"><article><span>LEARNER</span><strong>训练不是固定题单</strong><p>每一题带着目标 KP、难度和计划理由进入学员端。</p></article><article><span>COACH</span><strong>复审不是补锅</strong><p>教练的修订会形成最终结论，并成为画像与知识改进的输入。</p></article><article><span>QUALITY GATE</span><strong>题库不是模型直灌</strong><p>候选题抽检后才能发布，退回理由必须留痕。</p></article></div>
    </section>

    <section className="landing-section proof-section">
      <div className="section-heading compact"><span>05 / Trust by Design</span><h2>现在不拿虚构用户数背书，<br />先把可信机制摆在台面上。</h2><p>本项目是可交互 P0 Demo；所有人物、分数和题目均为 Mock 数据。这里展示的是已实现的产品边界，不冒充线上经营结果。</p></div>
      <div className="proof-grid"><article><BadgeCheck size={23} /><h3>规则先于生成</h3><p>教练先定义题干、KP、难度与参考要点，AI 不自由补业务边界。</p></article><article><LockKeyhole size={23} /><h3>权限先于展示</h3><p>学员原答不是列表字段，只对被分配的复审教练最小范围开放。</p></article><article><Bot size={23} /><h3>人先于最终结论</h3><p>AI 初评保留作审计对照，但不能覆盖教练最终裁决。</p></article></div>
    </section>

    <section className="landing-section faq-section">
      <div className="section-heading compact"><span>06 / Objections</span><h2>真正落地前，<br />先把不该承诺的边界说清楚。</h2></div>
      <div className="faq-list">{faqs.map(([question, answer], index) => <details key={question} open={index === 0}><summary><span>{String(index + 1).padStart(2, '0')}</span>{question}<ChevronRight size={18} /></summary><p>{answer}</p></details>)}</div>
    </section>

    <section className="landing-final-cta">
      <span>07 / Final CTA</span><h2>从一张训练题开始，<br />把带教经验做成可复用的系统。</h2>
      <p>进入 Demo，分别以学员和教练身份体验这条闭环。</p>
      <Link className="landing-primary light" href="/demo">立即体验择小智教练 <ArrowRight size={17} /></Link>
    </section>

    <footer className="landing-footer"><div className="landing-brand"><span className="landing-mark">Z</span><span><strong>择小智教练</strong><small>AI Coaching Agent · P0 Demo</small></span></div><p>赛事行业新人项目经理 AI 带教系统 · 本地演示数据</p></footer>
  </main>;
}
