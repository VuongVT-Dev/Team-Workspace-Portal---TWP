import React from 'react';
import { useAuth } from '../../context/AuthContext';
import { workspaceApi } from '../../api/workspaceApi';
import {
  getTaskTypeMeta,
  getWarningInfo,
  formatDateVN,
} from '../../utils/taskHelpers';
import { Calendar, AlertTriangle, Paperclip, Play, Send } from 'lucide-react';
import { TableRowsSkeleton } from '../lucian/SkeletonPrimitives';
import StatusDropdown from '../lucian/StatusDropdown';

const MyTasksTab = ({ tasks, loading = false, onRefresh, onSelectTask }) => {
  const { user: currentUser } = useAuth();

  const handleStatusChange = async (taskId, newStatus, e) => {
    if (e) e.stopPropagation();
    try {
      await workspaceApi.updateTaskStatus(taskId, newStatus);
      onRefresh();
    } catch (err) {
      alert(err.response?.data?.message || 'Không thể cập nhật trạng thái');
    }
  };

  if (!loading && (!tasks || tasks.length === 0)) {
    return (
      <div className="twp-card p-12 text-center space-y-2">
        <div
          className="w-10 h-10 rounded-lg flex items-center justify-center mx-auto mb-3 border"
          style={{
            backgroundColor: 'var(--twp-raised)',
            borderColor: 'var(--twp-line)',
            color: 'var(--twp-text-muted)',
          }}
        >
          <Calendar className="w-4 h-4" strokeWidth={1.5} />
        </div>
        <h4 className="text-[14px] font-medium" style={{ color: 'var(--twp-text)' }}>
          Chưa có công việc nào được giao cho bạn
        </h4>
        <p className="text-[13px] max-w-md mx-auto" style={{ color: 'var(--twp-text-muted)' }}>
          Chuyển sang tab Bảng công việc & Nhận task để nhận các công việc đang mở của nhóm
        </p>
      </div>
    );
  }

  return (
    <div className="twp-card overflow-hidden">
      <div
        className="px-6 py-4 border-b flex items-center justify-between gap-4"
        style={{ borderColor: 'var(--twp-line)' }}
      >
        <div>
          <h3 className="text-[14px] font-medium leading-5" style={{ color: 'var(--twp-text)' }}>
            Danh sách công việc của tôi
          </h3>
          <p className="text-[12px] leading-4 mt-1" style={{ color: 'var(--twp-text-muted)' }}>
            Chọn một dòng để xem mô tả, tệp đính kèm và ghi chú kỹ thuật
          </p>
        </div>
        <span
          className="font-mono text-[12px] twp-tabular"
          style={{ color: 'var(--twp-text-muted)' }}
        >
          {tasks.length} công việc
        </span>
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
              <th className="py-3 px-4 w-28 font-medium">Mã task</th>
              <th className="py-3 px-4 min-w-[240px] font-medium">Công việc</th>
              <th className="py-3 px-3 font-medium">Loại</th>
              <th className="py-3 px-3 font-medium">Người giao</th>
              <th className="py-3 px-3 font-medium">Thời gian</th>
              <th className="py-3 px-3 font-medium">Tiến độ hạn</th>
              <th className="py-3 px-4 w-52 font-medium">Trạng thái</th>
            </tr>
          </thead>
          <tbody className="divide-y" style={{ borderColor: 'var(--twp-line)' }}>
            {loading ? (
              <TableRowsSkeleton columns={7} rows={4} />
            ) : (
              tasks.map((task, idx) => {
                const typeMeta = getTaskTypeMeta(task.taskType);
                const warn = getWarningInfo(task);

                return (
                  <tr
                    key={task.id}
                    style={{
                      '--d': `${idx * 0.04}s`,
                      borderColor: 'var(--twp-line)',
                    }}
                    onClick={() => onSelectTask && onSelectTask(task)}
                    className="u439-enter cursor-pointer transition-colors duration-150 hover:bg-[var(--twp-raised)]"
                  >
                    <td className="py-3 px-4 whitespace-nowrap">
                      <span className="twp-code-tag">{task.taskCode}</span>
                    </td>
                    <td className="py-3 px-4">
                      <div
                        className="font-medium flex items-center gap-2"
                        style={{ color: 'var(--twp-text)' }}
                      >
                        <span>{task.title}</span>
                        {task.attachmentUrl && (
                          <Paperclip
                            className="w-3.5 h-3.5 shrink-0"
                            style={{ color: 'var(--twp-text-muted)' }}
                            strokeWidth={1.5}
                            title="Có tệp đính kèm"
                          />
                        )}
                      </div>
                      <div
                        className="flex items-center gap-2 text-[12px] mt-0.5"
                        style={{ color: 'var(--twp-text-muted)' }}
                      >
                        {task.phaseName && (
                          <span style={{ color: 'var(--twp-accent-ink)' }}>{task.phaseName}</span>
                        )}
                        {task.phaseName && task.description && <span aria-hidden="true">·</span>}
                        {task.description && <span className="line-clamp-1">{task.description}</span>}
                      </div>
                    </td>
                    <td className="py-3 px-3 whitespace-nowrap">
                      <span className="twp-badge">{typeMeta.label}</span>
                    </td>
                    <td
                      className="py-3 px-3 whitespace-nowrap"
                      style={{ color: 'var(--twp-text-2)' }}
                    >
                      {task.assigner?.fullName || '—'}
                    </td>
                    <td className="py-3 px-3 font-mono text-[12px] twp-tabular whitespace-nowrap">
                      <div style={{ color: 'var(--twp-text-muted)' }}>
                        {formatDateVN(task.startDate)}
                      </div>
                      <div style={{ color: warn ? warn.dateColor : 'var(--twp-text)' }}>
                        → {formatDateVN(task.endDate)}
                      </div>
                    </td>
                    <td className="py-3 px-3 whitespace-nowrap">
                      {warn ? (
                        <span
                          className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-md border text-[12px] font-medium"
                          style={warn.badgeStyle}
                        >
                          <AlertTriangle className="w-3.5 h-3.5 shrink-0" strokeWidth={1.5} />
                          <span>{warn.label}</span>
                        </span>
                      ) : (
                        <span
                          className="text-[12px] font-medium"
                          style={{ color: 'var(--twp-positive)' }}
                        >
                          Đúng tiến độ
                        </span>
                      )}
                    </td>
                    <td className="py-3 px-4" onClick={(e) => e.stopPropagation()}>
                      <div className="flex items-center gap-2">
                        <StatusDropdown
                          task={task}
                          currentUser={currentUser}
                          compact
                          onChangeStatus={(newStatus) => handleStatusChange(task.id, newStatus)}
                        />

                        {task.status === 'BACKLOG' && (
                          <button
                            onClick={(e) => handleStatusChange(task.id, 'PROCESSING', e)}
                            className="w-8 h-8 rounded-lg border flex items-center justify-center shrink-0 transition-colors duration-150 hover:bg-[var(--twp-hover)]"
                            style={{
                              backgroundColor: 'var(--twp-card)',
                              borderColor: 'var(--twp-line-strong)',
                              color: 'var(--twp-text)',
                            }}
                            title="Bắt đầu thực hiện (Processing)"
                          >
                            <Play className="w-3.5 h-3.5" strokeWidth={1.5} />
                          </button>
                        )}
                        {task.status === 'PROCESSING' && (
                          <button
                            onClick={(e) => handleStatusChange(task.id, 'PENDING', e)}
                            className="w-8 h-8 rounded-lg flex items-center justify-center shrink-0 transition-colors duration-150"
                            style={{
                              backgroundColor: 'var(--twp-accent)',
                              color: 'var(--twp-accent-on)',
                            }}
                            title="Nộp bài chờ duyệt (Pending)"
                          >
                            <Send className="w-3.5 h-3.5" strokeWidth={1.5} />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default MyTasksTab;
