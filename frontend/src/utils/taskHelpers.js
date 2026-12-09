export const TASK_STATUSES = [
  {
    id: 'BACKLOG',
    label: 'Back Log',
    dotColor: 'var(--twp-text-muted)',
    badgeStyle: {
      backgroundColor: 'var(--twp-raised)',
      color: 'var(--twp-text-2)',
      borderColor: 'var(--twp-line)',
    },
  },
  {
    id: 'PROCESSING',
    label: 'Processing',
    dotColor: 'var(--twp-info)',
    badgeStyle: {
      backgroundColor: 'var(--twp-info-soft)',
      color: 'var(--twp-info)',
      borderColor: 'var(--twp-info-line)',
    },
  },
  {
    id: 'PENDING',
    label: 'Pending',
    dotColor: 'var(--twp-warning)',
    badgeStyle: {
      backgroundColor: 'var(--twp-warning-soft)',
      color: 'var(--twp-warning)',
      borderColor: 'var(--twp-warning-line)',
    },
  },
  {
    id: 'REVIEWING',
    label: 'Reviewing',
    dotColor: 'var(--twp-accent-ink)',
    badgeStyle: {
      backgroundColor: 'var(--twp-accent-soft)',
      color: 'var(--twp-accent-ink)',
      borderColor: 'var(--twp-accent-line)',
    },
  },
  {
    id: 'DONE',
    label: 'Done',
    dotColor: 'var(--twp-positive)',
    badgeStyle: {
      backgroundColor: 'var(--twp-positive-soft)',
      color: 'var(--twp-positive)',
      borderColor: 'var(--twp-positive-line)',
    },
  },
];

export const TASK_TYPES = [
  { id: 'DOC', label: 'Doc', fullLabel: 'Doc (Tài liệu)' },
  { id: 'DRAW', label: 'Draw', fullLabel: 'Draw (Sơ đồ / UI)' },
  { id: 'ANALYST', label: 'Analyst', fullLabel: 'Analyst (Phân tích)' },
  { id: 'CODE', label: 'Code', fullLabel: 'Code (Lập trình)' },
  { id: 'TEST', label: 'Test', fullLabel: 'Test (Kiểm thử)' },
  { id: 'SLIDE', label: 'Slide', fullLabel: 'Slide (Thuyết trình)' },
  { id: 'OTHER', label: 'Other', fullLabel: 'Other (Khác)' },
];

export const TEAM_ROLE_LABELS = {
  TEAM_LEADER: 'Team Leader',
  CO_LEADER: 'Co-Leader',
  MEMBER: 'Member',
};

export const getStatusMeta = (status) => {
  return TASK_STATUSES.find((s) => s.id === status) || TASK_STATUSES[0];
};

export const getTaskTypeMeta = (type) => {
  return TASK_TYPES.find((t) => t.id === type) || TASK_TYPES[TASK_TYPES.length - 1];
};

export const canUserCreateTask = (user) => {
  if (!user) return false;
  return (
    user.role === 'ADMIN' ||
    user.teamRole === 'TEAM_LEADER' ||
    user.teamRole === 'CO_LEADER' ||
    user.canCreateTask === true
  );
};

export const canUserSetStatus = (user, task, targetStatus) => {
  if (!user || !task) return false;
  const isAdmin = user.role === 'ADMIN';
  const isKeyRole = canUserCreateTask(user);
  const isAssigner = task.assigner?.id === user.id;
  const isAssignee = task.assignee?.id === user.id;

  if (targetStatus === 'REVIEWING') {
    return isKeyRole && (isAssigner || isAdmin);
  }
  if (targetStatus === 'DONE') {
    return isAssigner;
  }
  if (task.status === 'DONE' && targetStatus !== 'DONE') {
    return isAssigner || isAdmin;
  }
  if (targetStatus === 'PROCESSING' && !task.assignee) {
    return true;
  }
  return isAssignee || isAssigner || isAdmin;
};

export const getWarningInfo = (task) => {
  if (!task || !task.isOverdue || task.status === 'DONE') return null;
  if (task.warningLevel === 'YELLOW' || task.status === 'PENDING' || task.status === 'REVIEWING') {
    return {
      level: 'YELLOW',
      label: 'Trễ hạn · Chờ duyệt',
      shortLabel: 'Trễ · Chờ duyệt',
      badgeStyle: {
        backgroundColor: 'var(--twp-warning-soft)',
        color: 'var(--twp-warning)',
        borderColor: 'var(--twp-warning-line)',
      },
      cardBorderColor: 'var(--twp-warning-line)',
      dateColor: 'var(--twp-warning)',
    };
  }
  return {
    level: 'RED',
    label: 'Quá hạn',
    shortLabel: 'Quá hạn',
    badgeStyle: {
      backgroundColor: 'var(--twp-danger-soft)',
      color: 'var(--twp-danger)',
      borderColor: 'var(--twp-danger-line)',
    },
    cardBorderColor: 'var(--twp-danger-line)',
    dateColor: 'var(--twp-danger)',
  };
};

export const formatDateVN = (dateString) => {
  if (!dateString) return '—';
  const [year, month, day] = dateString.split('-');
  return `${day}/${month}/${year}`;
};

export const formatShortDateVN = (dateString) => {
  if (!dateString) return '—';
  const [, month, day] = dateString.split('-');
  return `${day}/${month}`;
};
