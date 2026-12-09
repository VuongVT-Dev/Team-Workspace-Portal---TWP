import React, { useRef, useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { workspaceApi } from '../../api/workspaceApi';
import {
  TASK_STATUSES,
  getTaskTypeMeta,
  getWarningInfo,
  canUserCreateTask,
  canUserSetStatus,
  formatShortDateVN,
} from '../../utils/taskHelpers';
import StatusDropdown from '../lucian/StatusDropdown';
import LucianDropdown from '../lucian/LucianDropdown';
import {
  Plus,
  UserPlus,
  AlertTriangle,
  Paperclip,
  StickyNote,
  Filter,
  Lock,
  Layers,
  GripVertical,
  AlertCircle,
  X,
} from 'lucide-react';
import { KanbanTaskCardSkeleton } from '../lucian/SkeletonPrimitives';

const BoardAssignTab = ({
  tasks,
  phases = [],
  loading = false,
  onRefresh,
  onOpenCreateModal,
  onSelectTask,
}) => {
  const { user: currentUser } = useAuth();
  const [phaseFilter, setPhaseFilter] = useState('ALL');
  const [draggingTask, setDraggingTask] = useState(null);
  const [dragOverCol, setDragOverCol] = useState(null);
  const [optimisticStatuses, setOptimisticStatuses] = useState({});
  const [movingTaskId, setMovingTaskId] = useState(null);
  const [feedbackError, setFeedbackError] = useState('');
  const didDragRef = useRef(false);
  const errorTimerRef = useRef(null);

  const canCreate = canUserCreateTask(currentUser);

  const showError = (msg) => {
    setFeedbackError(msg);
    window.clearTimeout(errorTimerRef.current);
    errorTimerRef.current = window.setTimeout(() => {
      setFeedbackError('');
    }, 4500);
  };

  // Apply optimistic status overrides so dropped cards move immediately
  const resolvedTasks = tasks.map((t) =>
    optimisticStatuses[t.id] ? { ...t, status: optimisticStatuses[t.id] } : t
  );

  const filteredTasks =
    phaseFilter === 'ALL'
      ? resolvedTasks
      : resolvedTasks.filter((t) => String(t.phaseId) === String(phaseFilter));

  const handleClaim = async (e, taskId) => {
    e.stopPropagation();
    try {
      await workspaceApi.claimTask(taskId);
      onRefresh();
    } catch (err) {
      showError(err.response?.data?.message || 'Không thể nhận công việc');
    }
  };

  const handleMoveStatus = async (taskId, newStatus) => {
    setFeedbackError('');
    setMovingTaskId(taskId);
    setOptimisticStatuses((prev) => ({ ...prev, [taskId]: newStatus }));

    try {
      await workspaceApi.updateTaskStatus(taskId, newStatus);
      await onRefresh();
    } catch (err) {
      showError(err.response?.data?.message || 'Không thể đổi trạng thái công việc');
    } finally {
      setOptimisticStatuses((prev) => {
        const next = { ...prev };
        delete next[taskId];
        return next;
      });
      setMovingTaskId(null);
    }
  };

  const isTaskDraggable = (task) =>
    TASK_STATUSES.some((s) => s.id !== task.status && canUserSetStatus(currentUser, task, s.id));

  const handleDragStart = (e, task) => {
    // Do not start drag if user interacts with buttons or Lucian dropdown inside the card
    if (e.target.closest('button, a, .u413, .ux')) {
      e.preventDefault();
      return;
    }

    didDragRef.current = true;
    setDraggingTask(task);
    setFeedbackError('');
    e.dataTransfer.effectAllowed = 'move';
    e.dataTransfer.setData('text/plain', String(task.id));
  };

  const handleDragEnd = () => {
    setDraggingTask(null);
    setDragOverCol(null);
    // Reset click guard right after drag finishes
    window.setTimeout(() => {
      didDragRef.current = false;
    }, 80);
  };

  const handleColumnDragOver = (e, colId) => {
    if (!draggingTask) return;
    e.preventDefault();

    const isSameCol = draggingTask.status === colId;
    const allowed = !isSameCol && canUserSetStatus(currentUser, draggingTask, colId);
    e.dataTransfer.dropEffect = isSameCol || allowed ? 'move' : 'none';

    if (dragOverCol !== colId) {
      setDragOverCol(colId);
    }
  };

  const handleColumnDragLeave = (e, colId) => {
    if (!e.currentTarget.contains(e.relatedTarget) && dragOverCol === colId) {
      setDragOverCol(null);
    }
  };

  const handleColumnDrop = async (e, col) => {
    e.preventDefault();
    const droppedTask = draggingTask;
    setDragOverCol(null);
    setDraggingTask(null);

    if (!droppedTask || droppedTask.status === col.id) return;

    if (!canUserSetStatus(currentUser, droppedTask, col.id)) {
      if (col.id === 'DONE') {
        showError(
          `Chỉ người giao việc (${droppedTask.assigner?.fullName || 'Assigner'}) mới có quyền chuyển ${droppedTask.taskCode} sang Done`
        );
      } else if (col.id === 'REVIEWING') {
        showError(`Chỉ Admin hoặc người giao việc có quyền chuyển ${droppedTask.taskCode} sang Reviewing`);
      } else {
        showError(`Bạn không có quyền chuyển ${droppedTask.taskCode} sang ${col.label}`);
      }
      return;
    }

    await handleMoveStatus(droppedTask.id, col.id);
  };

  return (
    <div className="space-y-4">
      {/* Top Toolbar */}
      <div className="twp-card p-4 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="space-y-1">
          <h3 className="text-[14px] font-medium leading-5" style={{ color: 'var(--twp-text)' }}>
            Bảng công việc & Nhận task
          </h3>
          <p className="text-[12px] leading-4" style={{ color: 'var(--twp-text-muted)' }}>
            Kéo thả thẻ qua các cột hoặc dùng menu trạng thái theo luồng: Back Log → Processing → Pending → Reviewing → Done
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {/* Phase Filter (Lucian #413 — untouched) */}
          <div className="flex items-center gap-2 text-[13px]">
            <Filter className="w-4 h-4 shrink-0" style={{ color: 'var(--twp-text-muted)' }} strokeWidth={1.5} />
            <LucianDropdown
              value={String(phaseFilter)}
              onChange={(val) => setPhaseFilter(val)}
              hoverOpen
              showDot
              ariaLabel="Lọc theo Phase"
              options={[
                {
                  value: 'ALL',
                  label: 'Tất cả Phase',
                  desc: 'Hiển thị toàn bộ giai đoạn',
                  colorClass: 'u413-c0',
                  icon: <Layers />,
                },
                ...phases.map((p) => ({
                  value: String(p.id),
                  label: `Phase ${p.displayOrder}: ${p.name}`,
                  desc: `${p.progressPercentage ?? 0}% hoàn thành`,
                  colorClass: 'u413-c1',
                  icon: <Layers />,
                })),
              ]}
            />
          </div>

          {canCreate ? (
            <button onClick={onOpenCreateModal} className="twp-btn-primary">
              <Plus className="w-4 h-4" strokeWidth={1.5} />
              <span>Tạo task mới</span>
            </button>
          ) : (
            <span
              className="inline-flex items-center gap-2 px-3 h-9 rounded-md border text-[12px]"
              style={{
                backgroundColor: 'var(--twp-raised)',
                borderColor: 'var(--twp-line)',
                color: 'var(--twp-text-muted)',
              }}
            >
              <Lock className="w-3.5 h-3.5 shrink-0" strokeWidth={1.5} />
              <span>Chỉ Admin, Team Leader hoặc Co-Leader được tạo task</span>
            </span>
          )}
        </div>
      </div>

      {/* Inline Drag/Action Error Banner */}
      {feedbackError && (
        <div
          className="px-4 py-3 rounded-md border flex items-center justify-between gap-3 text-[13px]"
          style={{
            backgroundColor: 'var(--twp-danger-soft)',
            borderColor: 'var(--twp-danger-line)',
            color: 'var(--twp-danger)',
          }}
        >
          <div className="flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" strokeWidth={1.5} />
            <span>{feedbackError}</span>
          </div>
          <button
            type="button"
            onClick={() => setFeedbackError('')}
            className="p-1 rounded hover:opacity-75"
            aria-label="Đóng thông báo"
          >
            <X className="w-3.5 h-3.5" strokeWidth={1.5} />
          </button>
        </div>
      )}

      {/* Quiet Warning Legend */}
      <div
        className="flex flex-wrap items-center gap-4 text-[12px] px-1"
        style={{ color: 'var(--twp-text-muted)' }}
      >
        <span>Cảnh báo trễ hạn:</span>
        <span className="inline-flex items-center gap-2">
          <span className="w-2 h-2 rounded-full" style={{ backgroundColor: 'var(--twp-danger)' }} />
          <span>Quá hạn ở Back Log / Processing</span>
        </span>
        <span className="inline-flex items-center gap-2">
          <span className="w-2 h-2 rounded-full" style={{ backgroundColor: 'var(--twp-warning)' }} />
          <span>Quá hạn ở Pending / Reviewing</span>
        </span>
      </div>

      {/* 5 Kanban Columns */}
      <div className="grid grid-cols-1 md:grid-cols-5 gap-4 items-start">
        {TASK_STATUSES.map((col) => {
          const colTasks = filteredTasks.filter((t) => t.status === col.id);
          const isHovered = dragOverCol === col.id && draggingTask && draggingTask.status !== col.id;
          const canDropHere =
            Boolean(draggingTask) &&
            draggingTask.status !== col.id &&
            canUserSetStatus(currentUser, draggingTask, col.id);

          let columnBorder = 'var(--twp-line)';
          let columnBg = 'var(--twp-raised)';
          if (isHovered) {
            if (canDropHere) {
              columnBorder = 'var(--twp-accent)';
              columnBg = 'var(--twp-accent-soft)';
            } else {
              columnBorder = 'var(--twp-danger-line)';
              columnBg = 'var(--twp-danger-soft)';
            }
          }

          return (
            <div
              key={col.id}
              onDragOver={(e) => handleColumnDragOver(e, col.id)}
              onDragLeave={(e) => handleColumnDragLeave(e, col.id)}
              onDrop={(e) => handleColumnDrop(e, col)}
              className="rounded-lg border flex flex-col max-h-[calc(100vh-272px)] transition-[background-color,border-color] duration-150"
              style={{
                backgroundColor: columnBg,
                borderColor: columnBorder,
              }}
            >
              {/* Column Header */}
              <div
                className="px-3 py-3 border-b flex items-center justify-between shrink-0"
                style={{ borderColor: 'var(--twp-line)' }}
              >
                <div className="flex items-center gap-2">
                  <span
                    className="w-2 h-2 rounded-full shrink-0"
                    style={{ backgroundColor: col.dotColor }}
                  />
                  <span className="text-[13px] font-medium" style={{ color: 'var(--twp-text)' }}>
                    {col.label}
                  </span>
                </div>
                <span
                  className="font-mono text-[12px] twp-tabular"
                  style={{ color: 'var(--twp-text-muted)' }}
                >
                  {loading ? '—' : colTasks.length}
                </span>
              </div>

              {/* Drop Target Status Hint */}
              {isHovered && (
                <div
                  className="mx-2 mt-2 px-2.5 py-1.5 rounded border border-dashed text-[12px] text-center font-medium"
                  style={
                    canDropHere
                      ? {
                          borderColor: 'var(--twp-accent)',
                          color: 'var(--twp-accent-ink)',
                          backgroundColor: 'var(--twp-card)',
                        }
                      : {
                          borderColor: 'var(--twp-danger-line)',
                          color: 'var(--twp-danger)',
                          backgroundColor: 'var(--twp-card)',
                        }
                  }
                >
                  {canDropHere ? `Thả để chuyển sang ${col.label}` : `Không đủ quyền chuyển sang ${col.label}`}
                </div>
              )}

              {/* Tasks List */}
              <div className="p-2 space-y-2 overflow-y-auto flex-1">
                {loading ? (
                  <KanbanTaskCardSkeleton count={2} />
                ) : colTasks.length === 0 ? (
                  <div
                    className="py-8 text-center text-[12px]"
                    style={{ color: 'var(--twp-text-muted)' }}
                  >
                    {draggingTask && canDropHere ? `Thả thẻ vào ${col.label}` : 'Chưa có công việc'}
                  </div>
                ) : (
                  colTasks.map((task, idx) => {
                    const typeMeta = getTaskTypeMeta(task.taskType);
                    const warn = getWarningInfo(task);
                    const draggable = isTaskDraggable(task);
                    const isBeingDragged = draggingTask?.id === task.id;
                    const isMoving = movingTaskId === task.id;

                    return (
                      <div
                        key={task.id}
                        draggable={draggable}
                        onDragStart={(e) => draggable && handleDragStart(e, task)}
                        onDragEnd={handleDragEnd}
                        style={{
                          '--d': `${idx * 0.05}s`,
                          backgroundColor: 'var(--twp-card)',
                          borderColor: warn ? warn.cardBorderColor : 'var(--twp-line)',
                          opacity: isBeingDragged ? 0.45 : isMoving ? 0.72 : 1,
                        }}
                        onClick={() => {
                          if (didDragRef.current) return;
                          onSelectTask && onSelectTask(task);
                        }}
                        className={`u439-enter p-3 rounded-md border space-y-3 transition-[border-color,opacity] duration-150 hover:border-[var(--twp-line-strong)] ${
                          draggable ? 'cursor-grab active:cursor-grabbing' : 'cursor-pointer'
                        }`}
                      >
                        {/* Code + Type + Warning + Drag Grip */}
                        <div className="flex items-center justify-between gap-2 flex-wrap">
                          <div className="flex items-center gap-1.5">
                            {draggable && (
                              <GripVertical
                                className="w-3.5 h-3.5 shrink-0"
                                style={{ color: 'var(--twp-text-muted)' }}
                                strokeWidth={1.5}
                                aria-hidden="true"
                              />
                            )}
                            <span className="twp-code-tag">{task.taskCode}</span>
                            <span
                              className="text-[12px] font-normal"
                              style={{ color: 'var(--twp-text-muted)' }}
                            >
                              {typeMeta.label}
                            </span>
                          </div>
                          {warn && (
                            <span
                              className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded border text-[11px] font-medium"
                              style={warn.badgeStyle}
                              title={warn.label}
                            >
                              <AlertTriangle className="w-3 h-3 shrink-0" strokeWidth={1.5} />
                              <span>{warn.shortLabel}</span>
                            </span>
                          )}
                        </div>

                        {/* Title & Description Preview */}
                        <div className="space-y-1">
                          <div
                            className="text-[13px] font-medium leading-5 line-clamp-2"
                            style={{ color: 'var(--twp-text)' }}
                          >
                            {task.title}
                          </div>
                          {task.description && (
                            <p
                              className="text-[12px] leading-4 line-clamp-2"
                              style={{ color: 'var(--twp-text-muted)' }}
                            >
                              {task.description}
                            </p>
                          )}
                        </div>

                        {/* Assigner + Attachment/Note indicators */}
                        <div
                          className="flex items-center justify-between text-[12px]"
                          style={{ color: 'var(--twp-text-muted)' }}
                        >
                          <span
                            className="truncate max-w-[140px]"
                            title={`Người tạo: ${task.assigner?.fullName}`}
                          >
                            Giao: <span style={{ color: 'var(--twp-text-2)' }}>{task.assigner?.fullName}</span>
                          </span>
                          <div className="flex items-center gap-2">
                            {task.attachmentUrl && (
                              <span title="Có tệp đính kèm">
                                <Paperclip className="w-3.5 h-3.5" strokeWidth={1.5} />
                              </span>
                            )}
                            {task.note && (
                              <span title={`Lưu ý: ${task.note}`}>
                                <StickyNote className="w-3.5 h-3.5" strokeWidth={1.5} />
                              </span>
                            )}
                          </div>
                        </div>

                        {/* Assignee or Claim Button */}
                        <div
                          className="pt-2 border-t flex items-center justify-between gap-2"
                          style={{ borderColor: 'var(--twp-line)' }}
                        >
                          {task.assignee ? (
                            <div className="flex items-center gap-2 min-w-0">
                              <img
                                src={
                                  task.assignee.avatarUrl ||
                                  `https://api.dicebear.com/7.x/bottts/svg?seed=${task.assignee.username}`
                                }
                                alt={task.assignee.fullName}
                                className="w-5 h-5 rounded-full shrink-0 object-cover border"
                                style={{
                                  backgroundColor: 'var(--twp-raised)',
                                  borderColor: 'var(--twp-line)',
                                }}
                              />
                              <span
                                className="text-[12px] font-medium truncate"
                                style={{ color: 'var(--twp-text-2)' }}
                              >
                                {task.assignee.fullName}
                              </span>
                            </div>
                          ) : (
                            <button
                              onClick={(e) => handleClaim(e, task.id)}
                              className="w-full h-8 inline-flex items-center justify-center gap-1.5 rounded-md text-[12px] font-medium transition-colors duration-150"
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
                        </div>

                        {/* Dates & Status Switcher (Lucian #413 — untouched) */}
                        <div
                          className="flex items-center justify-between gap-2 pt-1"
                          onDragStart={(e) => e.stopPropagation()}
                        >
                          <span
                            className="text-[12px] font-mono twp-tabular"
                            style={{ color: warn ? warn.dateColor : 'var(--twp-text-muted)' }}
                          >
                            {formatShortDateVN(task.startDate)} – {formatShortDateVN(task.endDate)}
                          </span>

                          <StatusDropdown
                            task={task}
                            currentUser={currentUser}
                            compact
                            onChangeStatus={(newStatus) => handleMoveStatus(task.id, newStatus)}
                          />
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default BoardAssignTab;
