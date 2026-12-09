import React, { useState, useEffect } from 'react';
import { workspaceApi } from '../api/workspaceApi';
import MyTasksTab from '../components/workspace/MyTasksTab';
import BoardAssignTab from '../components/workspace/BoardAssignTab';
import ProgressReviewTab from '../components/workspace/ProgressReviewTab';
import DocumentsTab from '../components/workspace/DocumentsTab';
import CreateTaskModal from '../components/workspace/CreateTaskModal';
import CreatePhaseModal from '../components/workspace/CreatePhaseModal';
import TaskDetailModal from '../components/workspace/TaskDetailModal';
import {
  CheckSquare,
  Kanban,
  TrendingUp,
  FolderArchive,
  RefreshCw,
} from 'lucide-react';

const WorkspacePage = () => {
  const [activeTab, setActiveTab] = useState(2);
  const [phases, setPhases] = useState([]);
  const [tasks, setTasks] = useState([]);
  const [myTasks, setMyTasks] = useState([]);
  const [documents, setDocuments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isTaskModalOpen, setIsTaskModalOpen] = useState(false);
  const [isPhaseModalOpen, setIsPhaseModalOpen] = useState(false);
  const [selectedTask, setSelectedTask] = useState(null);

  const fetchData = async () => {
    setLoading(true);
    const start = Date.now();
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const minDelay = reducedMotion ? 0 : 380;

    try {
      const [phasesRes, tasksRes, myTasksRes, docsRes] = await Promise.all([
        workspaceApi.getPhases(),
        workspaceApi.getAllTasks(),
        workspaceApi.getMyTasks(),
        import('../api/documentApi').then((m) => m.documentApi.getDocuments()),
      ]);

      const elapsed = Date.now() - start;
      if (elapsed < minDelay) {
        await new Promise((r) => setTimeout(r, minDelay - elapsed));
      }

      if (phasesRes?.data) setPhases(phasesRes.data);
      if (tasksRes?.data) setTasks(tasksRes.data);
      if (myTasksRes?.data) setMyTasks(myTasksRes.data);
      if (docsRes?.data) setDocuments(docsRes.data);
    } catch (err) {
      console.error('Error fetching workspace data:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const tabs = [
    { id: 1, label: 'Công việc của tôi', icon: CheckSquare, count: myTasks.length },
    { id: 2, label: 'Bảng công việc & Nhận task', icon: Kanban, count: tasks.length },
    { id: 3, label: 'Tiến độ Phase & Review', icon: TrendingUp },
    { id: 4, label: 'Kho tài liệu', icon: FolderArchive, count: documents.length },
  ];

  return (
    <div className="twp-page-enter space-y-6">
      {/* Page Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="space-y-1">
          <h2
            className="text-[24px] font-medium leading-8"
            style={{ color: 'var(--twp-text)' }}
          >
            Không gian làm việc
          </h2>
          <p className="text-[13px] leading-5" style={{ color: 'var(--twp-text-muted)' }}>
            Phân công, cập nhật trạng thái, duyệt bài theo Phase và lưu trữ tài liệu của nhóm
          </p>
        </div>

        <button
          onClick={fetchData}
          disabled={loading}
          className="twp-btn-secondary self-start md:self-auto"
        >
          <RefreshCw
            className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`}
            style={{ color: 'var(--twp-text-muted)' }}
            strokeWidth={1.5}
          />
          <span>Làm mới</span>
        </button>
      </div>

      {/* 4 Tabs Bar */}
      <div
        className="flex items-center gap-2 border-b overflow-x-auto"
        style={{ borderColor: 'var(--twp-line)' }}
      >
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;

          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className="relative flex items-center gap-2 px-3 py-3 text-[13px] font-medium whitespace-nowrap transition-colors duration-150"
              style={{
                color: isActive ? 'var(--twp-text)' : 'var(--twp-text-muted)',
              }}
            >
              <Icon
                className="w-4 h-4 shrink-0"
                style={{ color: isActive ? 'var(--twp-accent-ink)' : 'var(--twp-text-muted)' }}
                strokeWidth={1.5}
              />
              <span>{tab.label}</span>
              {tab.count !== undefined && (
                <span
                  className="font-mono text-[12px] twp-tabular"
                  style={{ color: isActive ? 'var(--twp-accent-ink)' : 'var(--twp-text-muted)' }}
                >
                  {tab.count}
                </span>
              )}
              {isActive && (
                <span
                  className="absolute bottom-0 left-0 right-0 h-0.5 rounded-t"
                  style={{ backgroundColor: 'var(--twp-accent)' }}
                />
              )}
            </button>
          );
        })}
      </div>

      {/* Tab Contents (Lucian #439 skeletons remain mounted in place) */}
      <div>
        {activeTab === 1 && (
          <MyTasksTab
            tasks={myTasks}
            loading={loading}
            onRefresh={fetchData}
            onSelectTask={setSelectedTask}
          />
        )}

        {activeTab === 2 && (
          <BoardAssignTab
            tasks={tasks}
            phases={phases}
            loading={loading}
            onRefresh={fetchData}
            onOpenCreateModal={() => setIsTaskModalOpen(true)}
            onSelectTask={setSelectedTask}
          />
        )}

        {activeTab === 3 && (
          <ProgressReviewTab
            phases={phases}
            tasks={tasks}
            loading={loading}
            onRefresh={fetchData}
            onOpenCreatePhaseModal={() => setIsPhaseModalOpen(true)}
            onSelectTask={setSelectedTask}
          />
        )}

        {activeTab === 4 && (
          <DocumentsTab
            documents={documents}
            loading={loading}
            onRefresh={fetchData}
          />
        )}
      </div>

      {/* Modals */}
      <CreateTaskModal
        isOpen={isTaskModalOpen}
        onClose={() => setIsTaskModalOpen(false)}
        onCreated={fetchData}
        phases={phases}
      />

      <CreatePhaseModal
        isOpen={isPhaseModalOpen}
        onClose={() => setIsPhaseModalOpen(false)}
        onCreated={fetchData}
      />

      <TaskDetailModal
        task={selectedTask}
        onClose={() => setSelectedTask(null)}
        onRefresh={() => {
          fetchData();
          setSelectedTask(null);
        }}
      />
    </div>
  );
};

export default WorkspacePage;
