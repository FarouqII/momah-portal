/* Admin screens: sign in, manuals, drawings, forms inbox. Plain JavaScript, no build step. */
import { readPdf } from "./pdf-read.js";

const STR = {
  en: {
    title: "Portal admin", sub: "Technical guidelines portal", lang: "العربية", logout: "Sign out", site: "Open the portal",
    login_title: "Admin sign in", password: "Password", sign_in: "Sign in",
    t_manuals: "Manuals", t_drawings: "Drawings", t_forms: "Forms", t_glossary: "Glossary", t_updates: "Updates",
    g_add: "Add a term", g_edit: "Edit term", g_find: "Search the glossary", g_count: "{n} terms", g_abbr: "Abbreviation / term", g_en: "English meaning", g_ar: "Arabic meaning", g_src: "Defined in",
    u_add: "Add an update", u_edit: "Edit update", u_date: "Date", u_ar: "Text (Arabic)", u_en: "Text (English)", u_codes: "Guidelines it concerns",
    u_hint: "The newest entries appear on the portal's home page and on the Updates page. The “last content update” date in the footer follows the newest entry.",
    confirm_del_item: "Delete this entry?",
    add_manual: "Add a manual", add_drawing: "Add a drawing", none: "Nothing here yet.",
    c_code: "Code", c_title: "Title", c_axis: "Axis", c_status: "Status", c_files: "Files", c_act: "Actions",
    edit: "Edit", del: "Delete", view: "View on site",
    confirm_delete: "Delete {c}? Its files are moved to a recovery folder on the server.",
    f_add_manual: "Add a manual", f_edit_manual: "Edit manual", f_add_drawing: "Add a drawing", f_edit_drawing: "Edit drawing",
    code: "Code", code_hint: "Letters, a dash and a number, for example GL-02. It names the files and cannot be changed later.",
    title_ar: "Title (Arabic)", title_en: "Title (English)",
    axis: "Axis", status: "Status", rev: "Revision", date: "Issue date",
    s_rd: "Draft for review", s_prep: "In preparation (no files yet)", s_ok: "Approved",
    ax_plan: "Planning & Studies", ax_design: "Design", ax_build: "Construction", ax_om: "Operation & Maintenance",
    sum_ar: "Official summary (Arabic)", sum_en: "Official summary (English)",
    tables: "Tables", figs: "Figures", inc: "Cross-references to this manual", refs: "Related manuals", refs_hint: "One per line as CODE: number, for example PM-01: 56. Drives the “related guidelines” list.",
    ed_ar: "Arabic edition", ed_en: "English edition",
    pdf: "PDF", docx: "Word", current: "Current:", replace: "Choose a new file to replace it", remove: "Remove",
    pdf_hint: "The portal shows this PDF in its reader. Its text, bookmarks and cover are read here when you save.",
    other_files: "Original files (DWG, DXF, XLSX, ZIP, images …)", add_files: "Add files",
    other_hint: "Readers can download these. Several files are fine.",
    reading: "Reading {f}… page {n} of {t}", uploading: "Uploading {f}…", saving: "Saving…",
    pdf_info: "{f}: {p} pages, {c} contents entries, search text ready.",
    no_outline: "{f} has no bookmarks, so its page shows no contents list. In Word, export with “Create bookmarks using Headings”.",
    scanned: "{f} has almost no text (a scanned PDF?). Search will not find its content.",
    saved: "Saved. The change is live on the portal.", open_site: "Open on the portal",
    save: "Save", cancel: "Cancel", back: "Back",
    forms_all: "All", forms_feedback: "Guideline feedback", forms_contact: "Contact messages", forms_subscribe: "Subscriptions",
    export: "Download all as CSV", mark_done: "Mark handled", mark_new: "Mark as new", forms_none: "No submissions yet.",
    f_name: "Name", f_org: "Organization", f_email: "Email", f_type: "Type", f_ch: "Chapter", f_pg: "Page", f_codes: "Follows",
    e_bad_login: "Incorrect password.", e_too_many: "Too many attempts. Try again in 15 minutes.",
    e_bad_code: "Use a code like GL-02 (letters, dash, number).", e_need_titles: "Enter the title in both Arabic and English.",
    e_need_description: "Write the summary in at least one language.", e_bad_date: "Choose a valid date.",
    e_need_file: "Add at least one file (a PDF), or set the status to “In preparation”.", e_need_pdf: "A Word file needs its PDF as well.",
    e_code_exists: "This code is already used by another manual or drawing.", e_bad_axis: "Choose an axis.",
    e_bad_file: "This file type is not allowed, or the file is damaged.", e_too_large: "The file is too large.",
    e_not_found: "Not found.", e_unauthorized: "Your session has expired. Please sign in again.",
    e_bad_codes: "One of the selected codes does not exist.", e_need_term: "Fill in the term and both meanings.", e_term_exists: "This term already exists.",
    e_need_update_text: "Write the update in both Arabic and English.", e_stale: "This entry changed meanwhile. Reload the list and try again.",
    e_pdf_failed: "The PDF could not be read here. Check that it opens normally.", e_generic: "Something went wrong. Please try again."
  },
  ar: {
    title: "إدارة البوابة", sub: "بوابة الأدلة الفنية", lang: "English", logout: "تسجيل الخروج", site: "فتح البوابة",
    login_title: "تسجيل دخول المشرف", password: "كلمة المرور", sign_in: "دخول",
    t_manuals: "الأدلة", t_drawings: "المخططات", t_forms: "النماذج الواردة", t_glossary: "المسرد", t_updates: "التحديثات",
    g_add: "إضافة مصطلح", g_edit: "تعديل المصطلح", g_find: "ابحث في المسرد", g_count: "{n} مصطلحًا", g_abbr: "الاختصار / المصطلح", g_en: "المعنى بالإنجليزية", g_ar: "المعنى بالعربية", g_src: "ورد في",
    u_add: "إضافة تحديث", u_edit: "تعديل التحديث", u_date: "التاريخ", u_ar: "النص (بالعربية)", u_en: "النص (بالإنجليزية)", u_codes: "الأدلة المعنية",
    u_hint: "تظهر أحدث الإدخالات في الصفحة الرئيسية وفي صفحة التحديثات. ويتبع تاريخ «آخر تحديث للمحتوى» في التذييل أحدث إدخال.",
    confirm_del_item: "حذف هذا الإدخال؟",
    add_manual: "إضافة دليل", add_drawing: "إضافة مخطط", none: "لا يوجد شيء بعد.",
    c_code: "الرمز", c_title: "العنوان", c_axis: "المحور", c_status: "الحالة", c_files: "الملفات", c_act: "إجراءات",
    edit: "تعديل", del: "حذف", view: "عرض في البوابة",
    confirm_delete: "حذف {c}؟ سيتم نقل ملفاته إلى مجلد استرجاع على الخادم.",
    f_add_manual: "إضافة دليل", f_edit_manual: "تعديل الدليل", f_add_drawing: "إضافة مخطط", f_edit_drawing: "تعديل المخطط",
    code: "الرمز", code_hint: "حروف ثم شرطة ثم رقم، مثل GL-02. يُسمّى به الملفات ولا يمكن تغييره لاحقًا.",
    title_ar: "العنوان (بالعربية)", title_en: "العنوان (بالإنجليزية)",
    axis: "المحور", status: "الحالة", rev: "المراجعة", date: "تاريخ الإصدار",
    s_rd: "مسودة مراجعة", s_prep: "قيد الإعداد (بلا ملفات)", s_ok: "معتمد",
    ax_plan: "أدلة التخطيط والدراسات", ax_design: "أدلة التصميم", ax_build: "أدلة التنفيذ", ax_om: "أدلة التشغيل والصيانة",
    sum_ar: "الملخص الرسمي (بالعربية)", sum_en: "الملخص الرسمي (بالإنجليزية)",
    tables: "الجداول", figs: "الأشكال", inc: "الإحالات إلى هذا الدليل", refs: "الأدلة ذات الصلة", refs_hint: "واحد في كل سطر بالشكل الرمز: العدد، مثل PM-01: 56. يغذي قائمة «الأدلة ذات الصلة».",
    ed_ar: "النسخة العربية", ed_en: "النسخة الإنجليزية",
    pdf: "PDF", docx: "Word", current: "الحالي:", replace: "اختر ملفًا جديدًا لاستبداله", remove: "إزالة",
    pdf_hint: "تعرض البوابة هذا الملف في القارئ. يُقرأ نصه وإشاراته المرجعية وغلافه هنا عند الحفظ.",
    other_files: "الملفات الأصلية (DWG وDXF وXLSX وZIP وصور …)", add_files: "إضافة ملفات",
    other_hint: "يمكن للزوار تنزيلها. يُسمح بعدة ملفات.",
    reading: "جارٍ قراءة {f}… صفحة {n} من {t}", uploading: "جارٍ رفع {f}…", saving: "جارٍ الحفظ…",
    pdf_info: "{f}: {p} صفحة، {c} بند في الفهرس، ونص البحث جاهز.",
    no_outline: "لا يحتوي {f} على إشارات مرجعية، فلن تعرض صفحته قائمة محتويات. في Word اختر التصدير مع «إنشاء إشارات مرجعية باستخدام العناوين».",
    scanned: "يكاد {f} يخلو من النص (ملف ممسوح ضوئيًا؟). لن يجد البحث محتواه.",
    saved: "تم الحفظ. التغيير ظاهر الآن في البوابة.", open_site: "فتح في البوابة",
    save: "حفظ", cancel: "إلغاء", back: "رجوع",
    forms_all: "الكل", forms_feedback: "ملاحظات على الأدلة", forms_contact: "رسائل التواصل", forms_subscribe: "الاشتراكات",
    export: "تنزيل الكل بصيغة CSV", mark_done: "تمت المعالجة", mark_new: "إعادته كجديد", forms_none: "لا توجد نماذج واردة بعد.",
    f_name: "الاسم", f_org: "الجهة", f_email: "البريد الإلكتروني", f_type: "النوع", f_ch: "الفصل", f_pg: "الصفحة", f_codes: "يتابع",
    e_bad_login: "كلمة المرور غير صحيحة.", e_too_many: "محاولات كثيرة. أعد المحاولة بعد 15 دقيقة.",
    e_bad_code: "استخدم رمزًا مثل GL-02 (حروف ثم شرطة ثم رقم).", e_need_titles: "أدخل العنوان بالعربية والإنجليزية.",
    e_need_description: "اكتب الملخص بإحدى اللغتين على الأقل.", e_bad_date: "اختر تاريخًا صحيحًا.",
    e_need_file: "أضف ملفًا واحدًا على الأقل (PDF)، أو اجعل الحالة «قيد الإعداد».", e_need_pdf: "ملف Word يحتاج ملف PDF معه.",
    e_code_exists: "هذا الرمز مستخدم في دليل أو مخطط آخر.", e_bad_axis: "اختر المحور.",
    e_bad_file: "نوع الملف غير مسموح أو الملف تالف.", e_too_large: "الملف كبير جدًا.",
    e_not_found: "غير موجود.", e_unauthorized: "انتهت الجلسة. سجّل الدخول من جديد.",
    e_bad_codes: "أحد الرموز المختارة غير موجود.", e_need_term: "املأ المصطلح ومعنييه.", e_term_exists: "هذا المصطلح موجود مسبقًا.",
    e_need_update_text: "اكتب التحديث بالعربية والإنجليزية.", e_stale: "تغيّر هذا الإدخال في الأثناء. أعد تحميل القائمة وحاول مرة أخرى.",
    e_pdf_failed: "تعذرت قراءة ملف PDF هنا. تأكد أنه يُفتح بشكل طبيعي.", e_generic: "حدث خطأ. حاول مرة أخرى."
  }
};
Object.assign(STR.en, {"cover_replace": "Cover image", "cover_hint": "Optional. Replaces the cover taken from the PDF. Use a portrait image (like a page), PNG, JPG or WebP.", "e_cover_bad": "That image could not be read.", "e_cover_need_pdf": "Add the PDF for this edition first; the cover belongs to it.", "add_btn": "Add", "add_q": "What do you want to add?", "pg_manuals": "Manuals", "pg_manuals_p": "All technical guidelines, grouped by axis like the portal. Search, edit, or add a new one.", "pg_drawings": "Drawings", "pg_drawings_p": "Drawing sets and their source files. They appear on the portal only once one is added.", "pg_glossary": "Glossary", "pg_glossary_p": "Terms shown on the portal's glossary page, in alphabetical order.", "pg_updates": "Updates", "pg_updates_p": "The update log shown on the portal's home page and Updates page, newest first.", "pg_forms": "Messages", "pg_forms_p": "Comments on guidelines and contact messages sent from the portal.", "search_ph": "Search by code or name", "search": "Search", "st_manuals": "Manuals", "st_drawings": "Drawings", "st_terms": "Glossary terms", "st_new": "New messages", "f_all": "All", "n_shown": "{n} of {m} shown", "no_match": "Nothing matches this search.", "cm_label": "Accept comments", "cm_hint": "When off, visitors can't send new comments on this guideline.", "cm_closed_all": "New comments are closed on every guideline.", "set_t": "Accepting new messages", "set_p": "Turn a switch off to stop new messages arriving. Messages already received stay in the inbox below.", "set_feedback": "Guideline comments", "set_feedback_h": "Closing this stops comments on every guideline. To close one guideline only, use its switch on the Manuals page ({n} closed now).", "set_contact": "Contact messages", "set_contact_h": "The form on the portal's Help page."});
Object.assign(STR.ar, {"cover_replace": "صورة الغلاف", "cover_hint": "اختياري. تستبدل الغلاف المأخوذ من ملف PDF. استخدم صورة طولية (مثل صفحة) بصيغة PNG أو JPG أو WebP.", "e_cover_bad": "تعذّرت قراءة الصورة.", "e_cover_need_pdf": "أضف ملف PDF لهذه النسخة أولًا؛ فالغلاف تابع له.", "add_btn": "إضافة", "add_q": "ماذا تريد أن تضيف؟", "pg_manuals": "الأدلة", "pg_manuals_p": "جميع الأدلة الفنية، مجمّعة حسب المحور كما في البوابة. ابحث، عدّل، أو أضف دليلًا جديدًا.", "pg_drawings": "المخططات", "pg_drawings_p": "مجموعات المخططات وملفاتها الأصلية. لا تظهر في البوابة إلا بعد إضافة أول مخطط.", "pg_glossary": "المسرد", "pg_glossary_p": "المصطلحات المعروضة في صفحة المسرد بالبوابة، مرتّبة أبجديًا.", "pg_updates": "التحديثات", "pg_updates_p": "سجل التحديثات المعروض في الصفحة الرئيسية وصفحة التحديثات، الأحدث أولًا.", "pg_forms": "الرسائل", "pg_forms_p": "الملاحظات على الأدلة ورسائل التواصل الواردة من البوابة.", "search_ph": "ابحث بالرمز أو الاسم", "search": "بحث", "st_manuals": "دليلًا", "st_drawings": "مجموعة مخططات", "st_terms": "مصطلحًا", "st_new": "رسائل جديدة", "f_all": "الكل", "n_shown": "عرض {n} من {m}", "no_match": "لا توجد نتائج مطابقة.", "cm_label": "استقبال الملاحظات", "cm_hint": "عند الإيقاف لا يستطيع الزوار إرسال ملاحظات جديدة على هذا الدليل.", "cm_closed_all": "استقبال الملاحظات الجديدة متوقف على جميع الأدلة.", "set_t": "استقبال الرسائل الجديدة", "set_p": "أوقف المفتاح لمنع وصول رسائل جديدة. الرسائل المستلمة سابقًا تبقى في الصندوق أدناه.", "set_feedback": "ملاحظات الأدلة", "set_feedback_h": "إيقافه يمنع الملاحظات على جميع الأدلة. لإيقاف دليل واحد فقط استخدم مفتاحه في صفحة الأدلة (المغلق الآن: {n}).", "set_contact": "رسائل التواصل", "set_contact_h": "النموذج في صفحة المساعدة بالبوابة."});
Object.assign(STR.en, {"t_users": "Users", "t_activity": "Activity", "account": "My account", "role_owner": "Owner", "role_admin": "Admin", "login_user": "Username", "pg_users": "Admin users", "pg_users_p": "Create admin users and choose what each may do.", "pg_activity": "Activity log", "pg_activity_p": "Who did what, and when. The latest 300 actions.", "pg_account": "My account", "pg_account_p": "Change your password.", "us_add": "Add a user", "us_edit": "Edit user", "us_username": "Username", "us_username_hint": "3 to 32 letters, digits, dot, dash or underscore. It cannot be changed later.", "us_name": "Full name", "us_temp": "Temporary password", "us_temp_hint": "At least 8 characters. The user must choose their own at first sign-in.", "us_perms": "What this user may do", "lv_view": "View", "lv_edit": "Add / edit", "lv_delete": "Delete", "us_role": "Role", "us_status": "Status", "us_active": "Active", "us_disabled": "Disabled", "us_last": "Last sign-in", "us_never": "Never", "us_disable": "Disable this user", "us_enable": "Enable this user", "us_reset": "Set a new temporary password", "us_reset_hint": "The user is signed out and must choose their own password at the next sign-in.", "us_reset_btn": "Set password", "us_delete": "Delete this user", "us_delete_confirm": "Delete the user {u}? This cannot be undone.", "us_saved": "Saved.", "us_owner_note": "The owner has every right. To replace the owner, run on the server: node server/server.mjs --reset-owner", "us_hint": "Only the owner sees this page. Changes to rights take effect immediately.", "us_none": "No admin users yet.", "act_when": "When", "act_user": "User", "act_action": "Action", "act_target": "Details", "act_ip": "From", "act_none": "Nothing recorded yet.", "acc_current": "Current password", "acc_new": "New password", "acc_repeat": "Repeat the new password", "acc_save": "Change password", "acc_done": "Password changed.", "acc_forced": "Your password was set by the owner. Choose your own to continue.", "acc_env": "The owner's password is set on the server (ADMIN_PASSWORD) and cannot be changed here.", "acc_mismatch": "The two passwords do not match.", "e_no_permission": "You do not have permission for this.", "e_must_change": "Choose your own password first.", "e_weak_password": "Use at least 8 characters.", "e_bad_username": "Use 3 to 32 letters, digits, dot, dash or underscore.", "e_username_taken": "This username is already used.", "e_owner_locked": "The owner account cannot be changed here.", "e_bad_current": "The current password is incorrect.", "e_same_password": "Choose a password different from the current one.", "e_env_managed": "This password is set on the server.", "ac_login": "Signed in", "ac_login_failed": "Failed sign-in", "ac_logout": "Signed out", "ac_manual_save": "Saved a manual", "ac_manual_delete": "Deleted a manual", "ac_drawing_save": "Saved a drawing", "ac_drawing_delete": "Deleted a drawing", "ac_glossary_save": "Saved a term", "ac_glossary_delete": "Deleted a term", "ac_updates_save": "Saved an update", "ac_updates_delete": "Deleted an update", "ac_settings_save": "Changed form switches", "ac_forms_patch": "Updated a message", "ac_forms_delete": "Deleted a message", "ac_user_create": "Created a user", "ac_user_update": "Updated a user", "ac_user_permissions": "Changed rights", "ac_user_password_reset": "Reset a password", "ac_user_delete": "Deleted a user", "ac_account_password": "Changed own password", "ac_owner_reset": "Owner replaced (server)", "ac_owner_password": "Owner password set (server)"});
Object.assign(STR.ar, {"t_users": "المستخدمون", "t_activity": "سجل النشاط", "account": "حسابي", "role_owner": "المالك", "role_admin": "مشرف", "login_user": "اسم المستخدم", "pg_users": "مستخدمو الإدارة", "pg_users_p": "أنشئ مستخدمين للإدارة وحدّد ما يحق لكل منهم.", "pg_activity": "سجل النشاط", "pg_activity_p": "من فعل ماذا ومتى. آخر 300 إجراء.", "pg_account": "حسابي", "pg_account_p": "تغيير كلمة المرور.", "us_add": "إضافة مستخدم", "us_edit": "تعديل المستخدم", "us_username": "اسم المستخدم", "us_username_hint": "من 3 إلى 32 حرفًا أو رقمًا أو نقطة أو شرطة. لا يمكن تغييره لاحقًا.", "us_name": "الاسم الكامل", "us_temp": "كلمة مرور مؤقتة", "us_temp_hint": "8 أحرف على الأقل. يختار المستخدم كلمته الخاصة عند أول دخول.", "us_perms": "ما الذي يحق لهذا المستخدم", "lv_view": "عرض", "lv_edit": "إضافة / تعديل", "lv_delete": "حذف", "us_role": "الدور", "us_status": "الحالة", "us_active": "فعّال", "us_disabled": "موقوف", "us_last": "آخر دخول", "us_never": "لم يدخل بعد", "us_disable": "إيقاف هذا المستخدم", "us_enable": "تفعيل هذا المستخدم", "us_reset": "تعيين كلمة مرور مؤقتة جديدة", "us_reset_hint": "يُسجَّل خروج المستخدم ويختار كلمته الخاصة عند الدخول التالي.", "us_reset_btn": "تعيين كلمة المرور", "us_delete": "حذف هذا المستخدم", "us_delete_confirm": "حذف المستخدم {u}؟ لا يمكن التراجع.", "us_saved": "تم الحفظ.", "us_owner_note": "للمالك كل الصلاحيات. لاستبدال المالك نفّذ على الخادم: node server/server.mjs --reset-owner", "us_hint": "هذه الصفحة للمالك وحده. تسري تغييرات الصلاحيات فورًا.", "us_none": "لا يوجد مستخدمون بعد.", "act_when": "الوقت", "act_user": "المستخدم", "act_action": "الإجراء", "act_target": "التفاصيل", "act_ip": "من", "act_none": "لا شيء مسجّل بعد.", "acc_current": "كلمة المرور الحالية", "acc_new": "كلمة المرور الجديدة", "acc_repeat": "أعد كتابة كلمة المرور الجديدة", "acc_save": "تغيير كلمة المرور", "acc_done": "تم تغيير كلمة المرور.", "acc_forced": "عيّن المالك كلمة مرورك. اختر كلمة خاصة بك للمتابعة.", "acc_env": "كلمة مرور المالك مضبوطة على الخادم (ADMIN_PASSWORD) ولا تُغيَّر من هنا.", "acc_mismatch": "كلمتا المرور غير متطابقتين.", "e_no_permission": "ليست لديك صلاحية لهذا الإجراء.", "e_must_change": "اختر كلمة مرورك الخاصة أولًا.", "e_weak_password": "استخدم 8 أحرف على الأقل.", "e_bad_username": "استخدم من 3 إلى 32 حرفًا أو رقمًا أو نقطة أو شرطة.", "e_username_taken": "اسم المستخدم مستخدم مسبقًا.", "e_owner_locked": "لا يمكن تغيير حساب المالك من هنا.", "e_bad_current": "كلمة المرور الحالية غير صحيحة.", "e_same_password": "اختر كلمة مرور تختلف عن الحالية.", "e_env_managed": "كلمة المرور هذه مضبوطة على الخادم.", "ac_login": "دخول", "ac_login_failed": "محاولة دخول فاشلة", "ac_logout": "خروج", "ac_manual_save": "حفظ دليل", "ac_manual_delete": "حذف دليل", "ac_drawing_save": "حفظ مخطط", "ac_drawing_delete": "حذف مخطط", "ac_glossary_save": "حفظ مصطلح", "ac_glossary_delete": "حذف مصطلح", "ac_updates_save": "حفظ تحديث", "ac_updates_delete": "حذف تحديث", "ac_settings_save": "تغيير مفاتيح النماذج", "ac_forms_patch": "تحديث رسالة", "ac_forms_delete": "حذف رسالة", "ac_user_create": "إنشاء مستخدم", "ac_user_update": "تحديث مستخدم", "ac_user_permissions": "تغيير صلاحيات", "ac_user_password_reset": "إعادة تعيين كلمة مرور", "ac_user_delete": "حذف مستخدم", "ac_account_password": "تغيير كلمة المرور", "ac_owner_reset": "استبدال المالك (الخادم)", "ac_owner_password": "تعيين كلمة مرور المالك (الخادم)"});
Object.assign(STR.en, {"apx_t": "Appendices (Excel workbooks)", "apx_hint": "Excel files issued with this manual, listed by the appendix title used in the manual. Add a PDF copy so visitors can view it, and a Word copy if the Ministry wants one (see tools/xlsm_export.py).", "apx_add": "Add an appendix", "apx_id": "Appendix letter or number", "apx_id_hint": "e.g. L", "apx_title_ar": "Appendix title (Arabic)", "apx_title_en": "Appendix title (English)", "apx_xlsm": "Excel workbook (.xlsm or .xlsx)", "apx_pdf": "PDF copy (for viewing)", "apx_docx": "Word copy (optional)", "apx_current": "Current file", "apx_remove": "Remove this appendix", "apx_rm_file": "Remove this file", "e_bad_appendix": "Each appendix needs a unique letter or number (letters, digits, dash) and both titles.", "e_apx_need_xlsm": "Each appendix needs its Excel workbook."});
Object.assign(STR.ar, {"apx_t": "الملاحق (ملفات Excel)", "apx_hint": "ملفات Excel الصادرة مع هذا الدليل، بعنوان الملحق كما ورد في الدليل. أضف نسخة PDF ليتمكن الزوار من عرضه، ونسخة Word إن رغبت الوزارة (انظر tools/xlsm_export.py).", "apx_add": "إضافة ملحق", "apx_id": "حرف الملحق أو رقمه", "apx_id_hint": "مثال: L", "apx_title_ar": "عنوان الملحق (عربي)", "apx_title_en": "عنوان الملحق (إنجليزي)", "apx_xlsm": "ملف Excel ‏(.xlsm أو .xlsx)", "apx_pdf": "نسخة PDF (للعرض)", "apx_docx": "نسخة Word (اختيارية)", "apx_current": "الملف الحالي", "apx_remove": "حذف هذا الملحق", "apx_rm_file": "حذف هذا الملف", "e_bad_appendix": "لكل ملحق حرف أو رقم فريد (أحرف وأرقام وشرطة) وعنوانان.", "e_apx_need_xlsm": "لكل ملحق ملف Excel."});
const sl = (() => { try { return localStorage.getItem("gp-lang") || localStorage.getItem("admin-lang"); } catch { return null; } })();
let lang = sl === "ar" ? "ar" : "en"; // same key as the portal, so the language carries across
let authed = false;
let me = null;
const isOwner = () => me?.role === "owner";
const LV = ["view", "edit", "delete"], AREAS5 = ["manuals", "drawings", "glossary", "updates", "forms"];
const canUI = (a, l) => Boolean(me && (me.role === "owner" || me.perms?.[a]?.includes(l)));
const t = (k, v = {}) => { let s = STR[lang][k] ?? STR.en[k] ?? k; for (const x in v) s = s.split("{" + x + "}").join(v[x]); return s; };
const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const $ = (s, r = document) => r.querySelector(s);
const app = $("#app");
const AXES = ["plan", "design", "build", "om"];
const fmtSize = (b) => (b / 1048576).toFixed(1) + " MB";

