import React, { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { workspaceApi } from '../../api/workspaceApi';
import {
  TASK_STATUSES,
  getTaskTypeMeta,
  getWarningInfo,
  canUserCreateTask,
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

  const canCreate = canUserCreateTask(currentUser);

  const filteredTasks =
    phaseFilter === 'ALL'
      ? tasks
      : tasks.filter((t) => String(t.phaseId) === String(phaseFilter));

  const handleClaim = async (e, taskId) => {
    e.stopPropagation();
    try {
      await workspaceApi.claimTask(taskId);
      onRefresh();
    } catch (err) {
      alert(err.response?.data?.message || 'Không thể nhận công việc');
    }
  };

  const handleMoveStatus = async (taskId, newStatus) => {
    try {
      await workspaceApi.updateTaskStatus(taskId, newStatus);
      onRefresh();
    } catch (err) {
      alert(err.response?.data?.message || 'Không thể đổi trạng thái');
    }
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
            Luồng trạng thái: Back Log → Processing → Pending → Reviewing → Done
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
              className="inline-flex items-center gap-2 px-3 h-9 rounded-lg border text-[12px]"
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

          return (
            <div
              key={col.id}
              className="rounded-lg border flex flex-col max-h-[calc(100vh-272px)]"
              style={{
                backgroundColor: 'var(--twp-raised)',
                borderColor: 'var(--twp-line)',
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

              {/* Tasks List */}
              <div className="p-2 space-y-2 overflow-y-auto flex-1">
                {loading ? (
                  <KanbanTaskCardSkeleton count={2} />
                ) : colTasks.length === 0 ? (
                  <div
                    className="py-8 text-center text-[12px]"
                    style={{ color: 'var(--twp-text-muted)' }}
                  >
                    Chưa có công việc
                  </div>
                ) : (
                  colTasks.map((task, idx) => {
                    const typeMeta = getTaskTypeMeta(task.taskType);
                    const warn = getWarningInfo(task);

                    return (
                      <div
                        key={task.id}
                        style={{
                          '--d': `${idx * 0.05}s`,
                          backgroundColor: 'var(--twp-card)',
                          borderColor: warn ? warn.cardBorderColor : 'var(--twp-line)',
                        }}
                        onClick={() => onSelectTask && onSelectTask(task)}
                        className="u439-enter p-3 rounded-md border cursor-pointer space-y-3 transition-colors duration-150 hover:border-[var(--twp-line-strong)]"
                      >
                        {/* Code + Type + Warning */}
                        <div className="flex items-center justify-between gap-2 flex-wrap">
                          <div className="flex items-center gap-2">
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
                        <div className="flex items-center justify-between gap-2 pt-1">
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
