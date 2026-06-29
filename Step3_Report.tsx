'use client';

import { useRef, useState } from 'react';
import { useBenchmarkStore } from '@/hooks/useBenchmarkStore';
import { generateReport } from '@/app/actions';
import { 
  FileText, Download, ArrowLeft, RotateCcw, CheckCircle, Lightbulb, Target, 
  BookOpen, TrendingUp, Award, Calendar, Shield, AlertTriangle, 
  BarChart3, Layers, Clock, Users, Zap, ChevronRight, Flag, Building2, 
  Globe, MapPin, Users2, CalendarDays, ChevronLeft, Copy, Check, 
  GraduationCap, Briefcase, Search, Microscope, Landmark, Factory
} from 'lucide-react';

// Report template types
const REPORT_TEMPLATES = [
  { id: 'academic', name: 'تقرير أكاديمي', icon: GraduationCap, desc: 'مناسب للطلاب والباحثين' },
  { id: 'administrative', name: 'تقرير إداري', icon: Briefcase, desc: 'مناسب للموظفين والمديرين' },
  { id: 'executive', name: 'ملخص تنفيذي', icon: FileText, desc: 'ملخص موجز للقرارات السريعة' },
  { id: 'presentation', name: 'عرض بوربوينت', icon: Layers, desc: 'شرائح جاهزة للعرض' },
  { id: 'comparison', name: 'دراسة مقارنة', icon: Search, desc: 'تحليل مقارن مفصل' },
  { id: 'action-plan', name: 'خطة عمل', icon: Calendar, desc: 'خطة تنفيذية تفصيلية' },
];

