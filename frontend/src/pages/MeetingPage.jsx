import React, { useState, useEffect } from 'react';
import { meetingApi } from '../api/meetingApi';
import { authApi } from '../api/authApi';
import LucianDropdown from '../components/lucian/LucianDropdown';
import {
  Video,
  ExternalLink,
  Plus,
  Clock,
  FileText,
  Users,
  CheckCircle2,
  Save,
  Calendar,
  X,
  XCircle,
  User,
} from 'lucide-react';

const MeetingPage = () => {
  const [meetings, setMeetings] = useState([]);
  const [members, setMembers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedMeeting, setSelectedMeeting] = useState(null);
  const [activeNoteContent, setActiveNoteContent] = useState('');
  const [showCreateModal, setShowCreateModal] = useState(false);

  // Form states for new meeting
  const [title, setTitle] = useState('');
  const [googleMeetLink, setGoogleMeetLink] = useState('https://meet.google.com/abc-xyz-wsp');
  const [startTime, setStartTime] = useState(
    new Date(Date.now() + 86400000).toISOString().slice(0, 16)
  );
  const [durationMinutes, setDurationMinutes] = useState(60);

  // Logtime state
  const [logUserId, setLogUserId] = useState('');
  const [logStatus, setLogStatus] = useState('PRESENT');
  const [logMinutes, setLogMinutes] = useState(60);
  const [logNote, setLogNote] = useState('');

  const fetchMeetings = async () => {
    setLoading(true);
    try {
      const [meetRes, memberRes] = await Promise.all([
        meetingApi.getMeetings(),
        authApi.getMembers(),
      ]);

      if (meetRes?.data) {
        setMeetings(meetRes.data);
        if (meetRes.data.length > 0 && !selectedMeeting) {
          setSelectedMeeting(meetRes.data[0]);
          setActiveNoteContent(meetRes.data[0].takeNoteContent || '');
        }
      }
      if (memberRes?.data) setMembers(memberRes.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMeetings();
  }, []);

  const handleSelectMeeting = (m) => {
    setSelectedMeeting(m);
    setActiveNoteContent(m.takeNoteContent || '');
  };

  const handleCreateMeeting = async (e) => {
    e.preventDefault();
    try {
      await meetingApi.createMeeting({
        title,
        googleMeetLink,
        startTime,
        durationMinutes: Number(durationMinutes),
        takeNoteContent:
          '### Biên bản cuộc họp:\n- Nội dung thảo luận:\n- Quyết định:\n- Việc cần làm tiếp theo:',
      });
      fetchMeetings();
      setShowCreateModal(false);
      setTitle('');
    } catch (err) {
      alert(err.response?.data?.message || 'Không thể tạo cuộc họp');
    }
  };

  const handleSaveNotes = async () => {
    if (!selectedMeeting) return;
    try {
      await meetingApi.updateNotes(selectedMeeting.id, {
        takeNoteContent: activeNoteContent,
      });
      alert('Đã lưu biên bản cuộc họp');
      fetchMeetings();
    } catch (err) {
      alert(err.response?.data?.message || 'Lỗi khi lưu ghi chú');
    }
  };

  const handleLogAttendance = async (e) => {
    e.preventDefault();
    if (!selectedMeeting || !logUserId) return;

    try {
      await meetingApi.logAttendance(selectedMeeting.id, {
        userId: Number(logUserId),
        attendanceStatus: logStatus,
        loggedMinutes: Number(logMinutes),
        contributionNote: logNote,
      });
      alert('Đã cập nhật logtime tham dự');
      fetchMeetings();
      setLogNote('');
    } catch (err) {
      alert(err.response?.data?.message || 'Lỗi điểm danh');
    }
  };

  const resolveAttendanceBadge = (status) => {
    if (status === 'PRESENT') {
      return {
        label: 'Có mặt',
        style: {
          backgroundColor: 'var(--twp-positive-soft)',
          color: 'var(--twp-positive)',
          borderColor: 'var(--twp-positive-line)',
        },
      };
    }
    if (status === 'LATE') {
      return {
        label: 'Vào trễ',
        style: {
          backgroundColor: 'var(--twp-warning-soft)',
          color: 'var(--twp-warning)',
          borderColor: 'var(--twp-warning-line)',
        },
      };
    }
    return {
      label: 'Vắng',
      style: {
        backgroundColor: 'var(--twp-danger-soft)',
        color: 'var(--twp-danger)',
        borderColor: 'var(--twp-danger-line)',
      },
    };
  };

  return (
    <div className="twp-page-enter space-y-6">
      {/* Page Header + Meeting Room Strip (Quiet Graphite Card — no violet gradient) */}
      <div className="twp-card p-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-start gap-4 min-w-0">
          <div
            className="w-10 h-10 rounded-lg border flex items-center justify-center shrink-0"
            style={{
              backgroundColor: 'var(--twp-accent-soft)',
              borderColor: 'var(--twp-accent-line)',
              color: 'var(--twp-accent-ink)',
            }}
          >
            <Video className="w-4 h-4" strokeWidth={1.5} />
          </div>
          <div className="min-w-0">
            <h2 className="text-[18px] font-medium leading-6" style={{ color: 'var(--twp-text)' }}>
              Phòng họp & Biên bản nhóm
            </h2>
            <p
              className="text-[13px] font-mono mt-1 truncate max-w-md"
              style={{ color: 'var(--twp-text-muted)' }}
            >
              {selectedMeeting?.googleMeetLink || googleMeetLink}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <a
            href={selectedMeeting?.googleMeetLink || googleMeetLink}
            target="_blank"
            rel="noreferrer"
            className="twp-btn-primary"
          >
            <span>Vào phòng họp</span>
            <ExternalLink className="w-4 h-4" strokeWidth={1.5} />
          </a>
          <button onClick={() => setShowCreateModal(true)} className="twp-btn-secondary">
            <Plus className="w-4 h-4" strokeWidth={1.5} />
            <span>Tạo buổi họp</span>
          </button>
        </div>
      </div>

      {/* Main Grid: Meeting list (Left 4 cols) + Notes & Logtime (Right 8 cols) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Column: Meeting List */}
        <div className="lg:col-span-4 twp-card p-4 space-y-3 self-start">
          <div
            className="flex items-center justify-between pb-3 border-b"
            style={{ borderColor: 'var(--twp-line)' }}
          >
            <h3 className="text-[14px] font-medium" style={{ color: 'var(--twp-text)' }}>
              Danh sách buổi họp
            </h3>
            <span
              className="font-mono text-[12px] twp-tabular"
              style={{ color: 'var(--twp-text-muted)' }}
            >
              {loading ? '—' : meetings.length}
            </span>
          </div>

          <div className="space-y-2 max-h-[600px] overflow-y-auto">
            {meetings.length === 0 && !loading ? (
              <div
                className="py-8 text-center text-[13px]"
                style={{ color: 'var(--twp-text-muted)' }}
              >
                Chưa có buổi họp nào
              </div>
            ) : (
              meetings.map((m) => {
                const isSelected = selectedMeeting?.id === m.id;
                return (
                  <div
                    key={m.id}
                    onClick={() => handleSelectMeeting(m)}
                    className="p-3 rounded-md border cursor-pointer transition-colors duration-150 space-y-2"
                    style={{
                      backgroundColor: isSelected ? 'var(--twp-accent-soft)' : 'var(--twp-card)',
                      borderColor: isSelected ? 'var(--twp-accent-line)' : 'var(--twp-line)',
                    }}
                  >
                    <div
                      className="text-[13px] font-medium leading-5 line-clamp-1"
                      style={{ color: 'var(--twp-text)' }}
                    >
                      {m.title}
                    </div>
                    <div
                      className="flex items-center gap-1.5 font-mono text-[12px] twp-tabular"
                      style={{ color: 'var(--twp-text-muted)' }}
                    >
                      <Calendar className="w-3.5 h-3.5 shrink-0" strokeWidth={1.5} />
                      <span>{new Date(m.startTime).toLocaleString('vi-VN')}</span>
                    </div>
                    <div
                      className="flex items-center justify-between pt-2 border-t text-[12px] font-mono twp-tabular"
                      style={{ borderColor: 'var(--twp-line)' }}
                    >
                      <span style={{ color: 'var(--twp-text-muted)' }}>{m.durationMinutes} phút</span>
                      <span style={{ color: 'var(--twp-accent-ink)' }}>
                        Logtime: {m.totalLoggedMinutes || 0}p
                      </span>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>

        {/* Right Column: Selected Meeting Notes & Attendance Logtime */}
        {selectedMeeting ? (
          <div className="lg:col-span-8 space-y-6">
            {/* Note Editor */}
            <div className="twp-card p-6 space-y-4">
              <div className="flex items-center justify-between gap-4">
                <div className="flex items-center gap-2">
                  <FileText
                    className="w-4 h-4 shrink-0"
                    style={{ color: 'var(--twp-text-muted)' }}
                    strokeWidth={1.5}
                  />
                  <h4 className="text-[15px] font-medium" style={{ color: 'var(--twp-text)' }}>
                    Biên bản cuộc họp (Markdown)
                  </h4>
                </div>
                <button onClick={handleSaveNotes} className="twp-btn-primary h-8 px-3 text-[12px]">
                  <Save className="w-3.5 h-3.5" strokeWidth={1.5} />
                  <span>Lưu ghi chú</span>
                </button>
              </div>

              <textarea
                rows={7}
                value={activeNoteContent}
                onChange={(e) => setActiveNoteContent(e.target.value)}
                placeholder="Ghi nhận nội dung thảo luận, quyết định và công việc tiếp theo"
                className="twp-textarea font-mono text-[13px]"
              />
            </div>

            {/* Attendance & Logtime */}
            <div className="twp-card p-6 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-2">
                  <Users
                    className="w-4 h-4 shrink-0"
                    style={{ color: 'var(--twp-text-muted)' }}
                    strokeWidth={1.5}
                  />
                  <h4 className="text-[15px] font-medium" style={{ color: 'var(--twp-text)' }}>
                    Điểm danh & Logtime tham dự
                  </h4>
                </div>
                <span
                  className="font-mono text-[13px] font-medium twp-tabular"
                  style={{ color: 'var(--twp-accent-ink)' }}
                >
                  Tổng: {selectedMeeting.totalLoggedMinutes || 0} phút
                </span>
              </div>

              {/* Attendance Table */}
              <div className="overflow-x-auto border rounded-md" style={{ borderColor: 'var(--twp-line)' }}>
                <table className="w-full text-left text-[13px] border-collapse">
                  <thead>
                    <tr
                      className="border-b text-[12px] font-medium"
                      style={{
                        backgroundColor: 'var(--twp-raised)',
                        borderColor: 'var(--twp-line)',
                        color: 'var(--twp-text-muted)',
                      }}
                    >
                      <th className="py-3 px-4 font-medium">Thành viên</th>
                      <th className="py-3 px-4 font-medium">Trạng thái</th>
                      <th className="py-3 px-4 font-medium text-right">Thời lượng</th>
                      <th className="py-3 px-4 font-medium">Ghi chú đóng góp</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y" style={{ borderColor: 'var(--twp-line)' }}>
                    {selectedMeeting.logs && selectedMeeting.logs.length > 0 ? (
                      selectedMeeting.logs.map((log) => {
                        const att = resolveAttendanceBadge(log.attendanceStatus);
                        return (
                          <tr
                            key={log.id}
                            style={{ borderColor: 'var(--twp-line)' }}
                            className="transition-colors duration-150 hover:bg-[var(--twp-raised)]"
                          >
                            <td className="py-3 px-4 font-medium" style={{ color: 'var(--twp-text)' }}>
                              <div className="flex items-center gap-2">
                                <img
                                  src={
                                    log.user?.avatarUrl ||
                                    `https://api.dicebear.com/7.x/bottts/svg?seed=${log.user?.username}`
                                  }
                                  alt={log.user?.fullName}
                                  className="w-6 h-6 rounded-full object-cover border shrink-0"
                                  style={{ borderColor: 'var(--twp-line)' }}
                                />
                                <span>{log.user?.fullName}</span>
                              </div>
                            </td>
                            <td className="py-3 px-4">
                              <span
                                className="inline-flex items-center px-2 py-0.5 rounded-md border text-[12px] font-medium"
                                style={att.style}
                              >
                                {att.label}
                              </span>
                            </td>
                            <td
                              className="py-3 px-4 text-right font-mono twp-tabular font-medium"
                              style={{ color: 'var(--twp-text)' }}
                            >
                              {log.loggedMinutes} phút
                            </td>
                            <td className="py-3 px-4" style={{ color: 'var(--twp-text-2)' }}>
                              {log.contributionNote || '—'}
                            </td>
                          </tr>
                        );
                      })
                    ) : (
                      <tr>
                        <td
                          colSpan="4"
                          className="py-6 text-center text-[13px]"
                          style={{ color: 'var(--twp-text-muted)' }}
                        >
                          Chưa có thành viên nào được ghi nhận logtime
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>

              {/* Quick Logtime Form */}
              <form
                onSubmit={handleLogAttendance}
                className="pt-4 border-t grid grid-cols-1 md:grid-cols-4 gap-3 items-center"
                style={{ borderColor: 'var(--twp-line)' }}
              >
                <div>
                  <LucianDropdown
                    value={String(logUserId)}
                    onChange={(val) => setLogUserId(val)}
                    fullWidth
                    compact
                    showDot
                    placeholder="Chọn thành viên"
                    ariaLabel="Chọn thành viên điểm danh"
                    options={members.map((m) => ({
                      value: String(m.id),
                      label: m.fullName,
                      desc: m.studentCode,
                      colorClass: 'u413-c2',
                      icon: <User />,
                    }))}
                  />
                </div>

                <div>
                  <LucianDropdown
                    value={logStatus}
                    onChange={(val) => setLogStatus(val)}
                    fullWidth
                    compact
                    showDot
                    ariaLabel="Chọn trạng thái điểm danh"
                    options={[
                      { value: 'PRESENT', label: 'Có mặt (PRESENT)', desc: 'Tham gia đầy đủ', colorClass: 'u413-c4', icon: <CheckCircle2 /> },
                      { value: 'LATE', label: 'Vào trễ (LATE)', desc: 'Tham gia muộn', colorClass: 'u413-c3', icon: <Clock /> },
                      { value: 'ABSENT', label: 'Vắng (ABSENT)', desc: 'Không tham gia', colorClass: 'u413-c0', icon: <XCircle /> },
                    ]}
                  />
                </div>

                <div>
                  <input
                    type="number"
                    value={logMinutes}
                    onChange={(e) => setLogMinutes(e.target.value)}
                    placeholder="Số phút"
                    min="0"
                    required
                    className="twp-input font-mono twp-tabular"
                  />
                </div>

                <div className="flex gap-2">
                  <input
                    type="text"
                    value={logNote}
                    onChange={(e) => setLogNote(e.target.value)}
                    placeholder="Ghi chú đóng góp"
                    className="twp-input"
                  />
                  <button type="submit" className="twp-btn-primary shrink-0">
                    Ghi
                  </button>
                </div>
              </form>
            </div>
          </div>
        ) : (
          <div className="lg:col-span-8 twp-card p-10 flex flex-col items-center justify-center text-center space-y-2">
            <h4 className="text-[14px] font-medium" style={{ color: 'var(--twp-text)' }}>
              Chưa có buổi họp nào được chọn
            </h4>
            <p className="text-[13px]" style={{ color: 'var(--twp-text-muted)' }}>
              Tạo buổi họp mới để lưu biên bản Markdown và ghi nhận logtime tham dự của nhóm
            </p>
          </div>
        )}
      </div>

      {/* Modal Tạo Buổi Họp Mới */}
      {showCreateModal && (
        <div className="twp-modal-backdrop">
          <div className="twp-modal max-w-md">
            <div
              className="px-6 py-4 border-b flex items-center justify-between"
              style={{
                backgroundColor: 'var(--twp-raised)',
                borderColor: 'var(--twp-line)',
              }}
            >
              <h4 className="text-[15px] font-medium" style={{ color: 'var(--twp-text)' }}>
                Lên lịch buổi họp mới
              </h4>
              <button
                onClick={() => setShowCreateModal(false)}
                className="w-8 h-8 rounded-lg flex items-center justify-center transition-colors duration-150 hover:bg-[var(--twp-card)]"
                style={{ color: 'var(--twp-text-muted)' }}
                aria-label="Đóng"
              >
                <X className="w-4 h-4" strokeWidth={1.5} />
              </button>
            </div>
            <form onSubmit={handleCreateMeeting} className="p-6 space-y-4">
              <div>
                <label className="twp-label">Tiêu đề buổi họp *</label>
                <input
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  required
                  placeholder="Ví dụ: Họp Sprint Review Giai đoạn 2"
                  className="twp-input"
                />
              </div>

              <div>
                <label className="twp-label">Đường dẫn Google Meet *</label>
                <input
                  type="text"
                  value={googleMeetLink}
                  onChange={(e) => setGoogleMeetLink(e.target.value)}
                  required
                  className="twp-input font-mono"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="twp-label">Thời gian bắt đầu *</label>
                  <input
                    type="datetime-local"
                    value={startTime}
                    onChange={(e) => setStartTime(e.target.value)}
                    required
                    className="twp-input font-mono twp-tabular"
                  />
                </div>
                <div>
                  <label className="twp-label">Thời lượng (phút) *</label>
                  <input
                    type="number"
                    value={durationMinutes}
                    onChange={(e) => setDurationMinutes(e.target.value)}
                    min="15"
                    required
                    className="twp-input font-mono twp-tabular"
                  />
                </div>
              </div>

              <div
                className="pt-4 flex items-center justify-end gap-2 border-t"
                style={{ borderColor: 'var(--twp-line)' }}
              >
                <button
                  type="button"
                  onClick={() => setShowCreateModal(false)}
                  className="twp-btn-secondary"
                >
                  Hủy
                </button>
                <button type="submit" className="twp-btn-primary">
                  Tạo buổi họp
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default MeetingPage;