// ---------- API ----------
class ApiError extends Error { constructor(code, status) { super(code); this.code = code; this.status = status; } }
async function api(method, path, body) {
  const r = await fetch("/api/" + path, { method, headers: { "X-Portal": "1", ...(body ? { "Content-Type": "application/json" } : {}) }, body: body ? JSON.stringify(body) : undefined });
  const data = await r.json().catch(() => ({}));
  if (!r.ok) { if (r.status === 401 && path !== "login") { await showLogin(); } throw new ApiError(data.error || "generic", r.status); }
  return data;
}
const errText = (e) => t("e_" + (e.code || "generic")) !== "e_" + (e.code || "generic") ? t("e_" + e.code) : t("e_generic");
async function upload(kind, file) {
  const r = await fetch(`/api/upload?kind=${kind}&name=${encodeURIComponent(file.name)}`, { method: "PUT", headers: { "X-Portal": "1" }, body: file });
  const data = await r.json().catch(() => ({}));
  if (!r.ok) throw new ApiError(data.error || "bad_file", r.status);
  return data.token;
}

// ---------- chrome ----------
function chrome() {
  document.documentElement.lang = lang; document.documentElement.dir = lang === "ar" ? "rtl" : "ltr";
  $("#ttl").textContent = t("title"); $("#sub-ttl").textContent = t("sub"); $("#brand").title = t("title"); $("#lang-btn").textContent = t("lang"); $("#logout-btn").textContent = t(authed ? "logout" : "sign_in");
  const w = $("#who"), ab = $("#acct-btn"); if (w && ab) { w.hidden = ab.hidden = !authed || !me; if (me) { w.textContent = (me.name || me.username) + " · " + t("role_" + me.role); ab.textContent = t("account"); } }
  document.title = t("title");
}
$("#lang-btn").addEventListener("click", () => { lang = lang === "ar" ? "en" : "ar"; try { localStorage.setItem("gp-lang", lang); } catch {} chrome(); route(); });
$("#logout-btn").addEventListener("click", async () => { if (!authed) { const p = $("#un"); if (p) p.focus(); return; } await api("POST", "logout").catch(() => {}); showLogin(); });

