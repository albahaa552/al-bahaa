import React, { useEffect, useMemo, useState } from 'react';
import { categories, initialServices } from './data/services.js';

const WHATSAPP_NUMBER = '966500022682';
const PRICE_NOTE = 'تختلف حسب نوع الخدمة ومتطلباتها، وتُوضَّح التكلفة قبل تنفيذ الطلب';

// مفاتيح قديمة كانت تحفظ قائمة الخدمات وبيانات الطلبات في متصفح الزائر؛ نحذفها مرة عند التحميل.
const LEGACY_STORAGE_KEYS = ['al-bahaa-services-v1', 'al-bahaa-orders-v1', 'al-bahaa-catalog-v7-migrated'];
try {
  LEGACY_STORAGE_KEYS.forEach((key) => localStorage.removeItem(key));
} catch {
  // التخزين المحلي غير متاح؛ لا شيء لحذفه.
}

const HOME_LINKS = [
  ['#services', 'خدماتنا'],
  ['#social-security-guide', 'دليل الضمان'],
  ['#how-it-works', 'كيف نعمل'],
  ['#/about', 'عن البهاء'],
];

const ROUTE_LINKS = [
  ['#home', 'الرئيسية'],
  ['#services', 'الخدمات'],
  ['#/about', 'عن البهاء'],
  ['#/contact', 'تواصل معنا'],
];

function setPageMeta(title, description) {
  document.title = `${title} | البهاء للخدمات الإلكترونية`;
  let meta = document.querySelector('meta[name="description"]');
  if (!meta) {
    meta = document.createElement('meta');
    meta.name = 'description';
    document.head.appendChild(meta);
  }
  meta.content = description;
}

// توحيد الحروف العربية للبحث: أ/إ/آ → ا، ة → ه، ى → ي، وحذف التشكيل والتطويل و«ال» التعريف.
function normalizeArabic(text) {
  return String(text || '')
    .replace(/[\u064B-\u065F\u0670\u0640]/g, '')
    .replace(/[أإآٱ]/g, 'ا')
    .replace(/ة/g, 'ه')
    .replace(/ى/g, 'ي')
    .toLowerCase()
    .split(/\s+/)
    .map((word) => (word.startsWith('ال') && word.length > 3 ? word.slice(2) : word))
    .join(' ')
    .trim();
}

function whatsappLink(serviceName) {
  const message = serviceName
    ? `مرحبًا، أود الاستفسار عن خدمة: ${serviceName}`
    : 'مرحبًا، أود الاستفسار عن الخدمات المتاحة.';
  return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;
}

function Brand({ compact = false }) {
  return (
    <a className={`brand${compact ? ' brand-compact' : ''}`} href="#home" aria-label="البهاء للخدمات الإلكترونية">
      <span className="brand-mark" aria-hidden="true">
        <span />
        <span />
        <span />
      </span>
      <span className="brand-copy">
        <strong>البهاء</strong>
        <small>AL BAHAA</small>
      </span>
    </a>
  );
}

function WhatsAppButton({ serviceName, children, className = '' }) {
  return (
    <a
      className={`button button-whatsapp ${className}`}
      href={whatsappLink(serviceName)}
      target="_blank"
      rel="noreferrer"
    >
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <path d="M20.5 11.8a8.4 8.4 0 0 1-12.4 7.4L3 20.5l1.3-5a8.4 8.4 0 1 1 16.2-3.7Z" />
        <path d="M8.2 7.8c.2-.4.4-.4.7-.4h.5c.2 0 .4.1.5.4l.8 1.8c.1.2.1.4 0 .5l-.6.7c-.2.2-.2.4-.1.6.5.9 1.2 1.6 2.1 2.1.2.1.4.1.6-.1l.7-.8c.2-.2.4-.2.6-.1l1.7.8c.3.1.4.3.4.5 0 .3-.2 1.2-.7 1.6-.5.5-1.2.7-1.9.6-1-.2-2.2-.7-3.7-2-1.2-1.1-2-2.4-2.3-3.4-.3-.9 0-1.8.4-2.4.1-.2.2-.3.3-.4Z" />
      </svg>
      {children}
    </a>
  );
}

