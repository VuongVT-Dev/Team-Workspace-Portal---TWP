import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { adminApi } from '../api/adminApi';
import {
  getStatusMeta,
  getTaskTypeMeta,
  getWarningInfo,
  formatDateVN,
  TEAM_ROLE_LABELS,
} from '../utils/taskHelpers';
import CreateTaskModal from '../components/workspace/CreateTaskModal';
import CreatePhaseModal from '../components/workspace/CreatePhaseModal';
import TaskDetailModal from '../components/workspace/TaskDetailModal';
import {
  SkeletonBone,
  SkeletonCrossfade,
  TableRowsSkeleton,
} from '../components/lucian/SkeletonPrimitives';
import LucianDropdown from '../components/lucian/LucianDropdown';
import {
  RefreshCw,
  Plus,
  UserPlus,
  Layers,
  CheckCircle2,
  Clock,
  AlertTriangle,
  Eye,
  Filter,
  Inbox,
  Zap,
  ArrowRight,
} from 'lucide-react';

const AdminDashboardPage = () => {
  const navigate = useNavigate();
  const [dashboard, setDashboard] = useState(null);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [isTaskModalOpen, setIsTaskModalOpen] = useState(false);
  const [isPhaseModalOpen, setIsPhaseModalOpen] = useState(false);
  const [selectedTask, setSelectedTask] = useState(null);

  const fetchDashboard = async () => {
    setLoading(true);
    const start = Date.now();
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const minDelay = reducedMotion ? 0 : 380;

    try {
      const res = await adminApi.getDashboard();
      const elapsed = Date.now() - start;
      if (elapsed < minDelay) {
        await new Promise((r) => setTimeout(r, minDelay - elapsed));
      }
      if (res?.data) {
        setDashboard(res.data);
      }
    } catch (err) {
      console.error('Failed to fetch admin dashboard:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboard();
  }, []);

  const phases = dashboard?.phases || [];
  const memberWorkloads = dashboard?.memberWorkloads || [];
  const warningTasks = dashboard?.warningTasks || [];
  const recentTasks = dashboard?.recentTasks || [];

  const filteredRecentTasks =
    statusFilter === 'ALL'
      ? recentTasks
      : recentTasks.filter((t) => t.status === statusFilter);

  const overdueTotal = (dashboard?.overdueRedTasks ?? 0) + (dashboard?.overdueYellowTasks ?? 0);

  const kpiSkeleton = (
    <div className="space-y-3 py-1">
      <SkeletonBone className="w-24 h-3.5" />
      <SkeletonBone className="w-16 h-8" />
      <SkeletonBone className="w-32 h-3" />
    </div>
  );

  return (
    <div className="twp-page-enter space-y-6">
      {/* Header & Actions (1 primary + quiet secondaries) */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="space-y-1">
          <h2 className="text-[24px] font-medium leading-8" style={{ color: 'var(--twp-text)' }}>
            Tổng quan dự án
          </h2>
          <p className="text-[13px] leading-5" style={{ color: 'var(--twp-text-muted)' }}>
            Tiến độ từng giai đoạn, phân bổ khối lượng thành viên và danh sách công việc trễ hạn
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button onClick={() => setIsTaskModalOpen(true)} className="twp-btn-primary">
            <Plus className="w-4 h-4" strokeWidth={1.5} />
            <span>Tạo task</span>
          </button>
          <button onClick={() => setIsPhaseModalOpen(true)} className="twp-btn-secondary">
            <Layers className="w-4 h-4" style={{ color: 'var(--twp-text-muted)' }} strokeWidth={1.5} />
            <span>Tạo Phase</span>
          </button>
          <button onClick={() => navigate('/admin/members')} className="twp-btn-secondary">
            <UserPlus className="w-4 h-4" style={{ color: 'var(--twp-text-muted)' }} strokeWidth={1.5} />
            <span>Thành viên</span>
          </button>
          <button onClick={fetchDashboard} disabled={loading} className="twp-btn-secondary">
            <RefreshCw
              className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`}
              style={{ color: 'var(--twp-text-muted)' }}
              strokeWidth={1.5}
            />
            <span>Làm mới</span>
          </button>
        </div>
      </div>

      {/* KPI Summary Cards — Numbers Only, Consistent Height (Lucian #439 Crossfade Skeleton) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="twp-card p-5">
          <SkeletonCrossfade loading={loading} delay="0s" skeleton={kpiSkeleton}>
            <div className="text-[13px] font-normal" style={{ color: 'var(--twp-text-muted)' }}>
              Tiến độ tổng thể
            </div>
            <div
              className="mt-2 text-[32px] font-medium leading-none font-mono twp-tabular"
              style={{ color: 'var(--twp-accent-ink)' }}
            >
              {dashboard?.overallProgressPercentage ?? 0}%
            </div>
            <div
              className="mt-3 text-[12px] font-mono twp-tabular"
              style={{ color: 'var(--twp-text-2)' }}
            >
              {dashboard?.doneTasks ?? 0}/{dashboard?.totalTasks ?? 0} công việc hoàn tất
            </div>
          </SkeletonCrossfade>
        </div>

        <div className="twp-card p-5">
          <SkeletonCrossfade loading={loading} delay=".06s" skeleton={kpiSkeleton}>
            <div className="text-[13px] font-normal" style={{ color: 'var(--twp-text-muted)' }}>
              Chờ & Đang review
            </div>
            <div
              className="mt-2 text-[32px] font-medium leading-none font-mono twp-tabular"
              style={{ color: 'var(--twp-text)' }}
            >
              {dashboard?.pendingReviewTasks ?? 0}
            </div>
            <div
              className="mt-3 text-[12px] font-mono twp-tabular"
              style={{ color: 'var(--twp-text-2)' }}
            >
              Processing {dashboard?.processingTasks ?? 0} · Back Log {dashboard?.backlogTasks ?? 0}
            </div>
          </SkeletonCrossfade>
        </div>

        <div
          className="twp-card p-5"
          style={{
            borderColor: overdueTotal > 0 ? 'var(--twp-danger-line)' : 'var(--twp-line)',
          }}
        >
          <SkeletonCrossfade loading={loading} delay=".12s" skeleton={kpiSkeleton}>
            <div className="text-[13px] font-normal" style={{ color: 'var(--twp-text-muted)' }}>
              Cảnh báo trễ hạn
            </div>
            <div
              className="mt-2 text-[32px] font-medium leading-none font-mono twp-tabular"
              style={{ color: overdueTotal > 0 ? 'var(--twp-danger)' : 'var(--twp-text)' }}
            >
              {overdueTotal}
            </div>
            <div
              className="mt-3 text-[12px] font-mono twp-tabular flex items-center gap-3"
              style={{ color: 'var(--twp-text-2)' }}
            >
              <span style={{ color: 'var(--twp-danger)' }}>
                Đỏ: {dashboard?.overdueRedTasks ?? 0}
              </span>
              <span aria-hidden="true" style={{ color: 'var(--twp-text-muted)' }}>
                ·
              </span>
              <span style={{ color: 'var(--twp-warning)' }}>
                Vàng: {dashboard?.overdueYellowTasks ?? 0}
              </span>
            </div>
          </SkeletonCrossfade>
        </div>

        <div className="twp-card p-5">
          <SkeletonCrossfade loading={loading} delay=".18s" skeleton={kpiSkeleton}>
            <div className="text-[13px] font-normal" style={{ color: 'var(--twp-text-muted)' }}>
              Nhân sự & Giai đoạn
            </div>
            <div
              className="mt-2 text-[32px] font-medium leading-none font-mono twp-tabular"
              style={{ color: 'var(--twp-text)' }}
            >
              {dashboard?.totalMembers ?? 0}
            </div>
            <div
              className="mt-3 text-[12px] font-mono twp-tabular"
              style={{ color: 'var(--twp-text-2)' }}
            >
              Thành viên · {dashboard?.totalPhases ?? 0} giai đoạn đang mở
            </div>
          </SkeletonCrossfade>
        </div>
      </div>

      {/* Asymmetric Split: Wide Phase Progress (7 cols) + Compact Overdue Queue (5 cols) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Phase Progress (Main Visualization Moment) */}
        <div className="lg:col-span-7 twp-card p-6 space-y-5">
          <div className="flex items-center justify-between gap-4">
            <div>
              <h3 className="text-[15px] font-medium leading-6" style={{ color: 'var(--twp-text)' }}>
                Tiến độ theo giai đoạn (Phase)
              </h3>
              <p className="text-[12px] mt-0.5" style={{ color: 'var(--twp-text-muted)' }}>
                Tỷ lệ hoàn thành chỉ cộng khi công việc đạt Review hoặc Done
              </p>
            </div>
            <button
              onClick={() => navigate('/workspace')}
              className="inline-flex items-center gap-1.5 text-[13px] font-medium hover:underline shrink-0"
              style={{ color: 'var(--twp-accent-ink)' }}
            >
              <span>Mở Workspace</span>
              <ArrowRight className="w-3.5 h-3.5" strokeWidth={1.5} />
            </button>
          </div>

          <div className="space-y-4">
            {loading ? (
              [0, 1, 2].map((i) => (
                <div key={i} className="ux twp-raised p-4 space-y-3" aria-hidden="true">
                  <div className="flex items-start justify-between gap-3">
                    <div className="space-y-2 flex-1">
                      <SkeletonBone className="w-2/3 h-4" />
                      <SkeletonBone className="w-32 h-3" />
                    </div>
                    <SkeletonBone className="w-12 h-6" />
                  </div>
                  <SkeletonBone className="w-full h-2 rounded-full" />
                </div>
              ))
            ) : phases.length === 0 ? (
              <div
                className="py-10 text-center text-[13px]"
                style={{ color: 'var(--twp-text-muted)' }}
              >
                Chưa có giai đoạn nào được thiết lập
              </div>
            ) : (
              phases.map((phase, idx) => (
                <div
                  key={phase.id}
                  style={{ '--d': `${idx * 0.06}s` }}
                  className="u439-enter twp-raised p-4 space-y-3"
                >
                  <div className="flex items-start justify-between gap-4">
                    <div className="min-w-0 space-y-1">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="twp-code-tag">P{phase.displayOrder}</span>
                        <span
                          className="text-[14px] font-medium leading-5"
                          style={{ color: 'var(--twp-text)' }}
                        >
                          {phase.name}
                        </span>
                      </div>
                      <p
                        className="text-[12px] font-mono twp-tabular"
                        style={{ color: 'var(--twp-text-muted)' }}
                      >
                        {formatDateVN(phase.startDate)} – {formatDateVN(phase.endDate)}
                      </p>
                    </div>
                    <div className="text-right shrink-0">
                      <span
                        className="text-[20px] font-medium font-mono twp-tabular leading-6"
                        style={{ color: 'var(--twp-accent-ink)' }}
                      >
                        {phase.progressPercentage}%
                      </span>
                      <span
                        className="block text-[12px] font-mono twp-tabular"
                        style={{ color: 'var(--twp-text-muted)' }}
                      >
                        {phase.doneTasks}/{phase.totalTasks} hoàn tất
                      </span>
                    </div>
                  </div>

                  <div
                    className="w-full h-2 rounded-full overflow-hidden"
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

                  {phase.overdueTasks > 0 && (
                    <div
                      className="text-[12px] font-medium flex items-center gap-1.5"
                      style={{ color: 'var(--twp-danger)' }}
                    >
                      <AlertTriangle className="w-3.5 h-3.5 shrink-0" strokeWidth={1.5} />
                      <span>{phase.overdueTasks} công việc vượt hạn chưa hoàn tất</span>
                    </div>
                  )}
                </div>
              ))
            )}
          </div>
        </div>

        {/* Warning Tasks Queue */}
        <div className="lg:col-span-5 twp-card p-6 space-y-4 flex flex-col">
          <div className="flex items-center justify-between gap-2">
            <div>
              <h3 className="text-[15px] font-medium leading-6" style={{ color: 'var(--twp-text)' }}>
                Công việc chậm tiến độ
              </h3>
              <p className="text-[12px] mt-0.5" style={{ color: 'var(--twp-text-muted)' }}>
                Ưu tiên xử lý các thẻ quá hạn
              </p>
            </div>
            <span
              className="font-mono text-[12px] twp-tabular"
              style={{ color: 'var(--twp-text-muted)' }}
            >
              {loading ? '—' : `${warningTasks.length} cảnh báo`}
            </span>
          </div>

          {loading ? (
            <div className="space-y-3">
              {[0, 1, 2].map((i) => (
                <div key={i} className="ux twp-raised p-3 space-y-2" aria-hidden="true">
                  <div className="flex items-center justify-between gap-2">
                    <SkeletonBone className="w-20 h-4" />
                    <SkeletonBone className="w-20 h-3.5" />
                  </div>
                  <SkeletonBone className="w-5/6 h-3.5" />
                  <SkeletonBone className="w-32 h-3" />
                </div>
              ))}
            </div>
          ) : warningTasks.length === 0 ? (
            <div
              className="flex-1 py-12 px-4 rounded-md border text-center flex flex-col items-center justify-center gap-2"
              style={{
                backgroundColor: 'var(--twp-positive-soft)',
                borderColor: 'var(--twp-positive-line)',
                color: 'var(--twp-positive)',
              }}
            >
              <CheckCircle2 className="w-5 h-5" strokeWidth={1.5} />
              <span className="text-[13px] font-medium">Không có công việc trễ hạn</span>
            </div>
          ) : (
            <div className="space-y-2 max-h-[380px] overflow-y-auto pr-1">
              {warningTasks.map((task, idx) => {
                const warn = getWarningInfo(task);
                const statusMeta = getStatusMeta(task.status);
                return (
                  <div
                    key={task.id}
                    style={{
                      '--d': `${idx * 0.05}s`,
                      backgroundColor: 'var(--twp-card)',
                      borderColor: warn?.cardBorderColor || 'var(--twp-line)',
                    }}
                    onClick={() => setSelectedTask(task)}
                    className="u439-enter p-3 rounded-md border cursor-pointer transition-colors duration-150 hover:bg-[var(--twp-raised)] space-y-2"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="twp-code-tag">{task.taskCode}</span>
                        <span
                          className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded border text-[11px] font-medium"
                          style={warn?.badgeStyle}
                        >
                          {warn?.shortLabel}
                        </span>
                        <span
                          className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded border text-[11px] font-medium"
                          style={statusMeta.badgeStyle}
                        >
                          {statusMeta.label}
                        </span>
                      </div>
                      <span
                        className="text-[12px] font-mono twp-tabular shrink-0"
                        style={{ color: warn?.dateColor || 'var(--twp-text-muted)' }}
                      >
                        {formatDateVN(task.endDate)}
                      </span>
                    </div>

                    <p
                      className="text-[13px] font-medium leading-5 line-clamp-1"
                      style={{ color: 'var(--twp-text)' }}
                    >
                      {task.title}
                    </p>

                    <div
                      className="flex items-center justify-between text-[12px]"
                      style={{ color: 'var(--twp-text-muted)' }}
                    >
                      <span>
                        Người nhận:{' '}
                        <span style={{ color: 'var(--twp-text-2)' }}>
                          {task.assignee?.fullName || 'Chưa nhận'}
                        </span>
                      </span>
                      <span
                        className="inline-flex items-center gap-1 font-medium"
                        style={{ color: 'var(--twp-accent-ink)' }}
                      >
                        <Eye className="w-3.5 h-3.5" strokeWidth={1.5} />
                        <span>Chi tiết</span>
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* Member Workload Table */}
      <div className="twp-card overflow-hidden">
        <div
          className="px-6 py-4 border-b flex items-center justify-between gap-4"
          style={{ borderColor: 'var(--twp-line)' }}
        >
          <div>
            <h3 className="text-[15px] font-medium leading-6" style={{ color: 'var(--twp-text)' }}>
              Khối lượng công việc theo thành viên
            </h3>
            <p className="text-[12px] mt-0.5" style={{ color: 'var(--twp-text-muted)' }}>
              Số lượng công việc phân bổ theo trạng thái của từng thành viên
            </p>
          </div>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-[13px]">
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
                <th className="py-3 px-3 font-medium">Vai trò</th>
                <th className="py-3 px-3 text-right font-medium">Tổng nhận</th>
                <th className="py-3 px-3 text-right font-medium">Back Log</th>
                <th className="py-3 px-3 text-right font-medium">Processing</th>
                <th className="py-3 px-3 text-right font-medium">Pending</th>
                <th className="py-3 px-3 text-right font-medium">Reviewing</th>
                <th className="py-3 px-3 text-right font-medium">Done</th>
                <th className="py-3 px-4 text-right font-medium">Trễ hạn</th>
              </tr>
            </thead>
            <tbody className="divide-y" style={{ borderColor: 'var(--twp-line)' }}>
              {loading ? (
                <TableRowsSkeleton columns={9} rows={5} />
              ) : (
                memberWorkloads.map((row, idx) => (
                  <tr
                    key={row.user.id}
                    style={{ '--d': `${idx * 0.04}s`, borderColor: 'var(--twp-line)' }}
                    className="u439-enter transition-colors duration-150 hover:bg-[var(--twp-raised)]"
                  >
                    <td className="py-3 px-4">
                      <div className="flex items-center gap-3">
                        <img
                          src={
                            row.user.avatarUrl ||
                            `https://api.dicebear.com/7.x/bottts/svg?seed=${row.user.username}`
                          }
                          alt={row.user.fullName}
                          className="w-8 h-8 rounded-full object-cover border shrink-0"
                          style={{
                            backgroundColor: 'var(--twp-raised)',
                            borderColor: 'var(--twp-line)',
                          }}
                        />
                        <div>
                          <div className="font-medium" style={{ color: 'var(--twp-text)' }}>
                            {row.user.fullName}
                          </div>
                          <div
                            className="text-[12px] font-mono twp-tabular"
                            style={{ color: 'var(--twp-text-muted)' }}
                          >
                            {row.user.studentCode} · @{row.user.username}
                          </div>
                        </div>
                      </div>
                    </td>
                    <td className="py-3 px-3">
                      <span className="twp-badge">
                        {row.user.role === 'ADMIN'
                          ? 'Admin'
                          : TEAM_ROLE_LABELS[row.user.teamRole] || 'Member'}
                      </span>
                    </td>
                    <td
                      className="py-3 px-3 text-right font-mono twp-tabular font-medium"
                      style={{ color: 'var(--twp-text)' }}
                    >
                      {row.totalAssigned}
                    </td>
                    <td
                      className="py-3 px-3 text-right font-mono twp-tabular"
                      style={{ color: 'var(--twp-text-muted)' }}
                    >
                      {row.backlogCount}
                    </td>
                    <td
                      className="py-3 px-3 text-right font-mono twp-tabular"
                      style={{ color: 'var(--twp-text-2)' }}
                    >
                      {row.processingCount}
                    </td>
                    <td
                      className="py-3 px-3 text-right font-mono twp-tabular"
                      style={{ color: 'var(--twp-text-2)' }}
                    >
                      {row.pendingCount}
                    </td>
                    <td
                      className="py-3 px-3 text-right font-mono twp-tabular"
                      style={{ color: 'var(--twp-accent-ink)' }}
                    >
                      {row.reviewingCount}
                    </td>
                    <td
                      className="py-3 px-3 text-right font-mono twp-tabular font-medium"
                      style={{ color: 'var(--twp-positive)' }}
                    >
                      {row.doneCount}
                    </td>
                    <td className="py-3 px-4 text-right font-mono twp-tabular">
                      {row.overdueCount > 0 ? (
                        <span
                          className="inline-flex items-center px-2 py-0.5 rounded-md border text-[12px] font-medium"
                          style={{
                            backgroundColor: 'var(--twp-danger-soft)',
                            color: 'var(--twp-danger)',
                            borderColor: 'var(--twp-danger-line)',
                          }}
                        >
                          {row.overdueCount}
                        </span>
                      ) : (
                        <span style={{ color: 'var(--twp-text-muted)' }}>0</span>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* All System Tasks Table */}
      <div className="twp-card overflow-hidden">
        <div
          className="px-6 py-4 border-b flex flex-wrap items-center justify-between gap-3"
          style={{ borderColor: 'var(--twp-line)' }}
        >
          <h3 className="text-[15px] font-medium leading-6" style={{ color: 'var(--twp-text)' }}>
            Danh sách công việc toàn hệ thống
          </h3>
          <div className="flex items-center gap-2 text-[13px]">
            <Filter
              className="w-4 h-4 shrink-0"
              style={{ color: 'var(--twp-text-muted)' }}
              strokeWidth={1.5}
            />
            <LucianDropdown
              value={statusFilter}
              onChange={(val) => setStatusFilter(val)}
              hoverOpen
              showDot
              ariaLabel="Lọc theo trạng thái Task"
              options={[
                { value: 'ALL', label: 'Tất cả trạng thái', desc: 'Hiển thị toàn bộ công việc', colorClass: 'u413-c0', icon: <Filter /> },
                { value: 'BACKLOG', label: 'Back Log', desc: 'Chờ nhận hoặc bắt đầu', colorClass: 'u413-c0', icon: <Inbox /> },
                { value: 'PROCESSING', label: 'Processing', desc: 'Đang thực hiện', colorClass: 'u413-c2', icon: <Zap /> },
                { value: 'PENDING', label: 'Pending', desc: 'Hoàn thành, chờ review', colorClass: 'u413-c3', icon: <Clock /> },
                { value: 'REVIEWING', label: 'Reviewing', desc: 'Đang kiểm tra đánh giá', colorClass: 'u413-c1', icon: <Eye /> },
                { value: 'DONE', label: 'Done', desc: 'Đã duyệt hoàn thành', colorClass: 'u413-c4', icon: <CheckCircle2 /> },
              ]}
            />
          </div>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-[13px]">
            <thead>
              <tr
                className="border-b text-[12px] font-medium"
                style={{
                  backgroundColor: 'var(--twp-raised)',
                  borderColor: 'var(--twp-line)',
                  color: 'var(--twp-text-muted)',
                }}
              >
                <th className="py-3 px-4 font-medium">Mã task</th>
                <th className="py-3 px-4 font-medium">Tên công việc</th>
                <th className="py-3 px-3 font-medium">Loại</th>
                <th className="py-3 px-3 font-medium">Người giao</th>
                <th className="py-3 px-3 font-medium">Người nhận</th>
                <th className="py-3 px-3 font-medium">Hạn chót</th>
                <th className="py-3 px-4 font-medium">Trạng thái</th>
              </tr>
            </thead>
            <tbody className="divide-y" style={{ borderColor: 'var(--twp-line)' }}>
              {loading ? (
                <TableRowsSkeleton columns={7} rows={5} />
              ) : filteredRecentTasks.length === 0 ? (
                <tr>
                  <td
                    colSpan="7"
                    className="py-10 text-center text-[13px]"
                    style={{ color: 'var(--twp-text-muted)' }}
                  >
                    Không có công việc phù hợp bộ lọc
                  </td>
                </tr>
              ) : (
                filteredRecentTasks.map((task, idx) => {
                  const typeMeta = getTaskTypeMeta(task.taskType);
                  const statusMeta = getStatusMeta(task.status);
                  const warn = getWarningInfo(task);
                  return (
                    <tr
                      key={task.id}
                      style={{ '--d': `${idx * 0.03}s`, borderColor: 'var(--twp-line)' }}
                      onClick={() => setSelectedTask(task)}
                      className="u439-enter cursor-pointer transition-colors duration-150 hover:bg-[var(--twp-raised)]"
                    >
                      <td className="py-3 px-4 whitespace-nowrap">
                        <span className="twp-code-tag">{task.taskCode}</span>
                      </td>
                      <td
                        className="py-3 px-4 font-medium max-w-xs truncate"
                        style={{ color: 'var(--twp-text)' }}
                      >
                        {task.title}
                      </td>
                      <td className="py-3 px-3 whitespace-nowrap">
                        <span className="twp-badge">{typeMeta.label}</span>
                      </td>
                      <td className="py-3 px-3 whitespace-nowrap" style={{ color: 'var(--twp-text-2)' }}>
                        {task.assigner?.fullName}
                      </td>
                      <td className="py-3 px-3 whitespace-nowrap" style={{ color: 'var(--twp-text)' }}>
                        {task.assignee?.fullName || (
                          <span style={{ color: 'var(--twp-text-muted)' }}>Chưa nhận</span>
                        )}
                      </td>
                      <td className="py-3 px-3 font-mono text-[12px] twp-tabular whitespace-nowrap">
                        <span style={{ color: warn ? warn.dateColor : 'var(--twp-text-2)' }}>
                          {formatDateVN(task.endDate)}
                        </span>
                      </td>
                      <td className="py-3 px-4 whitespace-nowrap">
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
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modals */}
      <CreateTaskModal
        isOpen={isTaskModalOpen}
        onClose={() => setIsTaskModalOpen(false)}
        onCreated={fetchDashboard}
        phases={phases}
      />
      <CreatePhaseModal
        isOpen={isPhaseModalOpen}
        onClose={() => setIsPhaseModalOpen(false)}
        onCreated={fetchDashboard}
      />
      <TaskDetailModal
        task={selectedTask}
        onClose={() => setSelectedTask(null)}
        onRefresh={() => {
          fetchDashboard();
          setSelectedTask(null);
        }}
      />
    </div>
  );
};

export default AdminDashboardPage;
