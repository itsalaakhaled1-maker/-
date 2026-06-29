export interface OrgProfile {
  name: string;
  description: string;
  vision: string;
  mission: string;
  yearEstablished: string;
  employees: string;
  location: string;
  website: string;
  keyServices: string[];
  organizationalStructure: string;
  strategicGoals: string[];
  currentChallenges?: string[];
  bestPractices?: string[];
  awards?: string[];
}

export interface InitiativeData {
  title: string;
  description: string;
  currentState: string;
  gap: string;
  expectedImpact: string;
  notes: string;
  orgName: string;
  sector: string;
  userType: string;
  localOrg: OrgProfile;
  // referenceOrg is REMOVED from Step0 - will be set in Step1 from selected practice
  comparisonReason: string;
  comparisonAxes: string[];
}

export interface Practice {
  id: string;
  title: string;
  org: string;
  country: string;
  year: string;
  description: string;
  tags: string[];
  source: string;
  selected: boolean;
  // NEW: Org profile for the reference organization (auto-filled when selected)
  orgProfile?: OrgProfile;
}

export interface Kpi {
  id: string;
  title: string;
  description: string;
  formula: string;
  unit: string;
  target: string;
  localValue: string;
  refValue: string;
  localActivities: string;
  refActivities: string;
  selected: boolean;
  currentStatus: string;
  targetStatus: string;
  gapReason: string;
  impact: string;
  solutionType: 'تقنية' | 'تشغيلية' | 'مالية' | 'بشرية' | 'حوكمة';
  developmentSolution: string;
}

export interface ComparisonEntry {
  org: string;
  quote: string;
  source: string;
  maturityLevel: number;
}

export interface ComparisonSection {
  section: string;
  description: string;
  entries: ComparisonEntry[];
}

export interface KpiDetail {
  name: string;
  definition: string;
  formula: string;
  target: string;
  explanation: string;
  localActivities: string;
  refActivities: string;
  localResult: string;
  refResult: string;
  gap: string;
  currentStatus: string;
  targetStatus: string;
  gapReason: string;
  impact: string;
  solutionType: string;
  developmentSolution: string;
}

export interface Strength {
  title: string;
  description: string;
  howToAdopt: string;
  expectedBenefit: string;
}

export interface Recommendation {
  title: string;
  description: string;
  timeline: string;
  priority: string;
  responsible: string;
  resources: string;
}

export interface ActionItem {
  phase: string;
  actions: string[];
  duration: string;
  deliverables: string;
}

export interface BenchmarkReport {
  initiativeTitle: string;
  orgName: string;
  sector: string;
  refNum: string;
  date: string;
  userType: string;

  localOrgProfile: OrgProfile;
  referenceOrgProfile: OrgProfile;
  comparisonReason: string;
  comparisonAxes: string[];

  executiveSummary: {
    whyNow: string;
    whatFound: string;
    whatToDo: string;
    keyFindings: string[];
  };
  quickDecisions: string[];

  introduction: string;
  strategicContext: string;
  objectives: string[];
  scope: string;

  comparisonSections: ComparisonSection[];

  kpiExecutives: KpiDetail[];
  kpiSummary: {
    overallLocal: string;
    overallRef: string;
    gapPercentage: string;
    trend: string;
  };

  strengths: Strength[];

  recommendations: Recommendation[];
  actionPlan: ActionItem[];

  conclusion: string;
  comparisonSummary: string;
  expectedOutcomes: string[];
  riskMitigation: string[];

  sources: { text: string; url: string; type: string }[];

  aiExportPrompt: string;
}

export interface BenchmarkState {
  step: number;
  refNum: string;
  initiative: InitiativeData;
  practices: Practice[];
  kpis: Kpi[];
  report: BenchmarkReport | null;
  loading: boolean;
  error: string | null;
}