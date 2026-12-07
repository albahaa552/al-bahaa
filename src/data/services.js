export const initialServices = [
  { id: 'najiz-agencies', name: 'ناجز', category: 'الخدمات الحكومية', description: 'مساعدة في إعداد إجراءات الوكالات عبر منصة ناجز وتجهيز البيانات المطلوبة، وتُنجز المعاملة من الحساب الرسمي للعميل.', icon: '⚖️', featured: true, catalogVersion: 5, price: 'يحدد حسب الطلب', duration: 'من 30 دقيقة إلى يوم عمل', requirements: ['الهوية الوطنية للموكل والوكيل', 'بيانات الوكالة والغرض منها', 'تفعيل الحساب الوطني حسب الحالة'] },
  { id: 'financing-retirees', name: 'تمويل المتقاعدين', category: 'التمويل', description: 'استفسار ومساندة في التقديم لجهات تمويل مرخصة، وفق شروط الأهلية والدخل والالتزامات لدى جهة التمويل؛ القرار النهائي والتسعير لها.', icon: '💳', featured: true, catalogVersion: 5, price: 'يحدد بعد مراجعة العرض', duration: 'يختلف بحسب جهة التمويل', requirements: ['هوية سارية', 'تعريف أو إثبات التقاعد', 'كشف حساب وآخر قسط حسب الطلب'] },
  { id: 'financing-government', name: 'تمويل موظفي القطاع الحكومي', category: 'التمويل', description: 'استفسار عن عروض الجهات المرخصة لموظفي القطاع الحكومي وإرشادك لإرفاق المستندات المطلوبة؛ الأهلية والمنتج والتعاقد لدى جهة التمويل.', icon: '🏛️', featured: false, catalogVersion: 5 },
  { id: 'financing-private', name: 'تمويل موظفي القطاع الخاص', category: 'التمويل', description: 'استفسار عن خيارات جهات تمويل مرخصة لموظفي القطاع الخاص وفق الدخل والاستقطاع والتقييم الائتماني لدى جهة التمويل.', icon: '💼', featured: false, catalogVersion: 5 },
  { id: 'financing-shopping', name: 'تمويل الأجهزة والتقنيات والتسوق', category: 'التمويل', description: 'مساعدة على معرفة خيارات الشراء بالتقسيط لدى جهات مرخصة للأجهزة والتقنيات والتسوق، مع توضيح المبلغ والمدة والرسوم قبل التعاقد.', icon: '🛍️', featured: false, catalogVersion: 5 },
  { id: 'sadad', name: 'خدمة سداد', category: 'السداد', description: 'تواصل معنا لمعرفة تفاصيل الخدمة والمتطلبات المتاحة.', icon: '🧾', featured: true, catalogVersion: 2 },
  { id: 'traffic-financing', name: 'تمويل المخالفات المرورية', category: 'التمويل', description: 'تنسيق الاستفسار عن سداد المخالفات المرورية عبر جهات تمويل مرخصة، إن وُجد برنامج مناسب؛ تخضع الأهلية والتكلفة للجهة ولا نضمن الموافقة.', icon: '🚘', featured: false, catalogVersion: 5 },
  { id: 'rental-contract-electricity', name: 'عقد إيجار مع فاتورة الكهرباء', category: 'العقود', description: 'المساعدة في تجهيز متطلبات وإجراءات عقد الإيجار. أكّد السعر والمتطلبات قبل الطلب.', icon: '🏠', featured: true, catalogVersion: 2 },
  { id: 'rental-independent', name: 'عقد إيجار للأفراد المستقلين', category: 'العقود', description: 'مساعدة في تجهيز عقد إيجار إلكتروني موثق وإثبات السكن للمستقلين المتقدمين للضمان أو حساب المواطن، وفق متطلبات الجهة. العقد لا يضمن الاستحقاق.', icon: '🔑', featured: true, catalogVersion: 4 },
  { id: 'absher', name: 'خدمات أبشر', category: 'الخدمات الحكومية', description: 'مساعدة في إنجاز الخدمات الإلكترونية الحكومية بكل سهولة.', icon: '🏛️', featured: true },
  { id: 'social', name: 'الضمان الاجتماعي المطور', category: 'الخدمات الحكومية', description: 'مساعدة في التسجيل وتحديث البيانات ومتابعة الطلب.', icon: '🤝', featured: true },
  { id: 'social-reinstatement', name: 'مراجعة إيقاف الضمان الاجتماعي', category: 'الخدمات الحكومية', description: 'مساعدة في مراجعة سبب الإيقاف وتجهيز اعتراض أو شكوى عبر القنوات الرسمية. قرار إعادة الصرف للوزارة.', icon: '📨', featured: true, catalogVersion: 4 },
  { id: 'citizen', name: 'حساب المواطن', category: 'الخدمات الحكومية', description: 'تسجيل أو تحديث بيانات الحساب ومتابعة الأهلية.', icon: '📋', featured: false },
  { id: 'sakani', name: 'خدمات سكني', category: 'الخدمات الحكومية', description: 'مساندة في خدمات سكني وتقديم الطلبات الإلكترونية.', icon: '🏠', featured: false },
  { id: 'jobs', name: 'التقديم على الوظائف', category: 'التوظيف وتمهير', description: 'ترتيب بياناتك ومساعدتك في التقديم على الفرص المناسبة.', icon: '💼', featured: true },
  { id: 'tamheer', name: 'التسجيل في تمهير', category: 'التوظيف وتمهير', description: 'مساعدة في التسجيل ومتابعة إجراءات برنامج تمهير.', icon: '🎯', featured: false },
  { id: 'resume', name: 'سيرة ذاتية احترافية', category: 'السير الذاتية', description: 'إعداد سيرة ذاتية منظمة تبرز خبراتك ومهاراتك.', icon: '📄', featured: true },
  { id: 'letter', name: 'كتابة خطاب رسمي', category: 'الخدمات المكتبية', description: 'صياغة خطاب رسمي واضح ومناسب لاحتياجك.', icon: '✉️', featured: false },
  { id: 'petition', name: 'كتابة معروض', category: 'الخدمات المكتبية', description: 'إعداد معروض بصياغة مرتبة وفق الغرض المطلوب.', icon: '🖋️', featured: false },
  { id: 'office', name: 'خدمات مكتبية وإدارية', category: 'الخدمات المكتبية', description: 'تنسيق الملفات وإدخال البيانات ومهام مكتبية متنوعة.', icon: '🗂️', featured: false },
];

export const categories = [
  'الكل', 'التمويل', 'السداد', 'العقود', 'الخدمات الحكومية',
  'التوظيف وتمهير', 'السير الذاتية', 'الخدمات المكتبية',
];


