'use server';

import { callAIWithFallback } from '@/lib/ai-service';
import { InitiativeData, Practice, Kpi, BenchmarkReport } from '@/types';

function buildSystemPrompt(instruction: string): string {
  return `أنت خبير في المقارنة المعيارية المؤسسية. يجب أن تكون جميع إجاباتك باللغة العربية فقط. لا تستخدم أي لغة أخرى. ${instruction}`;
}

export async function searchBestPractices(initiative: InitiativeData): Promise<Practice[]> {
  const system = buildSystemPrompt('ابحث عن أفضل 4 ممارسات عالمية متعلقة بالمبادرة. أعد JSON فقط بدون أي نص إضافي.');

  const prompt = `المبادرة: ${initiative.title}
القطاع: ${initiative.sector}
الوصف: ${initiative.description}
الفجوة: ${initiative.gap}
الجهة المحلية: ${initiative.orgName}

ابحث عن أفضل 4 ممارسات عالمية في هذا المجال من دول مختلفة. أعد JSON بالشكل التالي:
{
  "practices": [
    {
      "id": "p1",
      "title": "عنوان الممارسة بالعربية",
      "org": "اسم المنظمة بالعربية",
      "country": "اسم الدولة بالعربية",
      "year": "2023",
      "description": "وصف تفصيلي بالعربية",
      "tags": ["أتمتة", "رقابة"],
      "source": "رابط المصدر",
      "orgProfile": {
        "name": "اسم المنظمة",
        "description": "نبذة عن المنظمة",
        "vision": "الرؤية",
        "mission": "المهمة",
        "yearEstablished": "2005",
        "employees": "5000+",
        "location": "المدينة، الدولة",
        "website": "www.example.com",
        "keyServices": ["خدمة 1", "خدمة 2"],
        "organizationalStructure": "وصف الهيكل",
        "strategicGoals": ["هدف 1", "هدف 2"],
        "bestPractices": ["ممارسة 1", "ممارسة 2"],
        "awards": ["جائزة 1", "جائزة 2"]
      }
    }
  ]
}`;

  const result = await callAIWithFallback({
    system,
    messages: [{ role: 'user', content: prompt }],
    temperature: 0.5,
  });

  return (result.practices || []).map((p: any, i: number) => ({
    ...p,
    id: p.id || `p${i + 1}`,
    selected: false,
  }));
}

export async function suggestKpis(practices: Practice[], initiative: InitiativeData): Promise<Kpi[]> {
  const system = buildSystemPrompt('اقترح 5 مؤشرات أداء رئيسية. أعد JSON فقط.');

  const practicesText = practices.filter(p => p.selected).map(p => p.title).join('، ');
  const refOrgName = practices.find(p => p.selected)?.org || 'الجهة المرجعية';

  const prompt = `المبادرة: ${initiative.title}
الجهة المحلية: ${initiative.orgName}
الجهة المرجعية: ${refOrgName}
الممارسات المختارة: ${practicesText}

اقترح 5 مؤشرات أداء رئيسية. أعد JSON:
{
  "kpis": [
    {
      "id": "k1",
      "title": "اسم المؤشر بالعربية",
      "description": "تعريف المؤشر بالعربية",
      "formula": "الصيغة الرياضية",
      "unit": "الوحدة",
      "target": "المستهدف",
      "localValue": "",
      "refValue": "",
      "localActivities": "",
      "refActivities": "",
      "selected": false
    }
  ]
}`;

  const result = await callAIWithFallback({
    system,
    messages: [{ role: 'user', content: prompt }],
    temperature: 0.5,
  });

  return (result.kpis || []).map((k: any, i: number) => ({
    ...k,
    id: k.id || `k${i + 1}`,
    selected: false,
  }));
}

