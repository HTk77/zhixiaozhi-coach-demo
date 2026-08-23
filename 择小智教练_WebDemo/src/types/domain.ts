export type Role = 'learner' | 'coach';

export type TaskStatus =
  | 'not_started'
  | 'answering'
  | 'submitted'
  | 'pending_review'
  | 'final_feedback';

export type ReviewStatus = 'assigned' | 'reviewing' | 'resolved';

export type LibraryFlowStatus = 'idle' | 'generating' | 'awaiting_sampling' | 'publishing' | 'published';

export type ScoreDimensions = {
  accuracy: number;
  completeness: number;
  riskAwareness: number;
  communication: number;
};

export type SampleDecision = 'approved' | 'rejected';

export type SeedQuestion = {
  title: string;
  reference: string;
  kp: string;
  difficulty: string;
};

export type DemoState = {
  activeRole: Role;
  taskStatus: TaskStatus;
  reviewStatus: ReviewStatus;
  libraryFlowStatus: LibraryFlowStatus;
  sampleDecisions: Record<string, SampleDecision>;
  sampleNotes: Record<string, string>;
  seedQuestion: SeedQuestion | null;
  answer: string;
  aiScore: number;
  finalScore: number | null;
  finalDimensions: ScoreDimensions | null;
  coachNote: string;
  coachErrorTags: string[];
  profileMastery: number;
  profileUpdatedAt: string | null;
  toast: string | null;
};

export type TrainingPlan = {
  id: string;
  studentId: string;
  targetKp: string;
  targetKpName: string;
  reasonSummary: string;
  difficulty: string;
  plannedCount: number;
  estimatedMinutes: number;
};

export type ReviewCase = {
  id: string;
  submissionId: string;
  assignedCoachId: string;
  learnerName: string;
  learnerId: string;
  taskTitle: string;
  taskKp: string;
  riskReason: string;
  aiScore: number;
  aiDimensions: ScoreDimensions;
  aiEvidence: { id: string; summary: string }[];
};
