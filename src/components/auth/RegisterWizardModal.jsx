import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import {
  Sparkles,
  Building,
  User,
  CheckCircle2,
  X,
  ArrowRight,
  ArrowLeft,
  ShieldCheck,
  Check,
  Mail,
  Clock,
  Send,
  AlertCircle
} from 'lucide-react';
import {
  GOOGLE_SHEET_STORAGE_KEY,
  SUPER_ADMIN_EMAIL,
  submitCoachingRegistrationRequest
} from '../../services/googleSheetService';

export const RegisterWizardModal = () => {
  const {
    isRegisterModalOpen,
    setIsRegisterModalOpen,
    submitCoachingRegistration,
    pendingRegistrations
  } = useApp();

  const [currentStep, setCurrentStep] = useState(1);
  const [submitting, setSubmitting] = useState(false);
  const [submittedReg, setSubmittedReg] = useState(null);

  // Step 1: Coaching Info
  const [coachingData, setCoachingData] = useState({
    coachingName: '',
    phone: '',
    email: '',
    address: ''
  });

  // Step 2: Admin Info
  const [adminData, setAdminData] = useState({
    adminName: '',
    adminPhone: '',
    password: '',
    confirmPassword: ''
  });

  // Step 3: Subscription Plan
  const [selectedPlan, setSelectedPlan] = useState('trial');

  if (!isRegisterModalOpen) return null;

  const handleFinish = async (e) => {
    e.preventDefault();
    if (!coachingData.coachingName) {
      alert('দয়া করে কোচিং সেন্টারের নাম লিখুন');
      return;
    }

    if (adminData.password && adminData.password !== adminData.confirmPassword) {
      alert('পাসওয়ার্ড এবং নিশ্চিতকরণ পাসওয়ার্ড মেলেনি!');
      return;
    }

    setSubmitting(true);

    const planName = selectedPlan === 'trial'
      ? 'ফ্রি ট্রায়াল (১ মাস - ১০০ শিক্ষার্থী)'
      : selectedPlan === 'standard'
      ? 'Standard Plan (৳৩০০/মাসিক)'
      : selectedPlan === 'premium'
      ? 'Premium Plan (৳৫০০/মাসিক)'
      : 'Basic Plan (৳২০০/মাসিক)';

    const regId = `REG-2026-${String((pendingRegistrations?.length || 0) + 101).padStart(3, '0')}`;

    const regPayload = {
      id: regId,
      coachingName: coachingData.coachingName,
      phone: coachingData.phone || adminData.adminPhone || '',
      email: coachingData.email || '',
      address: coachingData.address || '',
      adminName: adminData.adminName || 'অ্যাডমিন',
      adminPhone: adminData.adminPhone || coachingData.phone || '',
      plan: planName,
      date: new Date().toLocaleDateString('bn-BD'),
      status: 'pending'
    };

    // 1. Save in local / context pending queue
    if (submitCoachingRegistration) {
      submitCoachingRegistration(regPayload);
    }

    // 2. Dispatch Email & Google Sheet via service
    const webAppUrl = localStorage.getItem(GOOGLE_SHEET_STORAGE_KEY) || '';
    try {
      await submitCoachingRegistrationRequest(webAppUrl, regPayload);
    } catch (err) {
      console.warn('Registration dispatch error:', err);
    }

    setSubmitting(false);
    setSubmittedReg(regPayload);
  };

  const handleClose = () => {
    setIsRegisterModalOpen(false);
    setCurrentStep(1);
    setSubmittedReg(null);
  };

  const plans = [
    {
      id: 'trial',
      name: 'ফ্রি ট্রায়াল',
      price: '৳ ০',
      period: '/১ মাস',
      badge: '১ মাস ফ্রি 🎁',
      students: '১০০ জন শিক্ষার্থী পর্যন্ত',
      features: ['১ মাস সম্পূর্ণ ফ্রি ট্রায়াল', '১০০ জন শিক্ষার্থী পর্যন্ত', 'দৈনিক হাজিরা শিট', 'ফি রসিদ ও আইডি কার্ড', 'আনলিমিটেড ব্যাচ তৈরি']
    },
    {
      id: 'basic',
      name: 'বেসিক প্ল্যান',
      price: '৳ ২০০',
      period: '/মাস',
      students: '৫০ জন শিক্ষার্থী পর্যন্ত',
      features: ['বেসিক ড্যাশবোর্ড', 'দৈনিক হাজিরা শিট', 'ফি রসিদ প্রিন্ট', '১ জন শিক্ষক']
    },
    {
      id: 'standard',
      name: 'স্ট্যান্ডার্ড প্ল্যান',
      price: '৳ ৩০০',
      period: '/মাস',
      badge: 'জনপ্রিয় 🚀',
      students: '২০০ জন শিক্ষার্থী পর্যন্ত',
      features: ['সকল বেসিক ফিচার', 'বাল্ক এসএমএস গেটওয়ে', 'ডিজিটাল আইডি কার্ড', 'আনলিমিটেড ব্যাচ', 'রেজাল্ট মেধা তালিকা']
    },
    {
      id: 'premium',
      name: 'প্রিমিয়াম প্ল্যান',
      price: '৳ ৫০০',
      period: '/মাস',
      students: '৫০০ জন শিক্ষার্থী পর্যন্ত',
      features: ['সব ফিচার অন্তর্ভুক্ত', 'কাস্টম ব্র্যান্ডিং ও লোগো', 'অ্যাকাউন্টিং রিপোর্ট', '২৪/৭ ফোন সাপোর্ট']
    }
  ];

  return (
    <div className="modal-backdrop">
      <div className="modal-content" style={{ maxWidth: '860px' }}>
        <div className="modal-header">
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <div className="brand-icon" style={{ width: '32px', height: '32px' }}>
              <Sparkles size={16} />
            </div>
            <h3 style={{ fontSize: '1.2rem' }}>Edtech Manager কোচিং রেজিস্ট্রেশন ও অনবোর্ডিং</h3>
          </div>
          <button className="modal-close-btn" onClick={handleClose}>
            <X size={20} />
          </button>
        </div>

        {/* If successfully submitted, show Pending Approval screen */}
        {submittedReg ? (
          <div style={{ padding: '36px 28px', textAlign: 'center' }}>
            <div
              style={{
                width: '64px',
                height: '64px',
                borderRadius: '50%',
                background: 'rgba(245, 158, 11, 0.15)',
                color: 'var(--warning-500)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                margin: '0 auto 16px'
              }}
            >
              <Clock size={36} />
            </div>

            <div
              style={{
                display: 'inline-block',
                background: 'rgba(245, 158, 11, 0.2)',
                color: '#f59e0b',
                padding: '4px 14px',
                borderRadius: '999px',
                fontSize: '0.8rem',
                fontWeight: 700,
                marginBottom: '10px'
              }}
            >
              🟡 অপেক্ষমান আবেদন (Pending Approval)
            </div>

            <h2 style={{ fontSize: '1.4rem', fontWeight: 800, color: 'var(--text-primary)', marginBottom: '8px' }}>
              রেজিস্ট্রেশন আবেদন সফলভাবে পাঠানো হয়েছে!
            </h2>

            <p style={{ fontSize: '0.92rem', color: 'var(--text-secondary)', maxWidth: '580px', margin: '0 auto 24px', lineHeight: 1.6 }}>
              আপনার কোচিং সেন্টারের নিবন্ধনের আবেদনটি পর্যালোচনার জন্য মূল অ্যাডমিন (<strong>{SUPER_ADMIN_EMAIL}</strong>) এর কাছে ইমেইল পাঠানো হয়েছে। অ্যাডমিন অনুমোদন (Approve) করলেই আপনার কোচিং অ্যাকাউন্টটি সক্রিয় হবে।
            </p>

            {/* Application Summary Box */}
            <div
              style={{
                maxWidth: '480px',
                margin: '0 auto 28px',
                background: 'var(--bg-subtle)',
                borderRadius: 'var(--radius-md)',
                padding: '16px 20px',
                border: '1px solid var(--border-light)',
                textAlign: 'left',
                fontSize: '0.88rem',
                lineHeight: 1.7
              }}
            >
              <div>🏷️ রেফারেন্স আইডি: <strong>{submittedReg.id}</strong></div>
              <div>🏢 কোচিং এর নাম: <strong>{submittedReg.coachingName}</strong></div>
              <div>👤 অ্যাডমিনের নাম: <strong>{submittedReg.adminName}</strong></div>
              <div>📞 মোবাইল নম্বর: <strong>{submittedReg.phone}</strong></div>
              <div>📦 নির্বাচিত প্ল্যান: <strong style={{ color: 'var(--primary-500)' }}>{submittedReg.plan}</strong></div>
              <div>📅 আবেদনের তারিখ: <strong>{submittedReg.date}</strong></div>
            </div>

            <div style={{ display: 'flex', justifyContent: 'center', gap: '12px' }}>
              <button
                type="button"
                className="btn btn-primary"
                onClick={handleClose}
                style={{ padding: '10px 24px' }}
              >
                <CheckCircle2 size={16} />
                ঠিক আছে, ধন্যবাদ
              </button>
            </div>
          </div>
        ) : (
          <>
            {/* 3-Step Wizard Navigation */}
            <div style={{ padding: '24px 28px 0' }}>
              <div className="step-wizard-nav">
                <div
                  className={`step-item ${currentStep === 1 ? 'active' : ''} ${currentStep > 1 ? 'completed' : ''}`}
                  onClick={() => setCurrentStep(1)}
                >
                  <div className="step-circle">
                    {currentStep > 1 ? <Check size={16} /> : '১'}
                  </div>
                  <span className="step-title">প্রতিষ্ঠানের তথ্য</span>
                </div>

                <div
                  className={`step-item ${currentStep === 2 ? 'active' : ''} ${currentStep > 2 ? 'completed' : ''}`}
                  onClick={() => coachingData.coachingName && setCurrentStep(2)}
                >
                  <div className="step-circle">
                    {currentStep > 2 ? <Check size={16} /> : '২'}
                  </div>
                  <span className="step-title">অ্যাডমিন অ্যাকাউন্ট</span>
                </div>

                <div
                  className={`step-item ${currentStep === 3 ? 'active' : ''}`}
                  onClick={() => coachingData.coachingName && adminData.adminName && setCurrentStep(3)}
                >
                  <div className="step-circle">৩</div>
                  <span className="step-title">প্যাকেজ নির্বাচন</span>
                </div>
              </div>
            </div>

            {/* Modal Body: Steps Form */}
            <div className="modal-body" style={{ padding: '24px 28px' }}>
              {/* STEP 1: Coaching Details */}
              {currentStep === 1 && (
                <div>
                  <h4 style={{ fontSize: '1.05rem', fontWeight: 700, marginBottom: '16px', display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <Building size={18} color="var(--primary-500)" />
                    কোচিং সেন্টারের মৌলিক তথ্য দিন
                  </h4>

                  <div className="form-group">
                    <label className="form-label">কোচিং সেন্টারের নাম *</label>
                    <input
                      type="text"
                      className="form-control"
                      placeholder="উদাঃ উদ্ভাস একাডেমি / সাইন্স একাডেমি"
                      value={coachingData.coachingName}
                      onChange={(e) => setCoachingData({ ...coachingData, coachingName: e.target.value })}
                      required
                    />
                  </div>

                  <div className="form-row">
                    <div className="form-group">
                      <label className="form-label">অফিসিয়াল মোবাইল নম্বর *</label>
                      <input
                        type="text"
                        className="form-control"
                        placeholder="০১৭১১-XXXXXX"
                        value={coachingData.phone}
                        onChange={(e) => setCoachingData({ ...coachingData, phone: e.target.value })}
                        required
                      />
                    </div>

                    <div className="form-group">
                      <label className="form-label">অফিসিয়াল ইমেইল</label>
                      <input
                        type="email"
                        className="form-control"
                        placeholder="coaching@example.com"
                        value={coachingData.email}
                        onChange={(e) => setCoachingData({ ...coachingData, email: e.target.value })}
                      />
                    </div>
                  </div>

                  <div className="form-group">
                    <label className="form-label">কোচিং সেন্টারের ঠিকানা</label>
                    <textarea
                      rows="2"
                      className="form-control"
                      placeholder="বাড়ি নং, রোড নং, থানা, জেলা"
                      value={coachingData.address}
                      onChange={(e) => setCoachingData({ ...coachingData, address: e.target.value })}
                    />
                  </div>
                </div>
              )}

              {/* STEP 2: Super Admin Account */}
              {currentStep === 2 && (
                <div>
                  <h4 style={{ fontSize: '1.05rem', fontWeight: 700, marginBottom: '16px', display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <User size={18} color="var(--primary-500)" />
                    সুপার অ্যাডমিন প্রোফাইল তৈরি করুন
                  </h4>

                  <div className="form-row">
                    <div className="form-group">
                      <label className="form-label">অ্যাডমিনের পূর্ণ নাম *</label>
                      <input
                        type="text"
                        className="form-control"
                        placeholder="উদাঃ ইঞ্জিনিয়ার জাহিদ হাসান"
                        value={adminData.adminName}
                        onChange={(e) => setAdminData({ ...adminData, adminName: e.target.value })}
                        required
                      />
                    </div>

                    <div className="form-group">
                      <label className="form-label">ব্যক্তিগত মোবাইল নম্বর *</label>
                      <input
                        type="text"
                        className="form-control"
                        placeholder="০১৮XX-XXXXXX"
                        value={adminData.adminPhone}
                        onChange={(e) => setAdminData({ ...adminData, adminPhone: e.target.value })}
                        required
                      />
                    </div>
                  </div>

                  <div className="form-row">
                    <div className="form-group">
                      <label className="form-label">পাসওয়ার্ড নির্ধারণ করুন *</label>
                      <input
                        type="password"
                        className="form-control"
                        placeholder="কমপক্ষে ৬ অক্ষরের পাসওয়ার্ড"
                        value={adminData.password}
                        onChange={(e) => setAdminData({ ...adminData, password: e.target.value })}
                        required
                      />
                    </div>

                    <div className="form-group">
                      <label className="form-label">পাসওয়ার্ড নিশ্চিত করুন</label>
                      <input
                        type="password"
                        className="form-control"
                        placeholder="পুনরায় পাসওয়ার্ড লিখুন"
                        value={adminData.confirmPassword}
                        onChange={(e) => setAdminData({ ...adminData, confirmPassword: e.target.value })}
                        required
                      />
                    </div>
                  </div>

                  <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: '6px' }}>
                    <ShieldCheck size={16} color="var(--success-500)" />
                    আপনার ডেটা সম্পূর্ণ এনক্রিপ্টেড এবং নিরাপদ থাকবে।
                  </div>
                </div>
              )}

              {/* STEP 3: Plan Selector */}
              {currentStep === 3 && (
                <div>
                  <h4 style={{ fontSize: '1.05rem', fontWeight: 700, marginBottom: '16px' }}>
                    🚀 আপনার কোচিং এর উপযোগী প্ল্যান নির্বাচন করুন
                  </h4>

                  <div className="plan-cards-grid">
                    {plans.map(p => (
                      <div
                        key={p.id}
                        className={`plan-card-choice ${selectedPlan === p.id ? 'selected' : ''}`}
                        onClick={() => setSelectedPlan(p.id)}
                      >
                        {p.badge && <span className="plan-badge">{p.badge}</span>}
                        <div style={{ fontWeight: 800, fontSize: '1.05rem', marginBottom: '4px' }}>{p.name}</div>
                        <div style={{ fontSize: '1.35rem', fontWeight: 900, color: 'var(--primary-600)' }}>
                          {p.price} <span style={{ fontSize: '0.75rem', fontWeight: 500, color: 'var(--text-muted)' }}>{p.period}</span>
                        </div>
                        <div style={{ fontSize: '0.8rem', fontWeight: 600, margin: '8px 0', color: 'var(--text-secondary)' }}>
                          {p.students}
                        </div>

                        <ul style={{ listStyle: 'none', padding: 0, fontSize: '0.75rem', display: 'flex', flexDirection: 'column', gap: '5px' }}>
                          {p.features.map((f, fi) => (
                            <li key={fi} style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                              <Check size={12} color="#10B981" />
                              <span>{f}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    ))}
                  </div>

                  {/* Notice about Approval */}
                  <div
                    style={{
                      marginTop: '20px',
                      padding: '12px 16px',
                      background: 'rgba(99, 102, 241, 0.08)',
                      border: '1px solid rgba(99, 102, 241, 0.25)',
                      borderRadius: 'var(--radius-md)',
                      fontSize: '0.82rem',
                      color: 'var(--text-secondary)',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '10px',
                      lineHeight: 1.5
                    }}
                  >
                    <Mail size={20} color="var(--primary-500)" style={{ flexShrink: 0 }} />
                    <span>
                      রেজিস্ট্রেশন জমা দেওয়ার পর অনুমোদনের জন্য সুপার অ্যাডমিন (<strong>{SUPER_ADMIN_EMAIL}</strong>) এর কাছে ইমেইল পাঠানো হবে। অ্যাডমিন অনুমোদন সম্পন্ন করলে আপনার কোচিং চালু হবে।
                    </span>
                  </div>
                </div>
              )}
            </div>

            {/* Footer with Step navigation */}
            <div className="modal-footer">
              {currentStep > 1 && (
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={() => setCurrentStep(currentStep - 1)}
                  disabled={submitting}
                >
                  <ArrowLeft size={16} />
                  পূর্ববর্তী
                </button>
              )}

              {currentStep < 3 ? (
                <button
                  type="button"
                  className="btn btn-primary"
                  onClick={() => {
                    if (currentStep === 1 && !coachingData.coachingName) {
                      alert('দয়া করে কোচিং সেন্টারের নাম লিখুন');
                      return;
                    }
                    if (currentStep === 2 && !adminData.adminName) {
                      alert('দয়া করে অ্যাডমিনের নাম লিখুন');
                      return;
                    }
                    setCurrentStep(currentStep + 1);
                  }}
                >
                  পরবর্তী ধাপ
                  <ArrowRight size={16} />
                </button>
              ) : (
                <button
                  type="button"
                  className="btn btn-primary"
                  onClick={handleFinish}
                  disabled={submitting}
                >
                  {submitting ? (
                    <>
                      <Send size={16} className="spin" />
                      আবেদন পাঠানো হচ্ছে...
                    </>
                  ) : (
                    <>
                      <Send size={16} />
                      অনুমোদনের জন্য আবেদন জমা দিন
                    </>
                  )}
                </button>
              )}
            </div>
          </>
        )}
      </div>
    </div>
  );
};
