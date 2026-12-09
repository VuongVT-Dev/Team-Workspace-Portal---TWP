import React, { useEffect, useRef, useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import MagneticArrowButton from '../lucian/MagneticArrowButton';
import { Layers, Lock, User, AlertCircle, ArrowLeft, X, Eye, EyeOff } from 'lucide-react';
import './LoginModalCard.css';

const LoginModalCard = ({ isModal = false, onClose, autoFocus = false }) => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const usernameRef = useRef(null);

  const { login } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (!autoFocus) return undefined;
    const timer = window.setTimeout(() => {
      usernameRef.current?.focus({ preventScroll: true });
    }, 200);
    return () => window.clearTimeout(timer);
  }, [autoFocus]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const loggedInUser = await login(username, password);
      if (loggedInUser?.role === 'ADMIN') {
        navigate('/admin/dashboard');
      } else {
        navigate('/workspace');
      }
    } catch (err) {
      console.error(err);
      const msg =
        err.response?.data?.message || 'Đăng nhập không thành công. Kiểm tra lại tên đăng nhập và mật khẩu';
      setError(msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      data-login-card="true"
      className="relative z-10 max-w-md w-full rounded-[10px] p-6 border text-left"
      style={{
        backgroundColor: 'var(--twp-card)',
        borderColor: 'var(--twp-line-strong)',
        boxShadow: 'var(--twp-shadow-float)',
        color: 'var(--twp-text)',
      }}
    >
      {/* Top Action Row */}
      <div className="mb-6 flex items-center justify-between">
        {isModal ? (
          <button
            type="button"
            onClick={onClose}
            className="inline-flex items-center gap-2 text-[13px] font-medium transition-colors duration-150"
            style={{ color: 'var(--twp-text-2)' }}
          >
            <ArrowLeft className="w-4 h-4" strokeWidth={1.5} />
            <span>Quay lại</span>
          </button>
        ) : (
          <Link
            to="/"
            className="inline-flex items-center gap-2 text-[13px] font-medium transition-colors duration-150"
            style={{ color: 'var(--twp-text-2)' }}
          >
            <ArrowLeft className="w-4 h-4" strokeWidth={1.5} />
            <span>Quay lại</span>
          </Link>
        )}

        {isModal && (
          <button
            type="button"
            onClick={onClose}
            aria-label="Đóng khung đăng nhập"
            className="w-8 h-8 rounded-lg flex items-center justify-center transition-colors duration-150"
            style={{ color: 'var(--twp-text-muted)' }}
          >
            <X className="w-4 h-4" strokeWidth={1.5} />
          </button>
        )}
      </div>

      {/* Flat Brand Header */}
      <div className="mb-6 space-y-2">
        <div className="flex items-center gap-3">
          <div
            className="w-9 h-9 rounded-lg flex items-center justify-center shrink-0"
            style={{ backgroundColor: 'var(--twp-accent)', color: 'var(--twp-accent-on)' }}
          >
            <Layers className="w-4 h-4" strokeWidth={1.5} />
          </div>
          <div>
            <h2
              id="twp-login-modal-title"
              className="text-[20px] font-medium leading-6"
              style={{ color: 'var(--twp-text)' }}
            >
              Đăng nhập TWP
            </h2>
            <p className="text-[13px] leading-5" style={{ color: 'var(--twp-text-muted)' }}>
              Cổng thông tin nội bộ nhóm đồ án tốt nghiệp
            </p>
          </div>
        </div>
      </div>

      {error && (
        <div
          className="mb-4 p-3 rounded-lg border flex items-start gap-2 text-[13px] leading-5"
          style={{
            backgroundColor: 'var(--twp-danger-soft)',
            borderColor: 'var(--twp-danger-line)',
            color: 'var(--twp-danger)',
          }}
        >
          <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" strokeWidth={1.5} />
          <span>{error}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="twp-label" htmlFor="twp-login-username">
            Tên đăng nhập
          </label>
          <div className="relative">
            <User
              className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
              style={{ color: 'var(--twp-text-muted)' }}
              strokeWidth={1.5}
            />
            <input
              id="twp-login-username"
              ref={usernameRef}
              type="text"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              autoComplete="username"
              required
              className="twp-input pl-9"
              placeholder="Tên đăng nhập"
            />
          </div>
        </div>

        <div>
          <label className="twp-label" htmlFor="twp-login-password">
            Mật khẩu
          </label>
          <div className="relative">
            <Lock
              className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
              style={{ color: 'var(--twp-text-muted)' }}
              strokeWidth={1.5}
            />
            <input
              id="twp-login-password"
              type={showPassword ? 'text' : 'password'}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              autoComplete="current-password"
              required
              className="twp-input pl-9 pr-10"
              placeholder="Mật khẩu"
            />
            <button
              type="button"
              onClick={() => setShowPassword((prev) => !prev)}
              aria-label={showPassword ? 'Ẩn mật khẩu' : 'Hiện mật khẩu'}
              className="absolute right-2 top-1/2 -translate-y-1/2 w-7 h-7 rounded-md flex items-center justify-center transition-colors duration-150"
              style={{ color: 'var(--twp-text-muted)' }}
            >
              {showPassword ? (
                <EyeOff className="w-4 h-4" strokeWidth={1.5} />
              ) : (
                <Eye className="w-4 h-4" strokeWidth={1.5} />
              )}
            </button>
          </div>
        </div>

        <div className="pt-2">
          <MagneticArrowButton
            type="submit"
            variant="form"
            label="Đăng nhập vào TWP"
            activeLabel="Đang xác thực"
            disabled={loading}
            busy={loading}
          />
        </div>
      </form>

      <div
        className="mt-5 pt-4 border-t text-[12px] leading-4"
        style={{
          borderColor: 'var(--twp-line)',
          color: 'var(--twp-text-muted)',
        }}
      >
        Tài khoản được cấp trực tiếp bởi Admin, không hỗ trợ đăng ký công khai
      </div>
    </div>
  );
};

export default LoginModalCard;
