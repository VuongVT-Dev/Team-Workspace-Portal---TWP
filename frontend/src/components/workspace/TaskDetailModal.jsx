import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { workspaceApi } from '../../api/workspaceApi';
import { authApi } from '../../api/authApi';
import {
  getStatusMeta,
  getTaskTypeMeta,
  getWarningInfo,
  formatDateVN,
} from '../../utils/taskHelpers';
import StatusDropdown from '../lucian/StatusDropdown';
import LucianDropdown from '../lucian/LucianDropdown';
import {
  X,
  Paperclip,
  Calendar,
  UserPlus,
  AlertTriangle,
  ExternalLink,
  Trash2,
  StickyNote,
  FileText,
  Layers,
  User,
  UserX,
} from 'lucide-react';

const TaskDetailModal = ({ task, onClose, onRefresh }) => {
  const { user: currentUser } = useAuth();
  const [members, setMembers] = useState([]);
  const [busy, setBusy] = useState(false);

  const isAdminOrAssigner =
    currentUser?.role === 'ADMIN' || currentUser?.id === task?.assigner?.id;

  useEffect(() => {
    if (task && isAdminOrAssigner) {
      authApi
        .getMembers()
        .then((res) => {
          if (res?.data) setMembers(res.data);
        })
        .catch(console.error);
    }
  }, [task, isAdminOrAssigner]);

  if (!task) return null;

  const typeMeta = getTaskTypeMeta(task.taskType);
  const statusMeta = getStatusMeta(task.status);
  const warn = getWarningInfo(task);

  const handleClaim = async () => {
    setBusy(true);
    try {
      await workspaceApi.claimTask(task.id);
      onRefresh();
    } catch (err) {
      alert(err.response?.data?.message || 'Không thể nhận công việc');
    } finally {
      setBusy(false);
    }
  };

  const handleAssign = async (assigneeId) => {
    setBusy(true);
    try {
      await workspaceApi.assignTask(task.id, assigneeId ? Number(assigneeId) : null);
      onRefresh();
    } catch (err) {
      alert(err.response?.data?.message || 'Không thể chỉ định người làm');
    } finally {
      setBusy(false);
    }
  };

  const handleStatusChange = async (newStatus) => {
    setBusy(true);
    try {
      await workspaceApi.updateTaskStatus(task.id, newStatus);
      onRefresh();
    } catch (err) {
      alert(err.response?.data?.message || 'Không thể cập nhật trạng thái');
    } finally {
      setBusy(false);
    }
  };

  const handleDelete = async () => {
    if (!window.confirm(`Xóa công việc ${task.taskCode} — ${task.title}?`)) return;
    setBusy(true);
    try {
      await workspaceApi.deleteTask(task.id);
      onRefresh();
    } catch (err) {
      alert(err.response?.data?.message || 'Không thể xóa công việc');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="twp-modal-backdrop">
      <div className="twp-modal max-w-2xl max-h-[90vh] flex flex-col">
        {/* Header */}
        <div
          className="px-6 py-4 border-b flex items-start justify-between gap-4 shrink-0"
          style={{
            backgroundColor: 'var(--twp-raised)',
            borderColor: 'var(--twp-line)',
          }}
        >
          <div className="space-y-2 min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="twp-code-tag">{task.taskCode}</span>
              <span className="twp-badge">{typeMeta.fullLabel}</span>
              <span
                className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-md border text-[12px] font-medium"
                style={statusMeta.badgeStyle}
              >
                <span
                  className="w-1.5 h-1.5 rounded-full"
                  style={{ backgroundColor: statusMeta.dotColor }}
                />
                <span>{statusMeta.label}</span>
              </span>
              {warn && (
                <span
                  className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md border text-[12px] font-medium"
                  style={warn.badgeStyle}
                >
                  <AlertTriangle className="w-3.5 h-3.5" strokeWidth={1.5} />
                  <span>{warn.label}</span>
                </span>
              )}
            </div>
            <h3
              className="text-[16px] font-medium leading-6"
              style={{ color: 'var(--twp-text)' }}
            >
              {task.title}
            </h3>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-lg flex items-center justify-center shrink-0 transition-colors duration-150 hover:bg-[var(--twp-card)]"
            style={{ color: 'var(--twp-text-muted)' }}
            aria-label="Đóng"
          >
            <X className="w-4 h-4" strokeWidth={1.5} />
          </button>
        </div>

        {/* Body */}
        <div className="p-6 space-y-5 overflow-y-auto text-[13px]">
          {/* Metadata Grid */}
          <div className="twp-raised p-4 grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1">
              <span className="block text-[12px]" style={{ color: 'var(--twp-text-muted)' }}>
                Giai đoạn (Phase)
              </span>
              <span
                className="font-medium flex items-center gap-2"
                style={{ color: 'var(--twp-text)' }}
              >
                <Layers
                  className="w-4 h-4 shrink-0"
                  style={{ color: 'var(--twp-text-muted)' }}
                  strokeWidth={1.5}
                />
                <span>{task.phaseName || '—'}</span>
              </span>
            </div>

            <div className="space-y-1">
              <span className="block text-[12px]" style={{ color: 'var(--twp-text-muted)' }}>
                Thời gian thực hiện
              </span>
              <span
                className="font-mono text-[13px] twp-tabular font-medium flex items-center gap-2"
                style={{ color: 'var(--twp-text)' }}
              >
                <Calendar
                  className="w-4 h-4 shrink-0"
                  style={{ color: 'var(--twp-text-muted)' }}
                  strokeWidth={1.5}
                />
                <span>
                  {formatDateVN(task.startDate)} –{' '}
                  <span style={{ color: warn ? warn.dateColor : 'var(--twp-text)' }}>
                    {formatDateVN(task.endDate)}
                  </span>
                </span>
              </span>
            </div>

            <div className="space-y-1">
              <span className="block text-[12px]" style={{ color: 'var(--twp-text-muted)' }}>
                Người giao việc (Assigner)
              </span>
              <div className="flex items-center gap-2">
                <img
                  src={
                    task.assigner?.avatarUrl ||
                    `https://api.dicebear.com/7.x/bottts/svg?seed=${task.assigner?.username}`
                  }
                  alt={task.assigner?.fullName}
                  className="w-6 h-6 rounded-full object-cover border"
                  style={{ borderColor: 'var(--twp-line)' }}
                />
                <span className="font-medium" style={{ color: 'var(--twp-text)' }}>
                  {task.assigner?.fullName}
                </span>
              </div>
            </div>

            <div className="space-y-1">
              <span className="block text-[12px]" style={{ color: 'var(--twp-text-muted)' }}>
                Người thực hiện (Assignee)
              </span>
              {task.assignee ? (
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2 min-w-0">
                    <img
                      src={
                        task.assignee.avatarUrl ||
                        `https://api.dicebear.com/7.x/bottts/svg?seed=${task.assignee.username}`
                      }
                      alt={task.assignee.fullName}
                      className="w-6 h-6 rounded-full object-cover border shrink-0"
                      style={{ borderColor: 'var(--twp-line)' }}
                    />
                    <span className="font-medium truncate" style={{ color: 'var(--twp-text)' }}>
                      {task.assignee.fullName}
                    </span>
                  </div>
                  {isAdminOrAssigner && (
                    <LucianDropdown
                      value={String(task.assignee.id)}
                      disabled={busy}
                      compact
                      showDot
                      ariaLabel="Đổi người nhận Task"
                      onChange={(val) => handleAssign(val)}
                      options={[
                        {
                          value: '',
                          label: 'Bỏ chỉ định',
                          desc: 'Đưa về mở để thành viên tự nhận',
                          colorClass: 'u413-c0',
                          icon: <UserX />,
                        },
                        ...members.map((m) => ({
                          value: String(m.id),
                          label: m.fullName,
                          desc: m.studentCode,
                          colorClass: 'u413-c2',
                          icon: <User />,
                        })),
                      ]}
                    />
                  )}
                </div>
              ) : (
                <div className="flex items-center gap-2 flex-wrap">
                  <button
                    onClick={handleClaim}
                    disabled={busy}
                    className="twp-btn-primary h-8 px-3 text-[12px]"
                  >
                    <UserPlus className="w-3.5 h-3.5" strokeWidth={1.5} />
                    <span>Nhận task</span>
                  </button>
                  {isAdminOrAssigner && (
                    <LucianDropdown
                      value=""
                      disabled={busy}
                      compact
                      placeholder="Chỉ định thành viên"
                      ariaLabel="Chỉ định người nhận Task"
                      onChange={(val) => val && handleAssign(val)}
                      options={members.map((m) => ({
                        value: String(m.id),
                        label: m.fullName,
                        desc: m.studentCode,
                        colorClass: 'u413-c2',
                        icon: <User />,
                      }))}
                    />
                  )}
                </div>
              )}
            </div>
          </div>

          {/* Description */}
          <div className="space-y-2">
            <h4
              className="font-medium flex items-center gap-2"
              style={{ color: 'var(--twp-text)' }}
            >
              <FileText
                className="w-4 h-4"
                style={{ color: 'var(--twp-text-muted)' }}
                strokeWidth={1.5}
              />
              <span>Mô tả công việc</span>
            </h4>
            <div
              className="twp-raised p-4 whitespace-pre-wrap leading-5"
              style={{ color: task.description ? 'var(--twp-text-2)' : 'var(--twp-text-muted)' }}
            >
              {task.description || 'Chưa có mô tả chi tiết'}
            </div>
          </div>

          {/* Attachment & Note */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-2">
              <h4
                className="font-medium flex items-center gap-2"
                style={{ color: 'var(--twp-text)' }}
              >
                <Paperclip
                  className="w-4 h-4"
                  style={{ color: 'var(--twp-text-muted)' }}
                  strokeWidth={1.5}
                />
                <span>Tệp đính kèm</span>
              </h4>
              {task.attachmentUrl ? (
                <a
                  href={task.attachmentUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-2 px-3 py-2 rounded-lg border font-medium transition-colors duration-150 max-w-full hover:bg-[var(--twp-raised)]"
                  style={{
                    borderColor: 'var(--twp-accent-line)',
                    backgroundColor: 'var(--twp-accent-soft)',
                    color: 'var(--twp-accent-ink)',
                  }}
                >
                  <Paperclip className="w-3.5 h-3.5 shrink-0" strokeWidth={1.5} />
                  <span className="truncate">{task.attachmentName || task.attachmentUrl}</span>
                  <ExternalLink className="w-3.5 h-3.5 shrink-0" strokeWidth={1.5} />
                </a>
              ) : (
                <p style={{ color: 'var(--twp-text-muted)' }}>Không có tệp đính kèm</p>
              )}
            </div>

            <div className="space-y-2">
              <h4
                className="font-medium flex items-center gap-2"
                style={{ color: 'var(--twp-text)' }}
              >
                <StickyNote
                  className="w-4 h-4"
                  style={{ color: 'var(--twp-text-muted)' }}
                  strokeWidth={1.5}
                />
                <span>Lưu ý</span>
              </h4>
              <div
                className="twp-raised p-3 whitespace-pre-wrap leading-5"
                style={{ color: task.note ? 'var(--twp-text-2)' : 'var(--twp-text-muted)' }}
              >
                {task.note || 'Không có lưu ý'}
              </div>
            </div>
          </div>

          {/* Submission & Review */}
          {(task.workSubmissionNote || task.reviewComment) && (
            <div
              className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-4 border-t"
              style={{ borderColor: 'var(--twp-line)' }}
            >
              <div className="space-y-2">
                <h4 className="font-medium" style={{ color: 'var(--twp-text)' }}>
                  Ghi chú nộp bài (Assignee)
                </h4>
                <div
                  className="twp-raised p-3 leading-5"
                  style={{
                    color: task.workSubmissionNote ? 'var(--twp-text-2)' : 'var(--twp-text-muted)',
                  }}
                >
                  {task.workSubmissionNote || 'Chưa nộp'}
                </div>
              </div>
              <div className="space-y-2">
                <h4 className="font-medium" style={{ color: 'var(--twp-text)' }}>
                  Nhận xét Review (Assigner)
                </h4>
                <div
                  className="p-3 rounded-md border leading-5"
                  style={{
                    backgroundColor: 'var(--twp-positive-soft)',
                    borderColor: 'var(--twp-positive-line)',
                    color: task.reviewComment ? 'var(--twp-text)' : 'var(--twp-text-muted)',
                  }}
                >
                  {task.reviewComment || 'Chưa có nhận xét'}
                </div>
              </div>
            </div>
          )}

          {/* Footer Status Switcher & Actions */}
          <div
            className="pt-4 border-t flex flex-wrap items-center justify-between gap-3"
            style={{ borderColor: 'var(--twp-line)' }}
          >
            <div className="flex items-center gap-3">
              <span className="font-medium" style={{ color: 'var(--twp-text-2)' }}>
                Trạng thái:
              </span>
              <StatusDropdown
                task={task}
                currentUser={currentUser}
                disabled={busy}
                onChangeStatus={handleStatusChange}
              />
            </div>

            <div className="flex items-center gap-2">
              {isAdminOrAssigner && (
                <button
                  onClick={handleDelete}
                  disabled={busy}
                  className="twp-btn-secondary"
                  style={{ color: 'var(--twp-danger)', borderColor: 'var(--twp-danger-line)' }}
                >
                  <Trash2 className="w-4 h-4" strokeWidth={1.5} />
                  <span>Xóa task</span>
                </button>
              )}
              <button onClick={onClose} className="twp-btn-secondary">
                Đóng
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default TaskDetailModal;
