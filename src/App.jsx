import React, { useEffect, useMemo, useState } from 'react';
import { categories, initialServices } from './data/services.js';
import { supabase } from './lib/supabase.js';

const STORAGE_KEY = 'al-bahaa-services-v1';
const MIGRATION_KEY = 'al-bahaa-catalog-v7-migrated';
const ARTICLES_KEY = 'al-bahaa-articles-v1';
const TESTIMONIALS_KEY = 'al-bahaa-testimonials-v1';
const WHATSAPP_NUMBER = '966500022682';
const PRICE_NOTE = 'تختلف حسب نوع الخدمة ومتطلباتها، وتُوضَّح التكلفة قبل تنفيذ الطلب';

const MIN_PASSWORD_LENGTH = 12;

// رابط استعادة كلمة المرور يعود إلى الموقع ببياناته بعد علامة #، فنقرؤها قبل أن يمسحها عميل Supabase.
const AUTH_LINK = (() => {
  const params = new URLSearchParams(window.location.hash.slice(1));
  return {
    recovery: params.get('type') === 'recovery' && params.has('access_token'),
    failed: params.has('error_code') || params.has('error'),
  };
})();

function readLocalArray(key, fallback = []) {
  try {
    const value = JSON.parse(localStorage.getItem(key));
    return Array.isArray(value) ? value : fallback;
  } catch {
    return fallback;
  }
}

const HOME_LINKS = [
  ['#services', 'خدماتنا'],
  ['#social-security-guide', 'دليل الضمان'],
  ['#how-it-works', 'كيف نعمل'],
  ['#/blog', 'المدونة'],
  ['#/about', 'عن البهاء'],
];

const ROUTE_LINKS = [
  ['#home', 'الرئيسية'],
  ['#services', 'الخدمات'],
  ['#/blog', 'المدونة'],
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

function readServices() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (!saved) return initialServices;

    const savedServices = JSON.parse(saved);
    if (!Array.isArray(savedServices)) return initialServices;

    if (!localStorage.getItem(MIGRATION_KEY)) {
      localStorage.setItem(MIGRATION_KEY, 'true');
      const updates = new Map(initialServices.map((service) => [service.id, service]));
      const migrated = savedServices.filter((saved) => !['rental-contract-electricity', 'financing-shopping', 'traffic-financing'].includes(saved.id)).map((saved) => updates.has(saved.id)
        ? { ...saved, ...updates.get(saved.id) }
        : saved);
      localStorage.setItem(STORAGE_KEY, JSON.stringify(migrated));
      return migrated;
    }

    return savedServices;
  } catch (error) {
    console.error('تعذر قراءة قائمة الخدمات المحفوظة:', error);
    return initialServices;
  }
}

function whatsappLink(serviceName) {
  const message = serviceName
    ? `مرحبًا، أود الاستفسار عن خدمة: ${serviceName}`
    : 'مرحبًا، أود الاستفسار عن الخدمات المتاحة.';
  return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;
}