function SiteHeader({ links, id }) {
  const [menuOpen, setMenuOpen] = useState(false);
  return (
    <header className={`site-header${menuOpen ? ' menu-open' : ''}`} id={id}>
      <div className="header-inner">
        <Brand />
        <nav id="main-nav" className="main-nav" aria-label="التنقل الرئيسي">
          {links.map(([href, label]) => (
            <a key={href} href={href} onClick={() => setMenuOpen(false)}>{label}</a>
          ))}
        </nav>
        <div className="header-actions">
          <WhatsAppButton className="header-cta">تواصل عبر واتساب</WhatsAppButton>
          <button
            type="button"
            className="menu-toggle"
            aria-controls="main-nav"
            aria-expanded={menuOpen}
            aria-label={menuOpen ? 'إغلاق القائمة' : 'فتح القائمة'}
            onClick={() => setMenuOpen((open) => !open)}
          >
            <span aria-hidden="true">{menuOpen ? '✕' : '☰'}</span>
          </button>
        </div>
      </div>
    </header>
  );
}

function ServiceCard({ service }) {
  return (
    <article className="service-card">
      <div className="service-card-top">
        <span className="service-icon" aria-hidden="true">{service.icon || '✦'}</span>
        {service.featured && <span className="popular-tag">الأكثر طلبًا</span>}
      </div>
      <span className="service-category">{service.category}</span>
      <h3><a href={`#/service/${encodeURIComponent(service.id)}`}>{service.name}</a></h3>
      <p>{service.description}</p>
      <div className="service-card-bottom">
        <a className="button button-outline button-small" href={`#/service/${encodeURIComponent(service.id)}`}>التفاصيل</a>
        <WhatsAppButton serviceName={service.name} className="button-small">اطلب الآن</WhatsAppButton>
      </div>
    </article>
  );
}

const HOME_TITLE = 'البهاء للخدمات الإلكترونية | AL BAHAA';
const HOME_DESCRIPTION = 'البهاء للخدمات الإلكترونية — خدمات التمويل والدعم الحكومي والتوظيف والخدمات المكتبية في مكان واحد.';

