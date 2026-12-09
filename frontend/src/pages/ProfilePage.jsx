import React, { useState, useEffect } from 'react';
import { authApi } from '../api/authApi';
import { useAuth } from '../context/AuthContext';
import { TEAM_ROLE_LABELS } from '../utils/taskHelpers';
import {
  User,
  Mail,
  Hash,
  Camera,
  Save,
  CheckCircle2,
  AlertCircle,
  ShieldCheck,
} from 'lucide-react';

const ProfilePage = () => {
  const { user, updateUser } = useAuth();

  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [studentCode, setStudentCode] = useState('');
  const [avatarUrl, setAvatarUrl] = useState('');
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    if (user) {
      setFullName(user.fullName || '');
      setEmail(user.email || '');
      setStudentCode(user.studentCode || '');
      setAvatarUrl(user.avatarUrl || '');
    }
  }, [user]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage('');
    setError('');
    setLoading(true);

    try {
      const res = await authApi.updateProfile({
        fullName,
        email,
        studentCode,
        avatarUrl,
      });

      if (res?.data) {
        updateUser(res.data);
        setMessage('Đã cập nhật hồ sơ cá nhân');
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Không thể cập nhật hồ sơ');
    } finally {
      setLoading(false);
    }
  };

  const handleAvatarFile = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const formData = new FormData();
    formData.append('file', file);

    try {
      const res = await authApi.uploadAvatar(formData);
      if (res?.data) {
        setAvatarUrl(res.data);
      }
    } catch (err) {
      alert('Không thể tải ảnh lên');
    }
  };

  return (
    <div className="twp-page-enter max-w-2xl mx-auto space-y-6">
      {/* Header */}
      <div className="space-y-1">
        <h2 className="text-[24px] font-medium leading-8" style={{ color: 'var(--twp-text)' }}>
          Hồ sơ thành viên
        </h2>
        <p className="text-[13px] leading-5" style={{ color: 'var(--twp-text-muted)' }}>
          Thông tin tối giản phục vụ trao đổi và phân quyền trong nhóm đồ án
        </p>
      </div>

      {/* Privacy-First Notice */}
      <div
        className="p-4 rounded-lg border flex items-start gap-3 text-[13px] leading-5"
        style={{
          backgroundColor: 'var(--twp-positive-soft)',
          borderColor: 'var(--twp-positive-line)',
          color: 'var(--twp-text-2)',
        }}
      >
        <ShieldCheck
          className="w-4 h-4 shrink-0 mt-0.5"
          style={{ color: 'var(--twp-positive)' }}
          strokeWidth={1.5}
        />
        <div>
          <span className="font-medium" style={{ color: 'var(--twp-text)' }}>
            Chính sách Privacy-First:{' '}
          </span>
          Hệ thống chỉ lưu trữ đúng 4 trường thông tin gồm Ảnh đại diện, Họ và tên, Email và Mã số sinh viên. Không thu thập CCCD, số điện thoại hay địa chỉ cá nhân.
        </div>
      </div>

      {message && (
        <div
          className="p-3 rounded-lg border flex items-center gap-2 text-[13px] font-medium"
          style={{
            backgroundColor: 'var(--twp-positive-soft)',
            borderColor: 'var(--twp-positive-line)',
            color: 'var(--twp-positive)',
          }}
        >
          <CheckCircle2 className="w-4 h-4 shrink-0" strokeWidth={1.5} />
          <span>{message}</span>
        </div>
      )}

      {error && (
        <div
          className="p-3 rounded-lg border flex items-center gap-2 text-[13px] font-medium"
          style={{
            backgroundColor: 'var(--twp-danger-soft)',
            borderColor: 'var(--twp-danger-line)',
            color: 'var(--twp-danger)',
          }}
        >
          <AlertCircle className="w-4 h-4 shrink-0" strokeWidth={1.5} />
          <span>{error}</span>
        </div>
      )}

      {/* Main Profile Form (Strictly 4 Privacy-First fields) */}
      <div className="twp-card p-6">
        <form onSubmit={handleSubmit} className="space-y-5">
          {/* Avatar Section */}
          <div
            className="flex flex-col sm:flex-row items-center gap-5 pb-5 border-b"
            style={{ borderColor: 'var(--twp-line)' }}
          >
            <div className="relative shrink-0">
              <img
                src={
                  avatarUrl ||
                  `https://api.dicebear.com/7.x/bottts/svg?seed=${user?.username || 'user'}`
                }
                alt="Ảnh đại diện"
                className="w-20 h-20 rounded-full object-cover border"
                style={{
                  backgroundColor: 'var(--twp-raised)',
                  borderColor: 'var(--twp-line-strong)',
                }}
              />
              <label
                className="absolute bottom-0 right-0 w-7 h-7 rounded-full flex items-center justify-center cursor-pointer border transition-colors duration-150"
                style={{
                  backgroundColor: 'var(--twp-accent)',
                  color: 'var(--twp-accent-on)',
                  borderColor: 'var(--twp-card)',
                }}
                title="Tải ảnh đại diện mới"
              >
                <Camera className="w-3.5 h-3.5" strokeWidth={1.5} />
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleAvatarFile}
                  className="hidden"
                />
              </label>
            </div>

            <div className="flex-1 w-full space-y-2 text-center sm:text-left">
              <div>
                <h4 className="text-[15px] font-medium" style={{ color: 'var(--twp-text)' }}>
                  {fullName || user?.username}
                </h4>
                <div
                  className="flex items-center justify-center sm:justify-start gap-2 text-[12px] mt-0.5"
                  style={{ color: 'var(--twp-text-muted)' }}
                >
                  <span>
                    Quyền hệ thống:{' '}
                    <span className="font-medium" style={{ color: 'var(--twp-text-2)' }}>
                      {user?.role === 'ADMIN' ? 'Admin' : 'Member'}
                    </span>
                  </span>
                  <span aria-hidden="true">·</span>
                  <span>
                    Vai trò nhóm:{' '}
                    <span className="font-medium" style={{ color: 'var(--twp-accent-ink)' }}>
                      {TEAM_ROLE_LABELS[user?.teamRole] || 'Member'}
                    </span>
                  </span>
                </div>
              </div>

              <div>
                <label className="twp-label text-[12px]">Đường dẫn ảnh đại diện</label>
                <input
                  type="text"
                  value={avatarUrl}
                  onChange={(e) => setAvatarUrl(e.target.value)}
                  placeholder="https://..."
                  className="twp-input"
                />
              </div>
            </div>
          </div>

          {/* Full Name */}
          <div>
            <label className="twp-label">Họ và tên sinh viên *</label>
            <div className="relative">
              <User
                className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                style={{ color: 'var(--twp-text-muted)' }}
                strokeWidth={1.5}
              />
              <input
                type="text"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                required
                className="twp-input pl-9"
              />
            </div>
          </div>

          {/* Email */}
          <div>
            <label className="twp-label">Địa chỉ email *</label>
            <div className="relative">
              <Mail
                className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                style={{ color: 'var(--twp-text-muted)' }}
                strokeWidth={1.5}
              />
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                className="twp-input pl-9"
              />
            </div>
          </div>

          {/* Student Code */}
          <div>
            <label className="twp-label">Mã số sinh viên (MSSV) *</label>
            <div className="relative">
              <Hash
                className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                style={{ color: 'var(--twp-text-muted)' }}
                strokeWidth={1.5}
              />
              <input
                type="text"
                value={studentCode}
                onChange={(e) => setStudentCode(e.target.value)}
                required
                className="twp-input pl-9 uppercase font-mono"
              />
            </div>
          </div>

          <div
            className="pt-4 border-t flex items-center justify-end"
            style={{ borderColor: 'var(--twp-line)' }}
          >
            <button type="submit" disabled={loading} className="twp-btn-primary">
              <Save className="w-4 h-4" strokeWidth={1.5} />
              <span>{loading ? 'Đang lưu' : 'Lưu thay đổi'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default ProfilePage;
