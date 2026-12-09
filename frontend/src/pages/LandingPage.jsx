import React, { useCallback, useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import ConstellationMesh from '../components/lucian/ConstellationMesh';
import MagneticArrowButton from '../components/lucian/MagneticArrowButton';
import LoginModalCard from '../components/auth/LoginModalCard';
import { Layers, CheckCircle2, Clock, CalendarClock, ShieldCheck, Kanban } from 'lucide-react';

const PREVIEW_TASKS = [
  {
    code: 'TWP-014',
    title: 'Hoàn thiện API tính phần trăm tiến độ theo Phase',
    owner: 'Minh Khoa',
    status: 'Done',
    dot: '#4CC38A',
  },
  {
    code: 'TWP-015',
    title: 'Kiểm tra phân quyền duyệt bài đúng Assigner',
    owner: 'Gia Hân',
    status: 'Reviewing',
    dot: '#2DD4BF',
  },
  {
    code: 'TWP-016',
    title: 'Ghép lịch học tuần tìm ca rảnh chung của nhóm',
    owner: 'Đức Anh',
    status: 'Processing',
    dot: '#6EA8FE',
  },
];

const LandingPage = () => {
  const navigate = useNavigate();
  const { isAuthenticated, user } = useAuth();

  // Modal lifecycle: 'closed' | 'opening' | 'open' | 'closing'
  const [modalPhase, setModalPhase] = useState('closed');
  const openTimerRef = useRef(0);
  const closeTimerRef = useRef(0);
  const rafRef = useRef(0);

  const triggerOpenModal = useCallback((withButtonDelay = false) => {
    window.clearTimeout(openTimerRef.current);
    window.clearTimeout(closeTimerRef.current);
    window.cancelAnimationFrame(rafRef.current);

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const delay = withButtonDelay && !reducedMotion ? 220 : 0;

    openTimerRef.current = window.setTimeout(() => {
      setModalPhase('opening');
      rafRef.current = window.requestAnimationFrame(() => {
        rafRef.current = window.requestAnimationFrame(() => {
          setModalPhase('open');
        });
      });
    }, delay);
  }, []);

  const closeModal = useCallback(() => {
    window.clearTimeout(openTimerRef.current);
    window.clearTimeout(closeTimerRef.current);
    window.cancelAnimationFrame(rafRef.current);

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reducedMotion) {
      setModalPhase('closed');
      return;
    }

    setModalPhase('closing');
    closeTimerRef.current = window.setTimeout(() => {
      setModalPhase('closed');
    }, 220);
  }, []);

  useEffect(() => {
    return () => {
      window.clearTimeout(openTimerRef.current);
      window.clearTimeout(closeTimerRef.current);
      window.cancelAnimationFrame(rafRef.current);
    };
  }, []);

  const isModalMounted = modalPhase !== 'closed';
  const isModalVisible = modalPhase === 'open';
  const isModalClosing = modalPhase === 'closing';

  useEffect(() => {
    if (!isModalMounted) return undefined;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') {
        closeModal();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isModalMounted, closeModal]);

  const handleNavigateWithMotion = (targetPath) => {
    const rm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (rm) {
      navigate(targetPath);
      return;
    }
    window.setTimeout(() => {
      navigate(targetPath);
    }, 260);
  };

  const handleEnterApp = () => {
    if (isAuthenticated) {
      handleNavigateWithMotion(user?.role === 'ADMIN' ? '/admin/dashboard' : '/workspace');
    } else {
      triggerOpenModal(true);
    }
  };

  return (
    <div
      className="min-h-screen flex flex-col relative overflow-hidden"
      style={{ backgroundColor: '#141415', color: '#EDEDED' }}
    >
      {/* Interactive Constellation Mesh Background (Lucian #341 — untouched) */}
      <ConstellationMesh fullscreen />

      {/* Quiet Top Navigation */}
      <header
        className={`twp-landing-stage relative z-10 w-full max-w-[1280px] mx-auto px-6 h-16 flex items-center justify-between ${
          isModalVisible ? 'is-receded' : ''
        }`}
        aria-hidden={isModalVisible}
      >
        <div className="flex items-center gap-3">
          <div
            className="w-8 h-8 rounded-lg flex items-center justify-center shrink-0"
            style={{ backgroundColor: '#0F766E', color: '#FFFFFF' }}
          >
            <Layers className="w-4 h-4" strokeWidth={1.5} />
          </div>
          <span className="text-[16px] font-medium tracking-normal text-[#EDEDED]">
            Team Workspace Portal
          </span>
          <span
            className="hidden sm:inline-flex items-center px-2 py-0.5 rounded font-mono text-[12px] leading-4"
            style={{
              backgroundColor: 'rgba(237, 237, 237, 0.06)',
              border: '1px solid rgba(237, 237, 237, 0.1)',
              color: '#A1A1A6',
            }}
          >
            TWP
          </span>
        </div>

        <div className="flex items-center gap-4">
          {isAuthenticated ? (
            <button
              type="button"
              onClick={() => triggerOpenModal(false)}
              className="text-[14px] font-normal text-[#A1A1A6] hover:text-[#EDEDED] transition-colors duration-150"
            >
              Đổi tài khoản
            </button>
          ) : (
            <button
              type="button"
              onClick={() => triggerOpenModal(false)}
              className="text-[14px] font-medium text-[#EDEDED] hover:text-[#5EEAD4] transition-colors duration-150"
            >
              Đăng nhập
            </button>
          )}
        </div>
      </header>

      {/* Asymmetric Split Hero */}
      <main
        className={`twp-landing-stage flex-1 relative z-10 w-full max-w-[1280px] mx-auto px-6 py-12 lg:py-16 flex flex-col justify-center ${
          isModalVisible ? 'is-receded' : ''
        }`}
        aria-hidden={isModalVisible}
      >
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          {/* Left Column: Concrete Product Statement + Actions */}
          <div className="lg:col-span-6 text-left space-y-6">
            <h1 className="text-[36px] sm:text-[48px] lg:text-[52px] font-medium leading-[1.08] tracking-[-0.02em] text-[#EDEDED]">
              Không gian điều phối đồ án cho nhóm 3–5 sinh viên
            </h1>

            <p className="text-[16px] sm:text-[18px] font-normal leading-7 text-[#A1A1A6] max-w-[34rem]">
              Theo dõi tiến độ theo từng Phase, duyệt bài theo đúng người giao việc, ghép lịch học tìm giờ rảnh chung và lưu biên bản họp tập trung
            </p>

            {/* Primary + Optional Secondary Action */}
            <div className="pt-2 flex flex-wrap items-center gap-4">
              {isAuthenticated ? (
                <>
                  <MagneticArrowButton
                    theme="dark"
                    label={`Vào Workspace (${user?.username})`}
                    activeLabel="Đang mở Workspace"
                    onClick={handleEnterApp}
                  />
                  <button
                    type="button"
                    onClick={() => triggerOpenModal(false)}
                    className="h-11 px-4 rounded-lg text-[14px] font-medium text-[#EDEDED] border transition-colors duration-150 hover:bg-[#222225]"
                    style={{
                      backgroundColor: 'rgba(25, 25, 27, 0.85)',
                      borderColor: 'rgba(237, 237, 237, 0.14)',
                    }}
                  >
                    Đăng nhập tài khoản khác
                  </button>
                </>
              ) : (
                <MagneticArrowButton
                  theme="dark"
                  label="Đăng nhập"
                  activeLabel="Đang mở"
                  onClick={() => triggerOpenModal(true)}
                />
              )}
            </div>

            <p className="text-[13px] leading-5 text-[#85858B]">
              Cổng nội bộ không mở đăng ký công khai · Tài khoản do Admin cấp sẵn
            </p>
          </div>

          {/* Right Column: Live Coded Product Preview Moment */}
          <div className="lg:col-span-6">
            <div
              className="rounded-[10px] border overflow-hidden"
              style={{
                backgroundColor: 'rgba(25, 25, 27, 0.94)',
                borderColor: 'rgba(237, 237, 237, 0.10)',
                boxShadow: '0 16px 40px rgba(0, 0, 0, 0.45)',
              }}
            >
              {/* Preview Window Bar */}
              <div
                className="px-5 py-3 border-b flex items-center justify-between"
                style={{
                  backgroundColor: 'rgba(15, 15, 16, 0.85)',
                  borderColor: 'rgba(237, 237, 237, 0.08)',
                }}
              >
                <div className="flex items-center gap-2">
                  <span className="font-mono text-[12px] font-medium text-[#5EEAD4]">P2</span>
                  <span className="text-[13px] font-medium text-[#EDEDED]">
                    Giai đoạn 2 · Xây dựng hệ thống & Review
                  </span>
                </div>
                <span className="font-mono text-[12px] twp-tabular text-[#A1A1A6]">
                  10/03 – 31/03
                </span>
              </div>

              {/* Preview Phase Progress Block */}
              <div className="p-5 space-y-5">
                <div className="flex items-end justify-between gap-4">
                  <div>
                    <div className="text-[12px] text-[#85858B]">Tiến độ tính theo Review & Done</div>
                    <div className="mt-1 flex items-baseline gap-2">
                      <span className="text-[32px] font-medium leading-none font-mono twp-tabular text-[#EDEDED]">
                        67%
                      </span>
                      <span className="text-[13px] font-mono twp-tabular text-[#5EEAD4]">
                        2/3 hoàn tất
                      </span>
                    </div>
                  </div>
                  <div className="text-right text-[12px] text-[#A1A1A6] font-mono twp-tabular">
                    <div>Assigner duyệt</div>
                    <div className="text-[#85858B]">4 thành viên</div>
                  </div>
                </div>

                {/* Single-accent progress track */}
                <div
                  className="w-full h-2 rounded-full overflow-hidden"
                  style={{ backgroundColor: '#222225' }}
                >
                  <div
                    className="h-full rounded-full"
                    style={{ width: '67%', backgroundColor: '#14B8A6' }}
                  />
                </div>

                {/* Task Rows inside Preview */}
                <div
                  className="divide-y rounded-md border overflow-hidden"
                  style={{
                    borderColor: 'rgba(237, 237, 237, 0.08)',
                    backgroundColor: '#141415',
                  }}
                >
                  {PREVIEW_TASKS.map((item) => (
                    <div
                      key={item.code}
                      className="px-4 py-3 flex items-center justify-between gap-3"
                      style={{ borderColor: 'rgba(237, 237, 237, 0.06)' }}
                    >
                      <div className="min-w-0 flex items-center gap-3">
                        <span
                          className="shrink-0 px-1.5 py-0.5 rounded font-mono text-[12px] text-[#EDEDED]"
                          style={{
                            backgroundColor: '#222225',
                            border: '1px solid rgba(237, 237, 237, 0.08)',
                            borderBottomColor: 'rgba(45, 212, 191, 0.35)',
                          }}
                        >
                          {item.code}
                        </span>
                        <div className="min-w-0">
                          <div className="text-[13px] font-medium text-[#EDEDED] truncate">
                            {item.title}
                          </div>
                          <div className="text-[12px] text-[#85858B]">{item.owner}</div>
                        </div>
                      </div>
                      <span className="shrink-0 inline-flex items-center gap-2 text-[12px] font-mono text-[#A1A1A6]">
                        <span
                          className="w-2 h-2 rounded-full"
                          style={{ backgroundColor: item.dot }}
                        />
                        {item.status}
                      </span>
                    </div>
                  ))}
                </div>

                {/* Compact Schedule Strip */}
                <div
                  className="px-4 py-3 rounded-md border flex items-center justify-between gap-3 text-[12px]"
                  style={{
                    backgroundColor: 'rgba(20, 184, 166, 0.08)',
                    borderColor: 'rgba(45, 212, 191, 0.22)',
                  }}
                >
                  <div className="flex items-center gap-2 text-[#EDEDED]">
                    <Clock className="w-4 h-4 text-[#5EEAD4] shrink-0" strokeWidth={1.5} />
                    <span>Khung giờ cả nhóm cùng rảnh gần nhất</span>
                  </div>
                  <span className="font-mono font-medium twp-tabular text-[#5EEAD4] shrink-0">
                    Thứ 5 · 15:30 – 17:45
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Quiet 3-column Capabilities Strip */}
        <div
          className="mt-12 pt-8 border-t grid grid-cols-1 md:grid-cols-3 gap-8 text-left"
          style={{ borderColor: 'rgba(237, 237, 237, 0.08)' }}
        >
          <div className="space-y-2">
            <div className="flex items-center gap-2 text-[#EDEDED]">
              <Kanban className="w-4 h-4 text-[#85858B] shrink-0" strokeWidth={1.5} />
              <h2 className="text-[14px] font-medium">Quy trình 5 trạng thái</h2>
            </div>
            <p className="text-[13px] leading-5 text-[#A1A1A6]">
              Back Log, Processing, Pending, Reviewing và Done kèm cảnh báo quá hạn theo hai cấp độ
            </p>
          </div>

          <div className="space-y-2">
            <div className="flex items-center gap-2 text-[#EDEDED]">
              <ShieldCheck className="w-4 h-4 text-[#85858B] shrink-0" strokeWidth={1.5} />
              <h2 className="text-[14px] font-medium">Phân quyền duyệt rõ ràng</h2>
            </div>
            <p className="text-[13px] leading-5 text-[#A1A1A6]">
              Chỉ người tạo công việc mới có quyền nhận xét và duyệt hoàn thành trong bảng tiến độ Phase
            </p>
          </div>

          <div className="space-y-2">
            <div className="flex items-center gap-2 text-[#EDEDED]">
              <CalendarClock className="w-4 h-4 text-[#85858B] shrink-0" strokeWidth={1.5} />
              <h2 className="text-[14px] font-medium">Thời khóa biểu & Biên bản họp</h2>
            </div>
            <p className="text-[13px] leading-5 text-[#A1A1A6]">
              Đối chiếu lịch học tuần để lọc ca rảnh chung, lưu ghi chú họp và thống kê thời gian tham dự
            </p>
          </div>
        </div>
      </main>

      <footer
        className={`twp-landing-stage relative z-10 w-full max-w-[1280px] mx-auto px-6 py-5 border-t flex flex-wrap items-center justify-between gap-2 text-[12px] text-[#85858B] ${
          isModalVisible ? 'is-receded' : ''
        }`}
        style={{ borderColor: 'rgba(237, 237, 237, 0.08)' }}
      >
        <span>© 2026 Team Workspace Portal TWP</span>
        <span className="inline-flex items-center gap-1.5">
          <CheckCircle2 className="w-3.5 h-3.5 text-[#85858B]" strokeWidth={1.5} />
          <span>Hồ sơ tối giản Privacy-First</span>
        </span>
      </footer>

      {/* Rising Login Modal over Constellation Mesh */}
      {isModalMounted && (
        <div
          className={`twp-login-backdrop ${isModalVisible ? 'is-open' : ''} ${isModalClosing ? 'is-closing' : ''}`}
          role="dialog"
          aria-modal="true"
          aria-labelledby="twp-login-modal-title"
          onMouseDown={(e) => {
            if (e.target === e.currentTarget) {
              closeModal();
            }
          }}
        >
          <div className="twp-login-sheet">
            <LoginModalCard isModal onClose={closeModal} autoFocus={isModalVisible} />
          </div>
        </div>
      )}
    </div>
  );
};

export default LandingPage;