function PublicPage({ services }) {
  // إعادة عنوان ووصف الصفحة الرئيسية عند الرجوع إليها من صفحة داخلية.
  useEffect(() => {
    document.title = HOME_TITLE;
    document.querySelector('meta[name="description"]')?.setAttribute('content', HOME_DESCRIPTION);
  }, []);
  const [activeCategory, setActiveCategory] = useState('الكل');
  const [search, setSearch] = useState('');
  const visibleServices = useMemo(() => services.filter((service) => {
    const matchesCategory = activeCategory === 'الكل' || service.category === activeCategory;
    const matchesSearch = normalizeArabic(`${service.name} ${service.description} ${service.category}`).includes(normalizeArabic(search));
    return matchesCategory && matchesSearch;
  }), [services, activeCategory, search]);

  return (
    <>
      <SiteHeader links={HOME_LINKS} id="home" />

      <main>
        <section className="hero">
          <div className="hero-pattern" aria-hidden="true" />
          <div className="hero-inner">
            <div className="hero-content">
              <span className="hero-kicker"><span /> خدماتك صارت أقرب</span>
              <h1>كل خدماتك<br /><span>في مكان واحد.</span></h1>
              <p>من التمويل والخدمات الحكومية إلى فرص التوظيف والخدمات المكتبية — تصفّح الخدمات، ثم أرسل طلبك مباشرة عبر واتساب.</p>
              <div className="hero-actions">
                <a className="button button-gold" href="#services">اكتشف خدماتنا <span aria-hidden="true">←</span></a>
                <WhatsAppButton>اطلب خدمتك</WhatsAppButton>
              </div>
              <div className="hero-proof">
                <span className="proof-avatars" aria-hidden="true"><i>✓</i><i>✓</i><i>✓</i></span>
                <span>خدمات متنوعة، واهتمام بكل التفاصيل</span>
              </div>
            </div>
            <div className="hero-art" aria-label="خدمات إلكترونية في مكان واحد">
              <div className="art-glow" />
              <div className="art-orbit orbit-one" />
              <div className="art-orbit orbit-two" />
              <div className="art-center"><span className="art-logo-mark"><i /><i /><i /></span><strong>البهاء</strong><small>خدماتك، ببساطة</small></div>
              <div className="floating-card floating-card-top"><span>🏛️</span><div><strong>خدمات حكومية</strong><small>إنجاز أسهل</small></div></div>
              <div className="floating-card floating-card-right"><span>💼</span><div><strong>فرص وظيفية</strong><small>خطوتك القادمة</small></div></div>
              <div className="floating-card floating-card-bottom"><span>📄</span><div><strong>سير ذاتية</strong><small>بصمتك المهنية</small></div></div>
              <span className="art-sparkle sparkle-one">✦</span><span className="art-sparkle sparkle-two">✧</span>
            </div>
          </div>
          <div className="hero-wave" aria-hidden="true" />
        </section>

        <section className="benefits" aria-label="مميزات المنصة">
          <div className="benefit"><span className="benefit-icon">✦</span><div><strong>كل احتياجاتك</strong><small>خدمات متعددة في منصة واحدة</small></div></div>
          <div className="benefit"><span className="benefit-icon">◷</span><div><strong>خطوات واضحة</strong><small>اطّلع على تفاصيل الخدمة قبل الطلب</small></div></div>
          <div className="benefit"><span className="benefit-icon">♧</span><div><strong>تواصل مباشر</strong><small>اطلب خدمتك عبر واتساب</small></div></div>
        </section>

        <section className="services-section section-wrap" id="services">
          <div className="section-heading">
            <div><span className="eyebrow">اختر ما يناسبك</span><h2>خدماتنا <span>بين يديك</span></h2></div>
            <p>مجموعة من الخدمات المصممة لتسهّل عليك إنجاز أمورك اليومية.</p>
          </div>
          <div className="catalog-tools">
            <div className="category-tabs" role="tablist" aria-label="تصفية الخدمات حسب القسم">
              {categories.map((category) => (
                <button key={category} type="button" role="tab" aria-selected={activeCategory === category} className={activeCategory === category ? 'active' : ''} onClick={() => setActiveCategory(category)}>{category}</button>
              ))}
            </div>
            <label className="search-box">
              <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="10.8" cy="10.8" r="6.8" /><path d="m16 16 4.5 4.5" /></svg>
              <input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="ابحث عن خدمة..." aria-label="ابحث عن خدمة" />
            </label>
          </div>
          {visibleServices.length ? (
            <div className="services-grid">{visibleServices.map((service) => <ServiceCard key={service.id} service={service} />)}</div>
          ) : (
            <div className="no-results"><span>⌕</span><strong>ما لقينا خدمة بهذا الاسم</strong><p>جرّب كلمة ثانية أو اختر قسمًا مختلفًا.</p></div>
          )}
        </section>

        <section className="guide-section" id="social-security-guide">
          <div className="section-wrap">
            <div className="section-heading guide-heading">
              <div><span className="eyebrow">إرشادات تساعدك قبل التقديم</span><h2>دليل الضمان الاجتماعي <span>المطور</span></h2></div>
              <p>خطوات مرتبة لتجهيز بياناتك ومتابعة الطلب، مع بقاء قرار الأهلية للوزارة.</p>
            </div>
            <div className="guide-layout">
              <div className="guide-content">
                <h3>قبل ما تبدئين</h3>
                <p className="guide-intro">الدقة في بيانات الأسرة والدخل والسكن تساعد على اكتمال الطلب. جهّزي التالي:</p>
                <ol className="guide-steps">
                  <li><span className="guide-step-number">١</span><div><strong>تحققي من بياناتك</strong><small>الهوية، تاريخ الميلاد، ورقم جوال تستلمين عليه رسائل الوزارة.</small></div></li>
                  <li><span className="guide-step-number">٢</span><div><strong>أضيفي أفراد الأسرة</strong><small>أدخلي أفراد الأسرة المقيمين في المسكن نفسه، وراجعي بيانات الدخل.</small></div></li>
                  <li><span className="guide-step-number">٣</span><div><strong>جهّزي إثبات السكن</strong><small>مثل عقد إيجار إلكتروني موثق، أو صك ملكية، أو مشهد سكن حكومي معتمد.</small></div></li>
                  <li><span className="guide-step-number">٤</span><div><strong>راجعي الحساب البنكي</strong><small>تأكدي من صحة الآيبان وارتباطه بهويتك قبل إرسال الطلب.</small></div></li>
                  <li><span className="guide-step-number">٥</span><div><strong>أرسلي الطلب وتابعيه</strong><small>بعد التقديم، تابعي حالة الطلب والرسائل من قسم «طلباتي» في المنصة الرسمية.</small></div></li>
                </ol>
                <div className="guide-actions">
                  <a className="button button-gold" href="https://sbis.hrsd.gov.sa" target="_blank" rel="noreferrer">منصة الدعم الرسمية ↗</a>
                  <WhatsAppButton serviceName="الضمان الاجتماعي المطور">اطلبي مساعدة إرشادية</WhatsAppButton>
                </div>
              </div>
            </div>
            <div className="guide-faq">
              <h3>أسئلة تتكرر</h3>
              <div className="faq-grid">
                <details><summary>هل التقديم يعني أن الطلب مقبول؟</summary><p>لا. الوزارة تراجع البيانات وشروط الاستحقاق وتصدر قرار الأهلية لكل حالة.</p></details>
                <details><summary>متى تظهر نتيجة الأهلية؟</summary><p>تعلن الوزارة النتائج شهريًا عبر المنصة الرسمية؛ تابعي «طلباتي» والرسائل النصية لأي تحديث.</p></details>
                <details><summary>إذا ظهرت النتيجة «غير مؤهل»، ماذا أفعل؟</summary><p>راجعي سبب النتيجة، وقدّمي اعتراضًا من البوابة خلال المدة النظامية مع إرفاق المستندات المؤيدة.</p></details>
              </div>
            </div>
            <p className="guide-disclaimer">هذه إرشادات عامة لمساعدة العميل، وليست جهة حكومية أو ضمانًا للقبول. الشروط والقرار النهائي من وزارة الموارد البشرية والتنمية الاجتماعية. <a href="https://www.hrsd.gov.sa/ministry-services/services/نظام-الضمان-الاجتماعي-المطور" target="_blank" rel="noreferrer">راجعي المصدر الرسمي</a>.</p>
          </div>
        </section>
        <section className="how-section" id="how-it-works">
          <div className="section-wrap">
            <div className="section-heading centered-heading">
              <div><span className="eyebrow">بكل سهولة</span><h2>كيف <span>نبدأ؟</span></h2></div>
              <p>ثلاث خطوات بسيطة توصلك للخدمة اللي تحتاجها.</p>
            </div>
            <div className="steps-grid">
              <div className="step-card"><span className="step-number">01</span><span className="step-icon">⌕</span><h3>اختَر الخدمة</h3><p>تصفّح الخدمات واختر اللي يناسب احتياجك.</p></div>
              <div className="step-connector" aria-hidden="true">←</div>
              <div className="step-card"><span className="step-number">02</span><span className="step-icon">◉</span><h3>اطّلع على التفاصيل</h3><p>راجع وصف الخدمة قبل إرسال طلبك.</p></div>
              <div className="step-connector" aria-hidden="true">←</div>
              <div className="step-card"><span className="step-number">03</span><span className="step-icon">↗</span><h3>تواصل عبر واتساب</h3><p>أرسل طلبك ونسّق التفاصيل مع فريق خدمة العملاء.</p></div>
            </div>
          </div>
        </section>

        <section className="trust-strip section-wrap" aria-label="معلومات عن البهاء">
          <div><span aria-hidden="true">⌂</span><strong>مقرنا</strong><small>جدة</small></div>
          <div><span aria-hidden="true">✆</span><strong>التواصل</strong><small>عبر واتساب البهاء</small></div>
          <div><span aria-hidden="true">◈</span><strong>الأسعار</strong><small>تختلف حسب نوع الخدمة ومتطلباتها، وتُوضَّح التكلفة قبل تنفيذ الطلب</small></div>
          <div><span aria-hidden="true">✓</span><strong>وضوح قبل البدء</strong><small>نوضح متطلبات كل خدمة وخطوات تنفيذها قبل البدء</small></div>
        </section>

        <section className="contact-banner section-wrap" id="about">
          <div className="contact-decoration" aria-hidden="true">✦</div>
          <div><span className="eyebrow">نحن هنا لمساعدتك</span><h2>خدمتك تبدأ <span>بخطوة</span></h2><p>عندك استفسار أو جاهز تطلب؟ فريق خدمة العملاء بانتظارك على واتساب.</p></div>
          <WhatsAppButton>ابدأ محادثة واتساب <span aria-hidden="true">↗</span></WhatsAppButton>
        </section>
      </main>

      <footer className="site-footer">
        <div className="footer-main">
          <div className="footer-brand">
            <Brand />
            <p>خدمات إلكترونية ومكتبية تساعدك على إنجاز احتياجاتك بكل سهولة.</p>
            <nav className="footer-socials" aria-label="روابط التواصل الاجتماعي">
              <a href="https://snapchat.com/t/nW88RMW6" target="_blank" rel="noreferrer">سناب شات</a>
              <a href="https://www.tiktok.com/@albha048" target="_blank" rel="noreferrer">تيك توك</a>
            </nav>
          </div>
        </div>
        <p className="footer-disclaimer">البهاء مكتب خدمات مساندة، وليس جهة حكومية أو جهة تمويل. القبول والقرار النهائي للجهة المختصة.</p>
        <div className="footer-bottom">
          <span>© البهاء. جميع الحقوق محفوظة.</span>
          <nav className="footer-legal" aria-label="روابط مهمة">
            <a href="#/faq">الأسئلة الشائعة</a>
            <a href="#/contact">تواصل معنا</a>
            <a href="#/terms">الشروط والأحكام</a>
            <a className="footer-privacy" href="#/privacy">سياسة الخصوصية</a>
          </nav>
        </div>
      </footer>
    </>
  );
}