// ---------- sign in ----------
async function showLogin(msg = "", user = "") {
  authed = false; me = null; chrome();
  app.innerHTML = `<form class="card login" id="lf"><h1>${esc(t("login_title"))}</h1><label for="un">${esc(t("login_user"))}</label><input id="un" type="text" autocomplete="username" autocapitalize="off" spellcheck="false" value="${esc(user)}" required><label for="pw">${esc(t("password"))}</label><input id="pw" type="password" autocomplete="current-password" required>${msg ? `<div class="msg err">${esc(msg)}</div>` : ""}<div class="actions"><button class="btn">${esc(t("sign_in"))}</button></div></form>`;
  ($("#un").value ? $("#pw") : $("#un")).focus();
  $("#lf").addEventListener("submit", async (e) => {
    e.preventDefault();
    try { await api("POST", "login", { username: $("#un").value, password: $("#pw").value }); route(); } catch (x) { showLogin(errText(x), $("#un").value); }
  });
}

// ---------- routing: #manuals | #drawings | #forms | #edit/manual/CODE | #new/drawing ----------
let data = { manuals: [], drawings: [] };
let seq = 0; // newest navigation wins; slower, older ones are dropped
async function route() {
  const n = ++seq;
  chrome();
  let s; try { s = await (await fetch("/api/session")).json(); } catch { s = {}; }
  if (n !== seq) return;
  if (!s.authenticated) return showLogin();
  authed = true; me = s.user; chrome();
  if (me.mustChange) return accountView(true);
  const fresh = await api("GET", "data");
  if (n !== seq) return;
  data = fresh;
  let [view, a, b] = (location.hash || "").slice(1).split("/");
  const SEC = ["manuals", "drawings", "glossary", "updates", "forms"];
  if (!view || (SEC.includes(view) && !canUI(view, "view"))) { const f = SEC.find((x) => canUI(x, "view")); view = f || (isOwner() ? "users" : "account"); if (view !== (location.hash || "").slice(1)) history.replaceState(null, "", "#" + view); }
  if (view === "account") return accountView(false);
  if (view === "users" && isOwner()) return a ? userForm(a === "new" ? null : a) : usersView();
  if (view === "activity" && isOwner()) return activityView();
  if ((view === "edit" || view === "new") && (a === "term" || a === "update")) return (a === "term" ? termForm : updateForm)(view === "edit" ? Number(b) : null);
  if (view === "edit" || view === "new") return form(a, view === "edit" ? decodeURIComponent(b || "") : null);
  if (view === "glossary") return glossaryView();
  if (view === "updates") return updatesView();
  if (view === "forms") return formsView();
  return listView(view === "drawings" ? "drawings" : "manuals");
}
window.addEventListener("hashchange", route);

