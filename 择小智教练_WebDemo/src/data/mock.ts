import type { DemoState, ReviewCase, TrainingPlan } from '../types/domain';

export const DEMO_STORAGE_KEY = 'zhixiaozhi-p0-demo-state';

export const learner = {
  id: 'learner-001',
  name: '陈雨',
  title: '新人项目经理',
  phase: '顶岗培养 · 第 4 天',
};

export const coach = {
  id: 'coach-001',
  name: '周教练',
  title: '资深项目经理',
};

export const trainingPlan: TrainingPlan = {
  id: 'plan-demo-001',
  studentId: learner.id,
  targetKp: 'KP-052',
  targetKpName: '混采区动线',
  reasonSummary: '近期在“媒体动线与安全边界”的判断上遗漏关键确认项，本轮先用一题完成针对性纠偏。',
  difficulty: '进阶 · 场景判断',
  plannedCount: 1,
  estimatedMinutes: 8,
};

export const trainingTask = {
  id: 'task-001',
  planId: trainingPlan.id,
  title: 'FOP 区域是否一定要存在混合采访区域？',
  scenario: '某赛事场馆的 FOP 区域空间紧张，赛事方希望取消混合采访区域，把采访全部安排到看台外通道。作为新人项目经理，你需要判断这个方案是否可行，并说明需要补充确认的关键条件。',
  prompt: '请先给出你的判断，再按“规则依据—影响范围—需要谁确认”说明理由。',
  ruleSummary: '混采区动线调整需同时核对赛事规程、媒体动线、转播权益和安保边界；任何一项未确认时，不应直接作出取消结论。',
};

export const aiInitialResult = {
  score: 72,
  dimensions: {
    accuracy: 30,
    completeness: 22,
    riskAwareness: 12,
    communication: 8,
  },
  errorTags: ['遗漏安全边界确认'],
  evidence: [
    { id: 'RULE-014', summary: '临电区域的围挡与媒体动线调整，需同步说明安全距离与隔离措施。' },
    { id: 'KP-052', summary: '混采区替代方案必须先完成赛事规程、媒体与转播责任方的确认。' },
  ],
  reviewReason: '本题涉及高风险安全边界，且关键确认项覆盖不足，需要教练复核。',
};

export const reviewCase: ReviewCase = {
  id: 'review-001',
  submissionId: 'submission-001',
  assignedCoachId: coach.id,
  learnerName: learner.name,
  learnerId: learner.id,
  taskTitle: trainingTask.title,
  taskKp: trainingPlan.targetKp,
  riskReason: aiInitialResult.reviewReason,
  aiScore: aiInitialResult.score,
  aiDimensions: aiInitialResult.dimensions,
  aiEvidence: aiInitialResult.evidence,
};

export const DEFAULT_ANSWER = '我认为不能直接取消混合采访区域。需要先核对赛事规程中对采访区的要求，并确认媒体动线是否会与观众、运动员和安保区域发生冲突；同时要与转播和安保责任方确认替代通道是否满足时效与安全边界。完成书面确认后，才能判断是否采用替代方案。';

export const createInitialState = (): DemoState => ({
  activeRole: 'learner',
  taskStatus: 'not_started',
  reviewStatus: 'assigned',
  libraryFlowStatus: 'idle',
  sampleDecisions: {},
  sampleNotes: {},
  seedQuestion: null,
  answer: '',
  aiScore: aiInitialResult.score,
  finalScore: null,
  finalDimensions: null,
  coachNote: '建议保留“不得直接取消”的结论，并补充：替代动线须由赛事规程、媒体、转播与安保四方完成确认后再决定。',
  coachErrorTags: ['遗漏安全边界确认'],
  profileMastery: 35,
  profileUpdatedAt: null,
  toast: null,
});
