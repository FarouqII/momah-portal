/* National technical guidelines portal: routing, rendering and interaction. Data: js/data.js, page texts: text/<code>.js */
{
  const DOCS = window.DOCS || [],
    GL = window.GLOSSARY || [];
  const DRAWS =
    window.DRAWINGS ||
    []; /* ADDED: drawings (empty list = no drawings pages anywhere) */
  const BY = Object.fromEntries(DOCS.concat(DRAWS).map((d) => [d.code, d]));
  const $ = (s, r = document) => r.querySelector(s);
  const esc = (s) =>
    String(s ?? "").replace(
      /[&<>"']/g,
      (c) =>
        ({
          "&": "&amp;",
          "<": "&lt;",
          ">": "&gt;",
          '"': "&quot;",
          "'": "&#39;",
        })[c],
    );
  const store = (k, v) => {
    try {
      if (v === undefined) return localStorage.getItem(k);
      localStorage.setItem(k, v);
    } catch (e) {
      return null;
    }
  };

  const AX = [
    {
      id: "plan",
      ar: "أدلة التخطيط والدراسات",
      en: "Planning & Studies",
      pa: "تحدد إطار حوكمة مخاطر السيول ومستويات الخدمة المستهدفة ومعايير البيانات الرقمية، وتوجّه إعداد الخطط الرئيسية والدراسات الهيدرولوجية والهيدروليكية وأنظمة المراقبة والإنذار المبكر، لتُبنى قرارات المشاريع على أسس علمية موحدة.",
      pe: "Set flood risk governance, target levels of service and digital data standards, and guide master plans, hydrological and hydraulic studies and monitoring and early warning systems, so that project decisions rest on one scientific basis.",
      ico: '<rect x="6" y="4" width="12" height="17" rx="2"/><path d="M9 4h6v3H9zM9 11l1.5 1.5L13 10M9 16l1.5 1.5L13 15"/>',
    },
    {
      id: "design",
      ar: "أدلة التصميم",
      en: "Design",
      pa: "تضع المعايير والاشتراطات التصميمية الموحدة لمنشآت الحماية من السيول وشبكات تصريف مياه الأمطار والتخزين، وإدارة المياه الجوفية، والحلول المستدامة القائمة على الطبيعة، مع التفاصيل القياسية المعتمدة.",
      pe: "Set unified design criteria for flood protection structures, stormwater drainage and storage, groundwater management and nature-based solutions, with approved standard details.",
      ico: '<circle cx="12" cy="5" r="2"/><path d="M11 7 6 20M13 7l5 13M8 15h8"/>',
    },
    {
      id: "build",
      ar: "أدلة التنفيذ",
      en: "Construction",
      pa: "تنظّم مراحل تسليم المشاريع وتنفيذها، من إدارة القيمة وطرح المشاريع والمواصفات الفنية وحصر الكميات، إلى الاختبار والتشغيل التجريبي والتسليم.",
      pe: "Govern project delivery and construction, from value management, procurement, specifications and measurement to testing, commissioning and handover.",
      ico: '<path d="M4 17h16M6 17a6 6 0 0 1 12 0M10 11V8h4v3M12 8V6"/><path d="M4 20h16"/>',
    },
    {
      id: "om",
      ar: "أدلة التشغيل والصيانة",
      en: "Operation & Maintenance",
      pa: "تحدد متطلبات تشغيل الأصول وصيانتها وقياس أدائها وإدارتها طوال دورة حياتها، بما يضمن استدامة الخدمة وكفاءة الإنفاق.",
      pe: "Set requirements to operate, maintain, measure and manage assets across their life, for lasting service and efficient spending.",
      ico: '<circle cx="12" cy="12" r="3"/><path d="M12 3v3M12 18v3M3 12h3M18 12h3M5.6 5.6l2.1 2.1M16.3 16.3l2.1 2.1M5.6 18.4l2.1-2.1M16.3 7.7l2.1-2.1"/>',
    },
  ];
  const AXB = Object.fromEntries(AX.map((a) => [a.id, a]));
  /* ADDED: drawings reuse the document pages; this stands in for the "axis" of a drawing */
  const DAX = {
    id: "drawings",
    ar: "المخططات",
    en: "Drawings",
    ico: '<path d="M4 4h16v16H4zM4 10h16M10 4v16"/>',
  };
  AXB.drawings = DAX;

  const S = {
    ar: {
      skip: "تخطَّ إلى المحتوى",
      gov: "منصة حكومية تابعة لوزارة البلديات والإسكان",
      a11y: "سهولة الوصول",
      textsize: "حجم الخط",
      contrast: "تباين عالٍ",
      reset: "إعادة الضبط",
      portal: "بوابة الأدلة الفنية",
      portal_sub: "تصريف مياه الأمطار والحد من مخاطر السيول",
      menu: "القائمة",
      n_home: "الرئيسية",
      n_library: "الأدلة",
      n_search: "البحث",
      n_glossary: "المسرد",
      n_updates: "التحديثات",
      n_help: "الدعم",
      search_label: "ابحث في الأدلة",
      search_ph: "ابحث داخل نصوص جميع الأدلة",
      draft:
        "الأدلة المنشورة حاليًا مسودات للمراجعة (REV1)، ولا تُعتمد للتطبيق قبل صدور النسخة المعتمدة.",
      foot_about:
        "المرجع الرسمي الموحد لأدلة ومعايير تصريف مياه الأمطار والحد من مخاطر السيول في المملكة العربية السعودية.",
      f_portal: "البوابة",
      f_support: "الدعم",
      f_guide: "دليل الاستخدام",
      f_faq: "الأسئلة الشائعة",
      f_contact: "تواصل معنا",
      f_policy: "السياسات",
      f_privacy: "سياسة الخصوصية",
      f_terms: "شروط الاستخدام",
      f_access: "بيان سهولة الوصول",
      copy: "© 1448هـ وزارة البلديات والإسكان. جميع الحقوق محفوظة.",
      lastupd: "آخر تحديث للمحتوى:",
      close: "إغلاق",
      c_owner: "وزارة البلديات والإسكان · وكالة الوزارة للمشاريع والصحة العامة",
      c_title:
        "الأدلة والمعايير الفنية الوطنية لتصريف مياه الأمطار والحد من مخاطر السيول",
      c_p: "تأتي هذه الأدلة ضمن جهود وزارة البلديات والإسكان لتوحيد الممارسات الفنية في تخطيط مشاريع تصريف مياه الأمطار ودرء أخطار السيول ودراستها وتصميمها وتنفيذها وتشغيلها على مستوى المملكة، بما يرفع جودة المشاريع، ويعزز سلامة المدن والسكان، ويضمن استدامة الأصول وكفاءة الإنفاق، تحقيقًا لمستهدفات رؤية المملكة 2030.",
      browse: "استعرض الأدلة",
      k_guides: "دليلًا فنيًا",
      k_axes: "محاور متكاملة",
      k_pages: "صفحة من المحتوى الفني",
      k_terms: "مصطلحًا في المسرد",
      goals_t: "أهداف الأدلة",
      g1: "توحيد المعايير والاشتراطات الفنية لمشاريع تصريف مياه الأمطار ودرء السيول في جميع مدن المملكة.",
      g2: "حماية الأرواح والممتلكات والبنية التحتية من أخطار السيول وفق مستويات خدمة واضحة وقابلة للقياس.",
      g3: "رفع جودة الدراسات والتصاميم وكفاءة الإنفاق عبر إجراءات مراجعة واعتماد موحدة.",
      g4: "تعزيز المرونة المناخية وتبنّي الحلول المستدامة والقائمة على الطبيعة.",
      g5: "تمكين التحول الرقمي في إدارة الأصول عبر معايير موحدة للبيانات ونظم المعلومات الجغرافية.",
      ax_t: "تصنيف الأدلة وفق مراحل دورة حياة المشروع",
      ax_p: "16 دليلًا فنيًا موزعة على أربعة محاور رئيسية متكاملة. اضغط على أي دليل لعرض غلافه وملخصه.",
      n_g: "{n} أدلة",
      n_g1: "دليل واحد",
      lifecycle: "دورة حياة المشروع",
      upd_t: "آخر التحديثات",
      all_upd: "كل التحديثات",
      s_rd: "مسودة مراجعة",
      s_prep: "قيد الإعداد",
      s_ok: "معتمد",
      lib_t: "مكتبة الأدلة",
      lib_p:
        "اضغط على غلاف أي دليل لعرض ملخصه الرسمي، ثم استعرضه كاملًا داخل البوابة أو نزّله بصيغة PDF أو Word. تظهر النسخة العربية من كل دليل، وتظهر الإنجليزية عند التبديل إلى English.",
      all: "جميع المحاور",
      filter: "تصفية بالاسم أو الرمز",
      no_docs: "لا توجد أدلة مطابقة.",
      view: "استعراض الدليل",
      dl: "تنزيل PDF",
      details: "التفاصيل الكاملة",
      pages: "{n} صفحة",
      mb: "{n} م.ب",
      prep_t: "هذا الدليل قيد الإعداد",
      dl_pdf: "تنزيل PDF",
      dl_docx: "تنزيل Word",
      ed_ar: "النسخة العربية",
      ed_en: "النسخة الإنجليزية",
      read_ar: "اقرأ النسخة العربية",
      read_en: "اقرأ النسخة الإنجليزية",
      d_files: "ملفات الدليل",
      d_files_p:
        "يُعرض الدليل داخل البوابة بصيغة PDF، ويمكن تنزيله بصيغتي PDF وWord باللغتين.",
      lang_both: "العربية والإنجليزية",
      v_pg: "صفحة",
      zoom_in: "تكبير",
      zoom_out: "تصغير",
      v_fail: "تعذّر عرض الدليل هنا. يمكنك تنزيله بصيغة PDF.",
      prep_p:
        "تحيل إليه الأدلة الأخرى، وسيُنشر في هذه الصفحة فور اعتماده. اشترك في التحديثات ليصلك إشعار عند نشره.",
      d_info: "بيانات الدليل",
      d_code: "الرمز",
      d_ax: "المحور",
      d_rev: "المراجعة",
      d_status: "الحالة",
      d_date: "تاريخ الإصدار",
      d_pages: "عدد الصفحات",
      d_size: "حجم الملف",
      d_lang: "لغة الدليل",
      lang_en: "الإنجليزية، مع ملخص عربي",
      d_owner: "الجهة المالكة",
      owner: "وزارة البلديات والإسكان",
      d_cont: "المحتوى",
      cont: "{c} فصلًا وملحقًا، {t} جدولًا، {f} شكلًا",
      d_sum: "الملخص الرسمي",
      d_toc: "محتويات الدليل",
      d_toc_p: "اضغط على أي فصل أو بند لفتحه على صفحته داخل المنصة.",
      d_rel: "الأدلة المرتبطة",
      d_rel_p: "الأدلة التي يحيل إليها هذا الدليل أكثر من غيرها.",
      p: "ص",
      cite: "نسخ رابط الدليل",
      copied: "تم نسخ الرابط",
      fb_t: "ملاحظاتك على هذا الدليل",
      fb_closed: "باب الملاحظات على هذا الدليل مغلق حاليًا.",
      cf_closed: "استقبال رسائل التواصل متوقف حاليًا.",
      fb_p: "تصل ملاحظتك إلى فريق إعداد الأدلة مع رقم مرجعي لمتابعتها. لا تُنشر الملاحظات في البوابة.",
      fb_name: "الاسم الكامل",
      fb_org: "الجهة",
      fb_email: "البريد الإلكتروني",
      fb_type: "نوع الملاحظة",
      fb_ch: "الفصل",
      fb_pg: "رقم الصفحة",
      fb_text: "الملاحظة",
      fb_send: "إرسال الملاحظة",
      ft_tech: "ملاحظة فنية",
      ft_edit: "تصحيح لغوي أو تحريري",
      ft_conf: "تعارض مع دليل آخر",
      ft_q: "استفسار",
      fb_ok: "استلمنا ملاحظتك. رقمها المرجعي {r}.",
      e_req: "هذا الحقل مطلوب.",
      e_mail: "أدخل بريدًا إلكترونيًا صحيحًا.",
      e_len: "اكتب 20 حرفًا على الأقل.",
      v_back: "العودة لبيانات الدليل",
      v_toc: "المحتويات",
      v_find: "البحث في هذا الدليل",
      v_find_ph: "كلمة أو عبارة…",
      v_hits: "{n} صفحة تحتوي «{q}»",
      v_none: "لا توجد نتائج في هذا الدليل.",
      v_load: "جارٍ تحميل نص الدليل…",
      v_full: "فتح بملء الشاشة",
      v_page: "صفحة {n}",
      v_tip: "استخدم زرَّي + و− لتكبير الصفحات وتصغيرها.",
      sr_t: "البحث في نصوص الأدلة",
      sr_p: "يبحث في النص الكامل للنسخة العربية من جميع الأدلة صفحةً صفحة، وفي المسرد.",
      sr_btn: "بحث",
      sr_load: "جارٍ تحميل نصوص الأدلة: {n} من {t}",
      sr_n: "{d} أدلة و{p} صفحة تحتوي «{q}»",
      sr_none: "لا توجد نتائج لـ «{q}». جرّب كلمة أخرى أو مصطلحًا من المسرد.",
      sr_more: "و{n} صفحات أخرى",
      sr_gl: "في المسرد",
      sr_via:
        "نصوص الأدلة بالإنجليزية، فبحثنا عن المقابل المعتمد في المسرد لـ «{a}»: {e}",
      popular: "عمليات بحث شائعة:",
      sr_empty: "اكتب كلمة أو عبارة للبحث داخل جميع الأدلة.",
      g_t: "مسرد المصطلحات",
      g_p: "المصطلحات والاختصارات المعتمدة في الأدلة بالعربية والإنجليزية، مع الأدلة التي تعرّفها.",
      g_f: "ابحث في المسرد",
      g_all: "الكل",
      g_abbr: "الاختصار",
      g_en: "المصطلح بالإنجليزية",
      g_ar: "المقابل العربي",
      g_src: "الأدلة",
      g_n: "{n} مصطلح",
      u_t: "التحديثات وسجل الإصدارات",
      u_p: "ما تغيّر في الأدلة، بأحدث تاريخ أولًا.",
      sub_t: "اشترك في التحديثات",
      sub_p: "يصلك بريد عند نشر إصدار جديد من الأدلة التي تختارها.",
      sub_btn: "اشتراك",
      sub_ok: "تم تسجيل اشتراكك.",
      h_t: "مركز الدعم",
      h_p: "كيف تستخدم البوابة، وإجابات الأسئلة الشائعة، وطرق التواصل مع فريق الأدلة.",
      h_g: "كيف تستخدم البوابة",
      h_faq: "الأسئلة الشائعة",
      h_c: "تواصل معنا",
      h_c_p:
        "للاستفسارات الفنية عن الأدلة أو الدعم الفني للبوابة. نرد خلال يومي عمل.",
      h_cat: "الموضوع",
      hc_tech: "استفسار فني عن دليل",
      hc_portal: "مشكلة في البوابة",
      hc_other: "أخرى",
      h_ok: "استلمنا رسالتك. رقمها المرجعي {r}.",
      access_t: "بيان سهولة الوصول",
      privacy_t: "سياسة الخصوصية",
      terms_t: "شروط الاستخدام",
      nf_t: "الصفحة غير موجودة",
      nf_p: "الرابط غير صحيح أو نُقلت الصفحة.",
      back_home: "العودة للرئيسية",
    },
    en: {
      skip: "Skip to content",
      gov: "A government platform of the Ministry of Municipalities and Housing",
      a11y: "Accessibility",
      textsize: "Text size",
      contrast: "High contrast",
      reset: "Reset",
      portal: "Technical Guidelines Portal",
      portal_sub: "Stormwater drainage and flood risk mitigation",
      menu: "Menu",
      n_home: "Home",
      n_library: "Guidelines",
      n_search: "Search",
      n_glossary: "Glossary",
      n_updates: "Updates",
      n_help: "Support",
      search_label: "Search the guidelines",
      search_ph: "Search the full text of all guidelines",
      draft:
        "The guidelines published here are review drafts (REV1) and must not be applied until the approved edition is issued.",
      foot_about:
        "The single official reference for stormwater drainage and flood risk mitigation guidelines in Saudi Arabia.",
      f_portal: "Portal",
      f_support: "Support",
      f_guide: "User guide",
      f_faq: "FAQ",
      f_contact: "Contact us",
      f_policy: "Policies",
      f_privacy: "Privacy policy",
      f_terms: "Terms of use",
      f_access: "Accessibility statement",
      copy: "© 1448 AH Ministry of Municipalities and Housing. All rights reserved.",
      lastupd: "Content last updated:",
      close: "Close",
      c_owner:
        "Ministry of Municipalities and Housing · Deputyship for Projects and Public Health",
      c_title:
        "National technical guidelines and standards for stormwater drainage and flood risk mitigation",
      c_p: "These guidelines are part of the Ministry of Municipalities and Housing's work to unify technical practice in planning, studying, designing, building and operating stormwater drainage and flood protection projects across the Kingdom: raising project quality, protecting cities and residents, and keeping assets sustainable and spending efficient, in support of Saudi Vision 2030.",
      browse: "Browse the guidelines",
      k_guides: "technical guidelines",
      k_axes: "integrated axes",
      k_pages: "pages of technical content",
      k_terms: "glossary terms",
      goals_t: "Objectives of the guidelines",
      g1: "Unify technical criteria for stormwater drainage and flood protection projects in every city of the Kingdom.",
      g2: "Protect lives, property and infrastructure from flood hazards to clear, measurable levels of service.",
      g3: "Raise the quality of studies and designs and the efficiency of spending through unified review and approval.",
      g4: "Strengthen climate resilience and adopt sustainable, nature-based solutions.",
      g5: "Enable digital asset management through unified data and GIS standards.",
      ax_t: "Guidelines classified by project life-cycle stage",
      ax_p: "16 technical guidelines across four integrated axes. Select any guideline to see its cover and summary.",
      n_g: "{n} guidelines",
      n_g1: "1 guideline",
      lifecycle: "Project life cycle",
      upd_t: "Latest updates",
      all_upd: "All updates",
      s_rd: "Review draft",
      s_prep: "In preparation",
      s_ok: "Approved",
      lib_t: "Guidelines library",
      lib_p:
        "Select a cover to see the official summary, then read the guideline in full in the portal or download it as PDF or Word. The English edition is shown here; switch to العربية for the Arabic edition.",
      all: "All axes",
      filter: "Filter by name or code",
      no_docs: "No guidelines match.",
      view: "Read the guideline",
      dl: "Download PDF",
      details: "Full details",
      pages: "{n} pages",
      mb: "{n} MB",
      prep_t: "This guideline is in preparation",
      dl_pdf: "Download PDF",
      dl_docx: "Download Word",
      ed_ar: "Arabic edition",
      ed_en: "English edition",
      read_ar: "Read the Arabic edition",
      read_en: "Read the English edition",
      d_files: "Guideline files",
      d_files_p:
        "Guidelines are shown in the portal as PDF and can be downloaded as PDF or Word in both languages.",
      lang_both: "Arabic and English",
      v_pg: "Page",
      zoom_in: "Zoom in",
      zoom_out: "Zoom out",
      v_fail:
        "The guideline could not be shown here. You can download the PDF.",
      prep_p:
        "Other guidelines refer to it. It will be published here once approved. Subscribe to updates to be notified.",
      d_info: "Guideline details",
      d_code: "Code",
      d_ax: "Axis",
      d_rev: "Revision",
      d_status: "Status",
      d_date: "Issue date",
      d_pages: "Pages",
      d_size: "File size",
      d_lang: "Language",
      lang_en: "English, with an Arabic summary",
      d_owner: "Owner",
      owner: "Ministry of Municipalities and Housing",
      d_cont: "Content",
      cont: "{c} chapters and appendices, {t} tables, {f} figures",
      d_sum: "Official summary",
      d_toc: "Contents",
      d_toc_p:
        "Select any chapter or clause to open it at its page inside the portal.",
      d_rel: "Related guidelines",
      d_rel_p: "The guidelines this one refers to most.",
      p: "p.",
      cite: "Copy link",
      copied: "Link copied",
      fb_t: "Comment on this guideline",
      fb_closed: "Comments on this guideline are currently closed.",
      cf_closed: "Contact messages are currently closed.",
      fb_p: "Your comment goes to the guidelines team with a reference number for follow-up. Comments are not published.",
      fb_name: "Full name",
      fb_org: "Organisation",
      fb_email: "Email",
      fb_type: "Comment type",
      fb_ch: "Chapter",
      fb_pg: "Page",
      fb_text: "Comment",
      fb_send: "Send comment",
      ft_tech: "Technical comment",
      ft_edit: "Language or editorial fix",
      ft_conf: "Conflict with another guideline",
      ft_q: "Question",
      fb_ok: "We received your comment. Its reference is {r}.",
      e_req: "This field is required.",
      e_mail: "Enter a valid email address.",
      e_len: "Write at least 20 characters.",
      v_back: "Back to guideline details",
      v_toc: "Contents",
      v_find: "Search this guideline",
      v_find_ph: "Word or phrase…",
      v_hits: "{n} pages contain “{q}”",
      v_none: "No results in this guideline.",
      v_load: "Loading the guideline text…",
      v_full: "Open full screen",
      v_page: "Page {n}",
      v_tip: "Use + and − to zoom the pages.",
      sr_t: "Search the guidelines",
      sr_p: "Searches the full text of the English edition of every guideline, page by page, and the glossary.",
      sr_btn: "Search",
      sr_load: "Loading guideline texts: {n} of {t}",
      sr_n: "{d} guidelines and {p} pages contain “{q}”",
      sr_none: "No results for “{q}”.",
      sr_more: "and {n} more pages",
      sr_gl: "In the glossary",
      sr_via:
        "The guideline texts are in English, so we searched for the glossary equivalent of “{a}”: {e}",
      popular: "Popular searches:",
      sr_empty: "Type a word or phrase to search inside every guideline.",
      g_t: "Glossary",
      g_p: "Terms and abbreviations used in the guidelines, in Arabic and English, with the guidelines that define them.",
      g_f: "Search the glossary",
      g_all: "All",
      g_abbr: "Abbreviation",
      g_en: "English term",
      g_ar: "Arabic term",
      g_src: "Guidelines",
      g_n: "{n} terms",
      u_t: "Updates and revision history",
      u_p: "What changed in the guidelines, newest first.",
      sub_t: "Subscribe to updates",
      sub_p:
        "Get an email when a new edition of the guidelines you choose is published.",
      sub_btn: "Subscribe",
      sub_ok: "You are subscribed.",
      h_t: "Support centre",
      h_p: "How to use the portal, answers to common questions and how to reach the guidelines team.",
      h_g: "How to use the portal",
      h_faq: "Frequently asked questions",
      h_c: "Contact us",
      h_c_p:
        "For technical questions about the guidelines or portal support. We reply within two working days.",
      h_cat: "Topic",
      hc_tech: "Technical question about a guideline",
      hc_portal: "Portal problem",
      hc_other: "Other",
      h_ok: "We received your message. Its reference is {r}.",
      access_t: "Accessibility statement",
      privacy_t: "Privacy policy",
      terms_t: "Terms of use",
      nf_t: "Page not found",
      nf_p: "The link is wrong or the page has moved.",
      back_home: "Back to home",
    },
  };

  const UPD = window.UPDATES || [
    /* ADDED: the list now comes from js/updates.js (edited in the admin page); the delivered list stays as a fallback */

    {
      d: "2026-12-11",
      ar: "نشر النسخة العربية الكاملة من الأدلة الخمسة عشر إلى جانب النسخة الإنجليزية، مع إتاحة تنزيل كل دليل بصيغتي PDF وWord باللغتين.",
      en: "Full Arabic editions of the fifteen guidelines published alongside the English, with every guideline downloadable as PDF or Word in both languages.",
      c: ["FW-01", "GL-02", "DM-01", "OM-01"],
    },
    {
      d: "2026-12-03",
      ar: "نشر حزمة المراجعة الأولى (REV1) لخمسة عشر دليلًا بصيغة PDF، بعد مواءمة القيم التصميمية بين أدلة التصميم ومعيار الأداء ومستويات الخدمة.",
      en: "First review package (REV1) of fifteen guidelines published as PDF, after aligning design values between the design manuals and the performance standard.",
      c: ["DM-01", "DM-02", "DM-03", "DM-04", "GL-02"],
    },
    {
      d: "2026-11-29",
      ar: "دمج محتوى إدارة الأصول في دليل التشغيل والصيانة وإدارة الأصول OM-01.",
      en: "Asset management content merged into OM-01, the Operations, Maintenance and Asset Management Manual.",
      c: ["OM-01"],
    },
    {
      d: "2026-11-27",
      ar: "اعتماد مستويات الخدمة حسب فئة المدينة في معيار الأداء PM-01 وأدلة التصميم.",
      en: "City-category levels of service adopted in PM-01 and the design manuals.",
      c: ["PM-01", "DM-02"],
    },
    {
      d: "2026-11-16",
      ar: "اعتماد تصنيف الأدلة الستة عشر على أربعة محاور وفق مراحل دورة حياة المشروع.",
      en: "Classification of the sixteen guidelines into four axes by project life-cycle stage adopted.",
      c: ["FW-01"],
    },
  ];

  /* ADDED: strings for drawings, view switch, pager and form errors */
  Object.assign(S.ar, {
    n_drawings: "المخططات",
    dr_t: "المخططات",
    dr_p: "المخططات والرسومات الهندسية المرتبطة بالأدلة الفنية، للاطلاع والتنزيل.",
    dr_all: "جميع المخططات",
    view_d: "استعراض المخطط",
    dl_other: "تنزيل {x}",
    g_drw1: "مخطط واحد",
    g_drw: "{n} مخططات",
    v_tiles: "بطاقات",
    v_rows: "قائمة",
    v_sw: "طريقة العرض",
    prev: "السابق",
    next: "التالي",
    fb_err: "تعذر إرسال النموذج الآن. حاول مرة أخرى بعد قليل.",
    d_orig: "الملفات الأصلية",
    d_info_d: "بيانات المخطط",
    d_files_d: "ملفات المخطط",
    cite_d: "نسخ رابط المخطط",
  });
  Object.assign(S.en, {
    n_drawings: "Drawings",
    dr_t: "Drawings",
    dr_p: "Engineering drawings related to the technical guidelines, to view and download.",
    dr_all: "All drawings",
    view_d: "View the drawing",
    dl_other: "Download {x}",
    g_drw1: "1 drawing",
    g_drw: "{n} drawings",
    v_tiles: "Tiles",
    v_rows: "List",
    v_sw: "View",
    prev: "Previous",
    next: "Next",
    fb_err: "The form could not be sent right now. Please try again shortly.",
    d_orig: "Original files",
    d_info_d: "Drawing details",
    d_files_d: "Drawing files",
    cite_d: "Copy drawing link",
  });
  let lang = "ar",
    lastQ = "",
    libAx = "",
    libQ = "",
    gState = { q: "", L: "" };
  const t = (k, v) => {
    let s = (S[lang] && S[lang][k]) ?? S.ar[k] ?? k;
    if (v) for (const x in v) s = s.split("{" + x + "}").join(v[x]);
    return s;
  };
  const tt = (d) => (lang === "ar" ? d.ar : d.en);
  const num = (n) =>
    Number(n).toLocaleString(lang === "ar" ? "ar-SA-u-nu-latn" : "en-GB");
  const date = (s) =>
    s
      ? new Date(s + "T12:00:00").toLocaleDateString(
          lang === "ar" ? "ar-SA-u-ca-gregory-nu-latn" : "en-GB",
          { day: "numeric", month: "long", year: "numeric" },
        )
      : "—";
  const norm = (s) =>
    String(s)
      .normalize("NFKC")
      .replace(/[ً-ٰٟـ]/g, "")
      .replace(/[أإآٱ]/g, "ا")
      .replace(/ى/g, "ي")
      .replace(/ة/g, "ه")
      .toLowerCase();
  const href = (c, v, L) =>
    "#" +
    (v ? "view-" : "doc-") +
    c.toLowerCase() +
    (v && L && L !== lang ? "-" + L : "");
  const stTag = (d) =>
    `<span class="st ${d.status}">${esc(t("s_" + d.status))}</span>`;
  const mb = (b) => t("mb", { n: (b / 1048576).toFixed(1) });
  const axIco = (a, cls = "axico") =>
    `<svg class="${cls}" viewBox="0 0 24 24" aria-hidden="true">${a.ico}</svg>`;
  const dlName = (d, L, ext) =>
    `${d.code} - ${L === "ar" ? d.ar : d.en} (${L === "ar" ? "عربي" : "English"}).${ext}`;
  /* PDF + Word download pair for one language edition */
  const FI = {
    pdf: '<path d="M6 3h9l5 5v13H6z"/><path d="M14 3v6h6"/>',
    docx: '<path d="M6 3h9l5 5v13H6z"/><path d="M14 3v6h6M9 13l1.5 5 1.5-4 1.5 4 1.5-5"/>',
  };
  function dlBtns(d, L, size = "") {
    const f = d.f[L];
    if (!f && d.kind !== "dwg") return "";
    return (
      (d.kind === "dwg"
        ? (d.files || [])
            .slice(0, 4)
            .map(
              (o) =>
                `<a class="btn ghost ${size}" href="${esc(o.path)}" download="${esc(o.name)}" title="${esc(o.name)}"><svg class="ico" viewBox="0 0 24 24" aria-hidden="true">${FI.pdf}</svg>${esc(t("dl_other", { x: o.name.split(".").pop().toUpperCase() }))}</a>`,
            )
            .join("")
        : "") +
      ["pdf", "docx"]
        .filter((x) => f && f[x])
        .map(
          (x) =>
            `<a class="btn ${size} ${x === "pdf" ? "" : "ghost"}" href="${esc(f[x])}" download="${esc(dlName(d, L, x))}"><svg class="ico" viewBox="0 0 24 24" aria-hidden="true">${FI[x]}</svg>${esc(t("dl_" + x))}</a>`,
        )
        .join("")
    );
  }
  /* the current interface language selects the edition shown everywhere */
  function applyLang() {
    DRAWS.forEach((d) => {
      const L = d.f[lang] ? lang : d.f[other(lang)] ? other(lang) : "";
      if (L) Object.assign(d, d.f[L], { ed: L });
      else
        Object.assign(d, {
          pdf: "",
          cover: "",
          pages: 0,
          size: 0,
          chapters: [],
          ed: lang,
        });
    });
    DOCS.forEach((d) => {
      const f = d.f[lang] || d.f.en;
      if (f) Object.assign(d, f, { ed: d.f[lang] ? lang : "en" });
      else
        Object.assign(d, {
          pdf: "",
          cover: d.pc ? d.pc[lang] : "",
          pages: 0,
          size: 0,
          chapters: [],
        });
    });
  }
  const ARR = () => (lang === "ar" ? "←" : "→");

  /* placeholder cover for a guideline without a PDF, in the style of the official covers */
  const msNote = () => "";
  const coverHTML = (d, cls = "") =>
    d.cover
      ? `<img class="cover ${cls}" src="${esc(d.cover)}" alt="${esc((lang === "ar" ? "غلاف " : "Cover of ") + d.code)}" loading="lazy">`
      : `<div class="cover ph ${cls}" role="img" aria-label="${esc(d.code)}"><img src="assets/logo.webp" alt=""><small>Technical Guidelines System for Stormwater Drainage and Flood Risk Mitigation</small><b>${esc(d.en)}</b><span lang="ar" dir="rtl">${esc(d.ar)}</span><i>${esc(d.code)}</i>${d.kind === "dwg" ? "" : `<em>${esc(t("s_prep"))}</em>`}<div class="bars"></div></div>`;

  /* ---------- chrome ---------- */
  function applyStatic() {
    applyLang();
    if (DRAWS.length && !$("#nav [data-r=drawings]")) {
      /* ADDED: Drawings link, only when drawings exist */
      const a = document.createElement("a");
      a.href = "#drawings";
      a.dataset.r = "drawings";
      a.dataset.t = "n_drawings";
      $("#nav [data-r=library]").after(a);
      const b = document.createElement("a");
      b.href = "#drawings";
      b.dataset.t = "n_drawings";
      const fl = document.querySelector('.foot nav a[href="#library"]');
      if (fl) fl.after(b);
    }
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === "ar" ? "rtl" : "ltr";
    document
      .querySelectorAll("[data-t]")
      .forEach((el) => (el.textContent = t(el.dataset.t)));
    document
      .querySelectorAll("[data-tp]")
      .forEach((el) => (el.placeholder = t(el.dataset.tp)));
    const lb = $("#lang-btn");
    lb.textContent = lang === "ar" ? "English" : "العربية";
    lb.lang = lang === "ar" ? "en" : "ar";
    $(".brand img").alt =
      lang === "ar"
        ? "وزارة البلديات والإسكان"
        : "Ministry of Municipalities and Housing";
    $("#updtime").textContent = date(
      UPD.length
        ? UPD.map((u) => u.d)
            .sort()
            .pop()
        : "2026-12-11",
    ); /* ADDED: date of the latest update-log entry */
  }
  let fs = parseInt(store("gp-fs") || "0", 10) || 0,
    hc = store("gp-hc") === "1";
  function applyA11y() {
    document.documentElement.style.fontSize = [100, 112.5, 125, 140][fs] + "%";
    document.documentElement.classList.toggle("hc", hc);
    $("#hc-btn").setAttribute("aria-pressed", String(hc));
    store("gp-fs", String(fs));
    store("gp-hc", hc ? "1" : "0");
  }

  /* ---------- quick view: cover beside the official summary ---------- */
  let qvBack = null;
  function quick(code) {
    const d = BY[code];
    if (!d) return;
    qvBack = document.activeElement;
    const a = AXB[d.ax];
    $("#qv-body").innerHTML =
      `<div class="qv-cover">${coverHTML(d, "big")}</div><div class="qv-text"><div class="qv-tags"><span class="badge">${d.code}</span>${stTag(d)}<span class="tag">${axIco(a, "mini")} ${esc(lang === "ar" ? a.ar : a.en)}</span></div>
  <h2 id="qv-t">${esc(tt(d))}</h2><p class="sub-t">${esc(lang === "ar" ? d.en : d.ar)}</p><h3>${esc(t("d_sum"))}</h3><p>${esc(d.sum[lang])}</p>${msNote(d)}
  ${d.status === "prep" ? `<p class="note">${esc(t("prep_p"))}</p>` : !d.pdf ? "" : `<p class="facts"><span>${esc(t("pages", { n: num(d.pages) }))}</span><span>${esc(mb(d.size))}</span><span>${esc(t("ed_" + d.ed))}</span><span class="en">${esc(d.rev)}</span><span>${esc(date(d.date))}</span></p>`}
  <div class="btns">${d.status === "prep" ? "" : `${d.pdf ? `<a class="btn" href="${href(d.code, 1, d.ed)}">${esc(t(d.kind === "dwg" ? "view_d" : "view"))}</a>` : ""}${dlBtns(d, lang)}`}<a class="btn ghost" href="${href(d.code)}">${esc(t("details"))}</a></div></div>`;
    $("#qv").hidden = false;
    document.body.classList.add("noscroll");
    $("#qv-x").focus();
  }
  function closeQuick() {
    if ($("#qv").hidden) return;
    $("#qv").hidden = true;
    document.body.classList.remove("noscroll");
    if (qvBack && document.contains(qvBack)) qvBack.focus();
  }

  /* ---------- home: the portal cover ---------- */
  function axisBoard() {
    return `<div class="axes">${AX.map((a) => {
      const ds = DOCS.filter((d) => d.ax === a.id);
      return `<section class="axis" aria-labelledby="ax-${a.id}"><header><span class="axcirc">${axIco(a)}</span><h3 id="ax-${a.id}">${esc(lang === "ar" ? a.ar : a.en)}</h3><p class="en">${esc(lang === "ar" ? a.en : a.ar)}</p><span class="cnt">${esc(ds.length === 1 ? t("n_g1") : t("n_g", { n: num(ds.length) }))}</span></header>
  <p class="axp">${esc(lang === "ar" ? a.pa : a.pe)}</p><ul>${ds.map((d) => `<li><button type="button" data-qv="${d.code}"><span class="code">${d.code}</span><span class="nm">${esc(tt(d))}</span>${d.status === "prep" ? `<span class="st prep">${esc(t("s_prep"))}</span>` : ""}</button></li>`).join("")}</ul></section>`;
    }).join("")}</div>
  <div class="cycle" aria-label="${esc(t("lifecycle"))}"><span class="cyc-h">${esc(t("lifecycle"))}</span>${AX.map((a) => `<span class="cyc">${axIco(a, "mini")}${esc(lang === "ar" ? a.ar.replace("أدلة ", "") : a.en)}</span>`).join("")}</div>`;
  }
  function home() {
    const pages = DOCS.reduce((s, d) => s + d.pages, 0);
    return `<section class="cover-hero"><div class="wrap ch-in"><p class="ch-owner">${esc(t("c_owner"))}</p><h1>${esc(t("c_title"))}</h1><p class="ch-p">${esc(t("c_p"))}</p>
  <div class="ch-act"><a class="btn light" href="#library">${esc(t("browse"))}</a><form class="bigsearch" id="bigsearch" role="search"><label class="sr" for="bq">${esc(t("search_label"))}</label><input id="bq" type="search" autocomplete="off" placeholder="${esc(t("search_ph"))}"><button type="submit">${esc(t("sr_btn"))}</button></form></div>
  <dl class="kpis"><div><dd>${num(DOCS.length)}</dd><dt>${esc(t("k_guides"))}</dt></div><div><dd>${num(AX.length)}</dd><dt>${esc(t("k_axes"))}</dt></div><div><dd>${num(pages)}</dd><dt>${esc(t("k_pages"))}</dt></div><div><dd>${num(GL.length)}</dd><dt>${esc(t("k_terms"))}</dt></div></dl></div></section>
  <section class="band"><div class="wrap"><div class="sec-head"><div><h2>${esc(t("ax_t"))}</h2><p>${esc(t("ax_p"))}</p></div></div>${axisBoard()}</div></section>
  ${drawBand()}
  <section class="band alt"><div class="wrap"><h2>${esc(t("goals_t"))}</h2><ol class="goals">${["g1", "g2", "g3", "g4", "g5"].map((g, i) => `<li><b>${num(i + 1)}</b><p>${esc(t(g))}</p></li>`).join("")}</ol></div></section>
  <section class="band"><div class="wrap"><div class="sec-head"><h2>${esc(t("upd_t"))}</h2><a href="#updates">${esc(t("all_upd"))} ${ARR()}</a></div>${updList(UPD.slice(0, 3))}</div></section>`;
  }
  function updList(list) {
    return `<ol class="timeline">${list.map((u) => `<li><time datetime="${u.d}">${esc(date(u.d))}</time><p>${esc(u[lang])}</p><div class="codes">${u.c.map((c) => `<a class="tag" href="${href(c)}"><span class="code">${c}</span></a>`).join("")}</div></li>`).join("")}</ol>`;
  }

  /* ---------- library: covers by axis ---------- */
  function library() {
    return `<section class="band"><div class="wrap"><h1>${esc(t("lib_t"))}</h1><p class="lead">${esc(t("lib_p"))}</p>
  <div class="tools"><div class="tabs" role="group" aria-label="${esc(t("d_ax"))}"><button type="button" data-ax="" aria-pressed="${!libAx}">${esc(t("all"))}</button>${AX.map((a) => `<button type="button" data-ax="${a.id}" aria-pressed="${libAx === a.id}">${axIco(a, "mini")} ${esc(lang === "ar" ? a.ar : a.en)}</button>`).join("")}</div>
  <label class="sr" for="lq">${esc(t("filter"))}</label><input id="lq" type="search" placeholder="${esc(t("filter"))}" value="${esc(libQ)}">${viewSwitch()}</div><div id="gal" class="${viewMode()}"></div></div></section>`;
  }
  function renderGal() {
    const q = norm(libQ.trim());
    const html = AX.filter((a) => !libAx || libAx === a.id)
      .map((a) => {
        const ds = DOCS.filter(
          (d) =>
            d.ax === a.id &&
            (!q || norm(d.code + " " + d.ar + " " + d.en).includes(q)),
        );
        if (!ds.length) return "";
        return `<section class="galsec"><h2>${axIco(a)} ${esc(lang === "ar" ? a.ar : a.en)} <small>${esc(ds.length === 1 ? t("n_g1") : t("n_g", { n: num(ds.length) }))}</small></h2><ul class="gallery">${ds.map((d) => `<li><button type="button" class="gcard" data-qv="${d.code}">${coverHTML(d)}<span class="gmeta"><span class="code">${d.code}</span>${stTag(d)}</span><span class="gname">${esc(tt(d))}</span>${d.pages ? `<span class="gsub">${esc(t("pages", { n: num(d.pages) }))} · ${esc(mb(d.size))}</span>` : ""}</button></li>`).join("")}</ul></section>`;
      })
      .join("");
    $("#gal").innerHTML = html || `<p class="empty">${esc(t("no_docs"))}</p>`;
  }
  function bindLib() {
    $(".tabs").addEventListener("click", (e) => {
      const b = e.target.closest("[data-ax]");
      if (!b) return;
      libAx = b.dataset.ax;
      document
        .querySelectorAll(".tabs button")
        .forEach((x) => x.setAttribute("aria-pressed", String(x === b)));
      renderGal();
    });
    $("#lq").addEventListener("input", (e) => {
      libQ = e.target.value;
      renderGal();
    });
    bindView("#gal");
    renderGal();
  }

  /* ---------- guideline details ---------- */
  /* ADDED: appendices of a manual (Excel workbooks with PDF and Word copies) */
Object.assign(S.ar, { apx_t: "الملاحق المرفقة", apx_p: "ملفات مرفقة بهذا الدليل وصادرة معه. يمكن عرض نسخة PDF منها أو تنزيل ملف Excel الأصلي (قد يحتوي على وحدات ماكرو) أو نسخة Word.", apx_xlsm: "تنزيل ملف Excel", apx_pdf: "عرض PDF", apx_pdfd: "تنزيل PDF", apx_docx: "تنزيل Word", apx_v: "الدليل وملاحقه", apx_man: "الدليل" });
Object.assign(S.en, { apx_t: "Appendices", apx_p: "Files issued with this guideline and bound to it. View the PDF copy, download the original Excel workbook (it may contain macros), or the Word copy.", apx_xlsm: "Download Excel", apx_pdf: "View PDF", apx_pdfd: "Download PDF", apx_docx: "Download Word", apx_v: "Guideline and appendices", apx_man: "Guideline" });
const apxHref = (c, id) => "#view-" + c.toLowerCase() + "-apx-" + String(id).toLowerCase();
const apxDl = (d, x, f, k) => `<a class="btn small ghost" href="${esc(f.path)}" download="${esc(d.code + " - Appendix " + x.id + "." + f.path.split(".").pop())}">${esc(t(k))}</a>`;
function apxMini(d, cur) { /* small list under the table of contents: the guideline and its appendices that have a PDF */
  const xs = (d.apx || []).filter(x => x.pdf); if (!xs.length) return "";
  const L = d.f[lang] ? lang : other(lang), mine = d.f && d.f[L];
  const it = (on, h, label, tag) => `<li><a class="${on ? "on" : ""}" href="${h}"><span>${esc(label)}</span><span class="pg">${esc(tag)}</span></a></li>`;
  return `<h2 class="h3">${esc(t("apx_v"))}</h2><ol class="vapx" dir="${lang === "ar" ? "rtl" : "ltr"}">${cur && mine ? it(false, href(d.code, 1, L), tt(d), t("apx_man")) : ""}${xs.map(x => it(String(x.id).toLowerCase() === String(cur).toLowerCase(), apxHref(d.code, x.id), (lang === "ar" ? x.ar : x.en), x.id)).join("")}</ol>`;
}
function apxFind(code, id) { const d = BY[code], x = d && (d.apx || []).find(a => String(a.id).toLowerCase() === String(id).toLowerCase()); return [d, x]; }
function apxViewer(code, id) {
  const [d, x] = apxFind(code, id); if (!x || !x.pdf) return notFound();
  const nm = lang === "ar" ? x.ar : x.en, sub = lang === "ar" ? x.en : x.ar;
  return `<div class="viewer"><aside class="vside"><a class="vback" href="${href(code)}">${lang === "ar" ? "→" : "←"} ${esc(t("v_back"))}</a><div class="vhead"><div><span class="code">${d.code} · ${esc(x.id)}</span><b lang="${lang}">${esc(nm)}</b><small lang="${lang === "ar" ? "en" : "ar"}">${esc(sub)}</small></div></div>
  <div class="vbtns">${apxDl(d, x, x.pdf, "apx_pdfd")}${x.docx ? apxDl(d, x, x.docx, "apx_docx") : ""}${x.xlsm ? apxDl(d, x, x.xlsm, "apx_xlsm") : ""}</div>${apxMini(d, x.id)}</aside>
  <div class="vmain" id="vmain"></div></div>`;
}
function bindApxViewer(code, id) {
  const [d, x] = apxFind(code, id); if (!x || !x.pdf) return;
  vState = { key: code + "-apx-" + x.id, f: { pdf: x.pdf.path, pages: 0, chapters: [] }, title: (lang === "ar" ? x.ar : x.en), zoom: 1, n: 1 };
  buildPages(1);
}
function apxSection(d) {
  if (!d.apx || !d.apx.length) return "";
  const ext = f => f.path.split(".").pop().toUpperCase();
  return `<section class="dsec" id="appendices"><h2>${esc(t("apx_t"))}</h2><p class="lead">${esc(t("apx_p"))}</p><ul class="apx-list">${d.apx.map(x => {
    const nm = lang === "ar" ? x.ar : x.en, sub = lang === "ar" ? x.en : x.ar;
    const b = (f, key, cls, extra) => f ? `<a class="btn small ${cls}" href="${esc(f.path)}" ${extra}>${esc(t(key))} <small>${esc(ext(f))} · ${esc(mb(f.size))}</small></a>` : "";
    const dn = f => `download="${esc(d.code + " - Appendix " + x.id + "." + f.path.split(".").pop())}"`;
    return `<li><div class="apx-t"><b lang="${lang}">${esc(nm)}</b><small lang="${lang === "ar" ? "en" : "ar"}">${esc(sub)}</small></div><div class="btns">${(x.pdf ? `<a class="btn small" href="${apxHref(d.code, x.id)}">${esc(t("apx_pdf"))} <small>PDF · ${esc(mb(x.pdf.size))}</small></a>` : "")}${b(x.pdf, "apx_pdfd", "ghost", dn(x.pdf || {path: "x.pdf"}))}${b(x.docx, "apx_docx", "ghost", dn(x.docx || {path: "x.docx"}))}${b(x.xlsm, "apx_xlsm", "ghost", dn(x.xlsm || {path: "x.xlsm"}))}</div></li>`;
  }).join("")}</ul></section>`;
}
function doc(code) {
    const d = BY[code];
    if (!d) return notFound();
    const a = AXB[d.ax],
      rels = Object.entries(d.refs || {}).slice(0, 8),
      mx = rels.length ? rels[0][1] : 1;
    const info = [
      ["d_code", `<span class="code">${d.code}</span>`],
      ["d_ax", esc(lang === "ar" ? a.ar : a.en)],
      ["d_status", stTag(d)],
      ["d_rev", esc(d.rev)],
      ["d_date", esc(date(d.date))],
    ];
    if (d.pages)
      info.push(
        ["d_pages", esc(num(d.pages))],
        ["d_size", esc(mb(d.size))],
        ...(d.kind === "dwg"
          ? []
          : [
              [
                "d_cont",
                esc(
                  t("cont", {
                    c: num(d.chapters.length),
                    t: num(d.tables),
                    f: num(d.figs),
                  }),
                ),
              ],
            ]),
        [
          "d_lang",
          esc(
            d.kind === "dwg" && !(d.f.ar && d.f.en)
              ? t("ed_" + d.ed)
              : t("lang_both"),
          ),
        ],
      );
    info.push(["d_owner", esc(t("owner"))]);
    return `<div class="wrap"><nav class="crumbs" aria-label="breadcrumb"><a href="#home">${esc(t("n_home"))}</a> / <a href="${d.kind === "dwg" ? "#drawings" : "#library"}">${esc(t(d.kind === "dwg" ? "n_drawings" : "n_library"))}</a> / <span class="code">${d.code}</span></nav>${pager(d)}
  <div class="dtop"><div class="dcover">${coverHTML(d, "big")}</div><div><div class="qv-tags"><span class="badge">${d.code}</span>${stTag(d)}<span class="tag">${axIco(a, "mini")} ${esc(lang === "ar" ? a.ar : a.en)}</span></div><h1>${esc(tt(d))}</h1><p class="sub-t">${esc(lang === "ar" ? d.en : d.ar)}</p>
  <h2 class="h3">${esc(t("d_sum"))}</h2><p>${esc(d.sum[lang])}</p>${msNote(d)}${d.status === "prep" ? `<p class="note"><b>${esc(t("prep_t"))}.</b> ${esc(t("prep_p"))}</p>` : ""}
  <div class="btns">${d.status === "prep" ? "" : `${d.pdf ? `<a class="btn" href="${href(code, 1, d.ed)}"><svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/></svg>${esc(t(d.kind === "dwg" ? "view_d" : "view"))}</a>` : ""}${dlBtns(d, lang)}`}<button type="button" class="btn ghost" id="cite">${esc(t(d.kind === "dwg" ? "cite_d" : "cite"))}</button></div></div>
  <aside class="box"><h2 class="h3">${esc(t(d.kind === "dwg" ? "d_info_d" : "d_info"))}</h2><table class="mtable"><tbody>${info.map(([k, v]) => `<tr><th scope="row">${esc(t(k))}</th><td>${v}</td></tr>`).join("")}</tbody></table>${
    d.status === "prep"
      ? ""
      : `<h2 class="h3">${esc(t(d.kind === "dwg" ? "d_files_d" : "d_files"))}</h2><ul class="files">${[
          "ar",
          "en",
        ]
          .filter((L) => d.f[L])
          .map((L) =>
            ["pdf", "docx"]
              .filter((x) => d.f[L][x])
              .map(
                (x) =>
                  `<li><a href="${esc(d.f[L][x])}" download="${esc(dlName(d, L, x))}"><svg class="ico" viewBox="0 0 24 24" aria-hidden="true">${FI[x]}</svg><span>${esc(t("ed_" + L))} · ${x === "pdf" ? "PDF" : "Word"}</span><small>${esc(mb(d.f[L][x === "pdf" ? "size" : "dsize"]))}</small></a></li>`,
              )
              .join(""),
          )
          .join(
            "",
          )}${(d.files || []).map((o) => `<li><a href="${esc(o.path)}" download="${esc(o.name)}"><svg class="ico" viewBox="0 0 24 24" aria-hidden="true">${FI.pdf}</svg><span>${esc(o.name)}</span><small>${esc(mb(o.size))}</small></a></li>`).join("")}</ul>${d.kind === "dwg" ? "" : `<p class="hint">${esc(t("d_files_p"))}</p>`}`
  }</aside></div>
  ${apxSection(d)}
  ${d.chapters.length ? `<section class="dsec"><h2>${esc(t("d_toc"))}</h2><p class="lead">${esc(t("d_toc_p"))}</p><div class="toc" dir="${d.ed === "ar" ? "rtl" : "ltr"}">${d.chapters.map((c) => `<details><summary><a href="${href(code, 1)}" data-pg="${c[1]}">${esc(c[0])}</a><span class="pg">${esc(t("p"))} ${c[1]}</span></summary>${c[2].length ? `<ul>${c[2].map((x) => `<li><a href="${href(code, 1)}" data-pg="${x[1]}">${esc(x[0])}</a><span class="pg">${x[1]}</span></li>`).join("")}</ul>` : ""}</details>`).join("")}</div></section>` : ""}
  ${rels.length ? `<section class="dsec"><h2>${esc(t("d_rel"))}</h2><p class="lead">${esc(t("d_rel_p"))}</p><ul class="rel-grid">${rels.map(([c, n]) => `<li><button type="button" data-qv="${c}">${coverHTML(BY[c], "tiny")}<span><span class="code">${c}</span><br>${esc(tt(BY[c]))}</span><span class="meter"><i style="width:${Math.round((n / mx) * 100)}%"></i></span></button></li>`).join("")}</ul></section>` : ""}
  ${d.status === "prep" ? "" : feedback(d)}</div>`;
  }
  function feedback(d) {
    const f = (id, k, type = "text", extra = "") =>
      `<div class="field"><label for="${id}">${esc(t(k))} *</label><input id="${id}" type="${type}" ${extra} required><span class="err" id="${id}-e"></span></div>`;
    return `<section class="dsec box" id="feedback"><h2>${esc(t("fb_t"))}</h2><p class="lead">${esc(t("fb_p"))}</p><form class="fb" id="fb" novalidate>
  <div class="row">${f("fb-name", "fb_name", "text", 'autocomplete="name" maxlength="100"')}${f("fb-org", "fb_org", "text", 'autocomplete="organization" maxlength="120"')}${f("fb-email", "fb_email", "email", 'autocomplete="email" dir="ltr"')}</div>
  <div class="row"><div class="field"><label for="fb-type">${esc(t("fb_type"))}</label><select id="fb-type">${["tech", "edit", "conf", "q"].map((x) => `<option>${esc(t("ft_" + x))}</option>`).join("")}</select></div><div class="field"><label for="fb-ch">${esc(t("fb_ch"))}</label><select id="fb-ch"><option value="">—</option>${d.chapters.map((c) => `<option>${esc(c[0])}</option>`).join("")}</select></div><div class="field"><label for="fb-pg">${esc(t("fb_pg"))}</label><input id="fb-pg" type="number" min="1" max="${d.pages}" inputmode="numeric"></div></div>
  <div class="field"><label for="fb-text">${esc(t("fb_text"))} *</label><textarea id="fb-text" maxlength="3000" required></textarea><span class="err" id="fb-text-e"></span></div>
  <div><button class="btn" type="submit">${esc(t("fb_send"))}</button></div><div id="fb-msg" aria-live="polite"></div></form></section>`;
  }
  function validate(form, ids) {
    let ok = true;
    for (const id of ids) {
      const el = $("#" + id, form),
        v = el.value.trim();
      let e = "";
      if (!v) e = t("e_req");
      else if (el.type === "email" && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v))
        e = t("e_mail");
      else if (el.tagName === "TEXTAREA" && v.length < 20) e = t("e_len");
      el.setAttribute("aria-invalid", e ? "true" : "false");
      const er = $("#" + id + "-e", form);
      if (er) er.textContent = e;
      if (e && ok) {
        el.focus();
        ok = false;
      }
    }
    return ok;
  }
  const ref = (p) =>
    p +
    "-" +
    new Date().getFullYear() +
    "-" +
    String(Math.floor(Math.random() * 90000) + 10000);
  function bindDoc(code) {
    watchTitle(BY[code]);
    $("#cite").addEventListener("click", async (e) => {
      const u = location.href.split("#")[0] + href(code);
      try {
        await navigator.clipboard.writeText(u);
        e.target.textContent = t("copied");
      } catch (x) {
        e.target.textContent = u;
      }
    });
    document.querySelectorAll("[data-pg]").forEach((a) =>
      a.addEventListener("click", () => {
        pendingPage = +a.dataset.pg;
      }),
    );
    const fb = $("#fb");
    if (fb && fbClosed(code)) {
      $("#feedback").innerHTML =
        `<h2>${esc(t("fb_t"))}</h2><p class="lead">${esc(t("fb_closed"))}</p>`;
    } else if (fb)
      fb.addEventListener("submit", async (e) => {
        e.preventDefault();
        if (!validate(fb, ["fb-name", "fb-org", "fb-email", "fb-text"])) return;
        const r = await sendForm(fb, {
          type: "feedback",
          doc: code,
          name: $("#fb-name").value,
          org: $("#fb-org").value,
          email: $("#fb-email").value,
          kind: $("#fb-type").value,
          chapter: $("#fb-ch").value,
          page: $("#fb-pg").value,
          text: $("#fb-text").value,
        });
        if (r === false) {
          $("#fb-msg").innerHTML = `<p class="err">${esc(t("fb_err"))}</p>`;
          return;
        }
        $("#fb-msg").innerHTML =
          `<p class="ok-msg">${esc(t("fb_ok", { r: r || ref(code) }))}</p>`;
        fb.reset();
      });
  }

  /* ---------- page texts (loaded on demand, works from a local folder too) ---------- */
  window.PTXT = window.PTXT || {};
  const loading = {};
  function loadText(code) {
    if (window.PTXT[code]) return Promise.resolve(window.PTXT[code]);
    if (!loading[code])
      loading[code] = new Promise((res, rej) => {
        const s = document.createElement("script");
        s.src = "text/" + code + ".js";
        s.onload = () => res(window.PTXT[code] || []);
        s.onerror = rej;
        document.head.appendChild(s);
      });
    return loading[code];
  }
  function snippet(text, terms) {
    text = String(text).replace(/\s+/g, " ");
    const n = norm(text);
    let pos = -1;
    for (const x of terms) {
      const p = n.indexOf(x);
      if (p >= 0 && (pos < 0 || p < pos)) pos = p;
    }
    if (pos < 0 || n.length !== text.length) return esc(text.slice(0, 180));
    const s = Math.max(0, pos - 80),
      e = Math.min(text.length, pos + 140);
    let out = "",
      cur = s;
    const spans = [];
    for (const x of terms) {
      let i = s;
      while ((i = n.indexOf(x, i)) !== -1 && i < e) {
        spans.push([i, Math.min(e, i + x.length)]);
        i += x.length;
      }
    }
    spans.sort((a, b) => a[0] - b[0]);
    for (const [a, b] of spans) {
      if (a < cur) continue;
      out +=
        esc(text.slice(cur, a)) + "<mark>" + esc(text.slice(a, b)) + "</mark>";
      cur = b;
    }
    return (
      (s > 0 ? "… " : "") +
      out +
      esc(text.slice(cur, e)) +
      (e < text.length ? " …" : "")
    );
  }
  const hitPages0 = (pages, terms) =>
    pages
      .map((p, i) => ({ i: i + 1, p, n: norm(p).replace(/\s+/g, " ") }))
      .filter((x) => terms.every((y) => x.n.includes(y)));
  /* multi-word queries: exact phrase first; all words anywhere only when the phrase is not found */
  function hitPages(pages, terms) {
    if (terms.length > 1) {
      const ph = [terms.join(" ")],
        h = hitPages0(pages, ph);
      if (h.length) {
        terms.splice(0, terms.length, ...ph);
        return h;
      }
    }
    return hitPages0(pages, terms);
  }

  /* ---------- in-portal reader ---------- */
  let pendingPage = 0;
  /* the reader opens the guideline in the interface language; the other language is one click away */
  const other = (L) => (L === "ar" ? "en" : "ar");
  function viewer(code, L) {
    const d = BY[code],
      f = d && d.f[L];
    if (!f) return notFound();
    const o = d.f[other(L)];
    return `<div class="viewer"><aside class="vside"><a class="vback" href="${href(code)}">${lang === "ar" ? "→" : "←"} ${esc(t("v_back"))}</a><div class="vhead"><img class="cover tiny" src="${esc(f.cover)}" alt=""><div><span class="code">${d.code}</span><b>${esc(tt(d))}</b><small>${esc(t("ed_" + L))} · ${esc(t("pages", { n: num(f.pages) }))}</small></div></div>
  <div class="vbtns">${dlBtns(d, L, "small")}${o ? `<a class="btn small ghost" href="${href(code, 1, other(L))}" lang="${other(L)}">${esc(t("read_" + other(L)))}</a>` : ""}</div>
  <form id="vfind" role="search" class="vfind"><label for="vq">${esc(t("v_find"))}</label><div><input id="vq" type="search" placeholder="${esc(t("v_find_ph"))}" value="${esc(lastQ)}"><button class="btn small" type="submit">${esc(t("sr_btn"))}</button></div></form>
  <div id="vres" aria-live="polite"></div>
  <h2 class="h3">${esc(t("v_toc"))}</h2><ol class="vtoc" dir="${L === "ar" ? "rtl" : "ltr"}">${f.chapters.map((c) => `<li><button type="button" data-go="${c[1]}"><span>${esc(c[0])}</span><span class="pg">${c[1]}</span></button></li>`).join("")}</ol>${apxMini(d, "")}</aside>
  <div class="vmain" id="vmain"></div></div>`;
  }
  /* hosted: pages drawn with pdf.js (no browser PDF viewer inside the preview frame); opened from a folder: the browser's own viewer */
  const LOCAL = location.protocol === "file:";
  const PDFJS =
    window.PORTAL_PDFJS ||
    "https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/"; /* set window.PORTAL_PDFJS in index.html to self-host pdf.js */
  let pdfLib = null;
  const pdfDocs = {};
  let vState = null;
  function loadScript(src) {
    return new Promise((res, rej) => {
      const s = document.createElement("script");
      s.src = src;
      s.onload = res;
      s.onerror = rej;
      document.head.appendChild(s);
    });
  }
  async function getPdf(url) {
    if (!pdfLib)
      pdfLib = (async () => {
        await loadScript(PDFJS + "pdf.min.js");
        await loadScript(PDFJS + "pdf.worker.min.js");
        window.pdfjsLib.GlobalWorkerOptions.workerSrc =
          PDFJS + "pdf.worker.min.js";
        return window.pdfjsLib;
      })();
    const lib = await pdfLib;
    if (!pdfDocs[url])
      pdfDocs[url] = lib.getDocument({ url, disableWorker: true }).promise;
    return pdfDocs[url];
  }
  function markToc(n) {
    const bs = [...document.querySelectorAll(".vtoc button")];
    let cur = null;
    bs.forEach((b) => {
      b.classList.remove("on");
      if (+b.dataset.go <= n) cur = b;
    });
    if (cur) cur.classList.add("on");
    const pi = $("#pgin");
    if (pi && document.activeElement !== pi) pi.value = n;
  }
  async function buildPages(n) {
    const f = vState.f,
      m = $("#vmain"),
      key = vState.key;
    m.innerHTML = `<div class="pbar"><button type="button" class="btn small ghost" id="zo" aria-label="${esc(t("zoom_out"))}">−</button><label class="pgjump">${esc(t("v_pg"))} <input id="pgin" type="number" min="1" max="${f.pages || 9999}" value="${n}" inputmode="numeric"> / <span id="pgtot">${f.pages ? num(f.pages) : "…"}</span></label><button type="button" class="btn small ghost" id="zi" aria-label="${esc(t("zoom_in"))}">+</button></div><div class="pscroll" id="pscroll"><p class="hint ploading">${esc(t("v_load"))}</p></div>`;
    $("#pgin").addEventListener("change", (e) => {
      const v = Math.min(f.pages || 9999, Math.max(1, +e.target.value || 1));
      openPage(v);
    });
    if (LOCAL) {
      $("#pscroll").outerHTML =
        `<iframe id="pscroll" title="${esc(vState.title)}" src="${esc(f.pdf)}#page=${n}&view=FitH&pagemode=none"></iframe>`;
      ["zo", "zi"].forEach((i) => ($("#" + i).hidden = true));
      markToc(n);
      return;
    }
    let pdf;
    try {
      pdf = await getPdf(f.pdf);
    } catch (e) {
      $("#pscroll").innerHTML = `<p class="empty">${esc(t("v_fail"))}</p>`;
      return;
    }
    if (!vState || vState.key !== key || !document.contains(m)) return;
  if (!f.pages) { f.pages = pdf.numPages; const pt = $("#pgtot"); if (pt) pt.textContent = num(pdf.numPages); $("#pgin").max = pdf.numPages; }
    const first = await pdf.getPage(1),
      vp = first.getViewport({ scale: 1 }),
      ratio = vp.height / vp.width;
    const sc = $("#pscroll");
    sc.innerHTML = Array.from(
      { length: pdf.numPages },
      (_, i) =>
        `<div class="pg" data-p="${i + 1}" style="aspect-ratio:1/${ratio.toFixed(4)}"><canvas></canvas></div>`,
    ).join("");
    const done = new Set();
    const draw = async (el) => {
      const p = +el.dataset.p;
      if (done.has(p)) return;
      done.add(p);
      const page = await pdf.getPage(p);
      const w = el.clientWidth,
        dpr = Math.min(window.devicePixelRatio || 1, 2);
      const v = page.getViewport({
        scale: (w / page.getViewport({ scale: 1 }).width) * dpr,
      });
      const c = el.querySelector("canvas");
      c.width = v.width;
      c.height = v.height;
      await page.render({ canvasContext: c.getContext("2d"), viewport: v })
        .promise; try { await addText(page, el, w / page.getViewport({ scale: 1 }).width); } catch (e) { /* the page stays readable without a text layer */ }
    };
    const io = new IntersectionObserver(
      (es) =>
        es.forEach((e) => {
          if (e.isIntersecting) draw(e.target);
        }),
      { root: sc, rootMargin: "600px 0px" },
    );
    sc.querySelectorAll(".pg").forEach((el) => io.observe(el));
    const track = new IntersectionObserver(
      (es) =>
        es.forEach((e) => {
          if (e.isIntersecting && e.intersectionRatio > 0.3) {
            vState.n = +e.target.dataset.p;
            markToc(vState.n);
          }
        }),
      { root: sc, threshold: [0.3] },
    );
    sc.querySelectorAll(".pg").forEach((el) => track.observe(el));
    const rezoom = (k) => {
      vState.zoom = Math.min(2.5, Math.max(0.6, vState.zoom * k));
      const keep = vState.n;
      sc.style.setProperty("--z", vState.zoom);
      done.clear();
      sc.querySelectorAll(".pg").forEach((el) => {
        const c = el.querySelector("canvas");
        c.width = 0;
        c.height = 0;
        io.unobserve(el);
        io.observe(el);
      });
      goPage(keep);
    };
    $("#zi").addEventListener("click", () => rezoom(1.2));
    $("#zo").addEventListener("click", () => rezoom(1 / 1.2));
    goPage(n);
  }
  /* ADDED: invisible text layer over each rendered page so the text can be selected and copied */
async function addText(page, el, scale) {
  const old = el.querySelector(".textLayer"); if (old) old.remove();
  const box = document.createElement("div"); box.className = "textLayer"; el.appendChild(box);
  box.style.setProperty("--scale-factor", scale); box.style.setProperty("--total-scale-factor", scale);
  const vp = page.getViewport({ scale }), lib = window.pdfjsLib;
  if (lib.TextLayer) await new lib.TextLayer({ textContentSource: page.streamTextContent(), container: box, viewport: vp }).render();
  else await lib.renderTextLayer({ textContentSource: page.streamTextContent(), container: box, viewport: vp, textDivs: [] }).promise;
}
function goPage(n) {
    const el = document.querySelector(`#pscroll .pg[data-p="${n}"]`);
    if (el) {
      el.scrollIntoView({ block: "start" });
      vState.n = n;
      markToc(n);
    }
  }
  function openPage(n) {
    if (!vState) return;
    if (LOCAL) {
      const fr = $("#pscroll");
      if (fr) fr.src = vState.f.pdf + "#page=" + n + "&view=FitH&pagemode=none";
      markToc(n);
      return;
    }
    if ($("#pscroll .pg")) goPage(n);
    else buildPages(n);
  }
  function bindViewer(code, L) {
    const d = BY[code];
    vState = { key: code + "-" + L, f: d.f[L], title: tt(d), zoom: 1, n: 1 };
    buildPages(pendingPage || 1);
    pendingPage = 0;
    $(".vtoc").addEventListener("click", (e) => {
      const b = e.target.closest("[data-go]");
      if (b) openPage(+b.dataset.go);
    });
    const run = async () => {
      const q = $("#vq").value.trim(),
        terms = norm(q).split(/\s+/).filter(Boolean),
        box = $("#vres");
      if (!terms.length) {
        box.innerHTML = "";
        return;
      }
      box.innerHTML = `<p class="hint">${esc(t("v_load"))}</p>`;
      const pages = await loadText(code + "-" + L).catch(() => []);
      const hits = hitPages(pages, terms);
      box.innerHTML = hits.length
        ? `<p class="hint">${esc(t("v_hits", { n: num(hits.length), q }))}</p><ol class="vhits" dir="${L === "ar" ? "rtl" : "ltr"}">${hits
            .slice(0, 60)
            .map(
              (h) =>
                `<li><button type="button" data-go="${h.i}"><b>${esc(t("v_page", { n: h.i }))}</b><span>${snippet(h.p, terms)}</span></button></li>`,
            )
            .join("")}</ol>`
        : `<p class="hint">${esc(t("v_none"))}</p>`;
    };
    $("#vfind").addEventListener("submit", (e) => {
      e.preventDefault();
      run();
    });
    $("#vres").addEventListener("click", (e) => {
      const b = e.target.closest("[data-go]");
      if (b) openPage(+b.dataset.go);
    });
    if (lastQ) run();
  }

  /* ---------- full-text search ---------- */
  async function runSearch() {
    const q0 = lastQ.trim(),
      box = $("#sres");
    let q = q0,
      via = null;
    if (lang === "en" && /[\u0600-\u06FF]/.test(q0)) {
      const nq = norm(q0);
      via =
        GL.find((g) => norm(g.ar) === nq) ||
        GL.find((g) => norm(g.ar).includes(nq));
      if (via) q = via.en;
    }
    const terms = norm(q).split(/\s+/).filter(Boolean);
    if (!terms.length) {
      box.innerHTML = `<p class="lead">${esc(t("sr_empty"))}</p>`;
      return;
    }
    const ds = DOCS.concat(DRAWS).filter((d) => d.pdf);
    let k = 0;
    for (const d of ds) {
      box.innerHTML = `<p class="hint">${esc(t("sr_load", { n: num(++k), t: num(ds.length) }))}</p><div class="prog"><i style="width:${Math.round((k / ds.length) * 100)}%"></i></div>`;
      await loadText(d.code + "-" + (d.ed || lang)).catch(() => []);
    }
    if (lastQ.trim() !== q0 || !document.contains(box)) return;
    if (
      terms.length > 1 &&
      ds.some(
        (d) =>
          hitPages0(window.PTXT[d.code + "-" + (d.ed || lang)] || [], [
            terms.join(" "),
          ]).length,
      )
    )
      terms.splice(0, terms.length, terms.join(" "));
    const res = ds
      .map((d) => ({
        d,
        hits: hitPages0(
          window.PTXT[d.code + "-" + (d.ed || lang)] || [],
          terms,
        ),
      }))
      .filter((r) => r.hits.length)
      .sort((a, b) => b.hits.length - a.hits.length);
    const gl = GL.filter((g) =>
      terms.every((x) => norm(g.a + " " + g.en + " " + g.ar).includes(x)),
    );
    const pc = res.reduce((s, r) => s + r.hits.length, 0);
    const viaP = via
      ? `<p class="note">${esc(t("sr_via", { a: q0, e: q }))}</p>`
      : "";
    box.innerHTML =
      viaP +
      (res.length || gl.length
        ? `<p>${esc(t("sr_n", { d: num(res.length), p: num(pc), q }))}</p>
  <ul class="res">${res
    .map(
      (r) =>
        `<li><div class="res-h">${coverHTML(r.d, "tiny")}<div><a href="${href(r.d.code)}"><b class="code">${r.d.code}</b> ${esc(tt(r.d))}</a><br><small>${esc(t("v_hits", { n: num(r.hits.length), q }))}</small></div></div><ul class="hits">${r.hits
          .slice(0, 4)
          .map(
            (h) =>
              `<li><a href="${href(r.d.code, 1, r.d.ed)}" data-pgo="${h.i}"><b>${esc(t("v_page", { n: h.i }))}</b></a> <span>${snippet(h.p, terms)}</span></li>`,
          )
          .join(
            "",
          )}${r.hits.length > 4 ? `<li><a href="${href(r.d.code, 1, r.d.ed)}" data-pgo="${r.hits[4].i}">${esc(t("sr_more", { n: num(r.hits.length - 4) }))}</a></li>` : ""}</ul></li>`,
    )
    .join("")}</ul>
  ${gl.length ? `<h2>${esc(t("sr_gl"))}</h2><div class="scroll"><table class="gtable stack"><tbody>${gl.slice(0, 30).map(glRow).join("")}</tbody></table></div>` : ""}`
        : `<p class="empty">${esc(t("sr_none", { q }))}</p>`);
    box.querySelectorAll("[data-pgo]").forEach((a) =>
      a.addEventListener("click", () => {
        pendingPage = +a.dataset.pgo;
      }),
    );
  }
  function search() {
    const pop =
      lang === "ar"
        ? [
            "مستوى الخدمة",
            "الخلوص الحر",
            "غرف التفتيش",
            "رقم المنحنى",
            "خفض منسوب",
            "الاحتجاز المؤقت",
            "الإنذار المبكر",
          ]
        : [
            "freeboard",
            "manhole spacing",
            "Curve Number",
            "IDF",
            "level of service",
            "dewatering",
            "bioretention",
          ];
    return `<section class="band"><div class="wrap"><h1>${esc(t("sr_t"))}</h1><p class="lead">${esc(t("sr_p"))}</p>
  <form class="bigsearch boxed" id="bigsearch" role="search"><label class="sr" for="bq">${esc(t("search_label"))}</label><input id="bq" type="search" value="${esc(lastQ)}" placeholder="${esc(t("search_ph"))}"><button type="submit">${esc(t("sr_btn"))}</button></form>
  <div class="chips"><span>${esc(t("popular"))}</span>${pop.map((p) => `<a href="#search" data-q="${esc(p)}">${esc(p)}</a>`).join("")}</div><div id="sres" aria-live="polite"></div></div></section>`;
  }
  const glRow = (g) =>
    `<tr><td class="a" data-l="${esc(t("g_abbr"))}">${esc(g.a)}</td><td class="e" data-l="${esc(t("g_en"))}">${esc(g.en)}</td><td data-l="${esc(t("g_ar"))}">${esc(g.ar)}</td><td data-l="${esc(t("g_src"))}">${g.src
      .filter((c) => BY[c])
      .map(
        (c) =>
          `<a class="tag" href="${href(c)}"><span class="code">${c}</span></a>`,
      )
      .join(" ")}</td></tr>`;
  function glossary() {
    const L = [
      ...new Set(
        GL.map((g) => g.a[0].toUpperCase()).filter((c) => /[A-Z]/.test(c)),
      ),
    ].sort();
    return `<section class="band"><div class="wrap"><h1>${esc(t("g_t"))}</h1><p class="lead">${esc(t("g_p"))}</p>
  <div class="tools"><label class="sr" for="gq">${esc(t("g_f"))}</label><input id="gq" type="search" placeholder="${esc(t("g_f"))}" value="${esc(gState.q)}"><span class="n" id="gn" aria-live="polite"></span></div>
  <div class="letters" role="group" aria-label="A–Z"><button type="button" data-l="" aria-pressed="${!gState.L}">${esc(t("g_all"))}</button>${L.map((l) => `<button type="button" data-l="${l}" aria-pressed="${gState.L === l}">${l}</button>`).join("")}</div>
  <div class="scroll"><table class="gtable stack"><thead><tr><th>${esc(t("g_abbr"))}</th><th>${esc(t("g_en"))}</th><th>${esc(t("g_ar"))}</th><th>${esc(t("g_src"))}</th></tr></thead><tbody id="gb"></tbody></table></div></div></section>`;
  }
  function renderGl() {
    const q = norm(gState.q.trim());
    const list = GL.filter(
      (g) =>
        (!gState.L || g.a[0].toUpperCase() === gState.L) &&
        (!q || norm(g.a + " " + g.en + " " + g.ar).includes(q)),
    );
    $("#gn").textContent = t("g_n", { n: num(list.length) });
    $("#gb").innerHTML = list.map(glRow).join("");
  }
  function bindGl() {
    $("#gq").addEventListener("input", (e) => {
      gState.q = e.target.value;
      renderGl();
    });
    $(".letters").addEventListener("click", (e) => {
      const b = e.target.closest("[data-l]");
      if (!b) return;
      gState.L = b.dataset.l;
      document
        .querySelectorAll(".letters button")
        .forEach((x) => x.setAttribute("aria-pressed", String(x === b)));
      renderGl();
    });
    renderGl();
  }
  function updates() {
    return `<section class="band"><div class="wrap two"><div><h1>${esc(t("u_t"))}</h1><p class="lead">${esc(t("u_p"))}</p>${updList(UPD)}</div>
  <div><div class="box"><h2>${esc(t("sub_t"))}</h2><p class="lead">${esc(t("sub_p"))}</p><form class="fb" id="sub" novalidate><div class="field"><label for="sub-email">${esc(t("fb_email"))} *</label><input id="sub-email" type="email" dir="ltr" autocomplete="email" required><span class="err" id="sub-email-e"></span></div>
  ${AX.map(
    (a) =>
      `<fieldset class="subax"><legend>${esc(lang === "ar" ? a.ar : a.en)}</legend>${DOCS.filter(
        (d) => d.ax === a.id,
      )
        .map(
          (d) =>
            `<label><input type="checkbox" checked value="${d.code}"> <span class="code">${d.code}</span></label>`,
        )
        .join("")}</fieldset>`,
  ).join("")}
  <div><button class="btn" type="submit">${esc(t("sub_btn"))}</button></div><div id="sub-msg" aria-live="polite"></div></form></div></div></div></section>`;
  }
  const FAQ = {
    ar: [
      [
        "هل الأدلة المنشورة معتمدة للتطبيق؟",
        "ليس بعد. الأدلة المنشورة حاليًا مسودات للمراجعة (REV1)، وتظهر حالة كل دليل على غلافه في المكتبة وفي صفحته. عند اعتماد أي دليل تتغير حالته إلى «معتمد» ويُسجَّل ذلك في صفحة التحديثات.",
      ],
      [
        "كيف أجد الدليل المناسب لمشروعي؟",
        "الأدلة مصنفة على أربعة محاور وفق مراحل دورة حياة المشروع: التخطيط والدراسات، والتصميم، والتنفيذ، والتشغيل والصيانة. اختر المحور من المكتبة، أو ابحث بكلمة داخل نصوص جميع الأدلة.",
      ],
      [
        "هل يمكنني قراءة الدليل دون تنزيله؟",
        "نعم. زر «استعراض الدليل» يفتحه كاملًا داخل البوابة بصيغة PDF، مع محتوياته بأرقام الصفحات والبحث داخل نصه والانتقال إلى أي صفحة. ويمكنك تنزيله بصيغة PDF أو Word في أي وقت.",
      ],
      [
        "هل الأدلة متاحة بالعربية والإنجليزية؟",
        "نعم. لكل دليل نسخة عربية ونسخة إنجليزية بالمحتوى نفسه. تعرض البوابة النسخة العربية في الواجهة العربية والإنجليزية في الواجهة الإنجليزية، ويمكنك فتح النسخة الأخرى من داخل العارض بزر واحد. وتبقى المصطلحات الهندسية والمعادلات بالإنجليزية بين قوسين.",
      ],
      [
        "كيف أرسل ملاحظة على دليل؟",
        "استخدم نموذج الملاحظات في صفحة الدليل، وحدد الفصل ورقم الصفحة ونوع الملاحظة. تحصل على رقم مرجعي، وتصلك حالة المعالجة بالبريد.",
      ],
      [
        "كيف أعرف بصدور إصدار جديد؟",
        "اشترك من صفحة «التحديثات» واختر الأدلة التي تهمك، وسيصلك بريد عند نشر أي إصدار جديد منها.",
      ],
    ],
    en: [
      [
        "Are the published guidelines approved for use?",
        "Not yet. The guidelines published now are review drafts (REV1). Each shows its status on its cover in the library and on its page. When a guideline is approved its status changes and the change is logged on the updates page.",
      ],
      [
        "How do I find the right guideline?",
        "The guidelines are classified into four axes by project stage: planning and studies, design, construction, and operation and maintenance. Pick an axis in the library or search the text of every guideline.",
      ],
      [
        "Can I read a guideline without downloading it?",
        "Yes. Read the guideline opens it in full inside the portal as PDF, with its contents by page number, a search of its text and a go-to-page box. You can download it as PDF or Word at any time.",
      ],
      [
        "Are the guidelines available in Arabic and English?",
        "Yes. Each guideline has an Arabic and an English edition with the same content. The portal shows the edition that matches the interface language, and the reader opens the other edition with one button.",
      ],
      [
        "How do I comment on a guideline?",
        "Use the comment form on the guideline page and give the chapter, page and comment type. You get a reference number and status updates by email.",
      ],
      [
        "How will I know about a new edition?",
        "Subscribe on the updates page and choose the guidelines you follow.",
      ],
    ],
  };
  const GUIDE = {
    ar: [
      [
        "اختر المحور",
        "الأدلة مصنفة على أربعة محاور وفق مراحل دورة حياة المشروع.",
      ],
      [
        "اضغط على الغلاف",
        "يظهر الملخص الرسمي للدليل بجانب غلافه، مع عدد صفحاته وحالته.",
      ],
      [
        "استعرض أو نزّل",
        "اقرأ الدليل كاملًا داخل البوابة وابحث في نصه، أو نزّله بصيغة PDF أو Word بالعربية أو الإنجليزية.",
      ],
    ],
    en: [
      [
        "Pick an axis",
        "The guidelines are classified into four axes by project life-cycle stage.",
      ],
      [
        "Select the cover",
        "The official summary appears beside the cover, with page count and status.",
      ],
      [
        "Read or download",
        "Read the guideline in full inside the portal and search its text, or download it as PDF or Word in Arabic or English.",
      ],
    ],
  };
  function help() {
    return `<section class="band"><div class="wrap"><h1>${esc(t("h_t"))}</h1><p class="lead">${esc(t("h_p"))}</p><h2>${esc(t("h_g"))}</h2><div class="help-grid">${GUIDE[lang].map((g, i) => `<div class="step"><b>${num(i + 1)}</b><h3>${esc(g[0])}</h3><p>${esc(g[1])}</p></div>`).join("")}</div></div></section>
  <section class="band alt" id="help-faq"><div class="wrap two"><div><h2>${esc(t("h_faq"))}</h2><div class="faq">${FAQ[lang].map((q) => `<details><summary>${esc(q[0])}</summary><p>${esc(q[1])}</p></details>`).join("")}</div></div>
  <div id="help-contact"><h2>${esc(t("h_c"))}</h2><p class="lead">${esc(t("h_c_p"))}</p><form class="fb box" id="cf" novalidate><div class="row2"><div class="field"><label for="cf-name">${esc(t("fb_name"))} *</label><input id="cf-name" autocomplete="name" required><span class="err" id="cf-name-e"></span></div><div class="field"><label for="cf-email">${esc(t("fb_email"))} *</label><input id="cf-email" type="email" dir="ltr" autocomplete="email" required><span class="err" id="cf-email-e"></span></div></div>
  <div class="field"><label for="cf-cat">${esc(t("h_cat"))}</label><select id="cf-cat">${["tech", "portal", "other"].map((x) => `<option>${esc(t("hc_" + x))}</option>`).join("")}</select></div><div class="field"><label for="cf-text">${esc(t("fb_text"))} *</label><textarea id="cf-text" required></textarea><span class="err" id="cf-text-e"></span></div>
  <div><button class="btn" type="submit">${esc(t("fb_send"))}</button></div><div id="cf-msg" aria-live="polite"></div></form></div></div></section>`;
  }
  const PAGES = {
    privacy: {
      ar: [
        [
          "البيانات التي نجمعها",
          "عند إرسال ملاحظة أو رسالة نجمع الاسم والجهة والبريد الإلكتروني ونص الرسالة فقط. لا نجمع عند التصفح سوى إحصاءات زيارات مجمّعة لا تحدد هوية الزائر.",
        ],
        [
          "الغرض والحفظ",
          "تُستخدم البيانات لمعالجة الملاحظة والرد عليها، وتُحفظ داخل المملكة على خوادم الوزارة وفق نظام حماية البيانات الشخصية، ولا تُشارك مع أي جهة خارجية.",
        ],
        [
          "حقوقك",
          "يحق لك طلب الاطلاع على بياناتك أو تصحيحها أو حذفها عبر نموذج «تواصل معنا».",
        ],
      ],
      en: [
        [
          "Data we collect",
          "When you send a comment or message we collect your name, organisation, email and message only. Browsing records only aggregated statistics that do not identify you.",
        ],
        [
          "Purpose and storage",
          "Data is used to handle and answer your comment. It is stored in the Kingdom on Ministry servers under the Personal Data Protection Law and is not shared.",
        ],
        [
          "Your rights",
          "You may ask to see, correct or delete your data through the contact form.",
        ],
      ],
    },
    terms: {
      ar: [
        [
          "حالة الأدلة",
          "الأدلة المعروضة بحالة «مسودة مراجعة» للاطلاع والمراجعة فقط، ولا يُستند إليها في التصميم أو التعاقد قبل اعتمادها.",
        ],
        [
          "الملكية",
          "جميع الأدلة ملك لوزارة البلديات والإسكان. يجوز الاقتباس منها مع ذكر المصدر ورمز الدليل وإصداره.",
        ],
        [
          "الإصدار المعتمد",
          "عند اختلاف نسخة مطبوعة عن البوابة، تُعد نسخة البوابة بآخر إصدار معتمد هي المرجع.",
        ],
      ],
      en: [
        [
          "Status",
          "Guidelines marked as review drafts are for information and review only and must not be relied on before approval.",
        ],
        [
          "Ownership",
          "All guidelines belong to the Ministry of Municipalities and Housing and may be quoted with the source, code and edition.",
        ],
        [
          "Controlling edition",
          "Where a printed copy differs from the portal, the latest approved edition on the portal controls.",
        ],
      ],
    },
    access: {
      ar: [
        [
          "التزامنا",
          "صُممت البوابة وفق إرشادات WCAG 2.1 بمستوى AA: تنقل كامل بلوحة المفاتيح، ورابط تخطٍ للمحتوى، وتكبير الخط، ووضع تباين عالٍ، ووسوم لغة واتجاه للنصوص الإنجليزية.",
        ],
        [
          "قيود معروفة",
          "ملفات PDF الحالية قد لا تكون موسومة بالكامل لقارئات الشاشة، ونعمل على إتاحة نسخ موسومة.",
        ],
        [
          "أبلغنا",
          "إن واجهت صعوبة في الوصول لأي محتوى، أخبرنا عبر نموذج «تواصل معنا» وسنوفره بصيغة مناسبة.",
        ],
      ],
      en: [
        [
          "Our commitment",
          "The portal follows WCAG 2.1 AA: full keyboard use, a skip link, text resizing, high contrast and language tags for English text.",
        ],
        [
          "Known limits",
          "The current PDFs may not be fully tagged for screen readers; tagged editions are in progress.",
        ],
        [
          "Tell us",
          "If you cannot reach any content, tell us through the contact form.",
        ],
      ],
    },
  };
  function prose(k) {
    return `<section class="band"><div class="wrap prose"><h1>${esc(t(k + "_t"))}</h1>${PAGES[k][lang].map((p) => `<h2>${esc(p[0])}</h2><p>${esc(p[1])}</p>`).join("")}</div></section>`;
  }
  function notFound() {
    return `<section class="band"><div class="wrap"><h1>${esc(t("nf_t"))}</h1><p>${esc(t("nf_p"))}</p><a class="btn" href="#home">${esc(t("back_home"))}</a></div></section>`;
  }

  /* ---------- ADDED: drawings pages, view switch, pager, title pill, forms ---------- */
  const viewMode = () => (store("gp-view") === "rows" ? "rows" : "tiles");
  const viewSwitch = () =>
    `<div class="vsw" role="group" aria-label="${esc(t("v_sw"))}">${["tiles", "rows"].map((m) => `<button type="button" data-view="${m}" aria-pressed="${viewMode() === m}" title="${esc(t("v_" + m))}"><svg viewBox="0 0 24 24" aria-hidden="true">${m === "tiles" ? '<rect x="4" y="4" width="7" height="7" rx="1"/><rect x="13" y="4" width="7" height="7" rx="1"/><rect x="4" y="13" width="7" height="7" rx="1"/><rect x="13" y="13" width="7" height="7" rx="1"/>' : '<path d="M4 6h16M4 12h16M4 18h16"/>'}</svg><span>${esc(t("v_" + m))}</span></button>`).join("")}</div>`;
  function bindView(sel) {
    document.querySelectorAll(".vsw [data-view]").forEach((b) =>
      b.addEventListener("click", () => {
        store("gp-view", b.dataset.view);
        document
          .querySelectorAll(".vsw [data-view]")
          .forEach((x) => x.setAttribute("aria-pressed", String(x === b)));
        const g = $(sel);
        if (g) g.className = viewMode();
      }),
    );
  }
  const gcard = (d) =>
    `<li><button type="button" class="gcard" data-qv="${d.code}">${coverHTML(d)}<span class="gmeta"><span class="code">${d.code}</span>${stTag(d)}</span><span class="gname">${esc(tt(d))}</span>${d.pages ? `<span class="gsub">${esc(t("pages", { n: num(d.pages) }))} · ${esc(mb(d.size))}</span>` : ""}</button></li>`;
  function drawBand() {
    if (!DRAWS.length) return "";
    return `<section class="band"><div class="wrap"><div class="sec-head"><h2>${esc(t("dr_t"))}</h2><a href="#drawings">${esc(t("dr_all"))} ${ARR()}</a></div><ul class="gallery">${DRAWS.slice(0, 6).map(gcard).join("")}</ul></div></section>`;
  }
  let drwQ = "";
  function drawings() {
    if (!DRAWS.length) return notFound();
    return `<section class="band"><div class="wrap"><h1>${esc(t("dr_t"))}</h1><p class="lead">${esc(t("dr_p"))}</p>
  <div class="tools"><label class="sr" for="dq">${esc(t("filter"))}</label><input id="dq" type="search" placeholder="${esc(t("filter"))}" value="${esc(drwQ)}">${viewSwitch()}</div><div id="dgal" class="${viewMode()}"></div></div></section>`;
  }
  function renderDraws() {
    const q = norm(drwQ.trim()),
      ds = DRAWS.filter(
        (d) => !q || norm(d.code + " " + d.ar + " " + d.en).includes(q),
      );
    $("#dgal").innerHTML = ds.length
      ? `<section class="galsec"><h2>${axIco(DAX)} ${esc(lang === "ar" ? DAX.ar : DAX.en)} <small>${esc(ds.length === 1 ? t("g_drw1") : t("g_drw", { n: num(ds.length) }))}</small></h2><ul class="gallery">${ds.map(gcard).join("")}</ul></section>`
      : `<p class="empty">${esc(t("no_docs"))}</p>`;
  }
  function bindDraw() {
    if (!$("#dq")) return;
    $("#dq").addEventListener("input", (e) => {
      drwQ = e.target.value;
      renderDraws();
    });
    bindView("#dgal");
    renderDraws();
  }
  /* previous / next within the same list (manuals in library order, drawings in their own order) */
  function pager(d) {
    const list = d.kind === "dwg" ? DRAWS : DOCS,
      i = list.indexOf(d);
    if (i < 0 || list.length < 2) return "";
    const p = list[i - 1],
      n = list[i + 1],
      ar = lang === "ar";
    const link = (x, dir) =>
      x
        ? `<a class="pg-${dir}" href="${href(x.code)}" rel="${dir}" title="${esc(tt(x))}"><span aria-hidden="true">${(dir === "prev") === ar ? "→" : "←"}</span><span><small>${esc(t(dir))}</small><b class="code">${x.code}</b></span></a>`
        : "";
    return `<nav class="pager" aria-label="${esc(t("prev") + " / " + t("next"))}">${link(p, "prev")}${link(n, "next")}</nav>`;
  }
  /* the document name stays in view as a small bar once the page title has scrolled away */
  let pillObs = null;
  function watchTitle(d) {
    if (pillObs) pillObs.disconnect();
    const h1 = document.querySelector(".dtop h1");
    if (!h1 || !("IntersectionObserver" in window)) return;
    const pill = document.createElement("div");
    pill.className = "titlepill";
    pill.hidden = true;
    pill.setAttribute("aria-hidden", "true");
    pill.innerHTML = `<b class="code">${esc(d.code)}</b> ${esc(tt(d))}`;
    document.body.appendChild(pill);
    pillObs = new IntersectionObserver((es) => {
      const e = es[0];
      pill.hidden = !(e.boundingClientRect.bottom < 0 && !e.isIntersecting);
      if (!pill.hidden) {
        const hd = document.querySelector(".head");
        pill.style.top =
          Math.max(10, hd ? hd.getBoundingClientRect().bottom + 8 : 10) + "px";
      }
    });
    pillObs.observe(h1);
  }
  /* forms: sent to the admin page; the admin can close comments (everywhere, or per guideline) */
  let SERVER = false,
    FC = { feedback: true, contact: true, off: [] };
  const fbClosed = (code) =>
    FC.feedback === false || (FC.off || []).includes(code);
  fetch("api/ping", { cache: "no-store" })
    .then((r) => (r.ok ? r.json() : null))
    .then((j) => {
      if (j && j.forms) {
        SERVER = true;
        document.documentElement.classList.add("srv");
        if (j.cfg) {
          FC = {
            feedback: j.cfg.feedback !== false,
            contact: j.cfg.contact !== false,
            off: j.cfg.off || [],
          };
          if (!FC.feedback || !FC.contact || FC.off.length) route();
        }
      }
    })
    .catch(() => {});
  async function sendForm(form, payload) {
    if (!SERVER) return false;
    let hp = form.querySelector(".hp");
    if (!hp) {
      hp = document.createElement("input");
      hp.className = "hp";
      hp.name = "website";
      hp.tabIndex = -1;
      hp.autocomplete = "off";
      hp.setAttribute("aria-hidden", "true");
      form.appendChild(hp);
    }
    try {
      const r = await fetch("api/forms", {
        method: "POST",
        headers: { "Content-Type": "application/json", "X-Portal": "1" },
        body: JSON.stringify({ ...payload, lang, website: hp.value }),
      });
      if (!r.ok) return false;
      return (await r.json()).ref || null;
    } catch (e) {
      return false;
    }
  }

  /* ---------- router ---------- */
  const TITLES = {
    library: "n_library",
    drawings: "n_drawings",
    search: "n_search",
    glossary: "n_glossary",
    updates: "n_updates",
    help: "n_help",
    privacy: "privacy_t",
    terms: "terms_t",
    access: "access_t",
  };
  function route() {
    vState = null;
    document.querySelectorAll(".titlepill").forEach((x) => x.remove());
    const h = (location.hash || "#home").slice(1) || "home";
    if (h === "main") return;
    const main = $("#main");
    let sec = h.startsWith("help") ? "help" : h,
      html,
      after = () => {};
    closeQuick();
    document.body.classList.toggle("reading", h.startsWith("view-"));
    if (h.startsWith("doc-") || h.startsWith("view-")) {
      const v = h.startsWith("view-");
      let c = h.slice(v ? 5 : 4).toUpperCase(),
        VL = lang;
      const mL = c.match(/^(.*)-(AR|EN)$/);
      if (mL) {
        c = mL[1];
        VL = mL[2].toLowerCase();
      }
      sec = BY[c] && BY[c].kind === "dwg" ? "drawings" : "library";
      const ax = v && /^(.+)-APX-([A-Z0-9-]+)$/.exec(c);
      html = ax ? apxViewer(ax[1], ax[2]) : v ? viewer(c, VL) : doc(c);
      after = () => {
        if (ax) return bindApxViewer(ax[1], ax[2]);
        if (BY[c]) {
          if (v) {
            if (BY[c].f[VL]) bindViewer(c, VL);
          } else bindDoc(c);
        }
      };
      document.title = (BY[c] ? c + " · " : "") + t("portal");
    } else {
      const map = {
        home: [home, bindBig],
        library: [library, bindLib],
        drawings: [drawings, bindDraw],
        search: [
          search,
          () => {
            bindBig();
            runSearch();
          },
        ],
        glossary: [glossary, bindGl],
        updates: [updates, bindSub],
        help: [help, bindHelp],
        privacy: [() => prose("privacy")],
        terms: [() => prose("terms")],
        access: [() => prose("access")],
      };
      const m = map[sec];
      if (!m) html = notFound();
      else {
        html = m[0]();
        after = m[1] || after;
      }
      document.title =
        (TITLES[sec] ? t(TITLES[sec]) + " · " : "") + t("portal");
    }
    main.innerHTML = html;
    after();
    document
      .querySelectorAll(".nav a")
      .forEach((a) =>
        a.dataset.r === sec
          ? a.setAttribute("aria-current", "page")
          : a.removeAttribute("aria-current"),
      );
    $("#nav").classList.remove("open");
    $("#menu-btn").setAttribute("aria-expanded", "false");
    const anchor = h.startsWith("help-") ? document.getElementById(h) : null;
    if (anchor) anchor.scrollIntoView();
    else window.scrollTo(0, 0);
    if (!h.startsWith("view-") && sec !== "search") lastQ = "";
  }
  function go(q) {
    lastQ = q;
    if (location.hash === "#search") route();
    else location.hash = "search";
  }
  function bindBig() {
    const f = $("#bigsearch");
    if (f)
      f.addEventListener("submit", (e) => {
        e.preventDefault();
        go($("#bq").value);
      });
    document.querySelectorAll("[data-q]").forEach((a) =>
      a.addEventListener("click", (e) => {
        e.preventDefault();
        go(a.dataset.q);
      }),
    );
  }
  function bindSub() {
    const f = $("#sub");
    f.addEventListener("submit", (e) => {
      e.preventDefault();
      if (validate(f, ["sub-email"]))
        $("#sub-msg").innerHTML = `<p class="ok-msg">${esc(t("sub_ok"))}</p>`;
    });
  }
  function bindHelp() {
    const f = $("#cf");
    if (!f) return;
    if (FC.contact === false) {
      $("#help-contact").innerHTML =
        `<h2>${esc(t("h_c"))}</h2><p class="lead">${esc(t("cf_closed"))}</p>`;
      return;
    }
    f.addEventListener("submit", async (e) => {
      e.preventDefault();
      if (!validate(f, ["cf-name", "cf-email", "cf-text"])) return;
      const r = await sendForm(f, {
        type: "contact",
        name: $("#cf-name").value,
        email: $("#cf-email").value,
        text: $("#cf-text").value,
      });
      if (r === false) {
        $("#cf-msg").innerHTML = `<p class="err">${esc(t("fb_err"))}</p>`;
        return;
      }
      $("#cf-msg").innerHTML =
        `<p class="ok-msg">${esc(t("h_ok", { r: r || ref("SUP") }))}</p>`;
      f.reset();
    });
  }

  /* ---------- downloads in the hosted preview ---------- */
  let dlNs;
  const dlCap = () =>
    dlNs ||
    (dlNs =
      window.claude && window.claude.use
        ? window.claude.use("downloads").catch(() => null)
        : Promise.resolve(null));
  document.addEventListener("click", async (e) => {
    const a = e.target.closest("a[download]");
    if (!a || LOCAL || !(window.claude && window.claude.use)) return;
    e.preventDefault();
    const old = a.innerHTML;
    a.setAttribute("aria-busy", "true");
    a.textContent = lang === "ar" ? "جارٍ التجهيز…" : "Preparing…";
    try {
      const ns = await dlCap();
      if (!ns) throw { code: "unavailable" };
      const blob = await (await fetch(a.getAttribute("href"))).blob();
      await ns.save({ filename: a.getAttribute("download"), data: blob });
    } catch (x) {
      if (!x || x.code !== "declined") {
        const m = document.createElement("span");
        m.className = "hint";
        m.textContent =
          lang === "ar"
            ? " التنزيل غير متاح في هذا العرض."
            : " Download is not available in this view.";
        a.after(m);
        setTimeout(() => m.remove(), 5000);
      }
    } finally {
      a.innerHTML = old;
      a.removeAttribute("aria-busy");
    }
  });
  /* ---------- boot ---------- */
  try {
    const u = new URLSearchParams(location.search);
    if (u.get("lang") === "en" || u.get("lang") === "ar") lang = u.get("lang");
    else if (store("gp-lang") === "en") lang = "en";
    if (u.get("q")) lastQ = u.get("q");
    var qv0 = (u.get("qv") || "").toUpperCase();
  } catch (e) {}
  applyStatic();
  applyA11y();
  route();
  if (typeof qv0 !== "undefined" && BY[qv0]) quick(qv0);
  window.addEventListener("hashchange", route);
  document.addEventListener("click", (e) => {
    const b = e.target.closest("[data-qv]");
    if (b) {
      e.preventDefault();
      quick(b.dataset.qv);
    }
  });
  $("#qv-x").addEventListener("click", closeQuick);
  $("#qv").addEventListener("click", (e) => {
    if (e.target.id === "qv") closeQuick();
  });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") closeQuick();
  });
  $("#lang-btn").addEventListener("click", () => {
    lang = lang === "ar" ? "en" : "ar";
    store("gp-lang", lang);
    applyStatic();
    route();
  });
  $("#hsearch").addEventListener("submit", (e) => {
    e.preventDefault();
    go($("#hq").value);
  });
  $("#a11y-btn").addEventListener("click", () => {
    const p = $("#a11y");
    p.hidden = !p.hidden;
    $("#a11y-btn").setAttribute("aria-expanded", String(!p.hidden));
  });
  $("#a11y").addEventListener("click", (e) => {
    const b = e.target.closest("button");
    if (!b) return;
    if (b.dataset.fs) fs = Math.min(3, Math.max(0, fs + Number(b.dataset.fs)));
    else if (b.id === "hc-btn") hc = !hc;
    else if (b.id === "a11y-reset") {
      fs = 0;
      hc = false;
    }
    applyA11y();
  });
  $("#menu-btn").addEventListener("click", () => {
    const n = $("#nav"),
      o = !n.classList.contains("open");
    n.classList.toggle("open", o);
    $("#menu-btn").setAttribute("aria-expanded", String(o));
  });
}