// ---------- page chrome: hero, sub-navigation ----------
const AXORDER = ["plan", "design", "build", "om"];
const AXI = {"plan": "<rect x=\"6\" y=\"4\" width=\"12\" height=\"17\" rx=\"2\"/><path d=\"M9 4h6v3H9zM9 11l1.5 1.5L13 10M9 16l1.5 1.5L13 15\"/>", "design": "<circle cx=\"12\" cy=\"5\" r=\"2\"/><path d=\"M11 7 6 20M13 7l5 13M8 15h8\"/>", "build": "<path d=\"M4 17h16M6 17a6 6 0 0 1 12 0M10 11V8h4v3M12 8V6\"/><path d=\"M4 20h16\"/>", "om": "<circle cx=\"12\" cy=\"12\" r=\"3\"/><path d=\"M12 3v3M12 18v3M3 12h3M18 12h3M5.6 5.6l2.1 2.1M16.3 16.3l2.1 2.1M5.6 18.4l2.1-2.1M16.3 7.7l2.1-2.1\"/>"};
const SEARCH_SVG = '<svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="M20 20l-4-4"/></svg>';
const norm = (s) => String(s || "").toLowerCase().replace(/[ً-ٰٟ]/g, "").replace(/[أإآ]/g, "ا").replace(/ى/g, "ي").replace(/ة/g, "ه");

function navBar(cur, newForms = 0) {
  const l = (id, label, extra = "") => `<a href="#${id}"${cur === id ? ' aria-current="page"' : ""}>${esc(label)}${extra}</a>`;
  const items = ["manuals", "drawings", "glossary", "updates"].filter((x) => canUI(x, "view")).map((x) => l(x, t("t_" + x)));
  if (canUI("forms", "view")) items.push(l("forms", t("t_forms"), newForms ? `<span class="badge">${newForms}</span>` : ""));
  if (isOwner()) items.push(l("users", t("t_users")), l("activity", t("t_activity")));
  return `<nav class="subnav" aria-label="${esc(t("title"))}"><div class="wrap">${items.join("")}</div></nav>`;
}
function tabs(cur, newForms = 0) {
  return `<section class="hero lite"><div class="wrap"><h1>${esc(t("pg_" + cur))}</h1><p>${esc(t("pg_" + cur + "_p"))}</p></div></section>${navBar(cur, newForms)}`;
}
function wireTabs() {}
const crumb = (hash, label) => `<nav class="crumb" aria-label="breadcrumb"><a href="#${hash}">${lang === "ar" ? "›" : "‹"} ${esc(label)}</a></nav>`;

// ---------- lists: a small portal of their own ----------
let docQ = "", docSt = "";
const fileFlags = (d) => ["ar", "en"].map((L) => {
  const f = d.f?.[L];
  return `<span class="tag${f ? "" : " no"}">${L.toUpperCase()}${f ? " · " + [f.pdf && "PDF", f.docx && "Word"].filter(Boolean).join("+") : ""}</span>`;
}).join("") + (d.files?.length ? `<span class="tag">+${d.files.length}</span>` : "");

function dcard(d, cfg, isM) {
  const f = d.f?.[lang] || d.f?.[lang === "ar" ? "en" : "ar"];
  const cov = f?.cover ? "/" + String(f.cover).replace(/^\/+/, "") : "";
  const open = !cfg.off.includes(d.code);
  return `<article class="dcard" data-code="${esc(d.code)}">
  <div class="cv">${cov ? `<img src="${esc(cov)}" alt="" loading="lazy">` : `<span class="code">${esc(d.code)}</span>`}</div>
  <div class="db"><div class="top"><span class="code">${esc(d.code)}</span><span class="tag${d.status === "prep" ? " prep" : ""}">${esc(t("s_" + d.status))}</span></div>
  <h3>${esc(lang === "ar" ? d.ar : d.en)}</h3><p class="alt" lang="${lang === "ar" ? "en" : "ar"}" dir="${lang === "ar" ? "ltr" : "rtl"}">${esc(lang === "ar" ? d.en : d.ar)}</p>
  <div class="flags">${fileFlags(d)}</div>
  <label class="sw" title="${esc(t("cm_hint"))}"><input type="checkbox" role="switch" data-cm="${esc(d.code)}" ${open && cfg.feedback ? "checked" : ""} ${cfg.feedback ? "" : "disabled"}><i></i><span>${esc(t("cm_label"))}</span></label>
  <div class="dact"><a class="btn small" href="#edit/${isM ? "manual" : "drawing"}/${esc(d.code)}">${esc(t("edit"))}</a><a class="btn ghost small" href="/#doc-${esc(d.code.toLowerCase())}" target="_blank" rel="noopener">${esc(t("view"))}</a><button type="button" class="btn danger small" data-del="${esc(d.code)}">${esc(t("del"))}</button></div></div></article>`;
}

async function listView(kind) {
  const n = seq;
  const isM = kind === "manuals", items = data[kind];
  const [forms, cfg0] = await Promise.all([api("GET", "forms").catch(() => ({ counts: {} })), api("GET", "settings").catch(() => ({}))]);
  const cfg = { feedback: cfg0.feedback !== false, contact: cfg0.contact !== false, off: cfg0.off || [] };
  if (n !== seq) return;
  const newForms = Object.values(forms.counts || {}).reduce((a, b) => a + b, 0);
  const prep = items.filter((d) => d.status === "prep").length;
  const stat = (n, label, href) => `<a class="stat" href="${href}"><b>${n}</b><span>${esc(label)}</span></a>`;
  app.innerHTML = `<section class="hero"><div class="wrap hero-in"><div><h1>${esc(t(isM ? "pg_manuals" : "pg_drawings"))}</h1><p>${esc(t(isM ? "pg_manuals_p" : "pg_drawings_p"))}</p>
  <form class="bigsearch" id="qf" role="search"><label class="sr" for="q">${esc(t("search_ph"))}</label><input id="q" type="search" autocomplete="off" placeholder="${esc(t("search_ph"))}" value="${esc(docQ)}"><button type="submit" aria-label="${esc(t("search"))}">${SEARCH_SVG}</button></form>
  <div class="addmenu"><button type="button" class="btn add" id="addbtn" aria-haspopup="menu" aria-expanded="false" aria-controls="addlist">+ ${esc(t("add_btn"))}</button><ul id="addlist" role="menu" hidden><li class="lbl" role="presentation">${esc(t("add_q"))}</li><li role="none"><a role="menuitem" href="#new/manual">${esc(t("add_manual"))}</a></li><li role="none"><a role="menuitem" href="#new/drawing">${esc(t("add_drawing"))}</a></li></ul></div></div>
  <div class="stats">${stat(data.manuals.length, t("st_manuals"), "#manuals")}${stat(data.drawings.length, t("st_drawings"), "#drawings")}${stat((data.glossary || []).length, t("st_terms"), "#glossary")}${stat(newForms, t("st_new"), "#forms")}</div></div></section>${navBar(kind, newForms)}
  ${cfg.feedback ? "" : `<div class="msg warn">${esc(t("cm_closed_all"))} <a href="#forms">${esc(t("t_forms"))}</a></div>`}
  <div class="filters"><div class="chipset" role="group" aria-label="${esc(t("c_status"))}">${[["", t("f_all")], ["rd", t("s_rd")], ["ok", t("s_ok")], ["prep", t("s_prep")]].map(([v, l]) => `<button type="button" data-st="${v}" aria-pressed="${docSt === v}">${esc(l)}</button>`).join("")}</div><span class="count" id="cnt" aria-live="polite"></span></div>
  <div id="groups"></div>`;
  const groups = $("#groups"), q = $("#q");
  const paint = () => {
    const nq = norm(docQ.trim());
    const hit = items.filter((d) => (!docSt || d.status === docSt) && (!nq || norm(d.code + " " + d.ar + " " + d.en).includes(nq)));
    $("#cnt").textContent = t("n_shown", { n: hit.length, m: items.length });
    app.querySelectorAll("[data-st]").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.st === docSt)));
    if (!items.length) { groups.innerHTML = `<p class="empty">${esc(t("none"))}</p>`; return; }
    if (!hit.length) { groups.innerHTML = `<p class="empty">${esc(t("no_match"))}</p>`; return; }
    if (!isM) { groups.innerHTML = `<div class="dgrid">${hit.map((d) => dcard(d, cfg, false)).join("")}</div>`; return; }
    groups.innerHTML = AXORDER.map((a) => {
      const ds = hit.filter((d) => d.ax === a); if (!ds.length) return "";
      return `<section class="axsec" aria-labelledby="ax-${a}"><header><span class="axcirc"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${AXI[a]}</svg></span><h2 id="ax-${a}">${esc(t("ax_" + a))}</h2><span class="n">${ds.length}</span></header><div class="dgrid">${ds.map((d) => dcard(d, cfg, true)).join("")}</div></section>`;
    }).join("");
  };
  const ab = $("#addbtn"), al = $("#addlist");
  const shut = () => { al.hidden = true; ab.setAttribute("aria-expanded", "false"); };
  ab.addEventListener("click", (e) => { e.stopPropagation(); al.hidden = !al.hidden; ab.setAttribute("aria-expanded", String(!al.hidden)); if (!al.hidden) al.querySelector("a").focus(); });
  al.addEventListener("keydown", (e) => { const l = [...al.querySelectorAll("a")], i = l.indexOf(document.activeElement); if (e.key === "ArrowDown") { e.preventDefault(); l[(i + 1) % l.length].focus(); } else if (e.key === "ArrowUp") { e.preventDefault(); l[(i + l.length - 1) % l.length].focus(); } else if (e.key === "Escape") { shut(); ab.focus(); } });
  document.addEventListener("click", (e) => { if (!document.contains(al)) return; if (!e.target.closest(".addmenu")) shut(); });
  paint();
  $("#qf").addEventListener("submit", (e) => { e.preventDefault(); groups.scrollIntoView({ behavior: "smooth", block: "start" }); });
  q.addEventListener("input", () => { docQ = q.value; paint(); });
  app.querySelectorAll("[data-st]").forEach((b) => b.addEventListener("click", () => { docSt = b.dataset.st; paint(); }));
  groups.addEventListener("click", async (e) => {
    const b = e.target.closest("[data-del]"); if (!b) return;
    if (!confirm(t("confirm_delete", { c: b.dataset.del }))) return;
    try { await api("DELETE", `${isM ? "manual" : "drawing"}/${b.dataset.del}`); route(); } catch (x) { alert(errText(x)); }
  });
  groups.addEventListener("change", async (e) => {
    const c = e.target.closest("[data-cm]"); if (!c) return;
    const off = new Set(cfg.off); c.checked ? off.delete(c.dataset.cm) : off.add(c.dataset.cm);
    try { const r = await api("POST", "settings", { off: [...off] }); cfg.off = r.off; } catch (x) { c.checked = !c.checked; alert(errText(x)); }
  });
}
// "/" jumps to the search box
document.addEventListener("keydown", (e) => { if (e.key === "/" && !/^(INPUT|TEXTAREA|SELECT)$/.test(document.activeElement?.tagName)) { const q = document.getElementById("q"); if (q) { e.preventDefault(); q.focus(); } } });