export function Step3_Report() {
  const { initiative, practices, kpis, report, setReport, setLoading, setError, setStep, reset } = useBenchmarkStore();
  const reportRef = useRef<HTMLDivElement>(null);
  const [selectedTemplate, setSelectedTemplate] = useState('academic');
  const [copied, setCopied] = useState(false);
  const [showAiExport, setShowAiExport] = useState(false);

  // Get selected practice (reference org)
  const selectedPractice = practices.find(p => p.selected);
  const referenceOrgName = selectedPractice?.org || initiative.referenceOrg?.name || 'غير محدد';

  const handleGenerate = async () => {
    setLoading(true);
    setError(null);
    try {
      const result = await generateReport(
        initiative,
        practices.filter(p => p.selected),
        kpis.filter(k => k.selected),
        selectedTemplate
      );
      setReport(result);
    } catch (e: any) {
      setError(e.message || 'فشل في إنشاء التقرير');
    } finally {
      setLoading(false);
    }
  };

  const handleDownload = () => {
    if (!reportRef.current) return;
    import('html2pdf.js').then((html2pdf) => {
      const opt = {
        margin: [10, 10],
        filename: `تقرير-المقارنة-المعيارية-${initiative.orgName}.pdf`,
        image: { type: 'jpeg', quality: 0.98 },
        html2canvas: { scale: 2, useCORS: true },
        jsPDF: { unit: 'mm', format: 'a4', orientation: 'portrait' },
      };
      html2pdf.default().set(opt).from(reportRef.current).save();
    });
  };

  const handleCopyToAI = () => {
    if (!report?.aiExportPrompt) return;
    navigator.clipboard.writeText(report.aiExportPrompt);
    setCopied(true);
    setTimeout(() => setCopied(false), 3000);
  };

  const handleReset = () => {
    reset();
    setStep(0);
  };

  const getMaturityColor = (level: number) => {
    if (level <= 2) return 'bg-red-500';
    if (level <= 3) return 'bg-yellow-500';
    return 'bg-green-500';
  };

  const getPriorityColor = (priority: string) => {
    if (priority.includes('عالية')) return 'badge bg-red-100 text-red-800';
    if (priority.includes('متوسطة')) return 'badge bg-yellow-100 text-yellow-800';
    return 'badge bg-green-100 text-green-800';
  };

  const getSolutionTypeColor = (type: string) => {
    switch(type) {
      case 'تقنية': return 'bg-blue-100 text-blue-800';
      case 'تشغيلية': return 'bg-green-100 text-green-800';
      case 'مالية': return 'bg-yellow-100 text-yellow-800';
      case 'بشرية': return 'bg-purple-100 text-purple-800';
      case 'حوكمة': return 'bg-orange-100 text-orange-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getUserTypeIcon = (type: string) => {
    switch(type) {
      case 'طالب': return GraduationCap;
      case 'موظف': return Briefcase;
      case 'باحث': return Microscope;
      case 'جهة حكومية': return Landmark;
      case 'شركة': return Factory;
      default: return User;
    }
  };

  if (!report) {
    return (
      <div className="card text-center py-12">
        <FileText className="w-16 h-16 mx-auto mb-4 text-primary-300" />
        <h2 className="text-xl font-bold text-gray-900 mb-2">📋 التقرير المؤسسي الشامل</h2>
        <p className="text-gray-500 mb-6">اختر نمط التقرير المناسب ثم اضغط لإنشاء تقرير مفصل وشامل</p>

        {/* Reference Org Info */}
        {selectedPractice && (
          <div className="bg-green-50 p-4 rounded-xl border border-green-200 max-w-xl mx-auto mb-6">
            <div className="flex items-center gap-2 text-green-800">
              <Award className="w-5 h-5" />
              <span className="font-bold">الجهة المرجعية المختارة:</span>
            </div>
            <p className="text-sm text-green-700 mt-1">
              {selectedPractice.org} ({selectedPractice.country}) - {selectedPractice.title}
            </p>
          </div>
        )}

        {/* Template Selection */}
        <div className="grid grid-cols-2 md:grid-cols-3 gap-4 max-w-3xl mx-auto mb-8">
          {REPORT_TEMPLATES.map(template => (
            <button
              key={template.id}
              onClick={() => setSelectedTemplate(template.id)}
              className={`p-4 rounded-xl border-2 text-right transition-all ${
                selectedTemplate === template.id
                  ? 'border-primary-500 bg-primary-50'
                  : 'border-gray-200 bg-white hover:border-primary-300'
              }`}
            >
              <template.icon className={`w-8 h-8 mb-2 ${selectedTemplate === template.id ? 'text-primary-600' : 'text-gray-400'}`} />
              <h3 className="font-bold text-gray-900 text-sm">{template.name}</h3>
              <p className="text-xs text-gray-500 mt-1">{template.desc}</p>
            </button>
          ))}
        </div>

        <button onClick={handleGenerate} className="btn-primary">
          <FileText className="w-4 h-4" />
          إنشاء التقرير الشامل
        </button>
        <div className="mt-8 flex justify-center">
          <button onClick={() => setStep(2)} className="btn-secondary">
            <ArrowLeft className="w-4 h-4" />
            السابق
          </button>
        </div>
      </div>
    );
  }

  const UserIcon = getUserTypeIcon(report.userType);

  return (
    <div className="space-y-6">
      {/* Toolbar */}
      <div className="card no-print flex items-center justify-between flex-wrap gap-4">
        <div className="flex items-center gap-3">
          <h2 className="text-xl font-bold text-gray-900">📋 التقرير المؤسسي الشامل</h2>
          <span className="badge bg-primary-100 text-primary-700">
            {REPORT_TEMPLATES.find(t => t.id === selectedTemplate)?.name}
          </span>
        </div>
        <div className="flex items-center gap-2 flex-wrap">
          <button 
            onClick={() => setShowAiExport(!showAiExport)} 
            className="btn-secondary bg-purple-50 border-purple-200 text-purple-700 hover:bg-purple-100"
          >
            <Zap className="w-4 h-4" />
            انسخ إلى AI
          </button>
          <button onClick={handleDownload} className="btn-primary">
            <Download className="w-4 h-4" />
            تصدير PDF
          </button>
          <button onClick={handleReset} className="btn-secondary">
            <RotateCcw className="w-4 h-4" />
            تقرير جديد
          </button>
        </div>
      </div>

      {/* AI Export Panel */}
      {showAiExport && (
        <div className="card bg-purple-50 border-purple-200 no-print">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-bold text-purple-800 flex items-center gap-2">
              <Zap className="w-5 h-5" />
              نسخ إلى AI (GPT / Gemini / Claude)
            </h3>
            <button onClick={() => setShowAiExport(false)} className="text-gray-400 hover:text-gray-600">
              ✕
            </button>
          </div>
          <p className="text-sm text-gray-600 mb-4">
            انسخ هذا النص ولصقه في أي أداة ذكاء اصطناعي لإعادة صياغة التقرير أو تحويله إلى أي صيغة تريدها
          </p>
          <div className="bg-white p-4 rounded-lg border border-purple-200 max-h-60 overflow-y-auto">
            <pre className="text-xs text-gray-700 whitespace-pre-wrap">{report.aiExportPrompt}</pre>
          </div>
          <button
            onClick={handleCopyToAI}
            className="mt-4 btn-primary bg-purple-600 hover:bg-purple-700"
          >
            {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
            {copied ? 'تم النسخ!' : 'نسخ النص'}
          </button>
        </div>
      )}

      {/* Report Content */}
      <div ref={reportRef} className="bg-white rounded-xl shadow-lg p-8 space-y-10">

        {/* ========== PAGE 1: COVER ========== */}
        <div className="text-center border-b-4 border-primary-700 pb-10">
          <div className="mb-6">
            <h1 className="text-4xl font-bold text-primary-900 mb-4">تقرير المقارنة المعيارية المؤسسية</h1>
            <p className="text-2xl text-gray-700 font-semibold">{report.initiativeTitle}</p>
          </div>

          {/* User Type Badge */}
          <div className="flex items-center justify-center gap-2 mb-6">
            <span className="badge bg-primary-100 text-primary-700 flex items-center gap-1 px-3 py-1">
              <UserIcon className="w-4 h-4" />
              {report.userType}
            </span>
          </div>

          <div className="grid grid-cols-2 gap-4 text-sm max-w-2xl mx-auto">
            <div className="bg-primary-50 p-4 rounded-xl border border-primary-100">
              <span className="font-semibold text-primary-800 block mb-1">الجهة المحلية</span>
              <span className="text-gray-700">{report.orgName}</span>
            </div>
            <div className="bg-primary-50 p-4 rounded-xl border border-primary-100">
              <span className="font-semibold text-primary-800 block mb-1">الجهة المرجعية</span>
              <span className="text-gray-700">{referenceOrgName}</span>
            </div>
            <div className="bg-primary-50 p-4 rounded-xl border border-primary-100">
              <span className="font-semibold text-primary-800 block mb-1">القطاع</span>
              <span className="text-gray-700">{report.sector}</span>
            </div>
            <div className="bg-primary-50 p-4 rounded-xl border border-primary-100">
              <span className="font-semibold text-primary-800 block mb-1">الرقم المرجعي</span>
              <span className="font-mono text-primary-700">{report.refNum}</span>
            </div>
            <div className="bg-primary-50 p-4 rounded-xl border border-primary-100 col-span-2">
              <span className="font-semibold text-primary-800 block mb-1">تاريخ الإصدار</span>
              <span className="text-gray-700">{report.date}</span>
            </div>
          </div>
        </div>

        {/* ========== NEW: ORGANIZATION PROFILES ========== */}
        <div className="card">
          <h2 className="text-2xl font-bold text-primary-900 mb-6 flex items-center gap-3">
            <Building2 className="w-7 h-7" />
            نبذة تعريفية عن الجهتين
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Local Organization */}
            <div className="bg-blue-50 p-6 rounded-xl border border-blue-200">
              <div className="flex items-center gap-3 mb-4">
                <div className="w-12 h-12 bg-blue-600 text-white rounded-full flex items-center justify-center">
                  <Building2 className="w-6 h-6" />
                </div>
                <div>
                  <h3 className="font-bold text-blue-800 text-lg">الجهة المحلية</h3>
                  <p className="text-sm text-blue-600">{report.localOrgProfile.name}</p>
                </div>
              </div>

              <div className="space-y-3 text-sm">
                <p className="text-gray-700 leading-relaxed">{report.localOrgProfile.description}</p>

                <div className="grid grid-cols-2 gap-2 mt-4">
                  <div className="bg-white p-3 rounded-lg">
                    <span className="text-xs text-gray-500 block">الرؤية</span>
                    <p className="text-gray-700 font-medium">{report.localOrgProfile.vision}</p>
                  </div>
                  <div className="bg-white p-3 rounded-lg">
                    <span className="text-xs text-gray-500 block">المهمة</span>
                    <p className="text-gray-700 font-medium">{report.localOrgProfile.mission}</p>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <div className="flex items-center gap-2 bg-white p-2 rounded-lg">
                    <CalendarDays className="w-4 h-4 text-blue-500" />
                    <span className="text-gray-700">{report.localOrgProfile.yearEstablished}</span>
                  </div>
                  <div className="flex items-center gap-2 bg-white p-2 rounded-lg">
                    <Users2 className="w-4 h-4 text-blue-500" />
                    <span className="text-gray-700">{report.localOrgProfile.employees}</span>
                  </div>
                  <div className="flex items-center gap-2 bg-white p-2 rounded-lg">
                    <MapPin className="w-4 h-4 text-blue-500" />
                    <span className="text-gray-700">{report.localOrgProfile.location}</span>
                  </div>
                  <div className="flex items-center gap-2 bg-white p-2 rounded-lg">
                    <Globe className="w-4 h-4 text-blue-500" />
                    <span className="text-gray-700">{report.localOrgProfile.website}</span>
                  </div>
                </div>

                <div className="bg-white p-3 rounded-lg">
                  <span className="text-xs text-gray-500 block mb-2">الخدمات الرئيسية</span>
                  <div className="flex flex-wrap gap-2">
                    {report.localOrgProfile.keyServices.map((service, i) => (
                      <span key={i} className="badge bg-blue-100 text-blue-700 text-xs">{service}</span>
                    ))}
                  </div>
                </div>

                <div className="bg-white p-3 rounded-lg">
                  <span className="text-xs text-gray-500 block mb-2">الأهداف الاستراتيجية</span>
                  <ul className="space-y-1">
                    {report.localOrgProfile.strategicGoals.map((goal, i) => (
                      <li key={i} className="flex items-start gap-2 text-gray-700">
                        <ChevronLeft className="w-3 h-3 text-blue-500 shrink-0 mt-1" />
                        {goal}
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="bg-white p-3 rounded-lg">
                  <span className="text-xs text-gray-500 block mb-2">التحديات الحالية</span>
                  <ul className="space-y-1">
                    {report.localOrgProfile.currentChallenges?.map((challenge, i) => (
                      <li key={i} className="flex items-start gap-2 text-gray-700">
                        <AlertTriangle className="w-3 h-3 text-orange-500 shrink-0 mt-1" />
                        {challenge}
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>

            {/* Reference Organization */}
            <div className="bg-green-50 p-6 rounded-xl border border-green-200">
              <div className="flex items-center gap-3 mb-4">
                <div className="w-12 h-12 bg-green-600 text-white rounded-full flex items-center justify-center">
                  <Award className="w-6 h-6" />
                </div>
                <div>
                  <h3 className="font-bold text-green-800 text-lg">الجهة المرجعية</h3>
                  <p className="text-sm text-green-600">{report.referenceOrgProfile.name || referenceOrgName}</p>
                </div>
              </div>

              <div className="space-y-3 text-sm">
                <p className="text-gray-700 leading-relaxed">{report.referenceOrgProfile.description || `جهة مرجعية عالمية رائدة في مجال ${report.initiativeTitle}`}</p>

                <div className="grid grid-cols-2 gap-2 mt-4">
                  <div className="bg-white p-3 rounded-lg">
                    <span className="text-xs text-gray-500 block">الرؤية</span>
                    <p className="text-gray-700 font-medium">{report.referenceOrgProfile.vision || 'غير متوفر'}</p>
                  </div>
                  <div className="bg-white p-3 rounded-lg">
                    <span className="text-xs text-gray-500 block">المهمة</span>
                    <p className="text-gray-700 font-medium">{report.referenceOrgProfile.mission || 'غير متوفر'}</p>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <div className="flex items-center gap-2 bg-white p-2 rounded-lg">
                    <CalendarDays className="w-4 h-4 text-green-500" />
                    <span className="text-gray-700">{report.referenceOrgProfile.yearEstablished || 'غير متوفر'}</span>
                  </div>
                  <div className="flex items-center gap-2 bg-white p-2 rounded-lg">
                    <Users2 className="w-4 h-4 text-green-500" />
                    <span className="text-gray-700">{report.referenceOrgProfile.employees || 'غير متوفر'}</span>
                  </div>
                  <div className="flex items-center gap-2 bg-white p-2 rounded-lg">
                    <MapPin className="w-4 h-4 text-green-500" />
                    <span className="text-gray-700">{report.referenceOrgProfile.location || selectedPractice?.country || 'غير متوفر'}</span>
                  </div>
                  <div className="flex items-center gap-2 bg-white p-2 rounded-lg">
                    <Globe className="w-4 h-4 text-green-500" />
                    <span className="text-gray-700">{report.referenceOrgProfile.website || 'غير متوفر'}</span>
                  </div>
                </div>

                <div className="bg-white p-3 rounded-lg">
                  <span className="text-xs text-gray-500 block mb-2">الخدمات الرئيسية</span>
                  <div className="flex flex-wrap gap-2">
                    {report.referenceOrgProfile.keyServices?.map((service, i) => (
                      <span key={i} className="badge bg-green-100 text-green-700 text-xs">{service}</span>
                    )) || <span className="text-gray-500 text-xs">غير متوفر</span>}
                  </div>
                </div>

                <div className="bg-white p-3 rounded-lg">
                  <span className="text-xs text-gray-500 block mb-2">الأهداف الاستراتيجية</span>
                  <ul className="space-y-1">
                    {report.referenceOrgProfile.strategicGoals?.map((goal, i) => (
                      <li key={i} className="flex items-start gap-2 text-gray-700">
                        <ChevronLeft className="w-3 h-3 text-green-500 shrink-0 mt-1" />
                        {goal}
                      </li>
                    )) || <li className="text-gray-500 text-xs">غير متوفر</li>}
                  </ul>
                </div>

                <div className="bg-white p-3 rounded-lg">
                  <span className="text-xs text-gray-500 block mb-2">أفضل الممارسات</span>
                  <ul className="space-y-1">
                    {report.referenceOrgProfile.bestPractices?.map((practice, i) => (
                      <li key={i} className="flex items-start gap-2 text-gray-700">
                        <CheckCircle className="w-3 h-3 text-green-500 shrink-0 mt-1" />
                        {practice}
                      </li>
                    )) || <li className="text-gray-500 text-xs">غير متوفر</li>}
                  </ul>
                </div>

                <div className="bg-white p-3 rounded-lg">
                  <span className="text-xs text-gray-500 block mb-2">الجوائز والشهادات</span>
                  <div className="flex flex-wrap gap-2">
                    {report.referenceOrgProfile.awards?.map((award, i) => (
                      <span key={i} className="badge bg-yellow-100 text-yellow-700 text-xs">{award}</span>
                    )) || <span className="text-gray-500 text-xs">غير متوفر</span>}
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Comparison Reason */}
          <div className="mt-6 bg-primary-50 p-5 rounded-xl border border-primary-200">
            <h3 className="font-bold text-primary-800 mb-3 flex items-center gap-2">
              <Target className="w-5 h-5" />
              سبب اختيار المقارنة
            </h3>
            <p className="text-sm text-gray-700 leading-relaxed">{report.comparisonReason || initiative.comparisonReason || 'تم اختيار الجهة المرجعية بناءً على أفضل الممارسات العالمية في المجال'}</p>

            <div className="mt-4">
              <span className="text-xs text-gray-500 block mb-2">محاور المقارنة المختارة</span>
              <div className="flex flex-wrap gap-2">
                {(report.comparisonAxes || initiative.comparisonAxes || []).map((axis, i) => (
                  <span key={i} className="badge bg-primary-100 text-primary-700">{axis}</span>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* ========== PAGE 2: EXECUTIVE SUMMARY ========== */}
        <div className="card">
          <h2 className="text-2xl font-bold text-primary-900 mb-6 flex items-center gap-3">
            <FileText className="w-7 h-7" />
            الملخص التنفيذي
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
            <div className="bg-primary-50 p-5 rounded-xl border border-primary-100">
              <h3 className="font-bold text-primary-800 mb-3 flex items-center gap-2">
                <Zap className="w-5 h-5" />
                لماذا الآن؟
              </h3>
              <p className="text-sm text-gray-700 leading-relaxed">{report.executiveSummary.whyNow}</p>
            </div>
            <div className="bg-secondary-50 p-5 rounded-xl border border-secondary-100">
              <h3 className="font-bold text-secondary-800 mb-3 flex items-center gap-2">
                <SearchIcon className="w-5 h-5" />
                ماذا وجدنا؟
              </h3>
              <p className="text-sm text-gray-700 leading-relaxed">{report.executiveSummary.whatFound}</p>
            </div>
            <div className="bg-green-50 p-5 rounded-xl border border-green-100">
              <h3 className="font-bold text-green-800 mb-3 flex items-center gap-2">
                <Target className="w-5 h-5" />
                ماذا نفعل؟
              </h3>
              <p className="text-sm text-gray-700 leading-relaxed">{report.executiveSummary.whatToDo}</p>
            </div>
          </div>

          <div className="bg-gray-50 p-5 rounded-xl">
            <h3 className="font-bold text-gray-800 mb-4 flex items-center gap-2">
              <Flag className="w-5 h-5" />
              الاكتشافات الرئيسية
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {report.executiveSummary.keyFindings.map((finding, i) => (
                <div key={i} className="flex items-start gap-3 bg-white p-3 rounded-lg shadow-sm">
                  <span className="badge badge-primary shrink-0 mt-0.5">{i + 1}</span>
                  <p className="text-sm text-gray-700">{finding}</p>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Quick Decisions */}
        <div className="card">
          <h2 className="text-2xl font-bold text-primary-900 mb-6 flex items-center gap-3">
            <Lightbulb className="w-7 h-7" />
            أفضل قرارات فورية
          </h2>
          <div className="grid grid-cols-1 gap-4">
            {report.quickDecisions.map((decision, i) => (
              <div key={i} className="flex items-start gap-4 bg-yellow-50 p-4 rounded-xl border border-yellow-200">
                <span className="w-8 h-8 bg-yellow-500 text-white rounded-full flex items-center justify-center font-bold">{i + 1}</span>
                <p className="text-sm text-gray-700 leading-relaxed">{decision}</p>
              </div>
            ))}
          </div>
        </div>

        {/* ========== PAGE 3: INTRODUCTION & CONTEXT ========== */}
        <div className="card">
          <h2 className="text-2xl font-bold text-primary-900 mb-6 flex items-center gap-3">
            <BookOpen className="w-7 h-7" />
            المقدمة والسياق الاستراتيجي
          </h2>

          <div className="space-y-6">
            <div className="bg-primary-50 p-5 rounded-xl">
              <h3 className="font-bold text-primary-800 mb-3">المقدمة</h3>
              <p className="text-sm text-gray-700 leading-relaxed">{report.introduction}</p>
            </div>

            <div className="bg-secondary-50 p-5 rounded-xl">
              <h3 className="font-bold text-secondary-800 mb-3">السياق الاستراتيجي</h3>
              <p className="text-sm text-gray-700 leading-relaxed">{report.strategicContext}</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="bg-gray-50 p-5 rounded-xl">
                <h3 className="font-bold text-gray-800 mb-3 flex items-center gap-2">
                  <Target className="w-5 h-5" />
                  الأهداف
                </h3>
                <ul className="space-y-2">
                  {report.objectives.map((obj, i) => (
                    <li key={i} className="flex items-start gap-2 text-sm text-gray-700">
                      <ChevronRight className="w-4 h-4 text-primary-600 shrink-0 mt-0.5" />
                      {obj}
                    </li>
                  ))}
                </ul>
              </div>
              <div className="bg-gray-50 p-5 rounded-xl">
                <h3 className="font-bold text-gray-800 mb-3 flex items-center gap-2">
                  <Layers className="w-5 h-5" />
                  نطاق المقارنة
                </h3>
                <p className="text-sm text-gray-700 leading-relaxed">{report.scope}</p>
              </div>
            </div>
          </div>
        </div>

        {/* ========== PAGE 4-5: DETAILED COMPARISON ========== */}
        {report.comparisonSections.map((section, i) => (
          <div key={i} className="card">
            <h2 className="text-2xl font-bold text-primary-900 mb-2 flex items-center gap-3">
              <BarChart3 className="w-7 h-7" />
              {section.section}
            </h2>
            <p className="text-sm text-gray-500 mb-6">{section.description}</p>

            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="bg-primary-700 text-white">
                    <th className="px-4 py-3 text-right rounded-tr-lg w-1/4">الجهة</th>
                    <th className="px-4 py-3 text-right w-2/4">الوصف التفصيلي</th>
                    <th className="px-4 py-3 text-right w-1/6">المصدر</th>
                    <th className="px-4 py-3 text-center rounded-tl-lg w-1/6">مستوى النضج</th>
                  </tr>
                </thead>
                <tbody>
                  {(section.entries || []).map((entry, j) => (
                    <tr key={j} className={j % 2 === 0 ? 'bg-gray-50' : 'bg-white'}>
                      <td className="px-4 py-4 font-semibold text-gray-900">{entry.org}</td>
                      <td className="px-4 py-4 text-gray-600 leading-relaxed">{entry.quote}</td>
                      <td className="px-4 py-4 text-xs text-gray-500">{entry.source}</td>
                      <td className="px-4 py-4 text-center">
                        <div className="maturity-bar w-28 mx-auto mb-1">
                          <div
                            className={`maturity-fill ${getMaturityColor(entry.maturityLevel)}`}
                            style={{ width: `${(entry.maturityLevel / 5) * 100}%` }}
                          />
                        </div>
                        <span className={`text-xs font-bold ${entry.maturityLevel >= 4 ? 'text-green-600' : entry.maturityLevel >= 3 ? 'text-yellow-600' : 'text-red-600'}`}>
                          {entry.maturityLevel}/5
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        ))}

        {/* ========== PAGE 6: KPI EXECUTIVES ========== */}
        <div className="card">
          <h2 className="text-2xl font-bold text-primary-900 mb-6 flex items-center gap-3">
            <Target className="w-7 h-7" />
            مؤشرات الأداء التنفيذية
          </h2>

          {report.kpiExecutives.map((kpi, i) => (
            <div key={i} className="mb-8 last:mb-0 border-b border-gray-100 last:border-0 pb-8 last:pb-0">
              <div className="flex items-center gap-3 mb-4">
                <span className="badge badge-primary text-base px-3 py-1">مؤشر {i + 1}</span>
                <h3 className="text-xl font-bold text-gray-900">{kpi.name}</h3>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-4">
                  <p className="text-sm text-gray-600">{kpi.definition}</p>
                  <div className="bg-gray-100 p-3 rounded-lg">
                    <span className="font-semibold text-xs text-gray-700">الصيغة:</span>{' '}
                    <code className="text-sm font-mono">{kpi.formula}</code>
                  </div>

                  {/* Enhanced gap analysis */}
                  <div className="bg-white border border-gray-200 rounded-lg p-4 space-y-3">
                    <div className="grid grid-cols-2 gap-3 text-sm">
                      <div className="bg-blue-50 p-2 rounded">
                        <span className="font-semibold text-gray-700 block text-xs">الوضع الحالي</span>
                        <span className="text-blue-700">{kpi.currentStatus}</span>
                      </div>
                      <div className="bg-green-50 p-2 rounded">
                        <span className="font-semibold text-gray-700 block text-xs">الوضع المستهدف</span>
                        <span className="text-green-700">{kpi.targetStatus}</span>
                      </div>
                    </div>
                    <div className="grid grid-cols-2 gap-3 text-sm">
                      <div>
                        <span className="font-semibold text-gray-700">المستهدف:</span>{' '}
                        <span>{kpi.target}</span>
                      </div>
                      <div>
                        <span className="font-semibold text-gray-700">الفجوة:</span>{' '}
                        <span className="text-red-600 font-bold">{kpi.gap}</span>
                      </div>
                    </div>
                    <div className="text-sm">
                      <span className="font-semibold text-gray-700">سبب الفجوة:</span>{' '}
                      <span className="text-gray-600">{kpi.gapReason}</span>
                    </div>
                    <div className="text-sm">
                      <span className="font-semibold text-gray-700">الأثر:</span>{' '}
                      <span className="text-gray-600">{kpi.impact}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className={`badge ${getSolutionTypeColor(kpi.solutionType)}`}>
                        {kpi.solutionType}
                      </span>
                      <span className="text-sm text-gray-600">{kpi.developmentSolution}</span>
                    </div>
                  </div>

                  <p className="text-sm text-gray-600"><span className="font-semibold">الشرح:</span> {kpi.explanation}</p>
                </div>

                <div className="space-y-4">
                  <div className="bg-blue-50 p-4 rounded-xl border border-blue-100">
                    <h4 className="font-bold text-blue-800 mb-2 flex items-center gap-2">
                      <Flag className="w-4 h-4" />
                      الجهة المحلية
                    </h4>
                    <p className="text-sm text-gray-600 mb-3">{kpi.localActivities}</p>
                    <div className="text-3xl font-bold text-blue-600">{kpi.localResult}</div>
                  </div>
                  <div className="bg-green-50 p-4 rounded-xl border border-green-100">
                    <h4 className="font-bold text-green-800 mb-2 flex items-center gap-2">
                      <Award className="w-4 h-4" />
                      الجهة المرجعية
                    </h4>
                    <p className="text-sm text-gray-600 mb-3">{kpi.refActivities}</p>
                    <div className="text-3xl font-bold text-green-600">{kpi.refResult}</div>
                  </div>
                </div>
              </div>
            </div>
          ))}

          {/* KPI Summary */}
          <div className="mt-8 bg-primary-50 p-6 rounded-xl border border-primary-200">
            <h3 className="font-bold text-primary-900 mb-4 text-lg">ملخص المؤشرات</h3>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="text-center bg-white p-4 rounded-lg">
                <div className="text-sm text-gray-500 mb-1">المحلي</div>
                <div className="text-2xl font-bold text-blue-600">{report.kpiSummary.overallLocal}</div>
              </div>
              <div className="text-center bg-white p-4 rounded-lg">
                <div className="text-sm text-gray-500 mb-1">المرجعي</div>
                <div className="text-2xl font-bold text-green-600">{report.kpiSummary.overallRef}</div>
              </div>
              <div className="text-center bg-white p-4 rounded-lg">
                <div className="text-sm text-gray-500 mb-1">الفجوة</div>
                <div className="text-2xl font-bold text-red-600">{report.kpiSummary.gapPercentage}</div>
              </div>
              <div className="text-center bg-white p-4 rounded-lg">
                <div className="text-sm text-gray-500 mb-1">الاتجاه</div>
                <div className="text-lg font-bold text-primary-700">{report.kpiSummary.trend}</div>
              </div>
            </div>
          </div>
        </div>

        {/* ========== PAGE 7: STRENGTHS ========== */}
        <div className="card">
          <h2 className="text-2xl font-bold text-primary-900 mb-6 flex items-center gap-3">
            <Award className="w-7 h-7" />
            نقاط القوة وكيفية تبنيها
          </h2>
          <div className="grid grid-cols-1 gap-6">
            {report.strengths.map((strength, i) => (
              <div key={i} className="bg-green-50 p-6 rounded-xl border border-green-200">
                <h3 className="font-bold text-green-800 mb-3 text-lg">{strength.title}</h3>
                <p className="text-sm text-gray-600 mb-4">{strength.description}</p>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="flex items-start gap-2">
                    <CheckCircle className="w-5 h-5 text-green-600 shrink-0 mt-0.5" />
                    <div>
                      <span className="font-semibold text-gray-700 text-sm">كيفية التبني:</span>
                      <p className="text-sm text-gray-600">{strength.howToAdopt}</p>
                    </div>
                  </div>
                  <div className="flex items-start gap-2">
                    <Zap className="w-5 h-5 text-yellow-600 shrink-0 mt-0.5" />
                    <div>
                      <span className="font-semibold text-gray-700 text-sm">الفائدة المتوقعة:</span>
                      <p className="text-sm text-gray-600">{strength.expectedBenefit}</p>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* ========== PAGE 8: RECOMMENDATIONS + ACTION PLAN ========== */}
        <div className="card">
          <h2 className="text-2xl font-bold text-primary-900 mb-6 flex items-center gap-3">
            <TrendingUp className="w-7 h-7" />
            التوصيات التنفيذية
          </h2>
          <div className="space-y-6">
            {report.recommendations.map((rec, i) => (
              <div key={i} className="bg-white border border-gray-200 rounded-xl overflow-hidden">
                <div className="bg-blue-50 p-4 border-b border-blue-100 flex items-center justify-between flex-wrap gap-2">
                  <div className="flex items-center gap-3">
                    <span className="w-8 h-8 bg-blue-600 text-white rounded-full flex items-center justify-center font-bold">{i + 1}</span>
                    <h3 className="font-bold text-blue-800">{rec.title}</h3>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className={getPriorityColor(rec.priority)}>{rec.priority}</span>
                    <span className="badge bg-gray-100 text-gray-700 flex items-center gap-1">
                      <Clock className="w-3 h-3" />
                      {rec.timeline}
                    </span>
                  </div>
                </div>
                <div className="p-4 space-y-3">
                  <p className="text-sm text-gray-600">{rec.description}</p>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-sm">
                    <div className="flex items-start gap-2">
                      <Users className="w-4 h-4 text-gray-400 shrink-0 mt-0.5" />
                      <div>
                        <span className="font-semibold text-gray-700">المسؤول:</span>{' '}
                        <span className="text-gray-600">{rec.responsible}</span>
                      </div>
                    </div>
                    <div className="flex items-start gap-2">
                      <Layers className="w-4 h-4 text-gray-400 shrink-0 mt-0.5" />
                      <div>
                        <span className="font-semibold text-gray-700">الموارد:</span>{' '}
                        <span className="text-gray-600">{rec.resources}</span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Action Plan */}
        <div className="card">
          <h2 className="text-2xl font-bold text-primary-900 mb-6 flex items-center gap-3">
            <Calendar className="w-7 h-7" />
            خطة العمل التنفيذية
          </h2>
          <div className="space-y-6">
            {report.actionPlan.map((phase, i) => (
              <div key={i} className="relative">
                <div className="flex items-center gap-3 mb-4">
                  <div className="w-10 h-10 bg-primary-700 text-white rounded-full flex items-center justify-center font-bold shrink-0">
                    {i + 1}
                  </div>
                  <div>
                    <h3 className="font-bold text-primary-900">{phase.phase}</h3>
                    <span className="text-sm text-gray-500 flex items-center gap-1">
                      <Clock className="w-3 h-3" />
                      {phase.duration}
                    </span>
                  </div>
                </div>
                <div className="mr-12 bg-gray-50 p-5 rounded-xl">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                    <div>
                      <h4 className="font-semibold text-gray-700 text-sm mb-2">الإجراءات:</h4>
                      <ul className="space-y-1">
                        {phase.actions.map((action, j) => (
                          <li key={j} className="flex items-start gap-2 text-sm text-gray-600">
                            <ChevronRight className="w-4 h-4 text-primary-500 shrink-0 mt-0.5" />
                            {action}
                          </li>
                        ))}
                      </ul>
                    </div>
                    <div>
                      <h4 className="font-semibold text-gray-700 text-sm mb-2">المخرجات:</h4>
                      <p className="text-sm text-gray-600 bg-white p-3 rounded-lg">{phase.deliverables}</p>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* ========== PAGE 9: CONCLUSION & RISKS ========== */}
        <div className="card">
          <h2 className="text-2xl font-bold text-primary-900 mb-6 flex items-center gap-3">
            <Shield className="w-7 h-7" />
            الخلاصة والنتائج المتوقعة
          </h2>

          <div className="space-y-6">
            <div className="bg-primary-50 p-5 rounded-xl">
              <h3 className="font-bold text-primary-800 mb-3">الخلاصة</h3>
              <p className="text-sm text-gray-700 leading-relaxed">{report.conclusion}</p>
            </div>

            <div className="bg-secondary-50 p-5 rounded-xl">
              <h3 className="font-bold text-secondary-800 mb-3">خالصة المقارنة</h3>
              <p className="text-sm text-gray-700 leading-relaxed">{report.comparisonSummary}</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="bg-green-50 p-5 rounded-xl border border-green-100">
                <h3 className="font-bold text-green-800 mb-3 flex items-center gap-2">
                  <TrendingUp className="w-5 h-5" />
                  النتائج المتوقعة
                </h3>
                <ul className="space-y-2">
                  {report.expectedOutcomes.map((outcome, i) => (
                    <li key={i} className="flex items-start gap-2 text-sm text-gray-700">
                      <CheckCircle className="w-4 h-4 text-green-600 shrink-0 mt-0.5" />
                      {outcome}
                    </li>
                  ))}
                </ul>
              </div>

              <div className="bg-orange-50 p-5 rounded-xl border border-orange-100">
                <h3 className="font-bold text-orange-800 mb-3 flex items-center gap-2">
                  <AlertTriangle className="w-5 h-5" />
                  إدارة المخاطر
                </h3>
                <ul className="space-y-2">
                  {report.riskMitigation.map((risk, i) => (
                    <li key={i} className="flex items-start gap-2 text-sm text-gray-700">
                      <Shield className="w-4 h-4 text-orange-600 shrink-0 mt-0.5" />
                      {risk}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </div>

        {/* ========== PAGE 10: SOURCES ========== */}
        <div className="card">
          <h2 className="text-2xl font-bold text-primary-900 mb-6 flex items-center gap-3">
            <BookOpen className="w-7 h-7" />
            الأدلة والمصادر
          </h2>
          <div className="space-y-3">
            {report.sources.map((source, i) => (
              <div key={i} className="flex items-start gap-4 bg-gray-50 p-4 rounded-xl">
                <span className="text-gray-400 font-mono text-lg">{String(i + 1).padStart(2, '0')}</span>
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-1">
                    <span className="badge badge-secondary text-xs">{source.type}</span>
                    <span className="text-sm text-gray-700">{source.text}</span>
                  </div>
                  {source.url && source.url !== '#' && (
                    <a href={source.url} target="_blank" rel="noopener noreferrer" className="text-primary-600 hover:underline text-xs">
                      [رابط المصدر]
                    </a>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Footer */}
        <div className="text-center text-sm text-gray-400 pt-8 border-t-2 border-gray-200">
          <p className="mb-2">تم إنشاء هذا التقرير بواسطة نظام المقارنة المعيارية المؤسسي v6.0</p>
          <p>{report.date} - {report.orgName}</p>
          <p className="mt-2 text-xs">جميع الحقوق محفوظة © {new Date().getFullYear()}</p>
        </div>
      </div>
    </div>
  );
}

// Helper component for search icon
function SearchIcon({ className }: { className?: string }) {
  return (
    <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
    </svg>
  );
}