// تحويل رقم العميل إلى الصيغة الدولية التي يتطلبها واتساب، مثل 05xxxxxxxx ← 9665xxxxxxxx.
function whatsappNumber(contact) {
  const digits = String(contact || '')
    .replace(/[٠-٩]/g, (digit) => digit.charCodeAt(0) - 0x0660)
    .replace(/[۰-۹]/g, (digit) => digit.charCodeAt(0) - 0x06F0)
    .replace(/\D/g, '')
    .replace(/^00/, '');
  return digits.replace(/^(?:966)?0?(5\d{8})$/, '966$1');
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

function ServiceForm({ service, onSave, onCancel }) {
  const [form, setForm] = useState(service || {
    name: '',
    category: 'الخدمات الحكومية',
    description: '',
    price: 'يحدد حسب الطلب',
    duration: 'يحدد حسب نوع الطلب',
    requirements: ['الهوية أو الإقامة سارية'],
    icon: '✦',
    featured: false,
  });

  function update(field, value) {
    setForm((current) => ({ ...current, [field]: value }));
  }

  function submit(event) {
    event.preventDefault();
    if (!form.name.trim() || !form.description.trim()) return;
    onSave({ ...form, name: form.name.trim(), description: form.description.trim() });
  }

  return (
    <form className="admin-form" onSubmit={submit}>
      <label>اسم الخدمة<input required value={form.name} onChange={(event) => update('name', event.target.value)} /></label>
      <label>القسم
        <select value={form.category} onChange={(event) => update('category', event.target.value)}>
          {categories.filter((category) => category !== 'الكل').map((category) => <option key={category}>{category}</option>)}
        </select>
      </label>
      <label>الوصف<textarea required rows="3" value={form.description} onChange={(event) => update('description', event.target.value)} /></label>
      <label>السعر<input value={form.price || ''} onChange={(event) => update('price', event.target.value)} /></label>
      <label>مدة التنفيذ المتوقعة<input value={form.duration || ''} onChange={(event) => update('duration', event.target.value)} /></label>
      <label>المتطلبات والمستندات<textarea rows="3" value={(form.requirements || []).join('\n')} onChange={(event) => update('requirements', event.target.value.split('\n').filter(Boolean))} /></label>
      <label>رمز الخدمة<input maxLength="4" value={form.icon || ''} onChange={(event) => update('icon', event.target.value)} /></label>
      <label className="checkbox-label"><input type="checkbox" checked={Boolean(form.featured)} onChange={(event) => update('featured', event.target.checked)} /> عرض كخدمة الأكثر طلبًا</label>
      <div className="form-actions">
        <button className="button button-primary" type="submit">حفظ الخدمة</button>
        <button className="button button-quiet" type="button" onClick={onCancel}>إلغاء</button>
      </div>
    </form>
  );
}

function OwnerLogin({ onBack, onAuthenticated, linkFailed }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState(linkFailed ? 'رابط الاستعادة غير صالح أو انتهت صلاحيته. اطلب رابطًا جديدًا.' : '');
  const [notice, setNotice] = useState('');
  const [forgot, setForgot] = useState(Boolean(linkFailed));
  const [loading, setLoading] = useState(false);

  function toggleForgot() {
    setForgot((current) => !current);
    setError('');
    setNotice('');
  }

  async function requestReset(event) {
    event.preventDefault();
    setError('');
    setNotice('');
    setLoading(true);
    const { error: resetError } = await supabase.auth.resetPasswordForEmail(email.trim(), {
      redirectTo: `${window.location.origin}${import.meta.env.BASE_URL}`,
    });
    setLoading(false);
    if (resetError) {
      setError(resetError.status === 429
        ? 'طلبات كثيرة خلال وقت قصير. انتظر قليلًا ثم حاول مرة أخرى.'
        : 'تعذر إرسال رابط الاستعادة الآن. حاول مرة أخرى لاحقًا.');
      return;
    }
    setNotice('إذا كان البريد مسجلًا فسيصلك رابط لتعيين كلمة مرور جديدة. تحقق أيضًا من البريد غير المرغوب.');
  }

  async function login(event) {
    event.preventDefault();
    setError('');
    setLoading(true);
    const { data, error: loginError } = await supabase.auth.signInWithPassword({
      email: email.trim(),
      password,
    });
    setLoading(false);
    if (loginError) {
      setError('تعذر تسجيل الدخول. تأكد من بيانات الحساب.');
      return;
    }
    await onAuthenticated(data.session);
  }

  return (
    <main className="admin-page">
      <header className="admin-topbar">
        <Brand compact />
        <button className="button button-outline" type="button" onClick={onBack}>العودة إلى الموقع <span aria-hidden="true">←</span></button>
      </header>
      <section className="orders-empty" style={{ maxWidth: 520, margin: '60px auto' }}>
        <h2>{forgot ? 'استعادة كلمة المرور' : 'تسجيل دخول مالكة المنصة'}</h2>
        <p>{forgot ? 'أدخل بريد حساب المالك لنرسل إليه رابط تعيين كلمة مرور جديدة.' : 'الدخول إلى لوحة الإدارة متاح لحساب المالك المصرح به فقط.'}</p>
        <form className="admin-form" onSubmit={forgot ? requestReset : login} style={{ width: '100%', gridTemplateColumns: '1fr' }}>
          <label>البريد الإلكتروني
            <input type="email" autoComplete="email" required value={email} onChange={(event) => setEmail(event.target.value)} />
          </label>
          {!forgot && (
            <label>كلمة المرور
              <input type="password" autoComplete="current-password" required value={password} onChange={(event) => setPassword(event.target.value)} />
            </label>
          )}
          {error && <p role="alert" style={{ color: '#c36c6c', margin: 0 }}>{error}</p>}
          {notice && <p role="status" style={{ margin: 0 }}>{notice}</p>}
          <div className="form-actions">
            {forgot
              ? <button className="button button-primary" type="submit" disabled={loading}>{loading ? 'جارٍ الإرسال...' : 'إرسال رابط الاستعادة'}</button>
              : <button className="button button-primary" type="submit" disabled={loading}>{loading ? 'جارٍ التحقق...' : 'تسجيل الدخول'}</button>}
            <button className="button button-quiet" type="button" onClick={toggleForgot}>{forgot ? 'العودة لتسجيل الدخول' : 'نسيت كلمة المرور؟'}</button>
          </div>
        </form>
      </section>
    </main>
  );
}

function ResetPassword({ onDone, onCancel, onExpired }) {
  const [password, setPassword] = useState('');
  const [confirmation, setConfirmation] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  async function savePassword(event) {
    event.preventDefault();
    setError('');
    if (password.length < MIN_PASSWORD_LENGTH) {
      setError(`كلمة المرور يجب ألا تقل عن ${MIN_PASSWORD_LENGTH} حرفًا.`);
      return;
    }
    if (password !== confirmation) {
      setError('كلمتا المرور غير متطابقتين.');
      return;
    }
    setLoading(true);
    const { data } = await supabase.auth.getSession();
    if (!data.session) {
      onExpired();
      return;
    }
    const { error: updateError } = await supabase.auth.updateUser({ password });
    if (updateError) {
      setLoading(false);
      const messages = {
        same_password: 'اختر كلمة مرور مختلفة عن السابقة.',
        weak_password: 'كلمة المرور ضعيفة. استخدم كلمة أطول تجمع حروفًا وأرقامًا ورموزًا.',
      };
      setError(messages[updateError.code] || 'تعذر حفظ كلمة المرور. اطلب رابطًا جديدًا وحاول مرة أخرى.');
      return;
    }
    // إنهاء أي جلسات أخرى مفتوحة بكلمة المرور القديمة.
    await supabase.auth.signOut({ scope: 'others' });
    onDone();
  }

  return (
    <main className="admin-page">
      <header className="admin-topbar">
        <Brand compact />
        <button className="button button-outline" type="button" onClick={onCancel}>إلغاء والعودة إلى الموقع <span aria-hidden="true">←</span></button>
      </header>
      <section className="orders-empty" style={{ maxWidth: 520, margin: '60px auto' }}>
        <h2>تعيين كلمة مرور جديدة</h2>
        <p>اختر كلمة مرور قوية لا تستخدمها في موقع آخر، من {MIN_PASSWORD_LENGTH} حرفًا على الأقل.</p>
        <form className="admin-form" onSubmit={savePassword} style={{ width: '100%', gridTemplateColumns: '1fr' }}>
          <label>كلمة المرور الجديدة
            <input type="password" autoComplete="new-password" required value={password} onChange={(event) => setPassword(event.target.value)} />
          </label>
          <label>تأكيد كلمة المرور
            <input type="password" autoComplete="new-password" required value={confirmation} onChange={(event) => setConfirmation(event.target.value)} />
          </label>
          {error && <p role="alert" style={{ color: '#c36c6c', margin: 0 }}>{error}</p>}
          <div className="form-actions">
            <button className="button button-primary" type="submit" disabled={loading}>{loading ? 'جارٍ الحفظ...' : 'حفظ كلمة المرور'}</button>
          </div>
        </form>
      </section>
    </main>
  );
}

function AdminPage({ services, setServices, onBack, onSignOut }) {
  const [tab, setTab] = useState('services');
  const [editing, setEditing] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [orders, setOrders] = useState([]);
  const [ordersLoading, setOrdersLoading] = useState(true);
  const [ordersError, setOrdersError] = useState('');
  const [articles, setArticles] = useState(() => readLocalArray(ARTICLES_KEY));
  const [testimonials, setTestimonials] = useState(() => readLocalArray(TESTIMONIALS_KEY));
  const [articleForm, setArticleForm] = useState({ title: '', summary: '', content: '', category: 'خدمات إلكترونية', image: '', keywords: '', date: '' });
  const [testimonialForm, setTestimonialForm] = useState({ name: '', message: '' });

  useEffect(() => {
    let active = true;
    supabase
      .from('requests')
      .select('id, name, contact, category, details, status, created_at, attachment_path')
      .order('created_at', { ascending: false })
      .then(({ data, error }) => {
        if (!active) return;
        if (error) setOrdersError('تعذر تحميل الطلبات. حدّث الصفحة وحاول مرة أخرى.');
        else setOrders(data || []);
        setOrdersLoading(false);
      });
    return () => { active = false; };
  }, []);

  async function updateOrderStatus(orderId, status) {
    const { error } = await supabase.from('requests').update({ status }).eq('id', orderId);
    if (error) {
      window.alert('تعذر تحديث حالة الطلب. حاول مرة أخرى.');
      return;
    }
    setOrders((current) => current.map((order) => order.id === orderId ? { ...order, status } : order));
  }

  async function openOrderAttachment(path) {
    const { data, error } = await supabase.storage.from('request-attachments').createSignedUrl(path, 60);
    if (error) {
      window.alert('تعذر فتح المرفق.');
      return;
    }
    window.open(data.signedUrl, '_blank', 'noopener,noreferrer');
  }

  function saveService(service) {
    if (editing) {
      setServices((current) => current.map((item) => item.id === editing.id ? { ...service, id: editing.id } : item));
    } else {
      setServices((current) => [...current, { ...service, id: `service-${Date.now()}` }]);
    }
    setEditing(null);
    setShowForm(false);
  }

  function deleteService(id) {
    if (window.confirm('هل تريد حذف هذه الخدمة من القائمة؟')) {
      setServices((current) => current.filter((service) => service.id !== id));
    }
  }

  return (
    <main className="admin-page">
      <header className="admin-topbar">
        <Brand compact />
        <div style={{ display: 'flex', gap: 9 }}>
          <button className="button button-outline" onClick={onBack}>العودة إلى الموقع <span aria-hidden="true">←</span></button>
          <button className="button button-quiet" type="button" onClick={onSignOut}>تسجيل الخروج</button>
        </div>
      </header>
      <div className="admin-heading">
        <span className="eyebrow">إدارة المنصة</span>
        <h1>لوحة التحكم</h1>
        <p>إدارة الخدمات والتفاصيل من مكان واحد.</p>
      </div>
      <div className="admin-stats">
        <div className="admin-stat"><span>الخدمات المنشورة</span><strong>{services.length}</strong><small>خدمة في الكتالوج</small></div>
        <div className="admin-stat"><span>الطلبات المسجلة</span><strong>{orders.length}</strong><small>{orders.filter((order) => order.status === 'new').length} طلب يحتاج متابعة</small></div>
        <div className="admin-stat"><span>المحتوى المنشور</span><strong>{articles.length}</strong><small>{testimonials.length} رأي عميل</small></div>
      </div>
      <section className="admin-panel">
        <div className="admin-tabs" role="tablist" aria-label="أقسام لوحة الإدارة">
          <button className={tab === 'services' ? 'active' : ''} onClick={() => setTab('services')}>إدارة الخدمات</button>
          <button className={tab === 'orders' ? 'active' : ''} onClick={() => setTab('orders')}>الطلبات</button>
          <button className={tab === 'articles' ? 'active' : ''} onClick={() => setTab('articles')}>المقالات</button>
          <button className={tab === 'testimonials' ? 'active' : ''} onClick={() => setTab('testimonials')}>آراء العملاء</button>
        </div>
        {tab === 'services' ? (
          <>
            <div className="admin-list-heading">
              <div><h2>قائمة الخدمات</h2><p>أضف الخدمات أو عدّل تفاصيلها.</p></div>
              <button className="button button-primary" onClick={() => { setEditing(null); setShowForm(true); }}>＋ إضافة خدمة</button>
            </div>
            {showForm && <ServiceForm service={editing} onSave={saveService} onCancel={() => { setShowForm(false); setEditing(null); }} />}
            <div className="admin-table-wrap">
              <table className="admin-table">
                <thead><tr><th>الخدمة</th><th>القسم</th><th>إجراءات</th></tr></thead>
                <tbody>
                  {services.map((service) => (
                    <tr key={service.id}>
                      <td><span className="table-service-icon">{service.icon || '✦'}</span>{service.name}</td>
                      <td>{service.category}</td>
                      <td className="table-actions">
                        <button onClick={() => { setEditing(service); setShowForm(true); }}>تعديل</button>
                        <button className="delete-action" onClick={() => deleteService(service.id)}>حذف</button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
              {services.length === 0 && <p className="empty-state">لا توجد خدمات بعد. أضف خدمتك الأولى.</p>}
            </div>
          </>
        ) : tab === 'orders' ? (
          <div className="admin-content-tab">
            <div className="admin-list-heading"><div><h2>طلبات العملاء</h2><p>الطلبات المحفوظة مركزيًا في قاعدة البيانات.</p></div></div>
            {ordersError ? <p role="alert" className="empty-state">{ordersError}</p> : ordersLoading ? <p className="empty-state">جارٍ تحميل الطلبات...</p> : orders.length ? (
              <div className="admin-table-wrap">
                <table className="admin-table">
                  <thead><tr><th>المرجع</th><th>العميل</th><th>الخدمة والتفاصيل</th><th>الحالة</th><th>إجراء</th></tr></thead>
                  <tbody>{orders.map((order) => (
                    <tr key={order.id}>
                      <td>{order.id.slice(0, 8)}</td><td>{order.name}<br />{order.contact}</td><td>{order.category}<br /><small>{order.details}</small></td>
                      <td><select aria-label={`حالة ${order.id}`} value={order.status} onChange={(event) => updateOrderStatus(order.id, event.target.value)}><option value="new">جديد</option><option value="in_review">قيد المتابعة</option><option value="accepted">مكتمل</option><option value="rejected">ملغى</option></select></td>
                      <td><a href={`https://wa.me/${whatsappNumber(order.contact)}?text=${encodeURIComponent(`مرحبًا ${order.name}، بخصوص طلبك ${order.id.slice(0, 8)}`)}`} target="_blank" rel="noreferrer">واتساب</a>{order.attachment_path && <><br /><button type="button" onClick={() => openOrderAttachment(order.attachment_path)}>المرفق</button></>}</td>
                    </tr>
                  ))}</tbody>
                </table>
              </div>
            ) : <div className="orders-empty"><span className="orders-empty-icon">✉</span><h2>لا توجد طلبات مسجلة بعد</h2><p>ستظهر هنا الطلبات المقدمة من صفحات الخدمات.</p></div>}
          </div>
        ) : tab === 'articles' ? (
          <div className="admin-content-tab">
            <div className="admin-list-heading"><div><h2>إدارة المقالات</h2><p>أضف عنوانًا وصورة ووصفًا ومحتوى وكلمات مفتاحية.</p></div></div>
            <form className="admin-form" onSubmit={(event) => {
              event.preventDefault();
              if (!articleForm.title.trim()) return;
              const article = { ...articleForm, id: `article-${Date.now()}`, title: articleForm.title.trim(), date: articleForm.date || new Date().toISOString().slice(0, 10) };
              const next = [article, ...articles];
              setArticles(next); localStorage.setItem(ARTICLES_KEY, JSON.stringify(next));
              setArticleForm({ title: '', summary: '', content: '', category: 'خدمات إلكترونية', image: '', keywords: '', date: '' });
            }}>
              <label>عنوان المقال<input required value={articleForm.title} onChange={(event) => setArticleForm((current) => ({ ...current, title: event.target.value }))} /></label>
              <label>القسم<input value={articleForm.category} onChange={(event) => setArticleForm((current) => ({ ...current, category: event.target.value }))} /></label>
              <label>الوصف المختصر<textarea rows="3" value={articleForm.summary} onChange={(event) => setArticleForm((current) => ({ ...current, summary: event.target.value }))} /></label>
              <label>محتوى المقال<textarea rows="6" value={articleForm.content} onChange={(event) => setArticleForm((current) => ({ ...current, content: event.target.value }))} /></label>
              <label>رابط الصورة<input value={articleForm.image} onChange={(event) => setArticleForm((current) => ({ ...current, image: event.target.value }))} /></label>
              <label>الكلمات المفتاحية<input value={articleForm.keywords} onChange={(event) => setArticleForm((current) => ({ ...current, keywords: event.target.value }))} /></label>
              <label>تاريخ النشر<input type="date" value={articleForm.date} onChange={(event) => setArticleForm((current) => ({ ...current, date: event.target.value }))} /></label>
              <div className="form-actions"><button className="button button-primary" type="submit">نشر المقال</button></div>
            </form>
            {articles.map((article) => <div className="admin-row" key={article.id}><strong>{article.title}</strong><button onClick={() => {
              const next = articles.filter((item) => item.id !== article.id); setArticles(next); localStorage.setItem(ARTICLES_KEY, JSON.stringify(next));
            }}>حذف</button></div>)}
          </div>
        ) : (
          <div className="admin-content-tab">
            <div className="admin-list-heading"><div><h2>آراء العملاء</h2><p>أدر تقييمات وشهادات رضا العملاء.</p></div></div>
            <form className="admin-form" onSubmit={(event) => {
              event.preventDefault();
              if (!testimonialForm.name.trim() || !testimonialForm.message.trim()) return;
              const next = [{ id: `testimonial-${Date.now()}`, ...testimonialForm }, ...testimonials];
              setTestimonials(next); localStorage.setItem(TESTIMONIALS_KEY, JSON.stringify(next));
              setTestimonialForm({ name: '', message: '' });
            }}>
              <label>اسم العميل<input required value={testimonialForm.name} onChange={(event) => setTestimonialForm((current) => ({ ...current, name: event.target.value }))} /></label>
              <label>الرأي<textarea required rows="3" value={testimonialForm.message} onChange={(event) => setTestimonialForm((current) => ({ ...current, message: event.target.value }))} /></label>
              <div className="form-actions"><button className="button button-primary" type="submit">إضافة الرأي</button></div>
            </form>
            {testimonials.map((item) => <div className="admin-row" key={item.id}><strong>{item.name}</strong><span>{item.message}</span><button onClick={() => {
              const next = testimonials.filter((testimonial) => testimonial.id !== item.id); setTestimonials(next); localStorage.setItem(TESTIMONIALS_KEY, JSON.stringify(next));
            }}>حذف</button></div>)}
          </div>
        )}
      </section>
      <p className="admin-note">نسخة أولية: تعديلات الخدمات تُحفظ محليًا على هذا المتصفح فقط.</p>
    </main>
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
  const testimonials = readLocalArray(TESTIMONIALS_KEY);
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
        {testimonials.length > 0 && (
          <section className="testimonials-section section-wrap" aria-label="آراء العملاء">
            <div className="section-heading"><div><span className="eyebrow">ثقتكم تهمنا</span><h2>آراء <span>عملائنا</span></h2></div></div>
            <div className="testimonials-grid">
              {testimonials.map((item) => <article key={item.id}><div aria-hidden="true">★★★★★</div><p>{item.message}</p><strong>{item.name}</strong></article>)}
            </div>
          </section>
        )}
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

  const [order, setOrder] = useState({ name: '', phone: '', details: '', file: null, consent: false });
  const [sent, setSent] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState('');

  if (!service) {
    return (
      <main>
        <RouteHeader title="الخدمة غير موجودة" eyebrow="خدماتنا" />
        <div className="section-wrap route-empty"><p>تعذر العثور على هذه الخدمة.</p><a className="button button-gold" href="#services">عرض الخدمات</a></div>
      </main>
    );
  }

  async function submitOrder(event) {
    event.preventDefault();
    setSubmitError('');
    setSubmitting(true);
    let attachmentPath;
    const requestId = crypto.randomUUID();
    try {
      if (order.file) {
        const allowedTypes = ['application/pdf', 'image/jpeg', 'image/png'];
        if (!allowedTypes.includes(order.file.type) || order.file.size > 10 * 1024 * 1024) {
          throw new Error('المرفق يجب أن يكون PDF أو صورة JPG/PNG وبحجم لا يتجاوز 10 ميجابايت.');
        }
        // مفاتيح Supabase Storage لا تقبل الحروف العربية، فنستخدم اسمًا ثابتًا وامتدادًا حسب نوع الملف.
        const extension = { 'application/pdf': 'pdf', 'image/jpeg': 'jpg', 'image/png': 'png' }[order.file.type];
        attachmentPath = `${requestId}/attachment.${extension}`;
        const { error: uploadError } = await supabase.storage
          .from('request-attachments')
          .upload(attachmentPath, order.file, { contentType: order.file.type, upsert: false });
        if (uploadError) throw uploadError;
      }

      const { error } = await supabase.from('requests').insert({
        id: requestId,
        kind: 'need',
        category: service.name,
        name: order.name.trim(),
        contact: order.phone.trim(),
        details: order.details.trim(),
        consent: order.consent,
        status: 'new',
        attachment_path: attachmentPath || null,
      });
      if (error) throw error;
      setSent(true);
    } catch (error) {
      console.error('تعذر حفظ الطلب:', error);
      if (attachmentPath) {
        await supabase.storage.from('request-attachments').remove([attachmentPath]);
      }
      setSubmitError(error.message?.includes('المرفق')
        ? error.message
        : 'تعذر إرسال الطلب الآن. تحقق من اتصالك وحاول مرة أخرى.');
    } finally {
      setSubmitting(false);
    }
  }

  const whatsappMessage = [
    `مرحبًا، أود طلب خدمة: ${service.name}`,
    `الاسم: ${order.name.trim()}`,
    `رقم الجوال: ${order.phone.trim()}`,
    order.details.trim() ? `تفاصيل الطلب: ${order.details.trim()}` : '',
  ].filter(Boolean).join('\n');
  const orderLink = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(whatsappMessage)}`;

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
          {sent ? (
            <div className="order-success">
              <strong>تم تسجيل طلبك بنجاح</strong>
              <p>راجعنا عبر واتساب لإكمال التفاصيل والمستندات.</p>
              <a className="button button-whatsapp" target="_blank" rel="noreferrer" href={orderLink}>إكمال الطلب عبر واتساب</a>
            </div>
          ) : (
            <form className="order-form" onSubmit={submitOrder}>
              <label>اسم العميل<input name="name" minLength="2" maxLength="100" required value={order.name} onChange={(event) => setOrder((current) => ({ ...current, name: event.target.value }))} /></label>
              <label>رقم الجوال<input name="phone" inputMode="tel" maxLength="254" required value={order.phone} onChange={(event) => setOrder((current) => ({ ...current, phone: event.target.value }))} /></label>
              <label>تفاصيل الطلب<textarea name="details" rows="4" minLength="10" maxLength="2000" required value={order.details} onChange={(event) => setOrder((current) => ({ ...current, details: event.target.value }))} /></label>
              <label>إرفاق ملف (PDF أو JPG أو PNG، حتى 10 ميجابايت)<input name="file" type="file" accept="application/pdf,image/jpeg,image/png" onChange={(event) => setOrder((current) => ({ ...current, file: event.target.files[0] || null }))} /></label>
              <label className="checkbox-label"><input type="checkbox" required checked={order.consent} onChange={(event) => setOrder((current) => ({ ...current, consent: event.target.checked }))} /> <span>أوافق على استخدام بياناتي ومرفقاتي لمتابعة الطلب وفق <a href="#/privacy" target="_blank" rel="noreferrer">سياسة الخصوصية</a>.</span></label>
              {submitError && <p role="alert" className="form-error">{submitError}</p>}
              <button className="button button-gold" type="submit" disabled={submitting}>{submitting ? 'جارٍ إرسال الطلب...' : 'إرسال الطلب'}</button>
              <WhatsAppButton serviceName={service.name}>طلب مباشر عبر واتساب</WhatsAppButton>
            </form>
          )}
        </aside>
      </section>
    </main>
  );
}

function BlogPage() {
  useEffect(() => setPageMeta('المدونة', 'مقالات متخصصة في الخدمات الإلكترونية والتمويل والتوظيف والخدمات المكتبية.'), []);
  const articles = readLocalArray(ARTICLES_KEY);
  return (
    <main>
      <RouteHeader title="المدونة" eyebrow="معرفة تساعدك على اتخاذ قرار أفضل" />
      <section className="section-wrap blog-grid">
        {articles.length ? articles.map((article) => (
          <article className="article-card" key={article.id}>
            {article.image && <img src={article.image} alt="" loading="lazy" />}
            <div><span>{article.category || 'خدمات إلكترونية'}</span><h2>{article.title}</h2><p>{article.summary}</p><small>{article.date || 'تاريخ غير محدد'}</small></div>
          </article>
        )) : (
          <div className="no-results"><span>◫</span><strong>المقالات قيد الإضافة</strong><p>يمكن لإدارة الموقع إضافة مقالات جديدة من لوحة التحكم.</p></div>
        )}
      </section>
    </main>
  );
}

function StaticPage({ page }) {
  const copy = {
    about: ['من نحن', 'البهاء للخدمات الإلكترونية', 'البهاء منصة من جدة تقدّم خدمات إلكترونية ومساندة رقمية في الخدمات الحكومية والتمويل والتوظيف والخدمات المكتبية.\nنوضح للعميل متطلبات كل خدمة وخطوات تنفيذها قبل البدء.\nالأسعار تختلف حسب نوع الخدمة ومتطلباتها، وتُوضَّح التكلفة قبل تنفيذ الطلب.\nالتواصل وتنسيق الطلبات عبر واتساب البهاء.'],
    faq: ['الأسئلة الشائعة', 'أسئلة تساعدك قبل الطلب', 'هل تقدمون خدمات حكومية؟ نساعد في تجهيز وتنفيذ الإجراءات، والخطوات الرسمية تتم عبر المنصات والجهات المختصة.\nهل الموافقة على التمويل مضمونة؟ لا؛ قرار الأهلية والتصنيف والتكلفة النهائي للجهة المرخصة.\nكيف أتابع طلبي؟ يتواصل معك فريقنا عبر رقم الجوال المسجل.'],
    contact: ['تواصل معنا', 'فريق البهاء بانتظارك', 'للاستفسار أو إرسال طلب جديد، تواصل معنا عبر واتساب واتضح لنا نوع الخدمة والمدينة والبيانات الأساسية.'],
    privacy: ['سياسة الخصوصية', 'حماية بياناتك مهمة لدينا', 'نستخدم اسمك ووسيلة التواصل وتفاصيل الطلب والمرفقات للرد على طلبك ومتابعته. تُحفظ الطلبات ومرفقاتها في قاعدة بيانات وتخزين خاصين، ولا نبيع بيانات العملاء. يمكنك طلب تصحيح بياناتك أو حذفها عبر واتساب.'],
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
  const [services, setServices] = useState(readServices);
  const [routeHash, setRouteHash] = useState(window.location.hash);
  const [authLoading, setAuthLoading] = useState(true);
  const [isOwner, setIsOwner] = useState(false);
  const [recovering, setRecovering] = useState(AUTH_LINK.recovery);
  const [linkFailed, setLinkFailed] = useState(AUTH_LINK.failed);
  const isAdmin = routeHash === '#admin';

  async function checkOwner(session) {
    if (!session?.user) {
      setIsOwner(false);
      setAuthLoading(false);
      return;
    }
    setIsOwner(session.user.id === '35978b9b-b3aa-4179-b15e-404a8ecea8cd');
    setAuthLoading(false);
  }

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => checkOwner(data.session));

    const { data: listener } = supabase.auth.onAuthStateChange((event, session) => {
      if (event === 'PASSWORD_RECOVERY') setRecovering(true);
      setAuthLoading(true);
      checkOwner(session);
    });

    return () => listener.subscription.unsubscribe();
  }, []);

  // تُحفظ القائمة عند تعديل الإدارة فقط، حتى لا تعلق نسخة قديمة من الخدمات في متصفح الزائر.
  function updateServices(change) {
    const next = typeof change === 'function' ? change(services) : change;
    setServices(next);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
      localStorage.setItem(MIGRATION_KEY, 'true');
    } catch (error) {
      console.error('تعذر حفظ قائمة الخدمات:', error);
    }
  }

  useEffect(() => {
    const handleHashChange = () => setRouteHash(window.location.hash);
    window.addEventListener('hashchange', handleHashChange);
    return () => window.removeEventListener('hashchange', handleHashChange);
  }, []);

  // الصفحات المستقلة (#/...) تبدأ من أعلى، وروابط الأقسام (#services ...) تنتقل إلى القسم بعد عرضه.
  useEffect(() => {
    if (routeHash.startsWith('#/') || routeHash === '#admin') {
      window.scrollTo(0, 0);
    } else if (routeHash.length > 1) {
      document.getElementById(routeHash.slice(1))?.scrollIntoView();
    }
  }, [routeHash]);

  // رابط استعادة منتهٍ: نعرض شاشة الإدارة مع نموذج طلب رابط جديد.
  useEffect(() => {
    if (linkFailed) window.location.hash = 'admin';
  }, [linkFailed]);

  function finishRecovery() {
    setRecovering(false);
    window.location.hash = 'admin';
  }

  async function cancelRecovery() {
    await signOut();
    setRecovering(false);
    returnToSite();
  }

  function returnToSite() {
    setLinkFailed(false);
    window.location.hash = 'home';
    window.scrollTo(0, 0);
  }

  async function signOut() {
    await supabase.auth.signOut();
    setIsOwner(false);
  }

  if (recovering) {
    return (
      <ResetPassword
        onDone={finishRecovery}
        onCancel={cancelRecovery}
        onExpired={() => { setRecovering(false); setLinkFailed(true); }}
      />
    );
  }

  if (isAdmin) {
    if (authLoading) {
      return <main className="admin-page"><div className="empty-state">جارٍ التحقق من صلاحية الإدارة...</div></main>;
    }
    if (!isOwner) {
      return (
        <OwnerLogin
          onBack={returnToSite}
          onAuthenticated={(session) => checkOwner(session)}
          linkFailed={linkFailed}
        />
      );
    }
    return (
      <AdminPage
        services={services}
        setServices={updateServices}
        onBack={returnToSite}
        onSignOut={signOut}
      />
    );
  }

  if (routeHash.startsWith('#/service/')) {
    return <ServiceDetailPage services={services} />;
  }
  if (routeHash === '#/blog') return <BlogPage />;
  if (routeHash === '#/about') return <StaticPage page="about" />;
  if (routeHash === '#/faq') return <StaticPage page="faq" />;
  if (routeHash === '#/contact') return <StaticPage page="contact" />;
  if (routeHash === '#/privacy') return <StaticPage page="privacy" />;
  if (routeHash === '#/terms') return <StaticPage page="terms" />;
  if (routeHash.startsWith('#/')) return <NotFoundPage />;

  return <PublicPage services={services} />;
}