async function settingsCard() {
  const c = await api("GET", "settings").catch(() => ({ feedback: true, contact: true, off: [] }));
  const sw = (id, on, label, hint) => `<label class="sw big"><input type="checkbox" role="switch" data-set="${id}" ${on ? "checked" : ""}><i></i><span><b>${esc(label)}</b><small>${esc(hint)}</small></span></label>`;
  return `<div class="card settings"><h2>${esc(t("set_t"))}</h2><p class="hint">${esc(t("set_p"))}</p><div class="swrow">${sw("feedback", c.feedback !== false, t("set_feedback"), t("set_feedback_h", { n: (c.off || []).length }))}${sw("contact", c.contact !== false, t("set_contact"), t("set_contact_h"))}</div></div>`;
}
function wireSettings() {
  app.querySelectorAll("[data-set]").forEach((c) => c.addEventListener("change", async () => {
    try { await api("POST", "settings", { [c.dataset.set]: c.checked }); } catch (x) { c.checked = !c.checked; alert(errText(x)); }
  }));
}

// ---------- add / edit form ----------
const blankM = () => ({ code: "", ar: "", en: "", ax: "plan", status: "rd", rev: "REV1", date: new Date().toISOString().slice(0, 10), sum: { ar: "", en: "" }, tables: 0, figs: 0, inc: 0, refs: {}, f: {} });

function editionFields(L, rec, kind) {
  const f = rec.f?.[L] || {};
  const cur = (key, label) => f[key] ? `<div class="cur">${esc(t("current"))} <a href="/${esc(f[key])}" target="_blank" rel="noopener">${esc(f[key].split("/").pop())}</a> (${fmtSize(f[key === "pdf" ? "size" : "dsize"] || 0)}) <label><input type="checkbox" data-rm="${L}.${key}"> ${esc(t("remove"))}</label></div>` : "";
  return `<fieldset class="ed"><legend>${esc(t("ed_" + L))}</legend>
  <label for="f-${L}-pdf">${esc(t("pdf"))} <small>${esc(t("pdf_hint"))}</small></label>${cur("pdf")}<input id="f-${L}-pdf" type="file" accept=".pdf,application/pdf">
  ${f.cover ? `<img class="thumb" src="/${esc(f.cover)}" alt="">` : ""}<div class="hint" id="info-${L}"></div>
  <label for="f-${L}-cov">${esc(t("cover_replace"))} <small>${esc(t("cover_hint"))}</small></label><input id="f-${L}-cov" type="file" accept="image/png,image/jpeg,image/webp"><div class="hint" id="cov-${L}"></div>
  ${kind === "manual" ? `<label for="f-${L}-docx">${esc(t("docx"))}</label>${cur("docx")}<input id="f-${L}-docx" type="file" accept=".docx,.doc">` : ""}</fieldset>`;
}

