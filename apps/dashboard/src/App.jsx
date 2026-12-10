import { lazy, Suspense, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import {
  AddRegular, ArchiveRegular, ArrowSyncRegular, BranchRegular, CheckmarkRegular,
  ChevronLeftRegular, ChevronRightRegular,
  ClipboardTaskRegular, ClockRegular,
  DocumentRegular, FolderRegular, GlobeRegular, HomeRegular,
  LayerRegular, LinkRegular, ListRegular, MaximizeRegular,
  PanelLeftContractRegular, PanelLeftExpandRegular, PersonRegular, SplitHorizontalRegular,
  ErrorCircleRegular,
} from '@fluentui/react-icons';
import { SiClaude, SiGithub, SiLinear } from '@icons-pack/react-simple-icons';
import t3Asset from './assets/icons/t3-icon.svg';
import linearAsset from './assets/icons/linear-icon.svg';
import githubAsset from './assets/icons/github-icon.svg';
import codexAsset from './assets/icons/openai-icon.svg';
import softwareFactoryMark from './assets/icons/software-factory-mark.svg';

const loadSplitWorkspace = () => import('./components/SplitWorkspace.jsx');
const SplitWorkspace = lazy(() => loadSplitWorkspace().then((module) => ({ default: module.SplitWorkspace })));
const preloadSplitWorkspace = () => { void loadSplitWorkspace().catch(() => {}); };

const tasks = [
  {
    id: 'SF-101', title: 'Prepare task', titleAr: 'تجهيز المهمة', phase: '01', phaseName: 'Plan and prepare', phaseNameAr: 'التخطيط والتجهيز',
    agent: 'Claude', status: 'complete', evidence: 'Task captured · Scope defined', evidenceAr: 'المهمة جاهزة · النطاق محدد', nextStep: 'Confirm scope and publish the ready task', nextStepAr: 'أكد النطاق وانشر المهمة الجاهزة', source: 'Linear (sample)', sourceAr: 'Linear (عينة)', updated: '10:14', pr: '#40', sourceKind: 'linear', taskLink: 'LIN-116', dependsOn: null,
  },
  {
    id: 'SF-102', title: 'Implement task and run checks', titleAr: 'تنفيذ المهمة وتشغيل الفحوصات', phase: '02', phaseName: 'Development loop', phaseNameAr: 'حلقة التطوير',
    agent: 'Codex', status: 'progress', evidence: 'Build running · Tests pending', evidenceAr: 'البناء شغال · الاختبارات منتظرة', nextStep: 'Finish checks, then update the pull request', nextStepAr: 'كمّل الفحوصات وبعدها حدّث طلب التغيير', source: 'GitHub (sample)', sourceAr: 'GitHub (عينة)', updated: '10:37', pr: '#41', sha: '5c1e0d4', sourceKind: 'github', taskLink: 'LIN-117', dependsOn: 'SF-101', app: 'API',
    note: { kind: 'stale', en: 'an earlier test result is for sample revision 7b20a91, not 5c1e0d4, so it is not counted.', ar: 'فيه نتيجة اختبار قديمة للنسخة التجريبية 7b20a91 مش 5c1e0d4، فمش محسوبة.' },
  },
  {
    id: 'SF-103', title: 'Review pull request', titleAr: 'مراجعة طلب التغيير', phase: '03', phaseName: 'Approve by policy', phaseNameAr: 'الموافقة حسب السياسة',
    agent: 'Codex', status: 'decision', evidence: '2 passed · 1 waiting', evidenceAr: '٢ ناجحة · ١ منتظر', nextStep: 'Owner reviews the current PR revision', nextStepAr: 'المالك يراجع النسخة الحالية ويقرر', source: 'GitHub (sample)', sourceAr: 'GitHub (عينة)', updated: '10:42',
    pr: '#42', sha: 'a93f82c', sourceKind: 'github', taskLink: 'LIN-118', dependsOn: 'SF-102', app: 'Dashboard',
    escalation: { en: 'Sample reason: the task is marked medium risk, so policy sends it to the repository owner.', ar: 'سبب تجريبي: المهمة متصنفة مخاطرة متوسطة، فالسياسة بتحوّلها لمالك المستودع.' },
    criteria: [
      { state: 'pass', en: 'Build passed (compile and lint)', ar: 'البناء ناجح (ترجمة وفحص)' },
      { state: 'pass', en: 'Tests passed (unit and integration)', ar: 'الاختبارات ناجحة (وحدات وتكامل)' },
      { state: 'waiting', en: 'Owner review (waiting for your decision)', ar: 'مراجعة المالك (في انتظار قرارك)' },
    ],
  },
  {
    id: 'SF-104', title: 'Approve and merge', titleAr: 'الموافقة والدمج', phase: '04', phaseName: 'Ship and verify', phaseNameAr: 'الإصدار والتحقق',
    agent: 'Owner', status: 'blocked', evidence: 'Waiting on SF-103 owner decision · merge not started', evidenceAr: 'في انتظار قرار المالك على SF-103 · الدمج لسه ما بدأش', nextStep: 'After the owner decides on SF-103, merge the reviewed revision', nextStepAr: 'بعد ما المالك يقرر على SF-103، ادمج النسخة اللي اتراجعت', source: 'GitHub (sample)', sourceAr: 'GitHub (عينة)', updated: '10:42', pr: '#43', sourceKind: 'github', taskLink: 'LIN-119', dependsOn: 'SF-103', app: 'API',
    note: { kind: 'unavailable', en: 'release and verification records.', ar: 'سجلات الإصدار والتحقق.' },
  },
];

const phases = [
  { id: '01', key: 'plan', accent: 'claude', title: 'Plan and prepare', ar: 'التخطيط والتجهيز', detail: 'Define the outcome, scope, and acceptance criteria.', detailAr: 'حدد النتيجة والنطاق ومعايير القبول.', taskIds: ['SF-101'], icon: 'task' },
  { id: '02', key: 'build', accent: 'codex', title: 'Development loop', ar: 'حلقة التطوير', detail: 'Implement the task, run checks, and update its pull request.', detailAr: 'نفّذ المهمة وشغّل الفحوصات وحدّث طلب التغيير.', taskIds: ['SF-102'], icon: 'codex' },
  { id: '03', key: 'policy', accent: 'owner', title: 'Approve by policy', ar: 'الموافقة حسب السياسة', detail: 'Review checks and escalate exceptions for an owner decision.', detailAr: 'راجع الفحوصات وصعّد الاستثناءات لقرار المالك.', taskIds: ['SF-103'], icon: 'github' },
  { id: '04', key: 'ship', accent: 'validation', title: 'Ship and verify', ar: 'الإصدار والتحقق', detail: 'Ship the reviewed change and verify the release behavior.', detailAr: 'أصدر التغيير اللي اتراجع وتأكد من سلوك الإصدار.', taskIds: ['SF-104'], icon: 'merge' },
];

const ui = {
  en: {
    overview: 'Overview', projects: 'Projects', approvals: 'Approvals', allStages: 'All stages', stageTasks: 'Tasks · {count}', noMatchingTasks: 'No tasks match this stage and view.',
    sample: 'SAMPLE DATA · LOCAL PROTOTYPE', updated: 'Updated just now', connections: 'Connections', notConnected: 'Not connected', studioTab: 'Studio', githubTab: 'GitHub', viewFullPlan: 'View full plan', hideFullPlan: 'Hide full plan', githubDescription: 'Repository activity, reviews, and security for this project.',
    usageUnavailable: 'Usage data unavailable', projectLabel: 'PROJECT', projectDescription: 'Follow work from planning through evidence review to a verified release.', planTitle: 'Full plan', planSummary: 'Prepare the task, implement the agreed scope, review evidence, then ship and verify the release.', planSteps: ['Confirm scope and acceptance criteria in the spec and plan.', 'Implement the assigned work in the target repository.', 'Run checks, update the pull request, and record evidence.', 'Review the current revision, then ship and verify the release.'], planFiles: 'SPEC.md  ·  PLAN.md  ·  ACCEPTANCE.md', phaseTitle: 'Factory workflow', taskCode: 'SF-101', phasePrefix: 'Phase', projectPhases: 'Project phases', progressTitle: 'Project progress', progressSubtitle: 'Overall progress and per-app progress when multiple apps are active.', progressAllProject: 'All project', progressTasksComplete: '{count} of {total} tasks complete', repoTitle: 'GitHub repository · sample', repoName: 'example-org / studio-app', repoStatus: 'Repository connection unavailable', githubIssues: 'Issues', githubCode: 'Code', githubReviews: 'Reviews', githubSecurity: 'Security', sectionsUnavailable: 'Waiting for GitHub connection',
    projectPlanTitle: 'Project Plan', approvalsQueueTitle: 'Approval queue', approvalCount: '{count} pending', workItems: 'Work items', task: 'Task', phase: 'Phase', agent: 'Agent', status: 'Status', checks: 'Checks / evidence', nextAction: 'Next action', sources: 'Source links', updatedColumn: 'Updated (sample)', done: 'Done', prLink: 'PR', resizeColumn: 'Resize {column} column',
    planned: 'Planned', inProgress: 'In progress', needsDecision: 'Needs decision', blocked: 'Blocked', completed: 'Completed',
    details: 'Task details', requestedDecision: 'Requested decision', decisionCopy: 'Your review is the remaining decision for this sample revision. Build and test results are listed below; detailed check logs are not included.',
    currentRevision: 'Current PR revision', criteria: 'Criteria summary', evidence: 'Evidence', evidencePreview: 'Evidence preview', evidenceSampleNote: 'Sample results only. Detailed check logs are not included.', sourceLinks: 'Source links (sample)',
    passed: 'Passed', waiting: 'Waiting', sourceGithub: 'Preview sample GitHub pull request', sourceLinear: 'Preview sample Linear task', sampleSourceTitle: 'Sample source preview', sampleSourceText: 'This is a local preview. GitHub and Linear are not connected, so no source record was opened.',
    approve: 'Approve', reject: 'Reject', previewOnly: 'Preview only. No decision will be sent to GitHub.',
    dialogTitle: 'Sample preview', dialogText: 'This screen uses sample data. Approve and reject are previews only; they do not send a decision or connect to GitHub or T3 Code MCP.', close: 'Close',
    usageTitleClaude: 'Claude Usage', usageTitleCodex: 'Codex Usage', usagePreviewTitle: 'Agent usage',
    previousProvider: 'Show previous provider', nextProvider: 'Show next provider', providerPosition: '{current} of {total}',
    panelControls: 'Workspace views', reviewPanel: 'Review pull request', splitPanel: 'Split workspace', reviewTab: 'Review pull request', splitTitle: 'Project workspace', addTab: 'Add workspace tab', maximize: 'Expand workspace panel', restorePane: 'Restore split view', filesSurface: 'Files', pullRequestSurface: 'Pull request', reviewsSurface: 'Reviews', commentsSurface: 'Comments', repositoryUnavailable: 'GitHub is not connected. These sample files are for layout preview only.', unavailableTitle: 'GitHub connection unavailable', noComments: 'Comments will appear here when the repository is connected.', sampleFilePreview: 'Connect GitHub to load the selected file.',
    closeSplit: 'Close split view', splitRailEmptyHint: 'Open a view to start', markdownTitle: 'Markdown reader', chooseMarkdown: 'Open Markdown file', changeMarkdown: 'Choose another file', markdownEmpty: 'Choose a .md file from your device to preview it here.', markdownLocalOnly: 'The file stays on this device.', clearMarkdown: 'Close file',
    ownerLabel: 'Owner', unknown: 'Unknown', unavailableLabel: 'Unavailable', needsAttention: 'Needs attention', none: 'None', dependsOn: 'Depends on', linearState: 'Linear state', unknownNotConnected: 'Unknown · not connected', escalationReason: 'Reason for escalation', noDecision: 'No decision is requested for this task.', noReviewEvidence: 'The sample data records no review evidence for this task.',
    freshness: 'Linear, GitHub, and release records are unavailable and have never been fetched. Table times are sample values.', viewLoaded: 'Sample view loaded at {time}', reload: 'Reload sample data', reloadHint: 'Reads local sample data only. No provider is contacted.', planSource: 'Sample plan source · PLAN.md · revision unknown',
    mcp: 'T3 Code MCP', sampleProject: 'Studio · sample project', language: 'العربية', mcpConnections: 'MCP connections', tokenUsage: 'Token usage', collapseSidebar: 'Collapse left panel', expandSidebar: 'Expand left panel', ownerAction: 'Your approval needed', approveTask: 'Review decision', autoApproved: 'Approved automatically', autoApprovalDetail: 'Policy checks passed and approval was recorded automatically.', ownerActionDetail: 'Your approval is needed before this task can ship.', waitingForApproval: 'Waiting on your approval', waitingApprovalDetail: 'Shipping is paused until the Phase 03 decision is recorded.', readyAfterAuto: 'Auto-approved · ready to ship', readyAfterAutoDetail: 'Policy approved this change. Shipping can proceed when the release is ready.',
  },
  ar: {
    overview: 'نظرة عامة', projects: 'المشاريع', approvals: 'الموافقات', allStages: 'كل المراحل', stageTasks: 'المهام · {count}', noMatchingTasks: 'مفيش مهام مطابقة للمرحلة والعرض دول.',
    sample: 'بيانات تجريبية · نموذج محلي', updated: 'تم التحديث حالًا', connections: 'الاتصالات', notConnected: 'غير متصل', studioTab: 'Studio', githubTab: 'GitHub', viewFullPlan: 'عرض الخطة كاملة', hideFullPlan: 'إخفاء الخطة', githubDescription: 'نشاط المستودع والمراجعات والأمان للمشروع ده.',
    usageUnavailable: 'بيانات الاستخدام غير متاحة', projectLabel: 'المشروع', projectDescription: 'تابع الشغل من التخطيط ومراجعة الأدلة لحد إصدار تم التحقق منه.', planTitle: 'الخطة كاملة', planSummary: 'جهّز المهمة، نفّذ النطاق المتفق عليه، راجع الأدلة، وبعدها أطلق الإصدار وتأكد إنه شغال.', planSteps: ['حدد النطاق ومعايير القبول في المواصفات والخطة.', 'نفّذ المهمة المطلوبة في مستودع المشروع.', 'شغّل الفحوصات، حدّث طلب التغيير، وسجّل الأدلة.', 'راجع النسخة الحالية، وبعدها أطلق الإصدار وتأكد إنه شغال.'], planFiles: 'SPEC.md  ·  PLAN.md  ·  ACCEPTANCE.md', phaseTitle: 'مراحل المصنع', taskCode: 'SF-101', phasePrefix: 'المرحلة', projectPhases: 'مراحل المشروع', progressTitle: 'تقدم المشروع', progressSubtitle: 'التقدم الكلي وتقدم كل تطبيق عند وجود أكثر من تطبيق.', progressAllProject: 'كل المشروع', progressTasksComplete: '{count} من {total} مهام مكتملة', repoTitle: 'مستودع GitHub · عينة', repoName: 'example-org / studio-app', repoStatus: 'المستودع غير متصل', githubIssues: 'المشاكل', githubCode: 'الكود', githubReviews: 'المراجعات', githubSecurity: 'الأمان', sectionsUnavailable: 'مستنيين الاتصال بـ GitHub',
    projectPlanTitle: 'خطة المشروع', approvalsQueueTitle: 'قائمة الموافقات', approvalCount: '{count} قرار منتظر', workItems: 'المهام', task: 'المهمة', phase: 'المرحلة', agent: 'الوكيل', status: 'الحالة', checks: 'الفحوصات / الأدلة', nextAction: 'الخطوة الجاية', sources: 'روابط المصادر', updatedColumn: 'آخر تحديث (عينة)', done: 'خلصت', prLink: 'طلب التغيير', resizeColumn: 'غيّر عرض عمود {column}',
    planned: 'مخططة', inProgress: 'قيد التنفيذ', needsDecision: 'تحتاج قرار', blocked: 'متوقفة', completed: 'مكتملة',
    details: 'تفاصيل المهمة', requestedDecision: 'القرار المطلوب', decisionCopy: 'مراجعتك هي القرار المتبقي للنسخة التجريبية دي. نتائج البناء والاختبارات مذكورة تحت؛ سجلات الفحص التفصيلية مش موجودة.',
    currentRevision: 'نسخة طلب التغيير الحالية', criteria: 'ملخص المعايير', evidence: 'الأدلة', evidencePreview: 'معاينة الدليل', evidenceSampleNote: 'دي نتائج تجريبية بس. سجلات الفحص التفصيلية مش موجودة.', sourceLinks: 'روابط المصادر (عينة)',
    passed: 'ناجح', waiting: 'مستنيين القرار', sourceGithub: 'معاينة طلب التغيير التجريبي على GitHub', sourceLinear: 'معاينة مهمة Linear التجريبية', sampleSourceTitle: 'معاينة مصدر تجريبي', sampleSourceText: 'دي معاينة محلية. GitHub وLinear مش متصلين، فمش هيتفتح أي سجل حقيقي.',
    approve: 'موافقة', reject: 'رفض', previewOnly: 'معاينة فقط. القرار مش هيتبعت لـ GitHub.',
    dialogTitle: 'معاينة بيانات تجريبية', dialogText: 'الشاشة دي بتستخدم بيانات تجريبية. أزرار الموافقة والرفض للمعاينة بس؛ مش هتبعت قرار ولا هتوصّل بـ GitHub أو T3 Code MCP.', close: 'إغلاق',
    usageTitleClaude: 'استخدام Claude', usageTitleCodex: 'استخدام Codex', usagePreviewTitle: 'استخدام الوكلاء',
    previousProvider: 'عرض المزود السابق', nextProvider: 'عرض المزود التالي', providerPosition: '{current} من {total}',
    panelControls: 'طرق عرض مساحة العمل', reviewPanel: 'مراجعة طلب التغيير', splitPanel: 'مساحة مقسومة', reviewTab: 'مراجعة طلب التغيير', splitTitle: 'مساحة المشروع', addTab: 'إضافة عرض لمساحة العمل', maximize: 'تكبير لوحة مساحة العمل', restorePane: 'استعادة العرض المقسوم', filesSurface: 'الملفات', pullRequestSurface: 'طلب التغيير', reviewsSurface: 'المراجعات', commentsSurface: 'التعليقات', repositoryUnavailable: 'GitHub مش متصل. أسماء الملفات دي تجريبية لمعاينة التصميم.', unavailableTitle: 'اتصال GitHub غير متاح', noComments: 'التعليقات هتظهر هنا لما المستودع يتصل.', sampleFilePreview: 'اتصل بـ GitHub عشان الملف المختار يتحمّل.',
    closeSplit: 'اقفل العرض المقسوم', splitRailEmptyHint: 'افتح عرضًا عشان تبدأ', markdownTitle: 'قارئ Markdown', chooseMarkdown: 'افتح ملف Markdown', changeMarkdown: 'اختار ملف تاني', markdownEmpty: 'اختار ملف .md من جهازك عشان نعرضه هنا.', markdownLocalOnly: 'الملف بيفضل على جهازك.', clearMarkdown: 'اقفل الملف',
    ownerLabel: 'المالك', unknown: 'غير معروف', unavailableLabel: 'غير متاح', needsAttention: 'محتاج متابعة', none: 'مفيش', dependsOn: 'معتمدة على', linearState: 'حالة Linear', unknownNotConnected: 'غير معروفة · غير متصل', escalationReason: 'سبب التصعيد', noDecision: 'مفيش قرار مطلوب للمهمة دي.', noReviewEvidence: 'العينة مفيهاش أدلة مراجعة للمهمة دي.',
    freshness: 'سجلات Linear وGitHub والإصدار غير متاحة وعمرها ما اتجابت. الأوقات في الجدول تجريبية.', viewLoaded: 'العينة اتحمّلت الساعة {time}', reload: 'حمّل العينة تاني', reloadHint: 'بيقرأ البيانات التجريبية المحلية بس. مفيش أي اتصال بمزود.', planSource: 'مصدر الخطة (عينة) · PLAN.md · النسخة غير معروفة',
    mcp: 'T3 Code MCP', sampleProject: 'Studio · مشروع تجريبي', language: 'English', mcpConnections: 'اتصالات MCP', tokenUsage: 'استهلاك التوكنز', collapseSidebar: 'اقفل الشريط الجانبي', expandSidebar: 'افتح الشريط الجانبي', ownerAction: 'موافقتك مطلوبة', approveTask: 'راجع القرار', autoApproved: 'اتوافق تلقائيًا', autoApprovalDetail: 'فحوصات السياسة نجحت واتسجلت الموافقة تلقائيًا.', ownerActionDetail: 'محتاجين موافقتك قبل ما المهمة تكمل للإصدار.', waitingForApproval: 'مستنيين موافقتك', waitingApprovalDetail: 'الإصدار واقف لحد ما قرار المرحلة 03 يتسجل.', readyAfterAuto: 'اتوافق تلقائيًا · جاهز للإصدار', readyAfterAutoDetail: 'السياسة وافقت على التغيير. تقدروا تبدأوا الإصدار لما يبقى جاهز.',
  },
};

const iconComponents = {
  overview: HomeRegular, projects: LayerRegular, approvals: ClipboardTaskRegular,
  markdown: DocumentRegular, panel: PanelLeftExpandRegular, split: SplitHorizontalRegular,
  closePane: PanelLeftContractRegular, mcp: LinkRegular, t3: LinkRegular,
  check: CheckmarkRegular, task: ListRegular, plus: AddRegular,
  expand: MaximizeRegular, restore: PanelLeftExpandRegular, merge: BranchRegular,
  clock: ClockRegular, progress: ArrowSyncRegular, chevronLeft: ChevronLeftRegular,
  chevronRight: ChevronRightRegular, repository: ArchiveRegular, branch: BranchRegular,
  browser: GlobeRegular, terminal: DocumentRegular, files: FolderRegular,
  diff: ClipboardTaskRegular, chat: PersonRegular, device: GlobeRegular,
  blocked: ErrorCircleRegular, refresh: ArrowSyncRegular, link: LinkRegular, owner: PersonRegular,
};

const brandIconComponents = { claude: SiClaude, linear: SiLinear, github: SiGithub };
const brandIconAssets = { codex: codexAsset, t3: t3Asset };

function Icon({ name, size = 18 }) {
  const BrandIcon = brandIconComponents[name];
  if (BrandIcon) return <BrandIcon className="icon-brand" size={size} aria-hidden="true" focusable="false" />;
  const AssetIcon = brandIconAssets[name];
  if (AssetIcon) {
    return <img className={`icon-brand icon-brand--${name}`} src={AssetIcon} width={size} height={size} alt="" aria-hidden="true" />;
  }
  const IconComponent = iconComponents[name] || DocumentRegular;
  return <IconComponent fontSize={size} aria-hidden="true" focusable="false" />;
}

const agentName = (task, t) => task.agent === 'Owner' ? t.ownerLabel : task.agent;

function DataNote({ note, isArabic, t }) {
  if (!note) return null;
  const label = note.kind === 'stale' ? t.needsAttention : t.unavailableLabel;
  return <small className={`data-note data-note--${note.kind}`}>{label}: {isArabic ? note.ar : note.en}</small>;
}

function TaskStatus({ status, approval, t }) {
  const icon = status === 'complete' ? 'check' : status === 'planned' ? 'clock' : status === 'progress' ? 'progress' : status === 'decision' ? 'clock' : 'blocked';
  const label = { complete: t.completed, planned: t.planned, progress: t.inProgress, decision: t.needsDecision, blocked: t.blocked }[status];
  if (status === 'complete' && approval === 'auto') return <span className="task-status task-status--complete"><Icon name="check" size={16} />{t.autoApproved}</span>;
  return <span className={`task-status task-status--${status}`}><Icon name={icon} size={16} />{label}</span>;
}

function PhaseIcon({ icon }) {
  return <span className={`phase-icon phase-icon--${icon}`}><Icon name={icon} size={22} /></span>;
}

function usePanelPresence(open, duration = 320) {
  const [present, setPresent] = useState(open);
  useEffect(() => {
    if (open) {
      setPresent(true);
      return undefined;
    }
    if (!present) return undefined;
    const timer = window.setTimeout(() => setPresent(false), duration);
    return () => window.clearTimeout(timer);
  }, [open, present, duration]);
  return present;
}

export default function App() {
  const primaryNavRef = useRef(null);
  const navIndicatorRef = useRef(null);
  const hasPositionedNavIndicator = useRef(false);
  const [language, setLanguage] = useState('en');
  const [languageFlipDirection, setLanguageFlipDirection] = useState('');
  const [languageFlipPhase, setLanguageFlipPhase] = useState('idle');
  const [isInitialLoad, setIsInitialLoad] = useState(true);
  const [section, setSection] = useState('projects');
  const [selectedId, setSelectedId] = useState('SF-103');
  const [selectedPhase, setSelectedPhase] = useState('all');
  const [dialog, setDialog] = useState('');
  const [leftCollapsed, setLeftCollapsed] = useState(true);
  const [sidebarWidth, setSidebarWidth] = useState(236);
  const [resizingSidebar, setResizingSidebar] = useState(false);
  const [splitWidth, setSplitWidth] = useState(220);
  const [resizingSplit, setResizingSplit] = useState(false);
  const [reviewOpen, setReviewOpen] = useState(true);
  const [splitOpen, setSplitOpen] = useState(false);
  const [usageProviderIndex, setUsageProviderIndex] = useState(0);
  const [usageDirection, setUsageDirection] = useState(0);
  const [usageAnimationKey, setUsageAnimationKey] = useState(0);
  const [splitTabs, setSplitTabs] = useState([]);
  const [activeSplitTab, setActiveSplitTab] = useState(null);
  const [splitMaximized, setSplitMaximized] = useState(false);
  const [markdownDocument, setMarkdownDocument] = useState(null);
  const [columnWidths, setColumnWidths] = useState([20, 14, 9, 11, 15, 17, 8, 6]);
  const [resizingTableColumns, setResizingTableColumns] = useState(false);
  const [loadedAt, setLoadedAt] = useState(() => new Date());
  const dialogCloseRef = useRef(null);
  const tableRef = useRef(null);
  const tableResizeRef = useRef(null);
  const reviewPresent = usePanelPresence(reviewOpen && !isInitialLoad);
  const splitPresent = usePanelPresence(splitOpen);
  useEffect(() => {
    const startupDelay = window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 2450;
    const timer = window.setTimeout(() => setIsInitialLoad(false), startupDelay);
    return () => window.clearTimeout(timer);
  }, []);
  useLayoutEffect(() => {
    const nav = primaryNavRef.current;
    const indicator = navIndicatorRef.current;
    if (!nav || !indicator) return undefined;

    const updateIndicator = () => {
      const activeItem = nav.querySelector('[aria-current="page"]');
      if (!activeItem) return;
      const navRect = nav.getBoundingClientRect();
      const itemRect = activeItem.getBoundingClientRect();
      const isFirstPosition = !hasPositionedNavIndicator.current;
      if (isFirstPosition) indicator.style.transition = 'none';
      indicator.style.width = `${itemRect.width}px`;
      indicator.style.height = `${itemRect.height}px`;
      indicator.style.transform = `translate3d(${itemRect.left - navRect.left}px, ${itemRect.top - navRect.top}px, 0)`;
      indicator.style.opacity = '1';
      if (isFirstPosition) {
        hasPositionedNavIndicator.current = true;
        requestAnimationFrame(() => { indicator.style.transition = ''; });
      }
    };

    updateIndicator();
    const resizeObserver = new ResizeObserver(updateIndicator);
    resizeObserver.observe(nav);
    nav.querySelectorAll('.nav-item').forEach((item) => resizeObserver.observe(item));
    return () => resizeObserver.disconnect();
  }, [section, leftCollapsed, language, sidebarWidth]);
  useEffect(() => {
    const mobile = window.matchMedia('(max-width: 860px)');
    const syncSidebar = () => setLeftCollapsed(mobile.matches);
    mobile.addEventListener('change', syncSidebar);
    return () => mobile.removeEventListener('change', syncSidebar);
  }, []);
  useEffect(() => {
    if (!dialog) return undefined;
    const opener = document.activeElement;
    dialogCloseRef.current?.focus();
    const onKeyDown = (event) => {
      if (event.key === 'Escape') setDialog('');
      // Close is the dialog's only control, so Tab stays on it.
      else if (event.key === 'Tab') { event.preventDefault(); dialogCloseRef.current?.focus(); }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => { window.removeEventListener('keydown', onKeyDown); opener?.focus?.(); };
  }, [dialog]);
  const t = ui[language];
  const isArabic = language === 'ar';
  const selected = tasks.find((task) => task.id === selectedId);
  const visibleTasks = useMemo(() => {
    const inSection = section === 'approvals' ? tasks.filter((task) => task.status === 'decision') : tasks;
    return selectedPhase === 'all' ? inSection : inSection.filter((task) => task.phase === selectedPhase);
  }, [section, selectedPhase]);
  const approvalCount = new Intl.NumberFormat(isArabic ? 'ar-EG' : 'en-US').format(visibleTasks.length);
  const tableColumns = [t.task, t.phase, t.agent, t.status, t.checks, t.nextAction, t.sources, t.updatedColumn];
  useEffect(() => {
    const onPointerMove = (event) => {
      const drag = tableResizeRef.current;
      if (!drag) return;
      const delta = ((event.clientX - drag.startX) * (drag.isRtl ? -1 : 1) / drag.tableWidth) * 100;
      const neighbor = drag.index === drag.widths.length - 1 ? drag.index - 1 : drag.index + 1;
      const minWidth = (index) => index === 0 ? 14 : 6;
      const ownStart = drag.widths[drag.index];
      const neighborStart = drag.widths[neighbor];
      const ownWidth = Math.max(minWidth(drag.index), Math.min(100 - minWidth(neighbor), ownStart + delta));
      const neighborWidth = Math.max(minWidth(neighbor), neighborStart - (ownWidth - ownStart));
      const applied = neighborStart - neighborWidth;
      const next = [...drag.widths];
      next[drag.index] = ownStart + applied;
      next[neighbor] = neighborWidth;
      setColumnWidths(next);
    };
    const onPointerUp = () => {
      if (!tableResizeRef.current) return;
      tableResizeRef.current = null;
      setResizingTableColumns(false);
    };
    window.addEventListener('pointermove', onPointerMove);
    window.addEventListener('pointerup', onPointerUp);
    window.addEventListener('pointercancel', onPointerUp);
    return () => {
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
      window.removeEventListener('pointercancel', onPointerUp);
    };
  }, []);
  const ownerActionNeeded = tasks.some((task) => task.status === 'decision');
  // A sample record is previewed locally; nothing external is opened.
  const openSource = (id, kind) => { setSelectedId(id); setDialog(`source:${kind}`); };
  const autoApproved = !ownerActionNeeded && tasks.some((task) => task.approval === 'auto');

  const progressFor = (items) => {
    const total = items.length || 1;
    const done = items.filter((task) => task.status === 'complete').length;
    return { done, total, percent: Math.round((done / total) * 100) };
  };
  const overallProgress = progressFor(tasks);
  const appProgress = [...new Set(tasks.map((task) => task.app).filter(Boolean))].map((name) => ({
    name,
    ...progressFor(tasks.filter((task) => task.app === name)),
  }));
  const openReviewPanel = (id = 'SF-103') => { setSelectedId(id); setSplitOpen(false); setSplitMaximized(false); setReviewOpen(true); };
  const toggleLanguage = () => {
    if (languageFlipPhase !== 'idle') return;
    const nextLanguage = language === 'ar' ? 'en' : 'ar';
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setLanguage(nextLanguage);
      return;
    }
    setLanguageFlipDirection(nextLanguage === 'ar' ? 'to-ar' : 'to-en');
    setLanguageFlipPhase('out');
  };
  const handleLanguageFlipEnd = (event) => {
    if (event.target !== event.currentTarget || !event.animationName.startsWith('language-page-flip-')) return;
    if (languageFlipPhase === 'out') {
      setLanguage(languageFlipDirection === 'to-ar' ? 'ar' : 'en');
      setLanguageFlipPhase('in');
    } else if (languageFlipPhase === 'in') {
      setLanguageFlipPhase('idle');
    }
  };
  const changeUsageProvider = (direction) => {
    setUsageDirection(direction);
    setUsageAnimationKey((key) => key + 1);
    setUsageProviderIndex((index) => (index + direction + 2) % 2);
  };
  const visiblePhases = phases.map((phase) => {
    const phaseTasks = phase.taskIds.map((id) => tasks.find((task) => task.id === id)).filter(Boolean);
    const complete = phaseTasks.length > 0 && phaseTasks.every((task) => task.status === 'complete');
    const hasDecision = phaseTasks.some((task) => task.status === 'decision');
    const isBlocked = phaseTasks.some((task) => task.status === 'blocked');
    const inProgress = phaseTasks.some((task) => task.status === 'progress');
    const state = complete ? 'complete' : hasDecision || isBlocked ? 'action' : inProgress ? 'current' : 'waiting';
    const stateLabel = autoApproved && phase.key === 'policy' ? t.autoApproved : autoApproved && phase.key === 'ship' && !complete ? t.readyAfterAuto : complete ? t.completed : hasDecision ? t.ownerAction : isBlocked ? t.waitingForApproval : inProgress ? t.inProgress : t.planned;
    return { ...phase, phaseTasks, state, accent: hasDecision || isBlocked ? 'action' : complete ? 'approved' : phase.accent, stateLabel, stateAr: stateLabel };
  });

  function resizeSidebar(event) {
    const shell = event.currentTarget.closest('.app-shell');
    if (!shell) return;
    setSidebarWidth(Math.max(196, Math.min(320, event.clientX - shell.getBoundingClientRect().left)));
  }

  function handleSidebarResizeKey(event) {
    const step = event.shiftKey ? 32 : 12;
    if (event.key === 'ArrowRight') setSidebarWidth((width) => Math.min(320, width + step));
    else if (event.key === 'ArrowLeft') setSidebarWidth((width) => Math.max(196, width - step));
    else if (event.key === 'Home') setSidebarWidth(196);
    else if (event.key === 'End') setSidebarWidth(320);
    else return;
    event.preventDefault();
  }

  function adjustColumnWithKeyboard(index, event) {
    if (!['ArrowLeft', 'ArrowRight'].includes(event.key)) return;
    event.preventDefault();
    const direction = (event.key === 'ArrowRight' ? 1 : -1) * (isArabic ? -1 : 1);
    const neighbor = index === columnWidths.length - 1 ? index - 1 : index + 1;
    const minWidth = (column) => column === 0 ? 14 : 6;
    setColumnWidths((current) => {
      const change = Math.max(minWidth(index) - current[index], Math.min(current[neighbor] - minWidth(neighbor), direction * 1.5));
      const next = [...current];
      next[index] += change;
      next[neighbor] -= change;
      return next;
    });
  }

  function startColumnResize(index, event) {
    event.preventDefault();
    tableResizeRef.current = {
      index,
      startX: event.clientX,
      tableWidth: tableRef.current?.getBoundingClientRect().width || 1060,
      widths: [...columnWidths],
      isRtl: isArabic,
    };
    setResizingTableColumns(true);
  }

  return (
    <>
    <div className={`app-shell ${leftCollapsed ? 'is-left-collapsed' : ''} ${resizingSidebar ? 'is-resizing-sidebar' : ''} ${resizingSplit ? 'is-resizing-split' : ''} ${splitPresent ? 'has-split-rail' : ''} ${splitOpen && splitMaximized ? 'is-split-maximized' : ''} ${splitOpen && splitTabs.length === 0 ? 'is-split-empty' : ''}`} dir={isArabic ? 'rtl' : 'ltr'} lang={isArabic ? 'ar-EG' : 'en'} style={{ '--sidebar-width': leftCollapsed ? '56px' : `${sidebarWidth}px`, '--header-brand-width': leftCollapsed ? '56px' : `${sidebarWidth}px`, '--split-width': `${splitWidth}px` }}>
      <header className={`topbar app-header ${leftCollapsed ? 'is-left-collapsed' : 'is-left-expanded'}`}>
        <button type="button" className="header-brand" aria-expanded={!leftCollapsed} aria-label={leftCollapsed ? t.expandSidebar : t.collapseSidebar} title={leftCollapsed ? t.expandSidebar : t.collapseSidebar} onClick={() => setLeftCollapsed(!leftCollapsed)}><img className="header-logo" src={softwareFactoryMark} alt="" aria-hidden="true" />{!leftCollapsed && <span className="header-brand-name">Software Factory</span>}</button>
        <div className="workspace-topline">
          <button type="button" className="workspace-panel-toggle" aria-expanded={!leftCollapsed} aria-label={leftCollapsed ? t.expandSidebar : t.collapseSidebar} title={leftCollapsed ? t.expandSidebar : t.collapseSidebar} onClick={() => setLeftCollapsed(!leftCollapsed)}><Icon name="panel" size={17} /></button>
          <div className="prototype-banner" role="status"><span aria-hidden="true" />{t.sample}</div>
          <button type="button" className="language-button header-language" aria-disabled={languageFlipPhase !== 'idle'} onClick={toggleLanguage}>{t.language}</button>
          <div className="workspace-view-controls" role="toolbar" aria-label={t.panelControls}>
            <button type="button" className={reviewOpen ? 'is-active' : ''} aria-label={t.reviewPanel} title={t.reviewPanel} aria-pressed={reviewOpen} onClick={() => { const opening = !reviewOpen; setReviewOpen(opening); if (opening) { setSplitOpen(false); setSplitMaximized(false); } }}><Icon name="markdown" size={17} /></button>
            <button type="button" className={splitOpen ? 'is-active' : ''} aria-label={t.splitPanel} title={t.splitPanel} aria-pressed={splitOpen} onPointerEnter={preloadSplitWorkspace} onFocus={preloadSplitWorkspace} onClick={() => { const opening = !splitOpen; setSplitMaximized(false); setReviewOpen(!opening); setSplitOpen(opening); }}><Icon name="split" size={17} /></button>
          </div>
        </div>
      </header>
      {reviewPresent && <div className="review-backdrop" aria-hidden="true" data-open={reviewOpen} onClick={() => setReviewOpen(false)} />}
      <aside className={`sidebar ${leftCollapsed ? 'is-collapsed' : ''}`} aria-label={isArabic ? 'التنقل الرئيسي' : 'Main navigation'}>
        <nav className="primary-nav" ref={primaryNavRef}>
          <span ref={navIndicatorRef} className="nav-active-indicator" aria-hidden="true" />
          {[
            ['overview', t.overview], ['projects', t.projects], ['approvals', t.approvals],
          ].map(([id, label]) => (
              <button key={id} className={`nav-item ${section === id ? 'is-active' : ''}`} title={leftCollapsed ? label : undefined} aria-label={label} onClick={() => { setSection(id); setSelectedPhase('all'); if (id === 'approvals') setSelectedId('SF-103'); }} aria-current={section === id ? 'page' : undefined}>
              <Icon name={id} /><span>{label}</span>
            </button>
          ))}
        </nav>
        <div className="sidebar-groups" aria-label={t.connections}>
          <section className="sidebar-section"><h2 className="sidebar-section-title">{t.mcpConnections}</h2>
            <ConnectionPanel kind="t3" title={t.mcp} t={t} collapsed={leftCollapsed} />
            <ConnectionPanel kind="linear" title="Linear" t={t} collapsed={leftCollapsed} />
            <ConnectionPanel kind="github" title="GitHub" t={t} collapsed={leftCollapsed} />
          </section>
          <section className="sidebar-section usage-section"><h2 className="sidebar-section-title">{t.tokenUsage}</h2>
            <ConnectionPanel kind="claude" title={t.usageTitleClaude} t={t} collapsed={leftCollapsed} />
            <ConnectionPanel kind="codex" title={t.usageTitleCodex} t={t} collapsed={leftCollapsed} />
          </section>
        </div>
        {!leftCollapsed && <button className="sidebar-resize-handle" role="separator" aria-label={isArabic ? 'تغيير حجم القائمة الجانبية' : 'Resize left panel'} aria-orientation="vertical" aria-valuemin={196} aria-valuemax={320} aria-valuenow={Math.round(sidebarWidth)} tabIndex={0}
          onKeyDown={handleSidebarResizeKey}
          onPointerDown={(event) => { if (event.button !== 0) return; event.currentTarget.setPointerCapture(event.pointerId); setResizingSidebar(true); event.preventDefault(); }}
          onPointerMove={(event) => { if (event.currentTarget.hasPointerCapture(event.pointerId)) resizeSidebar(event); }}
          onPointerUp={(event) => { if (event.currentTarget.hasPointerCapture(event.pointerId)) event.currentTarget.releasePointerCapture(event.pointerId); setResizingSidebar(false); }}
          onPointerCancel={() => setResizingSidebar(false)} />}
      </aside>
      {!leftCollapsed && <div className="sidebar-backdrop" aria-hidden="true" onClick={() => setLeftCollapsed(true)} />}

      <main className="workspace">
        <div className="dashboard-content" data-language-flip={languageFlipDirection || undefined} data-language-flip-phase={languageFlipPhase} onAnimationEnd={handleLanguageFlipEnd}>
        <div className={`project-workspace ${reviewPresent ? 'is-review-open' : ''} ${section === 'approvals' ? 'is-approvals-view' : ''}`}>
          <section className="project-heading">
            <div className="project-heading-copy">
              <div className="project-ident">
                <h2>{t.sampleProject}</h2>
              </div>
              <div className="project-subhead"><p>{t.projectDescription}</p></div>
            </div>
            <ProjectUsagePreview t={t} providerIndex={usageProviderIndex} direction={usageDirection} animationKey={usageAnimationKey} onChange={changeUsageProvider} />
          </section>

          <section className={`phase-section ${section === 'approvals' ? 'is-approvals-view' : ''}`} aria-label={isArabic ? 'مراحل العمل' : 'Project phases'}>
            <div className="section-heading"><h2>{t.phaseTitle}</h2><span>01—04</span></div>
            <div className="phase-flow" role="group" aria-label={isArabic ? 'تصفية المهام حسب المرحلة' : 'Filter tasks by phase'}>
          {visiblePhases.map((phase, index) => (
                <div className="phase-wrap" key={phase.id}>
                  <article className={`phase-card phase-card--${phase.accent} phase-card--${phase.state} ${selectedPhase === phase.id ? 'is-filtered' : ''} ${phase.key === 'policy' && ownerActionNeeded ? 'phase-card--attention' : ''}`} style={{'--phase-delay': `${index * 90}ms`}}>
                    <button type="button" className="phase-card-trigger" aria-pressed={selectedPhase === phase.id} onClick={() => setSelectedPhase((current) => current === phase.id ? 'all' : phase.id)}>
                    <div className="phase-index"><span>{phase.id}</span><StatusDot state={phase.state} /></div>
                    <div className="phase-card-title"><PhaseIcon icon={phase.icon} /><h3>{isArabic ? phase.ar : phase.title}</h3></div>
                    <p>{isArabic ? phase.detailAr : phase.detail}</p>
                    <span className={`phase-state phase-state--${phase.state}`}>{phase.stateLabel}</span>
                    </button>
                    <div className="phase-card-footer"><span>{t.stageTasks.replace('{count}', new Intl.NumberFormat(isArabic ? 'ar-EG' : 'en-US').format(phase.phaseTasks.length))}</span>{phase.key === 'policy' && ownerActionNeeded && <button className="phase-cta" onClick={() => openReviewPanel()}>{t.approveTask}</button>}</div>
                  </article>
                  {index < phases.length - 1 && <span className="phase-arrow" aria-hidden="true">{isArabic ? '←' : '→'}</span>}
                </div>
              ))}
            </div>
          </section>

          <section className="progress-panel" aria-label="Project progress">
            <div className="section-heading progress-heading">
              <div>
                <h2>Project progress</h2>
                <p className="progress-subtitle">Overall progress and per-app progress when multiple apps are active.</p>
              </div>
            </div>
            <div className="progress-grid">
              <ProgressBar label={t.progressAllProject} meta={t.progressTasksComplete.replace('{count}', overallProgress.done).replace('{total}', overallProgress.total)} percent={overallProgress.percent} tone="overall" />
              {appProgress.length > 1 && appProgress.map((app) => (
                <ProgressBar key={app.name} label={app.name} meta={t.progressTasksComplete.replace('{count}', app.done).replace('{total}', app.total)} percent={app.percent} tone="app" />
              ))}
            </div>
          </section>

          {reviewPresent && <ReviewDock task={selected} isArabic={isArabic} t={t} open={reviewOpen} onDecision={setDialog} onClose={() => setReviewOpen(false)} />}

          <section className="work-layout">
            <div className="work-panel-area">
              <div className="section-heading work-plan-heading"><h2>{section === 'approvals' ? t.approvalsQueueTitle : t.projectPlanTitle}</h2><div className="plan-controls">{selectedPhase !== 'all' && <button type="button" className="filter-chip" onClick={() => setSelectedPhase('all')}>{isArabic ? phases.find((phase) => phase.id === selectedPhase)?.ar : phases.find((phase) => phase.id === selectedPhase)?.title}<span aria-hidden="true">×</span></button>}<button type="button" className={`all-stages-button ${selectedPhase === 'all' ? 'is-active' : ''}`} aria-pressed={selectedPhase === 'all'} onClick={() => setSelectedPhase('all')}>{t.allStages}</button>{section === 'approvals' && <span className="approval-count">{t.approvalCount.replace('{count}', approvalCount)}</span>}</div></div>
              <div className="data-state">
                <p>{t.freshness}</p>
                <p role="status">{t.viewLoaded.replace('{time}', loadedAt.toLocaleTimeString(isArabic ? 'ar-EG' : 'en-GB'))}</p>
                <button type="button" title={t.reloadHint} onClick={() => setLoadedAt(new Date())}>{t.reload}</button>
                <button type="button" onClick={() => setDialog('source:plan')}>{t.planSource}</button>
              </div>
              <div className={`work-table-panel ${resizingTableColumns ? 'is-resizing-columns' : ''}`}>
              <div className="table-scroll">
                <table className="work-table" ref={tableRef}>
                  <colgroup>{columnWidths.map((width, index) => <col key={index} style={{ width: `${width}%` }} />)}</colgroup>
                  <thead><tr>
                    {tableColumns.map((label, index) => <th key={label}><span className="column-header-label">{label}</span><span className="column-resize-handle" role="separator" aria-orientation="vertical" aria-label={t.resizeColumn.replace('{column}', label)} aria-valuemin={index === 0 ? 14 : 6} aria-valuemax={94} aria-valuenow={Math.round(columnWidths[index])} aria-valuetext={`${Math.round(columnWidths[index])}%`} tabIndex={0} onPointerDown={(event) => startColumnResize(index, event)} onKeyDown={(event) => adjustColumnWithKeyboard(index, event)} /></th>)}
                  </tr></thead>
                  <tbody>
                    {visibleTasks.map((task) => (
                      <tr key={task.id} className={selectedId === task.id ? 'is-selected' : ''} onClick={() => setSelectedId(task.id)} tabIndex="0" onKeyDown={(event) => { if (event.target !== event.currentTarget || (event.key !== 'Enter' && event.key !== ' ')) return; event.preventDefault(); setSelectedId(task.id); }} aria-selected={selectedId === task.id}>
                        <td className="task-cell" data-label={t.task}><div className="task-cell-title">{task.status === 'complete' && <span className="task-done-check" title={t.completed}><Icon name="check" size={13} /></span>}<strong>{task.id}</strong><button className="task-pr-link" onClick={(event) => { event.stopPropagation(); openReviewPanel(task.id); }}><span>{t.prLink} <bdi dir="ltr">{task.pr}</bdi></span></button></div><span>{isArabic ? task.titleAr : task.title}</span></td>
                        <td data-label={t.phase}><span className="phase-number">{task.phase}</span><span className="phase-name">{isArabic ? task.phaseNameAr : task.phaseName}</span></td>
                        <td data-label={t.agent}><span className={`agent-label agent-label--${task.agent.toLowerCase().replace(' ', '-')}`}><Icon name={task.agent.toLowerCase()} size={16} />{agentName(task, t)}</span></td>
                        <td data-label={t.status}><TaskStatus status={task.status} approval={task.approval} t={t} /></td>
                        <td className="evidence-cell" data-label={t.checks}>{isArabic ? task.evidenceAr : task.evidence}<DataNote note={task.note} isArabic={isArabic} t={t} /></td>
                        <td className="next-action-cell" data-label={t.nextAction}>{isArabic ? task.nextStepAr : task.nextStep}</td>
                        <td data-label={t.sources}><button type="button" className="source-label source-link" title={`${task.sourceKind === 'linear' ? t.sourceLinear : t.sourceGithub} · ${task.sourceKind === 'linear' ? task.taskLink : task.pr}`} onClick={(event) => { event.stopPropagation(); openSource(task.id, task.sourceKind); }}>{isArabic ? task.sourceAr : task.source}</button></td>
                        <td className="updated-cell" data-label={t.updatedColumn}>{task.updated}</td>
                      </tr>
                    ))}
                    {visibleTasks.length === 0 && <tr className="table-empty"><td colSpan="8">{t.noMatchingTasks}</td></tr>}
                  </tbody>
                </table>
              </div>
              </div>
            </div>

          </section>
          </div>
        </div>
      </main>

      {splitPresent && splitTabs.length > 0 && <div className="split-backdrop" aria-hidden="true" data-open={splitOpen} onClick={() => { setSplitMaximized(false); setSplitOpen(false); }} />}
      {splitPresent && <Suspense fallback={<aside className="split-workspace split-rail is-empty" data-open={splitOpen} aria-hidden={!splitOpen} aria-busy="true" aria-label={t.splitTitle}><div className="split-rail-empty"><Icon name="split" size={20} /></div></aside>}><SplitWorkspace Icon={Icon} TaskStatus={TaskStatus} t={t} isArabic={isArabic} task={selected} tabs={splitTabs} setTabs={setSplitTabs} activeTab={activeSplitTab} setActiveTab={setActiveSplitTab} maximized={splitMaximized} setMaximized={setSplitMaximized} open={splitOpen} onClose={() => { setSplitMaximized(false); setSplitOpen(false); }} document={markdownDocument} onDocumentChange={setMarkdownDocument} splitWidth={splitWidth} setSplitWidth={setSplitWidth} setResizingSplit={setResizingSplit} /></Suspense>}

      {dialog && dialog !== 'review' && <div className="dialog-backdrop" onMouseDown={(event) => event.target === event.currentTarget && setDialog('')}>
        <section className="preview-dialog" role="dialog" aria-modal="true" aria-labelledby="dialog-title">
          <h2 id="dialog-title">{dialog.startsWith('source:') ? t.sampleSourceTitle : t.dialogTitle}</h2><p>{dialog.startsWith('source:') ? `${t.sampleSourceText} ${dialog === 'source:plan' ? t.planSource : dialog === 'source:github' ? `${t.sourceGithub} ${selected.pr}` : `${t.sourceLinear} ${selected.taskLink}`}` : t.dialogText}</p>
          <button ref={dialogCloseRef} className="dialog-close" onClick={() => setDialog('')}>{t.close}</button>
        </section>
      </div>}
    </div>
    </>
  );
}

function ProgressBar({ label, meta, percent, tone = 'app' }) {
  const safePercent = Math.max(0, Math.min(100, percent));
  return (
    <article className={`progress-card progress-card--${tone}`}>
      <div className="progress-card-top">
        <div>
          <p className="progress-label">{label}</p>
          <p className="progress-meta">{meta}</p>
        </div>
        <strong className="progress-percent">{safePercent}%</strong>
      </div>
      <div className="progress-track" role="progressbar" aria-label={label} aria-valuemin={0} aria-valuemax={100} aria-valuenow={safePercent}>
        <span className="progress-fill" style={{ width: `${safePercent}%` }} />
      </div>
    </article>
  );
}

function ReviewDock({ task, isArabic, t, open, onDecision, onClose }) {
  return <aside className="review-dock right-workspace-panel" data-open={open} aria-hidden={!open} inert={!open} aria-label={t.reviewTab}>
    <header className="right-panel-heading"><div><span className="selected-id">{task.id}</span><h2>{isArabic ? task.titleAr : task.title}</h2></div><button type="button" className="review-close" aria-label={t.close} title={t.close} onClick={onClose}><Icon name="closePane" size={17} /></button></header>
    <div className="review-dock-scroll">
      <div className="review-window-metadata">
        <div className="detail-pair"><span>{t.phase}</span><strong>{task.phase} {isArabic ? task.phaseNameAr : task.phaseName}</strong></div>
        <div className="detail-pair"><span>{t.status}</span><TaskStatus status={task.status} approval={task.approval} t={t} /></div>
        <div className="detail-pair"><span>{t.agent}</span><strong className={`agent-label agent-label--${task.agent.toLowerCase().replace(' ', '-')}`}><Icon name={task.agent.toLowerCase()} size={16} />{agentName(task, t)}</strong></div>
        <div className="detail-pair revision-pair"><span>{t.currentRevision}</span><strong className="revision-value">{task.sha ? <bdi dir="ltr">{task.sha}</bdi> : t.unknown}</strong></div>
        <div className="detail-pair"><span>{t.dependsOn}</span><strong>{task.dependsOn || t.none}</strong></div>
        <div className="detail-pair"><span>{t.linearState}</span><strong>{t.unknownNotConnected}</strong></div>
        <div className="detail-pair"><span>{t.updatedColumn}</span><strong>{task.updated}</strong></div>
      </div>
      {task.status === 'decision' ? <>
        <section className="inspector-block"><h3>{t.requestedDecision}</h3><p>{t.decisionCopy}</p></section>
        {task.escalation && <section className="inspector-block"><h3>{t.escalationReason}</h3><p>{isArabic ? task.escalation.ar : task.escalation.en}</p></section>}
        <section className="inspector-block review-evidence-block">
          <h3>{t.criteria}</h3>
          <ul className="review-criteria">
            {(task.criteria || []).map((criterion) => <li key={criterion.en}>
              <span className={`criterion-mark criterion-mark--${criterion.state}`}><Icon name={criterion.state === 'pass' ? 'check' : 'clock'} size={14} /></span>
              <span className="criterion-copy"><span>{isArabic ? criterion.ar : criterion.en}</span><small>{criterion.state === 'pass' ? t.passed : t.waiting}</small></span>
            </li>)}
          </ul>
          <p className="review-evidence-note">{t.evidenceSampleNote}</p>
        </section>
      </> : <>
        <section className="inspector-block"><h3>{t.evidence}</h3><p>{isArabic ? task.evidenceAr : task.evidence}</p><DataNote note={task.note} isArabic={isArabic} t={t} /></section>
        <section className="inspector-block"><p>{task.approval === 'auto' ? t.autoApprovalDetail : t.noDecision}</p></section>
      </>}
      <section className="inspector-block review-source-block">
        <h3>{t.sourceLinks}</h3>
        <div className="review-source-links">
          <button type="button" onClick={() => onDecision('source:github')}><span>{t.sourceGithub} · <bdi dir="ltr">{task.pr}</bdi></span></button>
          <button type="button" onClick={() => onDecision('source:linear')}><span>{t.sourceLinear} · <bdi dir="ltr">{task.taskLink}</bdi></span></button>
        </div>
      </section>
    </div>
    {task.status === 'decision' && <footer className="review-dock-footer"><div className="decision-actions"><button className="approve-button" onClick={() => onDecision('approve')}><Icon name="check" size={17} />{t.approve}</button><button className="reject-button" onClick={() => onDecision('reject')}>× <span>{t.reject}</span></button></div><p className="preview-note">{t.previewOnly}</p></footer>}
  </aside>;
}

function ConnectionPanel({ kind, title, t, collapsed }) {
  const isUsage = kind === 'claude' || kind === 'codex';
  return <div className={`connection-row connection-row--${kind}`} role="group" title={`${title} · ${t.notConnected}${isUsage ? ` · ${t.usageUnavailable}` : ''}`} aria-label={`${title}: ${t.notConnected}${isUsage ? `, ${t.usageUnavailable}` : ''}`}>
    <span className="connection-icon"><Icon name={kind} size={18} /></span>
    {!collapsed && <span className={`connection-copy ${isUsage ? 'connection-copy--usage' : ''}`}><strong>{title}</strong><small>{t.notConnected}</small>{isUsage && <small className="usage-unavailable">{t.usageUnavailable}</small>}</span>}
    <i className="connection-indicator" />
  </div>;
}

function ProjectUsagePreview({ t, providerIndex, direction, animationKey, onChange }) {
  const providers = [
    { kind: 'claude', title: t.usageTitleClaude },
    { kind: 'codex', title: t.usageTitleCodex },
  ];
  const provider = providers[providerIndex];
  const position = t.providerPosition
    .replace('{current}', new Intl.NumberFormat(t === ui.ar ? 'ar-EG' : 'en-US').format(providerIndex + 1))
    .replace('{total}', new Intl.NumberFormat(t === ui.ar ? 'ar-EG' : 'en-US').format(providers.length));
  return <div className="project-usage-controls" data-direction={direction}>
    <button type="button" className="usage-provider-arrow" aria-label={t.previousProvider} title={t.previousProvider} onClick={() => onChange(-1)}><Icon name="chevronLeft" size={17} /></button>
    <aside key={animationKey} className="project-usage-preview" aria-label={t.usagePreviewTitle}>
    <div className="project-usage-heading"><strong>{t.usagePreviewTitle}</strong><span aria-live="polite">{position}</span></div>
    <section key={provider.kind} className="project-usage-provider" data-direction={direction} aria-label={`${provider.title} · ${t.notConnected}`} aria-live="polite">
      <div className="project-usage-provider-title"><Icon name={provider.kind} size={16} /><strong>{provider.title}</strong><span>{t.notConnected}</span></div>
      <p className="usage-unavailable">{t.usageUnavailable}</p>
    </section>
    </aside>
    <button type="button" className="usage-provider-arrow" aria-label={t.nextProvider} title={t.nextProvider} onClick={() => onChange(1)}><Icon name="chevronRight" size={17} /></button>
  </div>;
}

function StatusDot({ state }) {
  if (state === 'complete') return <span className="state-dot state-dot--complete"><Icon name="check" size={13} /></span>;
  if (state === 'current') return <span className="state-dot state-dot--current"><Icon name="clock" size={13} /></span>;
  if (state === 'action') return <span className="state-dot state-dot--action"><Icon name="clock" size={13} /></span>;
  if (state === 'waiting') return <span className="state-dot state-dot--waiting"><Icon name="clock" size={13} /></span>;
  return <span className="state-dot state-dot--pending" />;
}

function EvidencePreview({ task, isArabic, t }) {
  const state = task.status === 'complete' ? 'complete' : task.status === 'decision' ? 'waiting' : task.status === 'progress' ? 'current' : 'pending';
  return <section className="inspector-block evidence-block">
    <h3>{t.evidence}</h3>
    <div className={`evidence-preview evidence-preview--${task.status}`}>
      <div className="evidence-preview-heading"><span className="evidence-preview-icon"><Icon name="task" size={16} /></span><span>{t.evidencePreview}</span><small>{t.sample}</small></div>
      <strong className="evidence-preview-title">{task.id} · {isArabic ? task.titleAr : task.title}</strong>
      <div className="evidence-preview-meta">{t.prLink} {task.pr}{task.sha ? ` · ${t.currentRevision}: ${task.sha}` : ''}</div>
      <div className="evidence-preview-summary"><StatusDot state={state} /><span>{isArabic ? task.evidenceAr : task.evidence}</span></div>
    </div>
  </section>;
}

