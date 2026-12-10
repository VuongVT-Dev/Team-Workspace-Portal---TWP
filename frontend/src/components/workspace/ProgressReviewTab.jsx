import React, { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { workspaceApi } from '../../api/workspaceApi';
import {
  getStatusMeta,
  getTaskTypeMeta,
  getWarningInfo,
  canUserCreateTask,
  formatDateVN,
} from '../../utils/taskHelpers';
import {
  Plus,
  CheckCircle,
  Send,
  Lock,
  ChevronDown,
  ChevronUp,
  AlertCircle,
  AlertTriangle,
  Eye,
  UserPlus,
  Paperclip,
} from 'lucide-react';
import { PhaseCardSkeleton } from '../lucian/SkeletonPrimitives';

const ProgressReviewTab = ({
  phases,
  tasks,
  loading = false,
  onRefresh,
  onOpenCreatePhaseModal,
  onSelectTask,
}) => {
  const { user: currentUser } = useAuth();
  const [expandedPhases, setExpandedPhases] = useState({});
  const [submissionNotes, setSubmissionNotes] = useState({});
  const [reviewComments, setReviewComments] = useState({});
  const [actionLoading, setActionLoading] = useState({});

  const togglePhase = (phaseId) => {
    setExpandedPhases((prev) => ({
      ...prev,
      [phaseId]: !prev[phaseId],
    }));
  };

  const handleWorkSubmit = async (taskId) => {
    const note = submissionNotes[taskId];
    if (!note || !note.trim()) {
      alert('Vui lòng nhập liên kết PR hoặc mô tả kết quả công việc');
      return;
    }

    setActionLoading((prev) => ({ ...prev, [taskId]: true }));
    try {
      await workspaceApi.submitWork(taskId, { workSubmissionNote: note });
      onRefresh();
      alert('Đã nộp kết quả. Công việc đã chuyển sang trạng thái Pending chờ người giao duyệt.');
    } catch (err) {
      alert(err.response?.data?.message || 'Không thể nộp kết quả');
    } finally {
      setActionLoading((prev) => ({ ...prev, [taskId]: false }));
    }
  };

  const handleStartReview = async (taskId) => {
    setActionLoading((prev) => ({ ...prev, [taskId]: true }));
    try {
      await workspaceApi.startReview(taskId);
      onRefresh();
    } catch (err) {
      alert(err.response?.data?.message || 'Bạn không có quyền đưa task sang Reviewing');
    } finally {
      setActionLoading((prev) => ({ ...prev, [taskId]: false }));
    }
  };

  const handleReview = async (taskId, decisionStatus) => {
    const comment = reviewComments[taskId];
    if (!comment || !comment.trim()) {
      alert('Vui lòng nhập nhận xét review trước khi duyệt');
      return;
    }

    setActionLoading((prev) => ({ ...prev, [taskId]: true }));
    try {
      await workspaceApi.reviewTask(taskId, comment, decisionStatus);
      onRefresh();
      alert(
        decisionStatus === 'DONE'
          ? 'Đã duyệt hoàn thành. Thanh tiến độ Phase đã cập nhật.'
          : 'Đã gửi yêu cầu chỉnh sửa và chuyển công việc về Processing.'
      );
    } catch (err) {
      alert(err.response?.data?.message || 'Không thể thực hiện review');
    } finally {
      setActionLoading((prev) => ({ ...prev, [taskId]: false }));
    }
  };

  const handleClaim = async (taskId) => {
    setActionLoading((prev) => ({ ...prev, [taskId]: true }));
    try {
      await workspaceApi.claimTask(taskId);
      onRefresh();
    } catch (err) {
      alert(err.response?.data?.message || 'Không thể nhận công việc');
    } finally {
      setActionLoading((prev) => ({ ...prev, [taskId]: false }));
    }
  };

  return (
    <div className="space-y-6">
      {/* Header & Admin Controls */}
      <div className="twp-card p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <h3 className="text-[14px] font-medium leading-5" style={{ color: 'var(--twp-text)' }}>
            Tiến độ theo giai đoạn (Phase) & Quy trình Review
          </h3>
          <p className="text-[12px] leading-4" style={{ color: 'var(--twp-text-muted)' }}>
            Quy trình duyệt: Thành viên nộp bài (Pending) → Người giao mở review (Reviewing) → Duyệt đạt (Done, cộng % tiến độ Phase)
          </p>
        </div>

        {currentUser?.role === 'ADMIN' && (
          <button
            onClick={onOpenCreatePhaseModal}
            className="twp-btn-primary self-start sm:self-auto"
          >
            <Plus className="w-4 h-4" strokeWidth={1.5} />
            <span>Tạo Phase mới</span>
          </button>
        )}
      </div>

      {/* Phases List */}
      <div className="space-y-4">
        {loading ? (
          <PhaseCardSkeleton count={2} />
        ) : phases.length === 0 ? (
          <div className="twp-card p-10 text-center space-y-2">
            <h4 className="text-[14px] font-medium" style={{ color: 'var(--twp-text)' }}>
              Chưa có giai đoạn (Phase) nào
            </h4>
            <p className="text-[13px]" style={{ color: 'var(--twp-text-muted)' }}>
              {currentUser?.role === 'ADMIN'
                ? 'Bấm Tạo Phase mới để thiết lập giai đoạn đầu tiên cho dự án'
                : 'Chờ Admin thiết lập các giai đoạn của dự án'}
            </p>
          </div>
        ) : (
          phases.map((phase, idx) => {
            const isExpanded = expandedPhases[phase.id] !== false;
            const phaseTasks = tasks.filter((t) => t.phaseId === phase.id);

            return (
              <div
                key={phase.id}
                style={{ '--d': `${idx * 0.06}s` }}
                className="u439-enter twp-card overflow-hidden"
              >
                {/* Phase Header & Progress Moment */}
                <div
                  className="p-6 border-b"
                  style={{
                    backgroundColor: 'var(--twp-raised)',
                    borderColor: 'var(--twp-line)',
                  }}
                >
                  <div className="flex items-start justify-between gap-4">
                    <div className="space-y-1.5 min-w-0">
                      <div className="flex items-center gap-3 flex-wrap">
                        <span className="twp-code-tag">P{phase.displayOrder}</span>
                        <h4
                          className="text-[16px] font-medium leading-6"
                          style={{ color: 'var(--twp-text)' }}
                        >
                          {phase.name}
                        </h4>
                        {phase.overdueTasks > 0 && (
                          <span
                            className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md border text-[12px] font-medium"
                            style={{
                              backgroundColor: 'var(--twp-danger-soft)',
                              color: 'var(--twp-danger)',
                              borderColor: 'var(--twp-danger-line)',
                            }}
                          >
                            <AlertTriangle className="w-3.5 h-3.5" strokeWidth={1.5} />
                            <span>{phase.overdueTasks} trễ hạn</span>
                          </span>
                        )}
                      </div>

                      {phase.description && (
                        <p className="text-[13px] leading-5" style={{ color: 'var(--twp-text-2)' }}>
                          {phase.description}
                        </p>
                      )}

                      <div
                        className="text-[12px] font-mono twp-tabular"
                        style={{ color: 'var(--twp-text-muted)' }}
                      >
                        {formatDateVN(phase.startDate)} – {formatDateVN(phase.endDate)}
                      </div>
                    </div>

                    {/* Progress Counter & Toggle */}
                    <div className="flex items-center gap-4 shrink-0">
                      <div className="text-right">
                        <div
                          className="text-[28px] font-medium leading-none font-mono twp-tabular"
                          style={{ color: 'var(--twp-accent-ink)' }}
                        >
                          {phase.progressPercentage}%
                        </div>
                        <div
                          className="mt-1 text-[12px] font-mono twp-tabular"
                          style={{ color: 'var(--twp-text-muted)' }}
                        >
                          {phase.doneTasks}/{phase.totalTasks} hoàn tất
                        </div>
                      </div>

                      <button
                        onClick={() => togglePhase(phase.id)}
                        className="w-8 h-8 rounded-lg border flex items-center justify-center transition-colors duration-150 hover:bg-[var(--twp-card)]"
                        style={{
                          borderColor: 'var(--twp-line)',
                          color: 'var(--twp-text-muted)',
                        }}
                        aria-label={isExpanded ? 'Thu gọn giai đoạn' : 'Mở rộng giai đoạn'}
                      >
                        {isExpanded ? (
                          <ChevronUp className="w-4 h-4" strokeWidth={1.5} />
                        ) : (
                          <ChevronDown className="w-4 h-4" strokeWidth={1.5} />
                        )}
                      </button>
                    </div>
                  </div>

                  {/* Crisp Single-Accent Progress Bar */}
                  <div
                    className="mt-4 w-full rounded-full h-2 overflow-hidden"
                    style={{ backgroundColor: 'var(--twp-card)', border: '1px solid var(--twp-line)' }}
                  >
                    <div
                      className="h-full rounded-full transition-[transform] duration-300 origin-left"
                      style={{
                        backgroundColor: 'var(--twp-accent)',
                        transform: `scaleX(${Math.max(0, Math.min(100, phase.progressPercentage || 0)) / 100})`,
                      }}
                    />
                  </div>
                </div>

                {/* Tasks Under Phase */}
                {isExpanded && (
                  <div className="p-6 divide-y" style={{ borderColor: 'var(--twp-line)' }}>
                    {phaseTasks.length === 0 ? (
                      <div
                        className="text-center py-6 text-[13px]"
                        style={{ color: 'var(--twp-text-muted)' }}
                      >
                        Chưa có công việc nào trong giai đoạn này
                      </div>
                    ) : (
                      phaseTasks.map((task) => {
                        const isAssignee = currentUser?.id === task.assignee?.id;
                        const isAssigner = currentUser?.id === task.assigner?.id;
                        const canStartReview =
                          canUserCreateTask(currentUser) &&
                          (isAssigner || currentUser?.role === 'ADMIN');
                        const statusMeta = getStatusMeta(task.status);
                        const typeMeta = getTaskTypeMeta(task.taskType);
                        const warn = getWarningInfo(task);

                        return (
                          <div
                            key={task.id}
                            className="py-5 first:pt-0 last:pb-0 space-y-4"
                            style={{ borderColor: 'var(--twp-line)' }}
                          >
                            {/* Task Summary Line */}
                            <div className="flex flex-wrap items-center justify-between gap-3">
                              <div className="flex items-center gap-2 flex-wrap">
                                <button
                                  onClick={() => onSelectTask && onSelectTask(task)}
                                  className="twp-code-tag transition-colors duration-150 hover:border-[var(--twp-accent)]"
                                >
                                  {task.taskCode}
                                </button>
                                <button
                                  type="button"
                                  onClick={() => onSelectTask && onSelectTask(task)}
                                  className="text-[14px] font-medium text-left transition-colors duration-150 hover:underline"
                                  style={{ color: 'var(--twp-text)' }}
                                >
                                  {task.title}
                                </button>
                                <span className="twp-badge">{typeMeta.label}</span>
                                {warn && (
                                  <span
                                    className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md border text-[12px] font-medium"
                                    style={warn.badgeStyle}
                                  >
                                    <AlertTriangle className="w-3.5 h-3.5" strokeWidth={1.5} />
                                    <span>
                                      {warn.label} · Hạn {formatDateVN(task.endDate)}
                                    </span>
                                  </span>
                                )}
                                {task.attachmentUrl && (
                                  <a
                                    href={task.attachmentUrl}
                                    target="_blank"
                                    rel="noreferrer"
                                    className="inline-flex items-center gap-1 text-[12px] font-medium hover:underline"
                                    style={{ color: 'var(--twp-accent-ink)' }}
                                  >
                                    <Paperclip className="w-3.5 h-3.5" strokeWidth={1.5} />
                                    <span>Tệp đính kèm</span>
                                  </a>
                                )}
                              </div>

                              <div
                                className="flex items-center gap-3 text-[12px] flex-wrap"
                                style={{ color: 'var(--twp-text-muted)' }}
                              >
                                <span>
                                  Giao:{' '}
                                  <span className="font-medium" style={{ color: 'var(--twp-text-2)' }}>
                                    {task.assigner?.fullName}
                                  </span>
                                </span>
                                {task.assignee ? (
                                  <span>
                                    Nhận:{' '}
                                    <span className="font-medium" style={{ color: 'var(--twp-text-2)' }}>
                                      {task.assignee.fullName}
                                    </span>
                                  </span>
                                ) : (
                                  <button
                                    onClick={() => handleClaim(task.id)}
                                    disabled={actionLoading[task.id]}
                                    className="inline-flex items-center gap-1.5 px-2.5 h-7 rounded-md text-[12px] font-medium transition-colors duration-150"
                                    style={{
                                      backgroundColor: 'var(--twp-accent-soft)',
                                      color: 'var(--twp-accent-ink)',
                                      border: '1px solid var(--twp-accent-line)',
                                    }}
                                  >
                                    <UserPlus className="w-3.5 h-3.5" strokeWidth={1.5} />
                                    <span>Nhận task</span>
                                  </button>
                                )}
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
                              </div>
                            </div>

                            {/* Submission & Review Dual Box */}
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-[13px]">
                              {/* Box 1: Assignee Submission -> PENDING */}
                              <div className="twp-raised p-4 space-y-3">
                                <div className="flex items-center justify-between gap-2">
                                  <span className="font-medium" style={{ color: 'var(--twp-text)' }}>
                                    Nộp kết quả hoàn thành
                                  </span>
                                  {task.workSubmissionNote && (
                                    <span
                                      className="text-[12px] font-medium inline-flex items-center gap-1"
                                      style={{ color: 'var(--twp-positive)' }}
                                    >
                                      <CheckCircle className="w-3.5 h-3.5" strokeWidth={1.5} />
                                      <span>Đã nộp</span>
                                    </span>
                                  )}
                                </div>

                                {task.workSubmissionNote ? (
                                  <div
                                    className="p-3 rounded-md border text-[13px] leading-5"
                                    style={{
                                      backgroundColor: 'var(--twp-card)',
                                      borderColor: 'var(--twp-line)',
                                      color: 'var(--twp-text-2)',
                                    }}
                                  >
                                    {task.workSubmissionNote}
                                  </div>
                                ) : (
                                  <div className="text-[12px]" style={{ color: 'var(--twp-text-muted)' }}>
                                    Chưa có ghi chú nộp bài
                                  </div>
                                )}

                                {isAssignee && task.status !== 'DONE' && (
                                  <div className="space-y-2 pt-1">
                                    <textarea
                                      rows={2}
                                      value={submissionNotes[task.id] || ''}
                                      onChange={(e) =>
                                        setSubmissionNotes({
                                          ...submissionNotes,
                                          [task.id]: e.target.value,
                                        })
                                      }
                                      placeholder="Liên kết PR, tài liệu hoặc mô tả kết quả đã hoàn thành"
                                      className="twp-textarea"
                                    />
                                    <button
                                      onClick={() => handleWorkSubmit(task.id)}
                                      disabled={actionLoading[task.id]}
                                      className="twp-btn-primary w-full"
                                    >
                                      <Send className="w-4 h-4" strokeWidth={1.5} />
                                      <span>Nộp bài và chuyển sang Pending</span>
                                    </button>
                                  </div>
                                )}
                              </div>

                              {/* Box 2: Strict Assigner Review -> REVIEWING -> DONE */}
                              <div
                                className="p-4 rounded-md border space-y-3"
                                style={{
                                  backgroundColor: isAssigner ? 'var(--twp-accent-soft)' : 'var(--twp-raised)',
                                  borderColor: isAssigner ? 'var(--twp-accent-line)' : 'var(--twp-line)',
                                }}
                              >
                                <div className="flex items-center justify-between gap-2">
                                  <span
                                    className="font-medium inline-flex items-center gap-2"
                                    style={{ color: 'var(--twp-text)' }}
                                  >
                                    {!isAssigner && (
                                      <Lock
                                        className="w-3.5 h-3.5 shrink-0"
                                        style={{ color: 'var(--twp-text-muted)' }}
                                        strokeWidth={1.5}
                                      />
                                    )}
                                    <span>Đánh giá & Duyệt · {task.assigner?.fullName}</span>
                                  </span>
                                  {task.reviewedAt && (
                                    <span
                                      className="text-[12px] font-mono twp-tabular"
                                      style={{ color: 'var(--twp-text-muted)' }}
                                    >
                                      {new Date(task.reviewedAt).toLocaleDateString('vi-VN')}
                                    </span>
                                  )}
                                </div>

                                {task.reviewComment ? (
                                  <div
                                    className="p-3 rounded-md border text-[13px] leading-5"
                                    style={{
                                      backgroundColor: 'var(--twp-card)',
                                      borderColor: 'var(--twp-line)',
                                      color: 'var(--twp-text-2)',
                                    }}
                                  >
                                    {task.reviewComment}
                                  </div>
                                ) : (
                                  <div className="text-[12px]" style={{ color: 'var(--twp-text-muted)' }}>
                                    Chưa có nhận xét review
                                  </div>
                                )}

                                {/* Step 2a: PENDING -> REVIEWING */}
                                {task.status === 'PENDING' && canStartReview && (
                                  <button
                                    onClick={() => handleStartReview(task.id)}
                                    disabled={actionLoading[task.id]}
                                    className="twp-btn-secondary w-full"
                                  >
                                    <Eye className="w-4 h-4" strokeWidth={1.5} />
                                    <span>Bắt đầu Review (Chuyển sang Reviewing)</span>
                                  </button>
                                )}

                                {/* Step 2b: Strict Assigner Review Form */}
                                {isAssigner ? (
                                  <div className="space-y-2 pt-1">
                                    <textarea
                                      rows={2}
                                      value={reviewComments[task.id] || ''}
                                      onChange={(e) =>
                                        setReviewComments({
                                          ...reviewComments,
                                          [task.id]: e.target.value,
                                        })
                                      }
                                      placeholder="Nhận xét chất lượng code, tài liệu hoặc nội dung cần chỉnh sửa"
                                      className="twp-textarea"
                                    />
                                    <div className="grid grid-cols-2 gap-2">
                                      <button
                                        onClick={() => handleReview(task.id, 'DONE')}
                                        disabled={actionLoading[task.id]}
                                        className="twp-btn-primary"
                                      >
                                        <CheckCircle className="w-4 h-4" strokeWidth={1.5} />
                                        <span>Duyệt Done</span>
                                      </button>
                                      <button
                                        onClick={() => handleReview(task.id, 'PROCESSING')}
                                        disabled={actionLoading[task.id]}
                                        className="twp-btn-secondary"
                                        style={{ color: 'var(--twp-danger)', borderColor: 'var(--twp-danger-line)' }}
                                      >
                                        <AlertCircle className="w-4 h-4" strokeWidth={1.5} />
                                        <span>Yêu cầu sửa lại</span>
                                      </button>
                                    </div>
                                  </div>
                                ) : (
                                  <div
                                    className="text-[12px] leading-4 p-3 rounded-lg border"
                                    style={{
                                      backgroundColor: 'var(--twp-card)',
                                      borderColor: 'var(--twp-line)',
                                      color: 'var(--twp-text-muted)',
                                    }}
                                  >
                                    Chế độ chỉ đọc. Chỉ người giao công việc ({task.assigner?.fullName}) mới có quyền nhận xét và duyệt hoàn thành.
                                  </div>
                                )}
                              </div>
                            </div>
                          </div>
                        );
                      })
                    )}
                  </div>
                )}
              </div>
            );
          })
        )}
      </div>
    </div>
  );
};

export default ProgressReviewTab;