async function form(kind, code) {
  const isM = kind === "manual", editing = code !== null;
  let rec;
  if (editing) { rec = (isM ? data.manuals : data.drawings).find((d) => d.code === code); if (!rec) { location.hash = isM ? "#manuals" : "#drawings"; return; } }
  else rec = blankM();
  const files = rec.files ? rec.files.map((x) => ({ ...x })) : [];
  const newFiles = [];
  app.innerHTML = `${crumb(isM ? "manuals" : "drawings", t(isM ? "t_manuals" : "t_drawings"))}<form class="card" id="ef" novalidate><h1>${esc(t(editing ? (isM ? "f_edit_manual" : "f_edit_drawing") : (isM ? "f_add_manual" : "f_add_drawing")))}</h1>
  <div class="row"><div><label for="code">${esc(t("code"))}</label><input id="code" type="text" dir="ltr" value="${esc(rec.code)}" ${editing ? "readonly" : ""} maxlength="12" placeholder="${isM ? "GL-02" : "DWG-01"}"><div class="hint">${esc(t("code_hint"))}</div></div>
  <div><label for="rev">${esc(t("rev"))}</label><input id="rev" type="text" dir="ltr" value="${esc(rec.rev === "—" ? "" : rec.rev)}" maxlength="20"></div>
  <div><label for="date">${esc(t("date"))}</label><input id="date" type="date" value="${esc(rec.date)}"></div></div>
  <div class="row"><div><label for="ar">${esc(t("title_ar"))}</label><input id="ar" type="text" dir="rtl" value="${esc(rec.ar)}" maxlength="200"></div>
  <div><label for="en">${esc(t("title_en"))}</label><input id="en" type="text" dir="ltr" value="${esc(rec.en)}" maxlength="200"></div></div>
  ${isM ? `<div class="row"><div><label for="ax">${esc(t("axis"))}</label><select id="ax">${AXES.map((a) => `<option value="${a}" ${rec.ax === a ? "selected" : ""}>${esc(t("ax_" + a))}</option>`).join("")}</select></div>
  <div><label for="status">${esc(t("status"))}</label><select id="status">${["rd", "ok", "prep"].map((s) => `<option value="${s}" ${rec.status === s ? "selected" : ""}>${esc(t("s_" + s))}</option>`).join("")}</select></div></div>` : ""}
  <div class="row"><div><label for="sum-ar">${esc(t("sum_ar"))}</label><textarea id="sum-ar" dir="rtl" maxlength="3000">${esc(rec.sum?.ar)}</textarea></div>
  <div><label for="sum-en">${esc(t("sum_en"))}</label><textarea id="sum-en" dir="ltr" maxlength="3000">${esc(rec.sum?.en)}</textarea></div></div>
  ${isM ? `<div class="row"><div><label for="tables">${esc(t("tables"))}</label><input id="tables" type="number" min="0" value="${rec.tables ?? 0}"></div><div><label for="figs">${esc(t("figs"))}</label><input id="figs" type="number" min="0" value="${rec.figs ?? 0}"></div><div><label for="inc">${esc(t("inc"))}</label><input id="inc" type="number" min="0" value="${rec.inc ?? 0}"></div></div>
  <label for="refs">${esc(t("refs"))} <small>${esc(t("refs_hint"))}</small></label><textarea id="refs" dir="ltr" style="min-height:80px">${esc(Object.entries(rec.refs || {}).map(([k, v]) => `${k}: ${v}`).join("\n"))}</textarea>` : ""}
  ${editionFields("ar", rec, kind)}${editionFields("en", rec, kind)}
  ${isM ? `<fieldset class="ed" id="apxset"><legend>${esc(t("apx_t"))}</legend><p class="hint">${esc(t("apx_hint"))}</p><div id="apxlist"></div><button type="button" class="btn ghost" id="apxadd">+ ${esc(t("apx_add"))}</button></fieldset>` : ""}
  ${isM ? "" : `<fieldset class="ed"><legend>${esc(t("other_files"))}</legend><ul class="filelist" id="flist"></ul><input id="addf" type="file" multiple accept=".dwg,.dxf,.dwf,.rvt,.ifc,.xlsx,.xlsm,.xls,.zip,.png,.jpg,.jpeg,.tif,.tiff"><div class="hint">${esc(t("other_hint"))}</div></fieldset>`}
  <div id="status-box" aria-live="polite"></div>
  <div class="actions"><button class="btn" id="save-btn">${esc(t("save"))}</button><a class="btn ghost" href="#${isM ? "manuals" : "drawings"}">${esc(t("cancel"))}</a></div></form>`;

  // original files list (drawings)
  const drawList = () => {
    const ul = $("#flist"); if (!ul) return;
    ul.innerHTML = files.map((f, i) => `<li><span>${esc(f.name)} <small class="hint">${fmtSize(f.size)}</small></span><button type="button" class="btn danger small" data-rmf="${i}">${esc(t("remove"))}</button></li>`).join("");
    ul.querySelectorAll("[data-rmf]").forEach((b) => b.addEventListener("click", () => { files.splice(+b.dataset.rmf, 1); drawList(); }));
  };
  // appendices (Excel workbooks with optional PDF and Word copies)
  const apx = (rec.apx || []).map((x) => ({ ...x, _old: true }));
  const drawApx = () => {
    const box = $("#apxlist"); if (!box) return;
    const cur = (f) => (f ? `<div class="hint">${esc(t("apx_current"))}: <a href="/${esc(f.path)}" target="_blank" rel="noopener" dir="ltr">${esc(f.path.split("/").pop())}</a> · ${fmtSize(f.size)}</div>` : "");
    box.innerHTML = apx.map((it, i) => `<div class="apx" data-i="${i}"><div class="row">
      <div><label>${esc(t("apx_id"))}</label><input data-f="id" dir="ltr" maxlength="12" value="${esc(it.id || "")}" ${it._old ? "readonly" : ""} placeholder="${esc(t("apx_id_hint"))}"></div>
      <div><label>${esc(t("apx_title_ar"))}</label><input data-f="ar" dir="rtl" maxlength="200" value="${esc(it.ar || "")}"></div>
      <div><label>${esc(t("apx_title_en"))}</label><input data-f="en" dir="ltr" maxlength="200" value="${esc(it.en || "")}"></div></div>
      <div class="row">
      <div><label>${esc(t("apx_xlsm"))}</label>${cur(it.xlsm)}<input type="file" data-f="_x" accept=".xlsm,.xlsx"></div>
      <div><label>${esc(t("apx_pdf"))}</label>${cur(it.pdf)}<input type="file" data-f="_p" accept=".pdf">${it.pdf ? `<label class="chk"><input type="checkbox" data-f="rmP"> ${esc(t("apx_rm_file"))}</label>` : ""}</div>
      <div><label>${esc(t("apx_docx"))}</label>${cur(it.docx)}<input type="file" data-f="_w" accept=".docx">${it.docx ? `<label class="chk"><input type="checkbox" data-f="rmW"> ${esc(t("apx_rm_file"))}</label>` : ""}</div></div>
      <button type="button" class="btn danger small" data-rma="${i}">${esc(t("apx_remove"))}</button></div>`).join("");
    box.querySelectorAll(".apx").forEach((el) => {
      const it = apx[+el.dataset.i];
      el.querySelectorAll("[data-f]").forEach((inp) => inp.addEventListener("change", () => { const k = inp.dataset.f; it[k] = inp.type === "file" ? inp.files[0] : inp.type === "checkbox" ? inp.checked : inp.value; }));
      el.querySelectorAll('input[type="text"],input:not([type])').forEach((inp) => inp.addEventListener("input", () => { it[inp.dataset.f] = inp.value; }));
    });
    box.querySelectorAll("[data-rma]").forEach((b) => b.addEventListener("click", () => { apx.splice(+b.dataset.rma, 1); drawApx(); }));
  };
  drawApx();
  $("#apxadd")?.addEventListener("click", () => { apx.push({ id: "", ar: "", en: "" }); drawApx(); });
  drawList();
  $("#addf")?.addEventListener("change", (e) => { for (const f of e.target.files) files.push({ name: f.name, size: f.size, _file: f }); e.target.value = ""; drawList(); });

  // a cover picked by hand: turned into a JPEG here, saved into the covers folder by the server
  const customCover = {};
  const toJpeg = (file, maxW = 800) => new Promise((res, rej) => {
    const url = URL.createObjectURL(file), img = new Image();
    img.onload = () => { const k = Math.min(1, maxW / img.naturalWidth), c = document.createElement("canvas"); c.width = Math.round(img.naturalWidth * k); c.height = Math.round(img.naturalHeight * k); const g = c.getContext("2d"); g.fillStyle = "#fff"; g.fillRect(0, 0, c.width, c.height); g.drawImage(img, 0, 0, c.width, c.height); URL.revokeObjectURL(url); res(c.toDataURL("image/jpeg", 0.85)); };
    img.onerror = () => { URL.revokeObjectURL(url); rej(new Error("image")); };
    img.src = url;
  });
  for (const L of ["ar", "en"]) $(`#f-${L}-cov`).addEventListener("change", async (e) => {
    const file = e.target.files[0], out = $(`#cov-${L}`); delete customCover[L]; out.innerHTML = "";
    if (!file) return;
    try { customCover[L] = await toJpeg(file); out.innerHTML = `<img class="thumb" src="${customCover[L]}" alt="">`; }
    catch { out.innerHTML = `<div class="msg err">${esc(t("e_cover_bad"))}</div>`; }
  });

  // show what is found in a chosen PDF straight away
  const parsed = {};
  for (const L of ["ar", "en"]) $(`#f-${L}-pdf`).addEventListener("change", async (e) => {
    const file = e.target.files[0], info = $(`#info-${L}`); delete parsed[L]; info.textContent = "";
    if (!file) return;
    try {
      const r = await readPdf(file, (n, tot) => { info.textContent = t("reading", { f: file.name, n, t: tot }); });
      parsed[L] = r;
      info.innerHTML = esc(t("pdf_info", { f: file.name, p: r.pageCount, c: r.chapters.length }))
        + (r.cover ? `<img class="thumb" src="${r.cover}" alt="">` : "")
        + (!r.chapters.length ? `<div class="msg warn">${esc(t("no_outline", { f: file.name }))}</div>` : "")
        + (r.textChars < r.pageCount * 40 ? `<div class="msg warn">${esc(t("scanned", { f: file.name }))}</div>` : "");
    } catch { info.innerHTML = `<div class="msg err">${esc(t("e_pdf_failed"))}</div>`; }
  });

  $("#ef").addEventListener("submit", async (ev) => {
    ev.preventDefault();
    const box = $("#status-box"), btn = $("#save-btn"), say = (cls, txt) => { box.innerHTML = `<div class="msg ${cls}">${esc(txt)}</div>`; };
    const val = (id) => $("#" + id)?.value.trim() ?? "";
    const c = val("code").toUpperCase();
    if (!/^[A-Z][A-Z0-9]{1,7}-\d{1,3}$/.test(c)) return say("err", t("e_bad_code"));
    if (!val("ar") || !val("en")) return say("err", t("e_need_titles"));
    if (!val("sum-ar") && !val("sum-en")) return say("err", t("e_need_description"));
    const status = isM ? val("status") : "rd";
    btn.disabled = true;
    try {
      const body = { code: c, ar: val("ar"), en: val("en"), rev: val("rev"), date: val("date"), status, sum: { ar: val("sum-ar"), en: val("sum-en") }, editions: {} };
      if (isM) {
        body.ax = val("ax"); body.tables = val("tables"); body.figs = val("figs"); body.inc = val("inc");
        body.refs = {};
        for (const line of val("refs").split(/\n+/)) { const m = /^\s*([A-Za-z0-9]+-\d+)\s*[:=,\s]\s*(\d+)\s*$/.exec(line); if (m) body.refs[m[1].toUpperCase()] = Number(m[2]); }
      }
      for (const L of ["ar", "en"]) {
        const spec = {}; const pdfFile = $(`#f-${L}-pdf`).files[0], docxFile = $(`#f-${L}-docx`)?.files[0];
        if (app.querySelector(`[data-rm="${L}.pdf"]`)?.checked) spec.pdf = "remove";
        if (app.querySelector(`[data-rm="${L}.docx"]`)?.checked) spec.docx = "remove";
        if (pdfFile) {
          const r = parsed[L] || await readPdf(pdfFile, (n, tot) => say("ok", t("reading", { f: pdfFile.name, n, t: tot })));
          say("ok", t("uploading", { f: pdfFile.name }));
          spec.pdf = { token: await upload("pdf", pdfFile) };
          Object.assign(spec, { pages: r.pages, pageCount: r.pageCount, chapters: r.chapters, cover: r.cover });
        }
        if (docxFile) { say("ok", t("uploading", { f: docxFile.name })); spec.docx = { token: await upload("word", docxFile) }; }
        if (customCover[L]) {
          if (!pdfFile && !rec.f?.[L]?.pdf) return say("err", t("e_cover_need_pdf"));
          spec.customCover = customCover[L];
        }
        if (Object.keys(spec).length) body.editions[L] = spec;
      }
      if (isM) {
        body.apx = [];
        for (const it of apx) {
          const o = { id: String(it.id || "").trim(), ar: String(it.ar || "").trim(), en: String(it.en || "").trim() };
          if (!o.id || !o.ar || !o.en) return say("err", t("e_bad_appendix"));
          if (it._x) { say("ok", t("uploading", { f: it._x.name })); o.xlsm = { token: await upload("sheet", it._x) }; } else if (it.xlsm) o.xlsm = { path: it.xlsm.path };
          if (!o.xlsm) return say("err", t("e_apx_need_xlsm"));
          if (it._p) { say("ok", t("uploading", { f: it._p.name })); o.pdf = { token: await upload("pdf", it._p) }; } else if (it.pdf && !it.rmP) o.pdf = { path: it.pdf.path };
          if (it._w) { say("ok", t("uploading", { f: it._w.name })); o.docx = { token: await upload("word", it._w) }; } else if (it.docx && !it.rmW) o.docx = { path: it.docx.path };
          body.apx.push(o);
        }
      }
      if (!isM) {
        body.files = [];
        for (const f of files) {
          if (f._file) { say("ok", t("uploading", { f: f.name })); body.files.push({ token: await upload("other", f._file) }); } else body.files.push({ path: f.path });
        }
      }
      say("ok", t("saving"));
      const out = await api("POST", isM ? "manual" : "drawing", body);
      box.innerHTML = `<div class="msg ok">${esc(t("saved"))} <a href="/#doc-${esc(c.toLowerCase())}" target="_blank" rel="noopener">${esc(t("open_site"))}</a></div>`;
      data = await api("GET", "data");
      setTimeout(() => { if (location.hash.startsWith("#new/")) location.hash = `#edit/${kind}/${c}`; else route(); }, 900);
      void out;
    } catch (e) { say("err", e instanceof ApiError ? errText(e) : t("e_pdf_failed")); }
    finally { btn.disabled = false; }
  });
}