function RouteHeader({ title, eyebrow }) {
  return (
    <>
      <SiteHeader links={ROUTE_LINKS} />
      <section className="route-heading">
        <div className="section-wrap">
          {eyebrow && <span className="eyebrow">{eyebrow}</span>}
          <h1>{title}</h1>
        </div>
      </section>
    </>
  );
}

function ServiceDetailPage({ services }) {
  const id = decodeURIComponent(window.location.hash.split('/')[2] || '');
  const service = services.find((item) => item.id === id);

  useEffect(() => {
    setPageMeta(
      service ? service.name : 'الخدمة غير موجودة',
      service ? service.description : 'تعرف على تفاصيل خدمات البهاء للخدمات الإلكترونية.',
    );
  }, [service]);

  const [order, setOrder] = useState({ name: '', phone: '', details: '' });
  const [opened, setOpened] = useState(false);

  if (!service) {
    return (
      <main>
        <RouteHeader title="الخدمة غير موجودة" eyebrow="خدماتنا" />
        <div className="section-wrap route-empty"><p>تعذر العثور على هذه الخدمة.</p><a className="button button-gold" href="#services">عرض الخدمات</a></div>
      </main>
    );
  }

  const whatsappMessage = [
    `مرحبًا، أود طلب خدمة: ${service.name}`,
    `الاسم: ${order.name.trim()}`,
    `رقم الجوال: ${order.phone.trim()}`,
    order.details.trim() ? `تفاصيل الطلب: ${order.details.trim()}` : '',
  ].filter(Boolean).join('\n');
  const orderLink = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(whatsappMessage)}`;

  // لا يوجد خادم يستقبل الطلبات على GitHub Pages، لذلك يُرسل الطلب عبر واتساب مباشرة.
  function submitOrder(event) {
    event.preventDefault();
    if (!order.name.trim() || !order.phone.trim()) return;
    window.open(orderLink, '_blank', 'noopener');
    setOpened(true);
  }

  return (
    <main>
      <RouteHeader title={service.name} eyebrow={service.category} />
      <section className="section-wrap service-detail">
        <article className="service-detail-main">
          <div className="service-detail-icon" aria-hidden="true">{service.icon || '✦'}</div>
          <p className="service-detail-lead">{service.description}</p>
          <div className="service-detail-grid">
            <div><span>السعر</span><strong>{service.price || PRICE_NOTE}</strong></div>
            <div><span>مدة التنفيذ المتوقعة</span><strong>{service.duration || 'يحدد حسب نوع الطلب'}</strong></div>
          </div>
          <h2>المستندات والمتطلبات</h2>
          <ul className="requirements-list">
            {(service.requirements || ['الهوية أو الإقامة سارية', 'بيانات الطلب ومستنداته حسب نوع الخدمة', 'تأكيد المتطلبات النهائية قبل البدء']).map((item) => <li key={item}>✓ {item}</li>)}
          </ul>
          <h2>مراحل الخدمة</h2>
          <ol className="service-steps">
            <li><strong>استفسار وتحديد الاحتياج</strong><span>نراجع الخدمة والبيانات المتاحة.</span></li>
            <li><strong>تأكيد المتطلبات والسعر</strong><span>تُوضح التكلفة والمدة قبل البدء.</span></li>
            <li><strong>تنفيذ المتابعة</strong><span>يتم التواصل لإتمام البيانات أو رفع المستندات.</span></li>
          </ol>
        </article>
        <aside className="order-panel" id="request-service">
          <h2>اطلب هذه الخدمة</h2>
          {opened ? (
            <div className="order-success">
              <strong>بقيت خطوة واحدة</strong>
              <p>فتحنا لك محادثة واتساب فيها تفاصيل طلبك. اضغط «إرسال» داخل واتساب ليصلنا الطلب، وأرفق المستندات في المحادثة نفسها.</p>
              <a className="button button-whatsapp" target="_blank" rel="noreferrer" href={orderLink}>لم تُفتح المحادثة؟ افتح واتساب</a>
              <button className="button button-quiet" type="button" onClick={() => setOpened(false)}>تعديل بيانات الطلب</button>
            </div>
          ) : (
            <form className="order-form" onSubmit={submitOrder}>
              <label>اسم العميل<input name="name" required value={order.name} onChange={(event) => setOrder((current) => ({ ...current, name: event.target.value }))} /></label>
              <label>رقم الجوال<input name="phone" inputMode="tel" required value={order.phone} onChange={(event) => setOrder((current) => ({ ...current, phone: event.target.value }))} /></label>
              <label>تفاصيل الطلب<textarea name="details" rows="4" value={order.details} onChange={(event) => setOrder((current) => ({ ...current, details: event.target.value }))} /></label>
              <p className="order-note">المستندات تُرسل داخل محادثة واتساب بعد فتحها.</p>
              <button className="button button-whatsapp" type="submit">إرسال الطلب عبر واتساب</button>
            </form>
          )}
        </aside>
      </section>
    </main>
  );
}

function StaticPage({ page }) {
  const copy = {
    about: ['من نحن', 'البهاء للخدمات الإلكترونية', 'البهاء منصة من جدة تقدّم خدمات إلكترونية ومساندة رقمية في الخدمات الحكومية والتمويل والتوظيف والخدمات المكتبية.\nنوضح للعميل متطلبات كل خدمة وخطوات تنفيذها قبل البدء.\nالأسعار تختلف حسب نوع الخدمة ومتطلباتها، وتُوضَّح التكلفة قبل تنفيذ الطلب.\nالتواصل وتنسيق الطلبات عبر واتساب البهاء.'],
    faq: ['الأسئلة الشائعة', 'أسئلة تساعدك قبل الطلب', 'هل تقدمون خدمات حكومية؟ نساعد في تجهيز وتنفيذ الإجراءات، والخطوات الرسمية تتم عبر المنصات والجهات المختصة.\nهل الموافقة على التمويل مضمونة؟ لا؛ قرار الأهلية والتصنيف والتكلفة النهائي للجهة المرخصة.\nكيف أتابع طلبي؟ يتواصل معك فريقنا عبر رقم الجوال المسجل.'],
    contact: ['تواصل معنا', 'فريق البهاء بانتظارك', 'للاستفسار أو إرسال طلب جديد، تواصل معنا عبر واتساب واتضح لنا نوع الخدمة والمدينة والبيانات الأساسية.'],
    privacy: ['سياسة الخصوصية', 'حماية بياناتك مهمة لدينا', 'نستخدم بيانات الطلب لتنفيذ أو الاستجابة لطلبك فقط، ولا نبيع بيانات العملاء. يمكنك طلب تصحيح أو حذف بياناتك عبر واتساب.'],
    terms: ['الشروط والأحكام', 'باستخدام الموقع وتقديم الطلب', 'نقدم إرشادًا وخدمات مساندة ولا ننوب عن الجهات الحكومية أو جهات التمويل. تبقى الموافقة والقرار النهائي للجهة المختصة.'],
  };
  const [title, eyebrow, body] = copy[page] || copy.about;
  useEffect(() => setPageMeta(title, body.replace(/\n/g, ' ').slice(0, 160)), [title, body]);
  return (
    <main>
      <RouteHeader title={title} eyebrow={eyebrow} />
      <section className="section-wrap static-page">
        {body.split('\n').map((paragraph) => <p key={paragraph}>{paragraph}</p>)}
        <WhatsAppButton>تواصل معنا عبر واتساب</WhatsAppButton>
      </section>
    </main>
  );
}

function NotFoundPage() {
  useEffect(() => setPageMeta('الصفحة غير موجودة', 'الصفحة المطلوبة غير موجودة في موقع البهاء للخدمات الإلكترونية.'), []);
  return (
    <main>
      <RouteHeader title="الصفحة غير موجودة" eyebrow="خطأ 404" />
      <div className="section-wrap route-empty">
        <p>الرابط الذي فتحته غير صحيح أو لم يعد متاحًا.</p>
        <a className="button button-gold" href="#home">العودة إلى الرئيسية</a>
      </div>
    </main>
  );
}

export default function App() {
  const services = initialServices;
  const [routeHash, setRouteHash] = useState(window.location.hash);

  useEffect(() => {
    const handleHashChange = () => setRouteHash(window.location.hash);
    window.addEventListener('hashchange', handleHashChange);
    return () => window.removeEventListener('hashchange', handleHashChange);
  }, []);

  // الصفحات المستقلة (#/...) تبدأ من أعلى، وروابط الأقسام (#services ...) تنتقل إلى القسم بعد عرضه.
  useEffect(() => {
    if (routeHash.startsWith('#/')) {
      window.scrollTo(0, 0);
    } else if (routeHash.length > 1) {
      document.getElementById(routeHash.slice(1))?.scrollIntoView();
    }
  }, [routeHash]);

  if (routeHash.startsWith('#/service/')) {
    return <ServiceDetailPage services={services} />;
  }
  if (routeHash === '#/about') return <StaticPage page="about" />;
  if (routeHash === '#/faq') return <StaticPage page="faq" />;
  if (routeHash === '#/contact') return <StaticPage page="contact" />;
  if (routeHash === '#/privacy') return <StaticPage page="privacy" />;
  if (routeHash === '#/terms') return <StaticPage page="terms" />;
  if (routeHash.startsWith('#/')) return <NotFoundPage />;

  return <PublicPage services={services} />;
}
