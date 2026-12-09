import React, { useState, useEffect } from 'react';
import { workspaceApi } from '../../api/workspaceApi';
import { authApi } from '../../api/authApi';
import { TASK_TYPES } from '../../utils/taskHelpers';
import LucianDropdown from '../lucian/LucianDropdown';
import {
  X,
  AlertCircle,
  Paperclip,
  Upload,
  FileText,
  PenTool,
  BarChart3,
  Code2,
  FlaskConical,
  Presentation,
  Sparkles,
  Layers,
  SignalLow,
  SignalMedium,
  SignalHigh,
  UserPlus,
  User,
} from 'lucide-react';

const CreateTaskModal = ({ isOpen, onClose, onCreated, phases }) => {
  const [taskCode, setTaskCode] = useState('');
  const [title, setTitle] = useState('');
  const [taskType, setTaskType] = useState('CODE');
  const [difficulty, setDifficulty] = useState('MEDIUM');
  const [description, setDescription] = useState('');
  const [note, setNote] = useState('');
  const [attachmentUrl, setAttachmentUrl] = useState('');
  const [attachmentName, setAttachmentName] = useState('');
  const [phaseId, setPhaseId] = useState('');
  const [assigneeId, setAssigneeId] = useState('');
  const [startDate, setStartDate] = useState(new Date().toISOString().split('T')[0]);
  const [endDate, setEndDate] = useState(
    new Date(Date.now() + 7 * 86400000).toISOString().split('T')[0]
  );
  const [members, setMembers] = useState([]);
  const [uploading, setUploading] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (isOpen) {
      if (phases && phases.length > 0 && !phaseId) {
        setPhaseId(phases[0].id);
      }
      authApi
        .getMembers()
        .then((res) => {
          if (res?.data) setMembers(res.data);
        })
        .catch(console.error);
    }
  }, [isOpen, phases]);

  if (!isOpen) return null;

  const handleFileUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    setError('');
    try {
      const formData = new FormData();
      formData.append('file', file);
      const res = await workspaceApi.uploadTaskAttachment(formData);
      if (res?.data) {
        setAttachmentUrl(res.data.url);
        setAttachmentName(res.data.name);
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Không thể tải tệp đính kèm lên');
    } finally {
      setUploading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const payload = {
        taskCode: taskCode.trim() || null,
        title,
        taskType,
        difficulty,
        description,
        note,
        attachmentUrl: attachmentUrl.trim() || null,
        attachmentName: attachmentName.trim() || (attachmentUrl.trim() ? 'Tệp đính kèm' : null),
        phaseId: Number(phaseId),
        assigneeId: assigneeId ? Number(assigneeId) : null,
        startDate,
        endDate,
      };

      await workspaceApi.createTask(payload);
      onCreated();
      onClose();
      setTaskCode('');
      setTitle('');
      setDescription('');
      setNote('');
      setAttachmentUrl('');
      setAttachmentName('');
      setAssigneeId('');
    } catch (err) {
      setError(
        err.response?.data?.message || 'Không thể tạo công việc. Kiểm tra lại quyền hoặc thông tin nhập.'
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="twp-modal-backdrop">
      <div className="twp-modal max-w-2xl max-h-[90vh] flex flex-col">
        {/* Header */}
        <div
          className="px-6 py-4 border-b flex items-center justify-between shrink-0"
          style={{
            backgroundColor: 'var(--twp-raised)',
            borderColor: 'var(--twp-line)',
          }}
        >
          <div>
            <h3 className="text-[15px] font-medium" style={{ color: 'var(--twp-text)' }}>
              Tạo công việc mới
            </h3>
            <p className="text-[12px] mt-0.5" style={{ color: 'var(--twp-text-muted)' }}>
              Công việc mới sẽ bắt đầu ở trạng thái Back Log
            </p>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-lg flex items-center justify-center transition-colors duration-150 hover:bg-[var(--twp-card)]"
            style={{ color: 'var(--twp-text-muted)' }}
            aria-label="Đóng"
          >
            <X className="w-4 h-4" strokeWidth={1.5} />
          </button>
        </div>

        {error && (
          <div
            className="mx-6 mt-4 p-3 rounded-lg border text-[13px] flex items-start gap-2 shrink-0"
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

        {/* Form */}
        <form onSubmit={handleSubmit} className="p-6 space-y-4 overflow-y-auto">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="twp-label">Mã task (tùy chọn)</label>
              <input
                type="text"
                value={taskCode}
                onChange={(e) => setTaskCode(e.target.value)}
                className="twp-input font-mono uppercase"
                placeholder="Tự sinh TWP-XXX"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="twp-label">Tên công việc *</label>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                required
                className="twp-input"
                placeholder="Ví dụ: Thiết kế API chấm điểm tiến độ Phase"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="twp-label">Loại công việc *</label>
              <LucianDropdown
                value={taskType}
                onChange={(val) => setTaskType(val)}
                fullWidth
                showDot
                ariaLabel="Chọn loại Task"
                options={TASK_TYPES.map((t, idx) => {
                  const icons = [
                    <FileText />,
                    <PenTool />,
                    <BarChart3 />,
                    <Code2 />,
                    <FlaskConical />,
                    <Presentation />,
                    <Sparkles />,
                  ];
                  return {
                    value: t.id,
                    label: t.label,
                    desc: t.fullLabel,
                    colorClass: ['u413-c3', 'u413-c1', 'u413-c2', 'u413-c1', 'u413-c4', 'u413-c2', 'u413-c0'][
                      idx % 7
                    ],
                    icon: icons[idx % icons.length],
                  };
                })}
              />
            </div>

            <div>
              <label className="twp-label">Giai đoạn (Phase) *</label>
              <LucianDropdown
                value={String(phaseId)}
                onChange={(val) => setPhaseId(val)}
                fullWidth
                showDot
                placeholder="Chọn Phase"
                ariaLabel="Chọn giai đoạn Phase"
                options={phases.map((p) => ({
                  value: String(p.id),
                  label: p.name,
                  desc: `Phase ${p.displayOrder} · ${p.progressPercentage ?? 0}% hoàn tất`,
                  colorClass: 'u413-c1',
                  icon: <Layers />,
                }))}
              />
            </div>

            <div>
              <label className="twp-label">Độ khó</label>
              <LucianDropdown
                value={difficulty}
                onChange={(val) => setDifficulty(val)}
                fullWidth
                showDot
                ariaLabel="Chọn độ khó"
                options={[
                  { value: 'EASY', label: 'Dễ (EASY)', desc: 'Tác vụ nhanh, đơn giản', colorClass: 'u413-c4', icon: <SignalLow /> },
                  { value: 'MEDIUM', label: 'Trung bình (MEDIUM)', desc: 'Mức độ tiêu chuẩn', colorClass: 'u413-c3', icon: <SignalMedium /> },
                  { value: 'HARD', label: 'Khó (HARD)', desc: 'Nghiệp vụ phức tạp', colorClass: 'u413-c1', icon: <SignalHigh /> },
                ]}
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="twp-label">Người nhận (trống để mở)</label>
              <LucianDropdown
                value={String(assigneeId)}
                onChange={(val) => setAssigneeId(val)}
                fullWidth
                showDot
                placeholder="Chưa chỉ định"
                ariaLabel="Chọn người nhận Task"
                options={[
                  {
                    value: '',
                    label: 'Chưa chỉ định (Mở)',
                    desc: 'Thành viên có thể bấm Nhận task',
                    colorClass: 'u413-c0',
                    icon: <UserPlus />,
                  },
                  ...members.map((m) => ({
                    value: String(m.id),
                    label: m.fullName,
                    desc: `${m.studentCode} · @${m.username}`,
                    colorClass: 'u413-c2',
                    icon: <User />,
                  })),
                ]}
              />
            </div>

            <div>
              <label className="twp-label">Ngày bắt đầu *</label>
              <input
                type="date"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                required
                className="twp-input font-mono twp-tabular"
              />
            </div>

            <div>
              <label className="twp-label">Hạn hoàn thành *</label>
              <input
                type="date"
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
                required
                className="twp-input font-mono twp-tabular"
              />
            </div>
          </div>

          <div>
            <label className="twp-label">Mô tả yêu cầu</label>
            <textarea
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="twp-textarea"
              placeholder="Yêu cầu chi tiết và tiêu chí hoàn thành"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="twp-label">Tệp đính kèm</label>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={attachmentUrl}
                  onChange={(e) => setAttachmentUrl(e.target.value)}
                  className="twp-input flex-1"
                  placeholder="Đường dẫn hoặc tải tệp"
                />
                <label className="twp-btn-secondary cursor-pointer shrink-0">
                  <Upload className="w-4 h-4" strokeWidth={1.5} />
                  <span>{uploading ? 'Đang tải' : 'Tải lên'}</span>
                  <input type="file" onChange={handleFileUpload} className="hidden" />
                </label>
              </div>
              {attachmentName && (
                <p
                  className="mt-1.5 text-[12px] flex items-center gap-1.5"
                  style={{ color: 'var(--twp-accent-ink)' }}
                >
                  <Paperclip className="w-3.5 h-3.5 shrink-0" strokeWidth={1.5} />
                  <span className="truncate">{attachmentName}</span>
                </p>
              )}
            </div>

            <div>
              <label className="twp-label">Lưu ý kỹ thuật</label>
              <textarea
                rows={2}
                value={note}
                onChange={(e) => setNote(e.target.value)}
                className="twp-textarea"
                placeholder="Ghi chú quan trọng hoặc ràng buộc"
              />
            </div>
          </div>

          <div
            className="pt-4 border-t flex items-center justify-end gap-2"
            style={{ borderColor: 'var(--twp-line)' }}
          >
            <button type="button" onClick={onClose} className="twp-btn-secondary">
              Hủy
            </button>
            <button type="submit" disabled={loading || uploading} className="twp-btn-primary">
              {loading ? 'Đang tạo' : 'Tạo công việc'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default CreateTaskModal;
