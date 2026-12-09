import React, { useState, useEffect } from 'react';
import { scheduleApi } from '../api/scheduleApi';
import { useAuth } from '../context/AuthContext';
import {
  CheckCircle2,
  Clock,
  BookOpen,
  Coffee,
  X,
} from 'lucide-react';

const ScheduleLeavePage = () => {
  const { user: currentUser } = useAuth();
  const [grid, setGrid] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showFreeOnly, setShowFreeOnly] = useState(false);
  const [modalSlot, setModalSlot] = useState(null);
  const [slotType, setSlotType] = useState('CLASS');
  const [subjectOrReason, setSubjectOrReason] = useState('');

  const days = [
    { code: 'MON', label: 'Thứ 2' },
    { code: 'TUE', label: 'Thứ 3' },
    { code: 'WED', label: 'Thứ 4' },
    { code: 'THU', label: 'Thứ 5' },
    { code: 'FRI', label: 'Thứ 6' },
    { code: 'SAT', label: 'Thứ 7' },
    { code: 'SUN', label: 'Chủ nhật' },
  ];

  const shifts = [
    { code: 'MORNING_1', tag: 'S1', label: 'Ca 1', time: '07:00 – 09:15' },
    { code: 'MORNING_2', tag: 'S2', label: 'Ca 2', time: '09:30 – 11:45' },
    { code: 'AFTERNOON_1', tag: 'S3', label: 'Ca 3', time: '13:00 – 15:15' },
    { code: 'AFTERNOON_2', tag: 'S4', label: 'Ca 4', time: '15:30 – 17:45' },
    { code: 'EVENING', tag: 'S5', label: 'Ca tối', time: 'Sau 18:00' },
  ];

  const fetchSchedule = async () => {
    setLoading(true);
    try {
      const res = await scheduleApi.getSchedules();
      if (res?.data) {
        setGrid(res.data);
      }
    } catch (err) {
      console.error('Failed to load schedule', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSchedule();
  }, []);

  const handleCellClick = (dayCode, shiftCode, myEntry) => {
    if (myEntry) {
      if (window.confirm('Xóa lịch bận của bạn tại khung giờ này?')) {
        toggleSchedule(dayCode, shiftCode, myEntry.type, '');
      }
    } else {
      setModalSlot({ dayCode, shiftCode });
      setSlotType('CLASS');
      setSubjectOrReason('');
    }
  };

  const toggleSchedule = async (dayCode, shiftCode, type, reason) => {
    try {
      await scheduleApi.toggleSchedule({
        dayOfWeek: dayCode,
        shift: shiftCode,
        type,
        subjectOrReason: reason,
      });
      fetchSchedule();
      setModalSlot(null);
    } catch (err) {
      alert(err.response?.data?.message || 'Không thể cập nhật lịch');
    }
  };

  const getSlot = (dayCode, shiftCode) => {
    return (
      grid.find((g) => g.dayOfWeek === dayCode && g.shift === shiftCode) || {
        busyMembers: [],
        isAllFree: true,
      }
    );
  };

  const freeSlotsCount = shifts.reduce((total, shift) => {
    return (
      total +
      days.filter((day) => getSlot(day.code, shift.code).busyMembers.length === 0).length
    );
  }, 0);

  return (
    <div className="twp-page-enter space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="space-y-1">
          <h2 className="text-[24px] font-medium leading-8" style={{ color: 'var(--twp-text)' }}>
            Thời khóa biểu & Giờ rảnh chung
          </h2>
          <p className="text-[13px] leading-5" style={{ color: 'var(--twp-text-muted)' }}>
            Đánh dấu các ca học hoặc nghỉ phép trong tuần để đối chiếu khung giờ họp chung của nhóm
          </p>
        </div>

        <div className="flex items-center gap-3 self-start md:self-auto">
          <span
            className="text-[12px] font-mono twp-tabular"
            style={{ color: 'var(--twp-text-muted)' }}
          >
            {loading ? '—' : `${freeSlotsCount}/35 ca rảnh chung`}
          </span>
          <button
            onClick={() => setShowFreeOnly(!showFreeOnly)}
            className={showFreeOnly ? 'twp-btn-primary' : 'twp-btn-secondary'}
          >
            <CheckCircle2 className="w-4 h-4" strokeWidth={1.5} />
            <span>Chỉ xem ca rảnh chung</span>
          </button>
        </div>
      </div>

      {/* Quiet Grid Legend */}
      <div className="twp-card px-4 py-3 flex flex-wrap items-center justify-between gap-4 text-[12px]">
        <div className="flex flex-wrap items-center gap-5" style={{ color: 'var(--twp-text-2)' }}>
          <div className="flex items-center gap-2">
            <span
              className="w-2.5 h-2.5 rounded-sm border"
              style={{
                backgroundColor: 'var(--twp-info-soft)',
                borderColor: 'var(--twp-info-line)',
              }}
            />
            <span>Lịch học</span>
          </div>
          <div className="flex items-center gap-2">
            <span
              className="w-2.5 h-2.5 rounded-sm border"
              style={{
                backgroundColor: 'var(--twp-warning-soft)',
                borderColor: 'var(--twp-warning-line)',
              }}
            />
            <span>Nghỉ phép / Bận cá nhân</span>
          </div>
          <div className="flex items-center gap-2">
            <span
              className="w-2.5 h-2.5 rounded-sm border"
              style={{
                backgroundColor: 'var(--twp-accent-soft)',
                borderColor: 'var(--twp-accent-line)',
              }}
            />
            <span className="font-medium" style={{ color: 'var(--twp-accent-ink)' }}>
              Cả nhóm cùng rảnh
            </span>
          </div>
        </div>
        <span style={{ color: 'var(--twp-text-muted)' }}>
          Nhấn vào một ô để đăng ký hoặc xóa lịch bận của bạn
        </span>
      </div>

      {/* 7 x 5 Weekly Interactive Matrix (Moment #2) */}
      <div className="twp-card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-center border-collapse min-w-[820px]">
            <thead>
              <tr
                className="border-b text-[12px]"
                style={{
                  backgroundColor: 'var(--twp-raised)',
                  borderColor: 'var(--twp-line)',
                }}
              >
                <th
                  className="py-3 px-4 w-40 text-left font-medium"
                  style={{ color: 'var(--twp-text-muted)' }}
                >
                  Khung giờ
                </th>
                {days.map((d) => (
                  <th
                    key={d.code}
                    className="py-3 px-2 border-l font-medium"
                    style={{ borderColor: 'var(--twp-line)' }}
                  >
                    <span className="block text-[13px]" style={{ color: 'var(--twp-text)' }}>
                      {d.label}
                    </span>
                    <span
                      className="text-[11px] font-mono"
                      style={{ color: 'var(--twp-text-muted)' }}
                    >
                      {d.code}
                    </span>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y" style={{ borderColor: 'var(--twp-line)' }}>
              {shifts.map((shift) => (
                <tr key={shift.code} style={{ borderColor: 'var(--twp-line)' }}>
                  {/* Shift Label Column */}
                  <td
                    className="p-3 text-left align-middle"
                    style={{ backgroundColor: 'var(--twp-raised)' }}
                  >
                    <div className="flex items-center gap-2">
                      <span className="twp-code-tag">{shift.tag}</span>
                      <span
                        className="text-[13px] font-medium"
                        style={{ color: 'var(--twp-text)' }}
                      >
                        {shift.label}
                      </span>
                    </div>
                    <div
                      className="text-[12px] font-mono twp-tabular flex items-center gap-1.5 mt-1"
                      style={{ color: 'var(--twp-text-muted)' }}
                    >
                      <Clock className="w-3.5 h-3.5 shrink-0" strokeWidth={1.5} />
                      <span>{shift.time}</span>
                    </div>
                  </td>

                  {/* 7 Days Columns */}
                  {days.map((day) => {
                    const slot = getSlot(day.code, shift.code);
                    const isAllFree = slot.busyMembers.length === 0;
                    const myEntry = slot.busyMembers.find((m) => m.userId === currentUser?.id);

                    if (showFreeOnly && !isAllFree) {
                      return (
                        <td
                          key={day.code}
                          className="p-2 border-l select-none"
                          style={{
                            borderColor: 'var(--twp-line)',
                            backgroundColor: 'var(--twp-bg)',
                          }}
                        >
                          <span className="text-[12px]" style={{ color: 'var(--twp-text-muted)' }}>
                            —
                          </span>
                        </td>
                      );
                    }

                    return (
                      <td
                        key={day.code}
                        onClick={() => handleCellClick(day.code, shift.code, myEntry)}
                        className="p-2 border-l align-top cursor-pointer relative group transition-colors duration-150"
                        style={{
                          borderColor: 'var(--twp-line)',
                          backgroundColor: isAllFree ? 'var(--twp-accent-soft)' : 'var(--twp-card)',
                        }}
                      >
                        {isAllFree ? (
                          <div className="py-4 flex items-center justify-center gap-1.5">
                            <span
                              className="w-1.5 h-1.5 rounded-full shrink-0"
                              style={{ backgroundColor: 'var(--twp-accent)' }}
                            />
                            <span
                              className="text-[12px] font-medium"
                              style={{ color: 'var(--twp-accent-ink)' }}
                            >
                              Rảnh chung
                            </span>
                          </div>
                        ) : (
                          <div className="space-y-1.5 text-left min-h-[52px]">
                            {slot.busyMembers.map((m) => {
                              const isClass = m.type === 'CLASS';
                              return (
                                <div
                                  key={m.userId}
                                  className="flex items-center gap-1.5 px-2 py-1 rounded-md text-[12px] border"
                                  style={{
                                    backgroundColor: isClass
                                      ? 'var(--twp-info-soft)'
                                      : 'var(--twp-warning-soft)',
                                    color: isClass ? 'var(--twp-info)' : 'var(--twp-warning)',
                                    borderColor: isClass
                                      ? 'var(--twp-info-line)'
                                      : 'var(--twp-warning-line)',
                                  }}
                                  title={`${m.fullName}: ${
                                    m.subjectOrReason || (isClass ? 'Lịch học' : 'Nghỉ phép')
                                  }`}
                                >
                                  <img
                                    src={
                                      m.avatarUrl ||
                                      `https://api.dicebear.com/7.x/bottts/svg?seed=${m.userId}`
                                    }
                                    alt={m.fullName}
                                    className="w-4 h-4 rounded-full shrink-0 object-cover"
                                  />
                                  <span className="truncate font-medium">{m.fullName}</span>
                                </div>
                              );
                            })}
                          </div>
                        )}

                        {/* Hover action hint */}
                        <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-150 pointer-events-none flex items-center justify-center bg-[var(--twp-card)]/75">
                          <span
                            className="text-[11px] font-medium px-2 py-1 rounded-md border"
                            style={{
                              backgroundColor: 'var(--twp-card)',
                              borderColor: 'var(--twp-line-strong)',
                              color: 'var(--twp-text)',
                            }}
                          >
                            {myEntry ? 'Xóa lịch bận' : 'Đăng ký bận'}
                          </span>
                        </div>
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal Đăng Ký Khung Giờ */}
      {modalSlot && (
        <div className="twp-modal-backdrop">
          <div className="twp-modal max-w-sm">
            <div
              className="px-6 py-4 border-b flex items-center justify-between"
              style={{
                backgroundColor: 'var(--twp-raised)',
                borderColor: 'var(--twp-line)',
              }}
            >
              <div>
                <h4 className="text-[15px] font-medium" style={{ color: 'var(--twp-text)' }}>
                  Đăng ký khung giờ bận
                </h4>
                <p
                  className="text-[12px] font-mono mt-0.5"
                  style={{ color: 'var(--twp-text-muted)' }}
                >
                  {modalSlot.dayCode} · {modalSlot.shiftCode}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setModalSlot(null)}
                className="w-8 h-8 rounded-lg flex items-center justify-center transition-colors duration-150 hover:bg-[var(--twp-card)]"
                style={{ color: 'var(--twp-text-muted)' }}
                aria-label="Đóng"
              >
                <X className="w-4 h-4" strokeWidth={1.5} />
              </button>
            </div>

            <div className="p-6 space-y-4">
              <div>
                <label className="twp-label">Loại lịch</label>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setSlotType('CLASS')}
                    className="h-10 px-3 rounded-lg border flex items-center justify-center gap-2 text-[13px] font-medium transition-colors duration-150"
                    style={
                      slotType === 'CLASS'
                        ? {
                            backgroundColor: 'var(--twp-info-soft)',
                            borderColor: 'var(--twp-info-line)',
                            color: 'var(--twp-info)',
                          }
                        : {
                            backgroundColor: 'var(--twp-card)',
                            borderColor: 'var(--twp-line-strong)',
                            color: 'var(--twp-text-2)',
                          }
                    }
                  >
                    <BookOpen className="w-4 h-4" strokeWidth={1.5} />
                    <span>Lịch học</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setSlotType('LEAVE')}
                    className="h-10 px-3 rounded-lg border flex items-center justify-center gap-2 text-[13px] font-medium transition-colors duration-150"
                    style={
                      slotType === 'LEAVE'
                        ? {
                            backgroundColor: 'var(--twp-warning-soft)',
                            borderColor: 'var(--twp-warning-line)',
                            color: 'var(--twp-warning)',
                          }
                        : {
                            backgroundColor: 'var(--twp-card)',
                            borderColor: 'var(--twp-line-strong)',
                            color: 'var(--twp-text-2)',
                          }
                    }
                  >
                    <Coffee className="w-4 h-4" strokeWidth={1.5} />
                    <span>Nghỉ phép</span>
                  </button>
                </div>
              </div>

              <div>
                <label className="twp-label">Môn học hoặc lý do (tùy chọn)</label>
                <input
                  type="text"
                  value={subjectOrReason}
                  onChange={(e) => setSubjectOrReason(e.target.value)}
                  placeholder="Ví dụ: Học Kỹ thuật phần mềm"
                  className="twp-input"
                />
              </div>

              <div
                className="pt-4 border-t flex items-center justify-end gap-2"
                style={{ borderColor: 'var(--twp-line)' }}
              >
                <button
                  type="button"
                  onClick={() => setModalSlot(null)}
                  className="twp-btn-secondary"
                >
                  Hủy
                </button>
                <button
                  type="button"
                  onClick={() =>
                    toggleSchedule(modalSlot.dayCode, modalSlot.shiftCode, slotType, subjectOrReason)
                  }
                  className="twp-btn-primary"
                >
                  Lưu lịch
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ScheduleLeavePage;