// ---------- glossary ----------
const allCodes = () => data.manuals.map((d) => d.code).concat(data.drawings.map((d) => d.code));
const codeBoxes = (name, chosen) => `<div class="codes">${allCodes().map((c) => `<label class="cb"><input type="checkbox" name="${name}" value="${esc(c)}" ${chosen.includes(c) ? "checked" : ""}> <span class="code">${esc(c)}</span></label>`).join("")}</div>`;
const checked = (name) => [...app.querySelectorAll(`input[name="${name}"]:checked`)].map((x) => x.value);

function glossaryView() {
  const gl = data.glossary || [];
  app.innerHTML = `${tabs("glossary")}<div class="card"><div class="actions" style="margin:0 0 12px"><a class="btn" href="#new/term">${esc(t("g_add"))}</a></div>
  <label class="sr" for="gq" style="position:absolute;left:-9999px">${esc(t("g_find"))}</label><input id="gq" type="text" placeholder="${esc(t("g_find"))}"><p class="hint" id="gn"></p>
  <table><thead><tr><th>${esc(t("g_abbr"))}</th><th>${esc(t("g_en"))}</th><th>${esc(t("g_ar"))}</th><th>${esc(t("g_src"))}</th><th>${esc(t("c_act"))}</th></tr></thead><tbody id="gb"></tbody></table></div>`;
  wireTabs();
  const draw = () => {
    const q = $("#gq").value.trim().toLowerCase();
    const rows = gl.map((g, i) => [g, i]).filter(([g]) => !q || (g.a + " " + g.en + " " + g.ar).toLowerCase().includes(q));
    $("#gn").textContent = t("g_count", { n: rows.length });
    $("#gb").innerHTML = rows.slice(0, 300).map(([g, i]) => `<tr><td class="code">${esc(g.a)}</td><td dir="ltr">${esc(g.en)}</td><td dir="rtl">${esc(g.ar)}</td><td>${g.src.map((c) => `<span class="tag">${esc(c)}</span>`).join("")}</td>
    <td class="act"><a class="btn ghost small" href="#edit/term/${i}">${esc(t("edit"))}</a> <button class="btn danger small" data-i="${i}">${esc(t("del"))}</button></td></tr>`).join("");
  };
  $("#gq").addEventListener("input", draw); draw();
  $("#gb").addEventListener("click", async (e) => {
    const b = e.target.closest("[data-i]"); if (!b || !confirm(t("confirm_del_item"))) return;
    const g = gl[+b.dataset.i];
    try { await api("POST", "glossary/remove", { idx: +b.dataset.i, was: { a: g.a, en: g.en } }); route(); } catch (x) { alert(errText(x)); }
  });
}
function termForm(idx) {
  const g = idx === null ? { a: "", en: "", ar: "", src: [] } : data.glossary[idx];
  if (!g) { location.hash = "#glossary"; return; }
  app.innerHTML = `${crumb("glossary", t("t_glossary"))}<form class="card" id="tf" novalidate><h1>${esc(t(idx === null ? "g_add" : "g_edit"))}</h1>
  <label for="ta">${esc(t("g_abbr"))}</label><input id="ta" type="text" dir="ltr" maxlength="80" value="${esc(g.a)}">
  <div class="row"><div><label for="ten">${esc(t("g_en"))}</label><input id="ten" type="text" dir="ltr" maxlength="300" value="${esc(g.en)}"></div><div><label for="tar">${esc(t("g_ar"))}</label><input id="tar" type="text" dir="rtl" maxlength="300" value="${esc(g.ar)}"></div></div>
  <label>${esc(t("g_src"))}</label>${codeBoxes("src", g.src)}<div id="status-box"></div>
  <div class="actions"><button class="btn">${esc(t("save"))}</button><a class="btn ghost" href="#glossary">${esc(t("cancel"))}</a></div></form>`;
  $("#tf").addEventListener("submit", async (e) => {
    e.preventDefault();
    try {
      await api("POST", "glossary", { idx, was: idx === null ? undefined : { a: g.a, en: g.en }, a: $("#ta").value, en: $("#ten").value, ar: $("#tar").value, src: checked("src") });
      location.hash = "#glossary";
    } catch (x) { $("#status-box").innerHTML = `<div class="msg err">${esc(errText(x))}</div>`; }
  });
}

// ---------- update log ----------
function updatesView() {
  const list = data.updates || [];
  app.innerHTML = `${tabs("updates")}<div class="card"><div class="actions" style="margin:0 0 12px"><a class="btn" href="#new/update">${esc(t("u_add"))}</a></div><p class="hint">${esc(t("u_hint"))}</p>
  ${list.length ? `<table><thead><tr><th>${esc(t("u_date"))}</th><th>${esc(t("c_title"))}</th><th>${esc(t("u_codes"))}</th><th>${esc(t("c_act"))}</th></tr></thead><tbody>
  ${list.map((u, i) => `<tr><td>${esc(u.d)}</td><td>${esc(lang === "ar" ? u.ar : u.en)}</td><td>${u.c.map((c) => `<span class="tag">${esc(c)}</span>`).join("")}</td>
  <td class="act"><a class="btn ghost small" href="#edit/update/${i}">${esc(t("edit"))}</a> <button class="btn danger small" data-i="${i}">${esc(t("del"))}</button></td></tr>`).join("")}</tbody></table>` : `<p class="empty">${esc(t("none"))}</p>`}</div>`;
  wireTabs();
  app.querySelectorAll("[data-i]").forEach((b) => b.addEventListener("click", async () => {
    if (!confirm(t("confirm_del_item"))) return;
    const u = list[+b.dataset.i];
    try { await api("POST", "updates/remove", { idx: +b.dataset.i, was: { d: u.d, en: u.en } }); route(); } catch (x) { alert(errText(x)); }
  }));
}
function updateForm(idx) {
  const u = idx === null ? { d: new Date().toISOString().slice(0, 10), ar: "", en: "", c: [] } : data.updates[idx];
  if (!u) { location.hash = "#updates"; return; }
  app.innerHTML = `${crumb("updates", t("t_updates"))}<form class="card" id="uf" novalidate><h1>${esc(t(idx === null ? "u_add" : "u_edit"))}</h1>
  <label for="ud">${esc(t("u_date"))}</label><input id="ud" type="date" value="${esc(u.d)}" style="max-width:220px">
  <div class="row"><div><label for="uar">${esc(t("u_ar"))}</label><textarea id="uar" dir="rtl" maxlength="600">${esc(u.ar)}</textarea></div><div><label for="uen">${esc(t("u_en"))}</label><textarea id="uen" dir="ltr" maxlength="600">${esc(u.en)}</textarea></div></div>
  <label>${esc(t("u_codes"))}</label>${codeBoxes("codes", u.c)}<div id="status-box"></div>
  <div class="actions"><button class="btn">${esc(t("save"))}</button><a class="btn ghost" href="#updates">${esc(t("cancel"))}</a></div></form>`;
  $("#uf").addEventListener("submit", async (e) => {
    e.preventDefault();
    try {
      await api("POST", "updates", { idx, was: idx === null ? undefined : { d: u.d, en: u.en }, d: $("#ud").value, ar: $("#uar").value, en: $("#uen").value, c: checked("codes") });
      location.hash = "#updates";
    } catch (x) { $("#status-box").innerHTML = `<div class="msg err">${esc(errText(x))}</div>`; }
  });
}

// ---------- forms inbox ----------
async function formsView(type = "") {
  const n = seq;
  const res = await api("GET", "forms" + (type ? "?type=" + type : ""));
  const sc = await settingsCard();
  if (n !== seq) return;
  const all = res.counts;
  const chip = (id, label) => `<button type="button" data-ty="${id}" aria-pressed="${type === id}">${esc(label)}${all[id] ? `<span class="badge">${all[id]}</span>` : ""}</button>`;
  const when = (iso) => new Date(iso).toLocaleString(lang === "ar" ? "ar-SA-u-nu-latn" : "en-GB");
  const row = (k, v) => v ? `<div><b>${esc(t(k))}:</b> ${esc(v)}</div>` : "";
  app.innerHTML = `${tabs("forms", Object.values(all).reduce((a, b) => a + b, 0))}${sc}<div class="card">
  <div class="tabs"><button type="button" data-ty="" aria-pressed="${!type}">${esc(t("forms_all"))}</button>${chip("feedback", t("forms_feedback"))}${chip("contact", t("forms_contact"))}</div>
  <p><a class="btn ghost small" href="/api/forms/export">${esc(t("export"))}</a></p>
  ${res.items.length ? res.items.map((x) => `<article class="sub ${x.status}" data-id="${x.id}">
    <div class="meta"><b class="code">${esc(x.ref)}</b><span>${esc(t("forms_" + x.type))}</span><span>${esc(when(x.at))}</span>${x.doc ? `<span class="code">${esc(x.doc)}</span>` : ""}</div>
    ${row("f_name", x.name)}${row("f_org", x.org)}${row("f_email", x.email)}${row("f_type", x.kind)}${row("f_ch", x.chapter)}${row("f_pg", x.page)}${x.codes?.length ? row("f_codes", x.codes.join(", ")) : ""}
    ${x.text ? `<div class="txt">${esc(x.text)}</div>` : ""}
    <div class="ctl"><button class="btn ghost small" data-st="${x.status === "done" ? "new" : "done"}">${esc(t(x.status === "done" ? "mark_new" : "mark_done"))}</button><button class="btn danger small" data-rmsub="1">${esc(t("del"))}</button></div></article>`).join("") : `<p class="empty">${esc(t("forms_none"))}</p>`}</div>`;
  wireTabs(); wireSettings();
  app.querySelectorAll("[data-ty]").forEach((b) => b.addEventListener("click", () => formsView(b.dataset.ty)));
  app.querySelectorAll(".sub").forEach((el) => {
    el.querySelector("[data-st]").addEventListener("click", async (e) => { await api("PATCH", "forms/" + el.dataset.id, { status: e.target.dataset.st }); formsView(type); });
    el.querySelector("[data-rmsub]").addEventListener("click", async () => { if (confirm(t("del") + "?")) { await api("DELETE", "forms/" + el.dataset.id); formsView(type); } });
  });
}