export async function generateReport(
  initiative: InitiativeData,
  practices: Practice[],
  kpis: Kpi[],
  templateType: string = 'academic'
): Promise<BenchmarkReport> {
  const system = buildSystemPrompt('أنشئ تقرير مقارنة معيارية مؤسسي شامل ومفصل جداً. المحتوى يجب أن يكون غزيراً وغنياً بالمعلومات. أعد JSON فقط بدون أي نص إضافي.');

  const selectedPractices = practices.filter(p => p.selected);
  const selectedKpis = kpis.filter(k => k.selected);
  const selectedPractice = selectedPractices[0];
  const refOrgName = selectedPractice?.org || 'الجهة المرجعية';
  const refOrgCountry = selectedPractice?.country || '';

  const templateInstructions: Record<string, string> = {
    academic: 'اكتب التقرير بأسلوب أكاديمي علمي مناسب للطلاب والباحثين، مع مراجع ومصادر أكاديمية.',
    administrative: 'اكتب التقرير بأسلوب إداري عملي مناسب للموظفين والمديرين، مع تركيز على التوصيات والإجراءات.',
    executive: 'اكتب ملخص تنفيذي موجز مناسب لاتخاذ القرارات السريعة، مع النقاط الرئيسية فقط.',
    presentation: 'اكتب التقرير بأسلوب شرائح عرض مناسب لـ PowerPoint، مع نقاط قصيرة وعناوين واضحة.',
    comparison: 'اكتب دراسة مقارنة مفصلة مع تحليل إحصائي ورسوم بيانية وصفية.',
    'action-plan': 'اكتب خطة عمل تنفيذية تفصيلية مع جداول زمنية ومسؤوليات وموارد محددة.',
  };

  // Build KPI section dynamically based on selected KPIs
  const kpiCount = selectedKpis.length;
  const kpiPromptSection = selectedKpis.map((k, i) => `
المؤشر ${i + 1}: ${k.title}
- الصيغة: ${k.formula}
- الوحدة: ${k.unit}
- الوضع الحالي: ${k.currentStatus || 'غير محدد'}
- الوضع المستهدف: ${k.targetStatus || 'غير محدد'}
- الفجوة: ${k.gapReason || 'غير محدد'}
- الأثر: ${k.impact || 'غير محدد'}
- نوع الحل: ${k.solutionType || 'غير محدد'}
- الحل التطويري: ${k.developmentSolution || 'غير محدد'}
- النتيجة المحلية: ${k.localValue || 'غير محدد'}%
- النتيجة المرجعية: ${k.refValue || 'غير محدد'}%
`).join('\n');

  const prompt = `أنشئ تقرير مقارنة معيارية مؤسسي شامل ومفصل جداً بالعربية فقط.

${templateInstructions[templateType] || templateInstructions.academic}

⚠️ تعليمات مهمة جداً:
1. يجب أن يكون المحتوى غزيراً وغنياً بالمعلومات (مثل البحث الشامل)
2. كل حقل يجب أن يحتوي على 5-8 جمل على الأقل
3. لا تترك أي حقل فارغاً أو مختصراً
4. المصادر يجب أن تكون حقيقية مع روابط URL صالحة

معلومات المبادرة:
- العنوان: ${initiative.title}
- الوصف: ${initiative.description}
- الوضع الحالي: ${initiative.currentState}
- الفجوة: ${initiative.gap}
- الأثر المتوقع: ${initiative.expectedImpact}
- الجهة المحلية: ${initiative.orgName}
- القطاع: ${initiative.sector}
- نوع المستخدم: ${initiative.userType || 'غير محدد'}
- الجهة المرجعية: ${refOrgName} (${refOrgCountry})
- سبب المقارنة: ${initiative.comparisonReason || 'تم اختيار الجهة المرجعية بناءً على أفضل الممارسات العالمية في المجال'}

الممارسات المرجعية:
${selectedPractices.map(p => `- ${p.title} (${p.org} - ${p.country})`).join('\n')}

المؤشرات المختارة (${kpiCount} مؤشرات):
${kpiPromptSection}

أعد JSON مفصل جداً وشامل (يجب أن تكون جميع القيم نصوصاً عربية غنية وطويلة، لا تترك أي حقل فارغاً أو مختصراً):
{
  "initiativeTitle": "عنوان المبادرة",
  "orgName": "اسم الجهة",
  "sector": "القطاع",
  "refNum": "BM-2026-XXXX",
  "date": "2026/06/26",

  "localOrgProfile": {
    "name": "اسم الجهة المحلية",
    "description": "نبذة تفصيلية وغنية عن الجهة المحلية (5-6 جمل)...",
    "vision": "الرؤية التفصيلية...",
    "mission": "المهمة التفصيلية...",
    "yearEstablished": "2005",
    "employees": "5000+",
    "location": "الموقع...",
    "website": "www.example.com",
    "keyServices": ["خدمة 1", "خدمة 2", "خدمة 3"],
    "organizationalStructure": "وصف تفصيلي للهيكل التنظيمي...",
    "strategicGoals": ["هدف استراتيجي 1", "هدف استراتيجي 2", "هدف استراتيجي 3"],
    "currentChallenges": ["تحدي 1", "تحدي 2", "تحدي 3"]
  },

  "referenceOrgProfile": {
    "name": "اسم الجهة المرجعية",
    "description": "نبذة تفصيلية وغنية عن الجهة المرجعية (5-6 جمل)...",
    "vision": "الرؤية التفصيلية...",
    "mission": "المهمة التفصيلية...",
    "yearEstablished": "1998",
    "employees": "10000+",
    "location": "الموقع...",
    "website": "www.ref-example.com",
    "keyServices": ["خدمة 1", "خدمة 2", "خدمة 3"],
    "organizationalStructure": "وصف تفصيلي للهيكل التنظيمي...",
    "strategicGoals": ["هدف استراتيجي 1", "هدف استراتيجي 2", "هدف استراتيجي 3"],
    "bestPractices": ["ممارسة 1", "ممارسة 2", "ممارسة 3", "ممارسة 4"],
    "awards": ["جائزة 1", "جائزة 2", "جائزة 3"]
  },

  "comparisonReason": "سبب تفصيلي لاختيار المقارنة (4-5 جمل)...",
  "comparisonAxes": ["محور 1", "محور 2", "محور 3", "محور 4", "محور 5"],

  "executiveSummary": {
    "whyNow": "شرح تفصيلي ومفصل لماذا هذه المقارنة مهمة الآن (5-6 جمل)...",
    "whatFound": "ملخص مفصل لما تم اكتشافه من الفجوات والفرص (5-6 جمل)...",
    "whatToDo": "الخطوات العملية المقترحة للتنفيذ بشكل مفصل (5-6 جمل)...",
    "keyFindings": [
      "اكتشاف 1: تفاصيل مفصلة عن الاكتشاف...",
      "اكتشاف 2: تفاصيل مفصلة...",
      "اكتشاف 3: تفاصيل مفصلة...",
      "اكتشاف 4: تفاصيل مفصلة...",
      "اكتشاف 5: تفاصيل مفصلة..."
    ]
  },
  "quickDecisions": [
    "قرار فوري 1: تفاصيل القرار والخطوات المقترحة...",
    "قرار فوري 2: تفاصيل القرار والخطوات المقترحة...",
    "قرار فوري 3: تفاصيل القرار والخطوات المقترحة...",
    "قرار فوري 4: تفاصيل القرار والخطوات المقترحة...",
    "قرار فوري 5: تفاصيل القرار والخطوات المقترحة..."
  ],

  "introduction": "مقدمة تفصيلية وشاملة عن المقارنة المعيارية وأهميتها (8-10 جمل)...",
  "strategicContext": "السياق الاستراتيجي التفصيلي للمبادرة وارتباطها بالأهداف التنظيمية (6-8 جمل)...",
  "objectives": [
    "هدف 1: تحديد...",
    "هدف 2: تحليل...",
    "هدف 3: مقارنة...",
    "هدف 4: توصية...",
    "هدف 5: تخطيط..."
  ],
  "scope": "نطاق المقارنة والحدود التفصيلي (4-5 جمل)...",

  "comparisonSections": [
    {
      "section": "عنوان المحور الأول",
      "description": "وصف تفصيلي لهذا المحور (3-4 جمل)...",
      "entries": [
        {
          "org": "اسم الجهة المحلية",
          "quote": "وصف تفصيلي ومفصل للوضع الحالي في الجهة المحلية (4-5 جمل)...",
          "source": "مصدر داخلي",
          "maturityLevel": 2
        },
        {
          "org": "اسم الجهة المرجعية",
          "quote": "وصف تفصيلي ومفصل للممارسة في الجهة المرجعية (4-5 جمل)...",
          "source": "دراسة حالة",
          "maturityLevel": 5
        }
      ]
    },
    {
      "section": "عنوان المحور الثاني",
      "description": "وصف تفصيلي...",
      "entries": [
        {
          "org": "اسم الجهة المحلية",
          "quote": "وصف تفصيلي...",
          "source": "مصدر",
          "maturityLevel": 2
        },
        {
          "org": "اسم الجهة المرجعية",
          "quote": "وصف تفصيلي...",
          "source": "مصدر",
          "maturityLevel": 5
        }
      ]
    },
    {
      "section": "عنوان المحور الثالث",
      "description": "وصف تفصيلي...",
      "entries": [
        {
          "org": "اسم الجهة المحلية",
          "quote": "وصف تفصيلي...",
          "source": "مصدر",
          "maturityLevel": 3
        },
        {
          "org": "اسم الجهة المرجعية",
          "quote": "وصف تفصيلي...",
          "source": "مصدر",
          "maturityLevel": 5
        }
      ]
    },
    {
      "section": "عنوان المحور الرابع",
      "description": "وصف تفصيلي...",
      "entries": [
        {
          "org": "اسم الجهة المحلية",
          "quote": "وصف تفصيلي...",
          "source": "مصدر",
          "maturityLevel": 2
        },
        {
          "org": "اسم الجهة المرجعية",
          "quote": "وصف تفصيلي...",
          "source": "مصدر",
          "maturityLevel": 4
        }
      ]
    },
    {
      "section": "عنوان المحور الخامس",
      "description": "وصف تفصيلي...",
      "entries": [
        {
          "org": "اسم الجهة المحلية",
          "quote": "وصف تفصيلي...",
          "source": "مصدر",
          "maturityLevel": 3
        },
        {
          "org": "اسم الجهة المرجعية",
          "quote": "وصف تفصيلي...",
          "source": "مصدر",
          "maturityLevel": 5
        }
      ]
    }
  ],

  "kpiExecutives": [
    {
      "name": "اسم المؤشر الأول",
      "definition": "تعريف تفصيلي للمؤشر (3-4 جمل)...",
      "formula": "الصيغة الرياضية",
      "target": "المستهدف",
      "explanation": "شرح مفصل ومبسط للمؤشر (4-5 جمل)...",
      "localActivities": "الأنشطة المستخدمة في الجهة المحلية بشكل تفصيلي...",
      "refActivities": "الأنشطة المستخدمة في الجهة المرجعية بشكل تفصيلي...",
      "localResult": "75%",
      "refResult": "95%",
      "gap": "20%",
      "currentStatus": "وصف تفصيلي للوضع الحالي...",
      "targetStatus": "وصف تفصيلي للوضع المستهدف...",
      "gapReason": "سبب تفصيلي للفجوة...",
      "impact": "أثر تفصيلي على الجهة...",
      "solutionType": "تقنية",
      "developmentSolution": "حل تطويري مفصل ومقترح..."
    },
    {
      "name": "اسم المؤشر الثاني",
      "definition": "تعريف تفصيلي...",
      "formula": "الصيغة الرياضية",
      "target": "المستهدف",
      "explanation": "شرح مفصل...",
      "localActivities": "الأنشطة المحلية...",
      "refActivities": "الأنشطة المرجعية...",
      "localResult": "60%",
      "refResult": "90%",
      "gap": "30%",
      "currentStatus": "وصف تفصيلي...",
      "targetStatus": "وصف تفصيلي...",
      "gapReason": "سبب تفصيلي...",
      "impact": "أثر تفصيلي...",
      "solutionType": "تشغيلية",
      "developmentSolution": "حل تطويري مفصل..."
    },
    {
      "name": "اسم المؤشر الثالث",
      "definition": "تعريف تفصيلي...",
      "formula": "الصيغة الرياضية",
      "target": "المستهدف",
      "explanation": "شرح مفصل...",
      "localActivities": "الأنشطة المحلية...",
      "refActivities": "الأنشطة المرجعية...",
      "localResult": "80%",
      "refResult": "92%",
      "gap": "12%",
      "currentStatus": "وصف تفصيلي...",
      "targetStatus": "وصف تفصيلي...",
      "gapReason": "سبب تفصيلي...",
      "impact": "أثر تفصيلي...",
      "solutionType": "مالية",
      "developmentSolution": "حل تطويري مفصل..."
    }
  ],
  "kpiSummary": {
    "overallLocal": "72%",
    "overallRef": "92%",
    "gapPercentage": "20%",
    "trend": "تحسن تدريجي مطلوب"
  },

  "strengths": [
    {
      "title": "نقطة قوة 1",
      "description": "وصف تفصيلي للنقطة (3-4 جمل)...",
      "howToAdopt": "كيفية تبنيها بالتفصيل (4-5 جمل)...",
      "expectedBenefit": "الفائدة المتوقعة بشكل تفصيلي..."
    },
    {
      "title": "نقطة قوة 2",
      "description": "وصف تفصيلي...",
      "howToAdopt": "كيفية التبني...",
      "expectedBenefit": "الفائدة المتوقعة..."
    },
    {
      "title": "نقطة قوة 3",
      "description": "وصف تفصيلي...",
      "howToAdopt": "كيفية التبني...",
      "expectedBenefit": "الفائدة المتوقعة..."
    },
    {
      "title": "نقطة قوة 4",
      "description": "وصف تفصيلي...",
      "howToAdopt": "كيفية التبني...",
      "expectedBenefit": "الفائدة المتوقعة..."
    }
  ],

  "recommendations": [
    {
      "title": "توصية 1",
      "description": "وصف تفصيلي للتوصية (4-5 جمل)...",
      "timeline": "0-3 أشهر",
      "priority": "عالية",
      "responsible": "فريق التحول الرقمي",
      "resources": "ميزانية تشغيلية + فريق تقني"
    },
    {
      "title": "توصية 2",
      "description": "وصف تفصيلي...",
      "timeline": "3-6 أشهر",
      "priority": "عالية",
      "responsible": "إدارة تقنية المعلومات",
      "resources": "برامج تدريب + استشاريون"
    },
    {
      "title": "توصية 3",
      "description": "وصف تفصيلي...",
      "timeline": "6-12 شهر",
      "priority": "متوسطة",
      "responsible": "إدارة الجودة",
      "resources": "أدوات رقابية + تدريب"
    },
    {
      "title": "توصية 4",
      "description": "وصف تفصيلي...",
      "timeline": "12-18 شهر",
      "priority": "متوسطة",
      "responsible": "الإدارة العليا",
      "resources": "ميزانية استثمارية + شراكات"
    },
    {
      "title": "توصية 5",
      "description": "وصف تفصيلي...",
      "timeline": "18-24 شهر",
      "priority": "منخفضة",
      "responsible": "جميع الإدارات",
      "resources": "تغيير ثقافي + تدريب مستمر"
    }
  ],

  "actionPlan": [
    {
      "phase": "المرحلة الأولى: التحضير والتخطيط",
      "actions": [
        "تشكيل فريق العمل المختص",
        "تحديد المتطلبات التفصيلية",
        "إعداد خطة العمل المعتمدة",
        "تحديد الموارد والميزانية"
      ],
      "duration": "0-3 أشهر",
      "deliverables": "خطة عمل معتمدة + فريق مكون + متطلبات محددة"
    },
    {
      "phase": "المرحلة الثانية: التنفيذ والتطوير",
      "actions": [
        "تطوير النظام والأدوات",
        "اختبار النظام بشكل شامل",
        "تدريب المستخدمين والفريق",
        "تطبيق الممارسات الجديدة"
      ],
      "duration": "3-12 شهر",
      "deliverables": "نظام جاهز + فريق مدرب + تقرير اختبار"
    },
    {
      "phase": "المرحلة الثالثة: التشغيل والتحسين",
      "actions": [
        "تشغيل النظام بشكل كامل",
        "مراقبة الأداء والمؤشرات",
        "تحسين مستمر للعمليات",
        "تقييم النتائج والمخرجات"
      ],
      "duration": "12-24 شهر",
      "deliverables": "تقرير أداء + خطة تحسين + تقييم شامل"
    }
  ],

  "conclusion": "خلاصة شاملة ومفصلة للتقرير (8-10 جمل)...",
  "comparisonSummary": "خالصة المقارنة التفصيلية مع تحليل الفجوات (6-8 جمل)...",
  "expectedOutcomes": [
    "نتيجة متوقعة 1: تحسين كفاءة العمليات بنسبة 30%...",
    "نتيجة متوقعة 2: تقليل التكاليف التشغيلية بنسبة 25%...",
    "نتيجة متوقعة 3: رفع جودة الخدمات المقدمة...",
    "نتيجة متوقعة 4: تسريع العمليات وزيادة الإنتاجية..."
  ],
  "riskMitigation": [
    "مخاطر 1: مقاومة التغيير - الحل: التواصل المستمر والتدريب المكثف",
    "مخاطر 2: التكاليف المالية - الحل: خطة ميزانية تدريجية ومرحلية",
    "مخاطر 3: التحديات التقنية - الحل: دعم فني مستمر واستشاريون متخصصون"
  ],

  "sources": [
    { "text": "دراسة حالة هيئة الطرق والمواصلات بدبي - إدارة رقابة أنشطة نقل الركاب", "url": "https://www.rta.ae/wps/portal/rta/ae/home", "type": "دراسة حالة" },
    { "text": "دراسة ح_case هيئة النقل العام في نيويورك (MTA)", "url": "https://new.mta.info/", "type": "دراسة حالة" },
    { "text": "تقرير ممارسات الأتمتة الذكية في النقل العام 2025", "url": "https://www.itf-oecd.org/publications", "type": "تقرير" },
    { "text": "معايير ISO 9001:2015 لنظم إدارة الجودة", "url": "https://www.iso.org/standard/62085.html", "type": "معيار دولي" },
    { "text": "بحث أكاديمي: أتمتة العمليات الرقابية في قطاع النقل", "url": "https://scholar.google.com/scholar?q=automation+transport+oversight", "type": "بحث أكاديمي" },
    { "text": "تقرير البنك الدولي: التحول الرقمي في قطاع النقل", "url": "https://www.worldbank.org/en/topic/transport", "type": "تقرير دولي" },
    { "text": "مؤسسة النقد العربي السعودي - إطار الحوكمة الرقمية", "url": "https://www.sama.gov.sa/ar-sa/Laws/Regulations/Pages/default.aspx", "type": "إطار تنظيمي" }
  ]
}`;

  const result = await callAIWithFallback({
    system,
    messages: [{ role: 'user', content: prompt }],
    temperature: 0.4,
    maxTokens: 12000,
  });

  // Build AI export prompt
  const aiExportPrompt = `أنت مساعد ذكي متخصص في المقارنة المعيارية المؤسسية. لدي تقرير مقارنة معيارية وأحتاج مساعدتك في:

1. إعادة صياغة التقرير بأسلوب أكثر احترافية
2. تحويله إلى عرض تقديمي (PowerPoint)
3. استخراج النقاط الرئيسية للعرض على الإدارة العليا
4. صياغة خطة عمل تنفيذية مفصلة

معلومات المشروع:
- العنوان: ${initiative.title}
- الجهة المحلية: ${initiative.orgName}
- الجهة المرجعية: ${refOrgName} (${refOrgCountry})
- القطاع: ${initiative.sector}
- نوع المستخدم: ${initiative.userType || 'غير محدد'}
- سبب المقارنة: ${initiative.comparisonReason || 'تم اختيار الجهة المرجعية بناءً على أفضل الممارسات العالمية'}

الممارسات المرجعية المختارة:
${selectedPractices.map(p => `- ${p.title} (${p.org} - ${p.country})`).join('\n')}

المؤشرات المختارة (${kpiCount}):
${kpiPromptSection}

القالب المطلوب: ${templateType}

يرجى إعادة صياغة التقرير بشكل احترافي وشامل.`;

  // Build report with fallbacks for all fields
  const report: BenchmarkReport = {
    initiativeTitle: result.initiativeTitle || initiative.title,
    orgName: result.orgName || initiative.orgName,
    sector: result.sector || initiative.sector,
    refNum: result.refNum || 'BM-2026-0000',
    date: result.date || new Date().toLocaleDateString('ar-SA'),
    userType: result.userType || initiative.userType || 'غير محدد',

    localOrgProfile: {
      name: result.localOrgProfile?.name || initiative.orgName,
      description: result.localOrgProfile?.description || initiative.localOrg.description || 'غير متوفر',
      vision: result.localOrgProfile?.vision || initiative.localOrg.vision || 'غير متوفر',
      mission: result.localOrgProfile?.mission || initiative.localOrg.mission || 'غير متوفر',
      yearEstablished: result.localOrgProfile?.yearEstablished || initiative.localOrg.yearEstablished || 'غير متوفر',
      employees: result.localOrgProfile?.employees || initiative.localOrg.employees || 'غير متوفر',
      location: result.localOrgProfile?.location || initiative.localOrg.location || 'غير متوفر',
      website: result.localOrgProfile?.website || initiative.localOrg.website || 'غير متوفر',
      keyServices: result.localOrgProfile?.keyServices || initiative.localOrg.keyServices || [],
      organizationalStructure: result.localOrgProfile?.organizationalStructure || initiative.localOrg.organizationalStructure || 'غير متوفر',
      strategicGoals: result.localOrgProfile?.strategicGoals || initiative.localOrg.strategicGoals || [],
      currentChallenges: result.localOrgProfile?.currentChallenges || initiative.localOrg.currentChallenges || [],
    },

    referenceOrgProfile: {
      name: result.referenceOrgProfile?.name || refOrgName,
      description: result.referenceOrgProfile?.description || selectedPractice?.orgProfile?.description || `جهة مرجعية عالمية رائدة في مجال ${initiative.title}`,
      vision: result.referenceOrgProfile?.vision || selectedPractice?.orgProfile?.vision || 'غير متوفر',
      mission: result.referenceOrgProfile?.mission || selectedPractice?.orgProfile?.mission || 'غير متوفر',
      yearEstablished: result.referenceOrgProfile?.yearEstablished || selectedPractice?.orgProfile?.yearEstablished || 'غير متوفر',
      employees: result.referenceOrgProfile?.employees || selectedPractice?.orgProfile?.employees || 'غير متوفر',
      location: result.referenceOrgProfile?.location || selectedPractice?.orgProfile?.location || refOrgCountry || 'غير متوفر',
      website: result.referenceOrgProfile?.website || selectedPractice?.orgProfile?.website || 'غير متوفر',
      keyServices: result.referenceOrgProfile?.keyServices || selectedPractice?.orgProfile?.keyServices || [],
      organizationalStructure: result.referenceOrgProfile?.organizationalStructure || selectedPractice?.orgProfile?.organizationalStructure || 'غير متوفر',
      strategicGoals: result.referenceOrgProfile?.strategicGoals || selectedPractice?.orgProfile?.strategicGoals || [],
      bestPractices: result.referenceOrgProfile?.bestPractices || selectedPractice?.orgProfile?.bestPractices || [],
      awards: result.referenceOrgProfile?.awards || selectedPractice?.orgProfile?.awards || [],
    },

    comparisonReason: result.comparisonReason || initiative.comparisonReason || `تم اختيار الجهة المرجعية "${refOrgName}" بناءً على أفضل الممارسات العالمية في مجال ${initiative.title}`,
    comparisonAxes: result.comparisonAxes || initiative.comparisonAxes || ['الأتمتة الذكية', 'جودة الخدمات'],

    executiveSummary: {
      whyNow: result.executiveSummary?.whyNow || 'تعتبر هذه المقارنة مهمة الآن لأنها تساعد في تحسين كفاءة العمليات وتعزيز القدرة التنافسية.',
      whatFound: result.executiveSummary?.whatFound || 'تم اكتشاف عدة فجوات رئيسية في العمليات والأداء مقارنة بالجهات المرجعية العالمية.',
      whatToDo: result.executiveSummary?.whatToDo || 'تنفيذ خطة عمل تشمل تبني أفضل الممارسات العالمية وتحسين مؤشرات الأداء.',
      keyFindings: result.executiveSummary?.keyFindings?.length ? result.executiveSummary.keyFindings : [
        'وجود فجوة كبيرة في مستوى الأتمتة بين الجهة المحلية والمرجعية',
        'الحاجة الملحة لتطوير أنظمة رقابية متكاملة',
        'فرصة كبيرة لتحسين كفاءة جمع وتحليل الأدلة الرقمية',
        'ضرورة بناء القدرات البشرية في مجال التحول الرقمي',
      ],
    },
    quickDecisions: result.quickDecisions?.length ? result.quickDecisions : [
      'تشكيل فريق عمل متخصص لمتابعة تنفيذ توصيات المقارنة المعيارية',
      'إعداد خطة عمل زمنية محددة لكل توصية مع مسؤول واضح',
      'تخصيص ميزانية كافية لدعم مشاريع التحسين والتطوير',
      'إنشاء آلية متابعة دورية لقياس مؤشرات الأداء الرئيسية',
      'توثيق جميع الإجراءات والممارسات الجديدة بشكل منهجي',
    ],

    introduction: result.introduction || 'تعد المقارنة المعيارية أداة استراتيجية فعالة لتحديد الفجوات بين الأداء الحالي وأفضل الممارسات العالمية.',
    strategicContext: result.strategicContext || 'تأتي هذه المبادرة في إطار الجهود المستمرة لتحقيق التحول الرقمي وتعزيز الكفاءة التشغيلية.',
    objectives: result.objectives?.length ? result.objectives : [
      'تحديد الفجوات الرئيسية بين الوضع الحالي والمستهدف',
      'تحليل أفضل الممارسات العالمية في المجال',
      'مقارنة الأداء مع الجهات المرجعية المتقدمة',
      'تقديم توصيات عملية قابلة للتنفيذ',
    ],
    scope: result.scope || 'تغطي هذه المقارنة جميع جوانب عمليات جمع وتحليل الأدلة الرقمية للشكاوى الرقابية.',

    comparisonSections: (result.comparisonSections || []).map((s: any) => ({
      section: s.section || 'محور مقارنة',
      description: s.description || 'وصف المحور والعناصر المقارنة',
      entries: (s.entries || []).map((e: any) => ({
        org: e.org || 'غير محدد',
        quote: e.quote || 'لا توجد بيانات متوفرة',
        source: e.source || 'مصادر داخلية',
        maturityLevel: e.maturityLevel || 1,
      })),
    })),

    kpiExecutives: (result.kpiExecutives || []).map((k: any) => ({
      name: k.name || 'مؤشر الأداء الرئيسي',
      definition: k.definition || 'مؤشر يقيس الأداء العام للمبادرة',
      formula: k.formula || 'غير محدد',
      target: k.target || '100%',
      explanation: k.explanation || 'مؤشر يعكس مدى تحقيق الأهداف المستهدفة',
      localActivities: k.localActivities || 'الأنشطة الحالية للجهة',
      refActivities: k.refActivities || 'الأنشطة المرجعية',
      localResult: k.localResult || '0%',
      refResult: k.refResult || '0%',
      gap: k.gap || '0%',
      currentStatus: k.currentStatus || 'غير محدد',
      targetStatus: k.targetStatus || 'غير محدد',
      gapReason: k.gapReason || 'غير محدد',
      impact: k.impact || 'غير محدد',
      solutionType: k.solutionType || 'تقنية',
      developmentSolution: k.developmentSolution || 'غير محدد',
    })),
    kpiSummary: {
      overallLocal: result.kpiSummary?.overallLocal || '70%',
      overallRef: result.kpiSummary?.overallRef || '90%',
      gapPercentage: result.kpiSummary?.gapPercentage || '20%',
      trend: result.kpiSummary?.trend || 'تحسن تدريجي مطلوب',
    },

    strengths: (result.strengths || []).map((s: any) => ({
      title: s.title || 'نقطة قوة',
      description: s.description || 'وصف النقطة',
      howToAdopt: s.howToAdopt || 'طريقة التبني',
      expectedBenefit: s.expectedBenefit || 'الفائدة المتوقعة',
    })),

    recommendations: (result.recommendations || []).map((r: any) => ({
      title: r.title || 'توصية',
      description: r.description || 'وصف التوصية',
      timeline: r.timeline || 'قريب',
      priority: r.priority || 'متوسطة',
      responsible: r.responsible || 'الإدارة المعنية',
      resources: r.resources || 'موارد بشرية وتقنية',
    })),

    actionPlan: (result.actionPlan || []).map((a: any) => ({
      phase: a.phase || 'مرحلة تنفيذ',
      actions: a.actions?.length ? a.actions : ['تحديد الإجراءات', 'تنفيذ الخطة'],
      duration: a.duration || 'غير محدد',
      deliverables: a.deliverables || 'تقرير التقدم',
    })),

    conclusion: result.conclusion || 'خلص التقرير إلى وجود فجوات يجب سدها من خلال تبني أفضل الممارسات العالمية وتحسين مؤشرات الأداء.',
    comparisonSummary: result.comparisonSummary || 'المقارنة أظهرت فروقات كبيرة في الأداء والممارسات بين الجهة المحلية والجهات المرجعية العالمية.',
    expectedOutcomes: result.expectedOutcomes?.length ? result.expectedOutcomes : [
      'تحسين كفاءة العمليات بنسبة 30%',
      'تقليل وقت الاستجابة للشكاوى بنسبة 50%',
      'رفع دقة جمع الأدلة الرقمية إلى 95%',
      'تعزيز الرقابة والامتثال للمعايير الدولية',
    ],
    riskMitigation: result.riskMitigation?.length ? result.riskMitigation : [
      'مخاطر التقاوم: التواصل المستمر والتدريب',
      'مخاطر التكاليف: خطة ميزانية تدريجية',
      'مخاطر التقنية: دعم فني مستمر',
    ],

    sources: (result.sources || []).map((s: any) => ({
      text: s.text || 'مصدر',
      url: s.url || '#',
      type: s.type || 'عام',
    })),

    aiExportPrompt,
  };

  return report;
}