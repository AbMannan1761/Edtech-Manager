import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import {
  Settings,
  Building,
  Save,
  Check,
  Shield,
  CreditCard,
  MessageSquare,
  Sparkles,
  RefreshCw,
  ShieldCheck,
  Clock,
  CheckCircle2,
  XCircle,
  Mail,
  UserCheck,
  X
} from 'lucide-react';
import { DatabaseSyncSettings } from './DatabaseSyncSettings';
import { CoachingApprovalsCard } from './CoachingApprovalsCard';
import { SUPER_ADMIN_EMAIL } from '../../services/googleSheetService';

export const SettingsView = () => {
  const {
    settings,
    setSettings,
    t,
    setIsRegisterModalOpen,
    pendingRegistrations,
    approveCoachingRegistration,
    rejectCoachingRegistration
  } = useApp();

  const [approvalFeedback, setApprovalFeedback] = useState(null);

  const [formData, setFormData] = useState({
    coachingName: settings.coachingName,
    phone: settings.phone,
    email: settings.email,
    address: settings.address,
    academicYear: settings.academicYear
  });

  const [saveSuccess, setSaveSuccess] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    setSettings({
      ...settings,
      ...formData
    });
    setSaveSuccess(true);
    setTimeout(() => setSaveSuccess(false), 3000);
  };

  return (
    <div>
      {/* Header */}
      <div className="page-header">
        <div className="page-title-group">
          <h1>{t('settingsTitle')}</h1>
          <p>{t('settingsSubtitle')}</p>
        </div>
      </div>

      {saveSuccess && (
        <div
          style={{
            background: 'var(--success-bg)',
            color: 'var(--success-text)',
            padding: '12px 18px',
            borderRadius: 'var(--radius-md)',
            marginBottom: '20px',
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            fontWeight: 600
          }}
        >
          <Check size={18} />
          প্রতিষ্ঠান সেটিংস সফলভাবে আপডেট করা হয়েছে!
        </div>
      )}

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(400px, 1fr))', gap: '24px' }}>
        {/* Profile Settings Card */}
        <div className="card">
          <div className="card-header">
            <span className="card-title">
              <Building size={18} color="var(--primary-500)" />
              কোচিং সেন্টারের প্রোফাইল
            </span>
          </div>

          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label className="form-label">{t('coachingName')} *</label>
              <input
                type="text"
                className="form-control"
                value={formData.coachingName}
                onChange={(e) => setFormData({ ...formData, coachingName: e.target.value })}
                required
              />
            </div>

            <div className="form-row">
              <div className="form-group">
                <label className="form-label">{t('coachingPhone')} *</label>
                <input
                  type="text"
                  className="form-control"
                  value={formData.phone}
                  onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                  required
                />
              </div>

              <div className="form-group">
                <label className="form-label">{t('coachingEmail')}</label>
                <input
                  type="email"
                  className="form-control"
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                />
              </div>
            </div>

            <div className="form-group">
              <label className="form-label">{t('coachingAddress')}</label>
              <textarea
                rows="2"
                className="form-control"
                value={formData.address}
                onChange={(e) => setFormData({ ...formData, address: e.target.value })}
              />
            </div>

            <div className="form-group">
              <label className="form-label">সেশন / শিক্ষাবর্ষ</label>
              <input
                type="text"
                className="form-control"
                value={formData.academicYear}
                onChange={(e) => setFormData({ ...formData, academicYear: e.target.value })}
              />
            </div>

            <button type="submit" className="btn btn-primary" style={{ marginTop: '10px' }}>
              <Save size={16} />
              {t('btnSaveSettings')}
            </button>
          </form>
        </div>

        {/* Plan & Subscription Card */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
          <div className="card">
            <div className="card-header">
              <span className="card-title">
                <CreditCard size={18} color="var(--success-500)" />
                বর্তমান সাবস্ক্রিপশন ও প্ল্যান
              </span>
              <span className="status-pill active">সক্রিয়</span>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', fontSize: '0.9rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ color: 'var(--text-muted)' }}>চলমান প্ল্যান:</span>
                <strong>{settings.currentPlan}</strong>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ color: 'var(--text-muted)' }}>মেয়াদ শেষ:</span>
                <strong>৩১ ডিসেম্বর ২০২৬</strong>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ color: 'var(--text-muted)' }}>সর্বোচ্চ শিক্ষার্থী সীমা:</span>
                <strong>২০০ জন</strong>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ color: 'var(--text-muted)' }}>এসএমএস ফিচার:</span>
                <span className="status-pill active">অনুমোদিত</span>
              </div>
            </div>

            <div style={{ marginTop: '20px' }}>
              <button
                type="button"
                className="btn btn-secondary"
                style={{ width: '100%' }}
                onClick={() => setIsRegisterModalOpen(true)}
              >
                <Sparkles size={16} />
                প্ল্যান আপগ্রেড বা রিনিউ করুন
              </button>
            </div>
          </div>

          {/* SMS Gateway Configurations */}
          <div className="card">
            <div className="card-header">
              <span className="card-title">
                <MessageSquare size={18} color="var(--primary-500)" />
                এসএমএস গেটওয়ে ইন্টিগ্রেশন
              </span>
            </div>

            <div style={{ fontSize: '0.85rem', lineHeight: '1.8' }}>
              <div>সেন্ডার আইডি: <strong>Edtech Manager</strong></div>
              <div>সার্ভিস প্রোভাইডার: <strong>Teletalk / SSL Wireless</strong></div>
              <div>ব্যালেন্স সতর্কতা লিমিট: <strong>৫০ SMS</strong></div>
            </div>
          </div>
        </div>
      </div>

      {/* Cloud Database & Sync Management Section */}
      <div className="card" style={{ marginTop: '24px', marginBottom: '24px' }}>
        <div className="card-header" style={{ alignItems: 'flex-start', flexWrap: 'wrap', gap: '8px' }}>
          <div>
            <span className="card-title" style={{ fontSize: '1.05rem', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <ShieldCheck size={20} color="var(--primary-500)" />
              নতুন কোচিং রেজিস্ট্রেশন ও অনুমোদন প্যানেল (Super Admin)
            </span>
            <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginTop: '4px' }}>
              নতুন কোনো কোচিং নিবন্ধন করলে <strong>{SUPER_ADMIN_EMAIL}</strong> এ ইমেইল বিজ্ঞপ্তি যায়। এখান থেকেও সরাসরি অনুমোদন করতে পারবেন।
            </div>
          </div>
          <span className="status-pill info">
            {pendingRegistrations?.filter(r => r.status === 'pending').length || 0}টি পেন্ডিং আবেদন
          </span>
        </div>

        {approvalFeedback && (
          <div
            style={{
              padding: '10px 14px',
              borderRadius: 'var(--radius-md)',
              marginBottom: '16px',
              fontSize: '0.86rem',
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              fontWeight: 600,
              background: approvalFeedback.type === 'success' ? 'rgba(16, 185, 129, 0.15)' : 'rgba(239, 68, 68, 0.15)',
              color: approvalFeedback.type === 'success' ? 'var(--success-500)' : 'var(--danger-500)',
              border: `1px solid ${approvalFeedback.type === 'success' ? 'rgba(16, 185, 129, 0.3)' : 'rgba(239, 68, 68, 0.3)'}`
            }}
          >
            {approvalFeedback.type === 'success' ? <CheckCircle2 size={16} /> : <XCircle size={16} />}
            <span>{approvalFeedback.text}</span>
          </div>
        )}

        {(!pendingRegistrations || pendingRegistrations.length === 0) ? (
          <div style={{ textAlign: 'center', padding: '24px', color: 'var(--text-muted)', fontSize: '0.9rem' }}>
            আপাতত কোনো পেন্ডিং রেজিস্ট্রেশন আবেদন নেই।
          </div>
        ) : (
          <div className="table-responsive">
            <table className="data-table" style={{ fontSize: '0.85rem' }}>
              <thead>
                <tr>
                  <th>আইডি ও তারিখ</th>
                  <th>কোচিং সেন্টারের নাম</th>
                  <th>অ্যাডমিন ও মোবাইল</th>
                  <th>নির্বাচিত প্ল্যান</th>
                  <th>স্ট্যাটাস</th>
                  <th style={{ textAlign: 'right' }}>অনুমোদন একশন</th>
                </tr>
              </thead>
              <tbody>
                {pendingRegistrations.map((reg) => (
                  <tr key={reg.id}>
                    <td>
                      <div style={{ fontWeight: 700, color: 'var(--primary-600)' }}>{reg.id}</div>
                      <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{reg.date}</div>
                    </td>
                    <td>
                      <strong style={{ fontSize: '0.92rem' }}>{reg.coachingName}</strong>
                      <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{reg.address || 'ঠিকানা দেওয়া হয়নি'}</div>
                    </td>
                    <td>
                      <div>{reg.adminName || 'অ্যাডমিন'}</div>
                      <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>📞 {reg.phone || reg.adminPhone}</div>
                      {reg.email && <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>✉️ {reg.email}</div>}
                    </td>
                    <td>
                      <span className="status-pill info" style={{ fontSize: '0.75rem' }}>
                        {reg.plan || 'Free Trial'}
                      </span>
                    </td>
                    <td>
                      {reg.status === 'pending' && (
                        <span className="status-pill late" style={{ fontSize: '0.75rem' }}>
                          <Clock size={12} /> পেন্ডিং (অপেক্ষমান)
                        </span>
                      )}
                      {reg.status === 'approved' && (
                        <span className="status-pill active" style={{ fontSize: '0.75rem' }}>
                          <Check size={12} /> অনুমোদিত (Active)
                        </span>
                      )}
                      {reg.status === 'rejected' && (
                        <span className="status-pill inactive" style={{ fontSize: '0.75rem' }}>
                          <X size={12} /> বাতিলকৃত
                        </span>
                      )}
                    </td>
                    <td style={{ textAlign: 'right' }}>
                      {reg.status === 'pending' ? (
                        <div style={{ display: 'flex', gap: '6px', justifyContent: 'flex-end' }}>
                          <button
                            type="button"
                            className="btn btn-sm btn-success"
                            onClick={() => {
                              approveCoachingRegistration(reg.id);
                              setApprovalFeedback({
                                type: 'success',
                                text: `"${reg.coachingName}" এর আবেদন সফলভাবে অনুমোদিত হয়েছে এবং প্ল্যাটফর্মে সক্রিয় করা হয়েছে!`
                              });
                              setTimeout(() => setApprovalFeedback(null), 4000);
                            }}
                            title="অনুমোদন করুন"
                          >
                            <Check size={14} /> অনুমোদন
                          </button>
                          <button
                            type="button"
                            className="btn btn-sm btn-danger"
                            onClick={() => {
                              if (window.confirm(`আপনি কি "${reg.coachingName}" এর আবেদনটি বাতিল করতে চান?`)) {
                                rejectCoachingRegistration(reg.id);
                                setApprovalFeedback({
                                  type: 'error',
                                  text: `"${reg.coachingName}" এর আবেদনটি বাতিল করা হয়েছে।`
                                });
                                setTimeout(() => setApprovalFeedback(null), 4000);
                              }
                            }}
                            title="বাতিল করুন"
                          >
                            <X size={14} />
                          </button>
                        </div>
                      ) : reg.status === 'approved' ? (
                        <span style={{ fontSize: '0.78rem', color: 'var(--success-500)', fontWeight: 600 }}>
                          ✓ অনুমোদিত হয়েছে
                        </span>
                      ) : (
                        <span style={{ fontSize: '0.78rem', color: 'var(--danger-500)' }}>
                          ✕ বাতিল
                        </span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Coaching Registrations & Approval Panel */}
      <CoachingApprovalsCard />

      {/* Cloud Database & Sync Management Section */}
      <DatabaseSyncSettings />
    </div>
  );
};