// ---------- hide what this user may not do (the server enforces it too) ----------
function gate() {
  if (!me || me.role === "owner") return;
  const hide = (sel) => app.querySelectorAll(sel).forEach((e) => { e.hidden = true; });
  const view = (location.hash || "").slice(1).split("/")[0];
  if (!canUI("manuals", "edit")) hide('a[href^="#new/manual"],a[href^="#edit/manual/"]');
  if (!canUI("drawings", "edit")) hide('a[href^="#new/drawing"],a[href^="#edit/drawing/"]');
  if (!canUI("glossary", "edit")) hide('a[href^="#new/term"],a[href^="#edit/term/"]');
  if (!canUI("updates", "edit")) hide('a[href^="#new/update"],a[href^="#edit/update/"]');
  if (AREAS5.includes(view) && !canUI(view, "delete")) hide("[data-del],[data-i],[data-rmsub]");
  if (!canUI("forms", "edit")) hide("[data-cm],[data-set],[data-st]");
  if (!canUI("manuals", "edit") && !canUI("drawings", "edit")) hide(".addmenu");
  app.querySelectorAll("#addlist a").forEach((a) => { const h = a.getAttribute("href"); if ((h === "#new/manual" && !canUI("manuals", "edit")) || (h === "#new/drawing" && !canUI("drawings", "edit"))) a.parentElement.hidden = true; });
}
new MutationObserver(gate).observe(app, { childList: true, subtree: true });
$("#acct-btn").addEventListener("click", () => { location.hash = "#account"; });

// ---------- my account ----------
function accountView(forced) {
  const env = me.envManaged;
  app.innerHTML = `${forced ? "" : tabs("account")}<form class="card" id="af" novalidate style="max-width:480px;margin-inline:auto"><h1>${esc(t("pg_account"))}</h1>
  ${forced ? `<div class="msg warn">${esc(t("acc_forced"))}</div>` : ""}${env ? `<div class="msg warn">${esc(t("acc_env"))}</div>` : ""}
  <label for="ac">${esc(t("acc_current"))}</label><input id="ac" type="password" autocomplete="current-password" ${env ? "disabled" : ""}>
  <label for="an">${esc(t("acc_new"))}</label><input id="an" type="password" autocomplete="new-password" minlength="8" ${env ? "disabled" : ""}>
  <label for="ar2">${esc(t("acc_repeat"))}</label><input id="ar2" type="password" autocomplete="new-password" ${env ? "disabled" : ""}>
  <div id="status-box"></div><div class="actions"><button class="btn" ${env ? "disabled" : ""}>${esc(t("acc_save"))}</button></div></form>`;
  $("#af").addEventListener("submit", async (e) => {
    e.preventDefault();
    if ($("#an").value !== $("#ar2").value) { $("#status-box").innerHTML = `<div class="msg err">${esc(t("acc_mismatch"))}</div>`; return; }
    try {
      const r = await api("POST", "account/password", { current: $("#ac").value, password: $("#an").value });
      me = r.user; $("#status-box").innerHTML = `<div class="msg ok">${esc(t("acc_done"))}</div>`;
      if (forced) setTimeout(() => { location.hash = ""; route(); }, 700);
    } catch (x) { $("#status-box").innerHTML = `<div class="msg err">${esc(errText(x))}</div>`; }
  });
}

// ---------- users (owner only) ----------
const whenFmt = (iso) => iso ? new Date(iso).toLocaleString(lang === "ar" ? "ar-SA-u-nu-latn" : "en-GB") : t("us_never");
async function usersView() {
  const n = seq;
  const r = await api("GET", "users");
  if (n !== seq) return;
  app.innerHTML = `${tabs("users")}<div class="card"><div class="actions" style="margin:0 0 12px"><a class="btn" href="#users/new">${esc(t("us_add"))}</a></div><p class="hint">${esc(t("us_hint"))}</p>
  <table><thead><tr><th>${esc(t("us_username"))}</th><th>${esc(t("us_name"))}</th><th>${esc(t("us_role"))}</th><th>${esc(t("us_status"))}</th><th>${esc(t("us_last"))}</th><th>${esc(t("c_act"))}</th></tr></thead><tbody>
  ${r.users.map((u) => `<tr><td class="code">${esc(u.username)}</td><td>${esc(u.name)}</td><td>${esc(t("role_" + u.role))}</td><td><span class="tag${u.disabled ? " no" : ""}">${esc(t(u.disabled ? "us_disabled" : "us_active"))}</span></td><td>${esc(whenFmt(u.lastLogin))}</td><td class="act">${u.role === "owner" ? "" : `<a class="btn ghost small" href="#users/${esc(u.id)}">${esc(t("edit"))}</a>`}</td></tr>`).join("")}</tbody></table>
  <p class="hint">${esc(t("us_owner_note"))}</p></div>`;
}
function permGrid(p) {
  return `<table class="pgrid"><thead><tr><th></th>${LV.map((l) => `<th>${esc(t("lv_" + l))}</th>`).join("")}</tr></thead><tbody>${AREAS5.map((a) => `<tr><th scope="row">${esc(t("t_" + a))}</th>${LV.map((l) => `<td><input type="checkbox" data-pa="${a}" data-pl="${l}" aria-label="${esc(t("t_" + a) + " - " + t("lv_" + l))}" ${p?.[a]?.includes(l) ? "checked" : ""}></td>`).join("")}</tr>`).join("")}</tbody></table>`;
}
function readGrid() {
  const out = {}; AREAS5.forEach((a) => { out[a] = LV.filter((l) => app.querySelector(`[data-pa="${a}"][data-pl="${l}"]`)?.checked); });
  return out;
}
async function userForm(id) {
  const n = seq;
  let u = null;
  if (id) { const r = await api("GET", "users"); u = r.users.find((x) => x.id === id); if (!u || u.role === "owner") { location.hash = "#users"; return; } }
  if (n !== seq) return;
  app.innerHTML = `${crumb("users", t("t_users"))}<form class="card" id="uf" novalidate><h1>${esc(t(u ? "us_edit" : "us_add"))}</h1>
  ${u ? `<p><b class="code">${esc(u.username)}</b> · <span class="tag${u.disabled ? " no" : ""}">${esc(t(u.disabled ? "us_disabled" : "us_active"))}</span></p>` : `<label for="nu">${esc(t("us_username"))}</label><input id="nu" type="text" dir="ltr" maxlength="32" autocapitalize="off" spellcheck="false" autocomplete="off"><p class="hint">${esc(t("us_username_hint"))}</p>`}
  <label for="nn">${esc(t("us_name"))}</label><input id="nn" type="text" maxlength="80" value="${esc(u?.name || "")}">
  ${u ? "" : `<label for="np">${esc(t("us_temp"))}</label><input id="np" type="password" autocomplete="new-password"><p class="hint">${esc(t("us_temp_hint"))}</p>`}
  <fieldset class="perms"><legend>${esc(t("us_perms"))}</legend>${permGrid(u?.perms)}</fieldset><div id="status-box"></div>
  <div class="actions"><button class="btn">${esc(t("save"))}</button><a class="btn ghost" href="#users">${esc(t("cancel"))}</a></div></form>
  ${u ? `<div class="card"><h2>${esc(t("us_reset"))}</h2><p class="hint">${esc(t("us_reset_hint"))}</p><div class="actions" style="align-items:end"><input id="rp" type="password" autocomplete="new-password" style="max-width:260px"><button type="button" class="btn ghost" id="rpb">${esc(t("us_reset_btn"))}</button></div><div id="rp-box"></div></div>
  <div class="card"><div class="actions"><button type="button" class="btn ghost" id="dis">${esc(t(u.disabled ? "us_enable" : "us_disable"))}</button><button type="button" class="btn danger" id="rm">${esc(t("us_delete"))}</button></div></div>` : ""}`;
  app.querySelectorAll("[data-pl]").forEach((c) => c.addEventListener("change", () => {
    const row = c.closest("tr");
    if (c.checked && c.dataset.pl !== "view") row.querySelector('[data-pl="view"]').checked = true;
    if (!c.checked && c.dataset.pl === "view") row.querySelectorAll("[data-pl]").forEach((x) => { x.checked = false; });
  }));
  const box = (el, cls, msg) => { $(el).innerHTML = `<div class="msg ${cls}">${esc(msg)}</div>`; };
  $("#uf").addEventListener("submit", async (e) => {
    e.preventDefault();
    try {
      if (u) await api("PATCH", "users/" + u.id, { name: $("#nn").value, perms: readGrid() });
      else await api("POST", "users", { username: $("#nu").value, name: $("#nn").value, password: $("#np").value, perms: readGrid() });
      location.hash = "#users";
    } catch (x) { box("#status-box", "err", errText(x)); }
  });
  if (u) {
    $("#rpb").addEventListener("click", async () => { try { await api("POST", `users/${u.id}/password`, { password: $("#rp").value }); $("#rp").value = ""; box("#rp-box", "ok", t("us_saved")); } catch (x) { box("#rp-box", "err", errText(x)); } });
    $("#dis").addEventListener("click", async () => { try { await api("PATCH", "users/" + u.id, { disabled: !u.disabled }); route(); } catch (x) { box("#status-box", "err", errText(x)); } });
    $("#rm").addEventListener("click", async () => { if (!confirm(t("us_delete_confirm", { u: u.username }))) return; try { await api("DELETE", "users/" + u.id); location.hash = "#users"; } catch (x) { box("#status-box", "err", errText(x)); } });
  }
}
async function activityView() {
  const n = seq;
  const r = await api("GET", "audit");
  if (n !== seq) return;
  const lab = (a) => { const k = "ac_" + a.replace(".", "_"); return t(k) !== k ? t(k) : a; };
  app.innerHTML = `${tabs("activity")}<div class="card">${r.items.length ? `<table><thead><tr><th>${esc(t("act_when"))}</th><th>${esc(t("act_user"))}</th><th>${esc(t("act_action"))}</th><th>${esc(t("act_target"))}</th><th>${esc(t("act_ip"))}</th></tr></thead><tbody>${r.items.map((x) => `<tr><td>${esc(whenFmt(x.t))}</td><td class="code">${esc(x.user)}</td><td>${esc(lab(x.action))}</td><td dir="auto">${esc(x.target)}</td><td class="code">${esc(x.ip)}</td></tr>`).join("")}</tbody></table>` : `<p class="empty">${esc(t("act_none"))}</p>`}</div>`;
}

route();
