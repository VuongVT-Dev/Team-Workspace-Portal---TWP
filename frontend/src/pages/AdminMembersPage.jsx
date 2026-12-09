import React, { useState, useEffect } from 'react';
import { adminApi } from '../api/adminApi';
import { useAuth } from '../context/AuthContext';
import { TEAM_ROLE_LABELS } from '../utils/taskHelpers';
import { TableRowsSkeleton } from '../components/lucian/SkeletonPrimitives';
import LucianDropdown from '../components/lucian/LucianDropdown';
import {
  UserPlus,
  ShieldCheck,
  AlertCircle,
  CheckCircle2,
  Trash2,
  Save,
  RefreshCw,
  Shield,
  User,
  Crown,
  Award,
} from 'lucide-react';

const AdminMembersPage = () => {
  const { user: currentUser } = useAuth();
  const [members, setMembers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  // Form states (Privacy-First: only avatarUrl, fullName, email, studentCode + auth/role)
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [studentCode, setStudentCode] = useState('');
  const [avatarUrl, setAvatarUrl] = useState('');
  const [role, setRole] = useState('MEMBER');
  const [teamRole, setTeamRole] = useState('MEMBER');

  const [roleEdits, setRoleEdits] = useState({});

  const fetchMembers = async () => {
    setLoading(true);
    const start = Date.now();
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const minDelay = reducedMotion ? 0 : 350;
    try {
      const res = await adminApi.getMembers();
      const elapsed = Date.now() - start;
      if (elapsed < minDelay) {
        await new Promise((r) => setTimeout(r, minDelay - elapsed));
      }
      if (res?.data) {
        setMembers(res.data);
        const edits = {};
        res.data.forEach((m) => {
          edits[m.id] = { role: m.role, teamRole: m.teamRole || 'MEMBER' };
        });
        setRoleEdits(edits);
      }
    } catch (err) {
      console.error('Failed to fetch members:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMembers();
  }, []);

  const handleCreateMember = async (e) => {
    e.preventDefault();
    setMessage('');
    setError('');
    setSubmitting(true);

    try {
      await adminApi.createMember({
        username,
        password,
        fullName,
        email,
        studentCode,
        avatarUrl,
        role,
        teamRole,
      });
      setMessage(`Đã tạo tài khoản '${username}'`);
      setUsername('');
      setPassword('');
      setFullName('');
      setEmail('');
      setStudentCode('');
      setAvatarUrl('');
      setRole('MEMBER');
      setTeamRole('MEMBER');
      fetchMembers();
    } catch (err) {
      setError(err.response?.data?.message || 'Không thể tạo tài khoản thành viên');
    } finally {
      setSubmitting(false);
    }
  };

  const handleSaveRole = async (memberId) => {
    const edit = roleEdits[memberId];
    if (!edit) return;
    setMessage('');
    setError('');
    try {
      await adminApi.updateMemberRole(memberId, edit);
      setMessage('Đã cập nhật phân quyền thành viên');
      fetchMembers();
    } catch (err) {
      setError(err.response?.data?.message || 'Không thể cập nhật quyền thành viên');
    }
  };

  const handleDeleteMember = async (member) => {
    if (!window.confirm(`Xóa tài khoản '${member.username}' (${member.fullName})?`)) {
      return;
    }
    setMessage('');
    setError('');
    try {
      await adminApi.deleteMember(member.id);
      setMessage(`Đã xóa tài khoản '${member.username}'`);
      fetchMembers();
    } catch (err) {
      setError(err.response?.data?.message || 'Không thể xóa thành viên');
    }
  };

  return (
    <div className="twp-page-enter space-y-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <h2 className="text-[24px] font-medium leading-8" style={{ color: 'var(--twp-text)' }}>
            Tài khoản & Phân quyền
          </h2>
          <p className="text-[13px] leading-5" style={{ color: 'var(--twp-text-muted)' }}>
            Cấp tài khoản nội bộ mới và gán vai trò Admin, Team Leader, Co-Leader hoặc Member
          </p>
        </div>

        <button
          onClick={fetchMembers}
          disabled={loading}
          className="twp-btn-secondary self-start sm:self-auto"
        >
          <RefreshCw
            className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`}
            style={{ color: 'var(--twp-text-muted)' }}
            strokeWidth={1.5}
          />
          <span>Làm mới</span>
        </button>
      </div>

      {/* Quiet Role Permissions Reference Strip */}
      <div className="twp-card grid grid-cols-1 md:grid-cols-3 divide-y md:divide-y-0 md:divide-x" style={{ borderColor: 'var(--twp-line)' }}>
        <div className="p-4 space-y-1" style={{ borderColor: 'var(--twp-line)' }}>
          <div className="flex items-center gap-2 text-[13px] font-medium" style={{ color: 'var(--twp-text)' }}>
            <span className="w-2 h-2 rounded-full" style={{ backgroundColor: 'var(--twp-warning)' }} />
            <span>Admin (Quản trị viên)</span>
          </div>
          <p className="text-[12px] leading-5" style={{ color: 'var(--twp-text-muted)' }}>
            Cấp tài khoản thành viên, xem tổng quan quản trị, tạo Phase, giao và duyệt công việc
          </p>
        </div>
        <div className="p-4 space-y-1" style={{ borderColor: 'var(--twp-line)' }}>
          <div className="flex items-center gap-2 text-[13px] font-medium" style={{ color: 'var(--twp-text)' }}>
            <span className="w-2 h-2 rounded-full" style={{ backgroundColor: 'var(--twp-accent)' }} />
            <span>Team Leader / Co-Leader</span>
          </div>
          <p className="text-[12px] leading-5" style={{ color: 'var(--twp-text-muted)' }}>
            Tạo công việc, chỉ định người làm, chuyển Reviewing và duyệt Done với task mình tạo
          </p>
        </div>
        <div className="p-4 space-y-1" style={{ borderColor: 'var(--twp-line)' }}>
          <div className="flex items-center gap-2 text-[13px] font-medium" style={{ color: 'var(--twp-text)' }}>
            <span className="w-2 h-2 rounded-full" style={{ backgroundColor: 'var(--twp-text-muted)' }} />
            <span>Member (Thành viên)</span>
          </div>
          <p className="text-[12px] leading-5" style={{ color: 'var(--twp-text-muted)' }}>
            Nhận task, cập nhật Back Log → Processing → Pending, nhập lịch học và tạo buổi họp
          </p>
        </div>
      </div>

      {message && (
        <div
          className="p-3 rounded-lg border flex items-center gap-2 text-[13px] font-medium"
          style={{
            backgroundColor: 'var(--twp-positive-soft)',
            borderColor: 'var(--twp-positive-line)',
            color: 'var(--twp-positive)',
          }}
        >
          <CheckCircle2 className="w-4 h-4 shrink-0" strokeWidth={1.5} />
          <span>{message}</span>
        </div>
      )}
      {error && (
        <div
          className="p-3 rounded-lg border flex items-center gap-2 text-[13px] font-medium"
          style={{
            backgroundColor: 'var(--twp-danger-soft)',
            borderColor: 'var(--twp-danger-line)',
            color: 'var(--twp-danger)',
          }}
        >
          <AlertCircle className="w-4 h-4 shrink-0" strokeWidth={1.5} />
          <span>{error}</span>
        </div>
      )}

      {/* Create Member Form */}
      <div className="twp-card p-6 space-y-5">
        <div
          className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b"
          style={{ borderColor: 'var(--twp-line)' }}
        >
          <div>
            <h3 className="text-[15px] font-medium leading-6" style={{ color: 'var(--twp-text)' }}>
              Cấp tài khoản thành viên mới
            </h3>
            <p className="text-[12px] mt-0.5" style={{ color: 'var(--twp-text-muted)' }}>
              Chỉ lưu 4 thông tin cá nhân tối giản: Ảnh đại diện, Họ tên, Email và Mã số sinh viên
            </p>
          </div>
          <span
            className="inline-flex items-center gap-1.5 text-[12px] font-medium"
            style={{ color: 'var(--twp-positive)' }}
          >
            <ShieldCheck className="w-4 h-4" strokeWidth={1.5} />
            <span>Privacy-First</span>
          </span>
        </div>

        <form onSubmit={handleCreateMember} className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <div>
            <label className="twp-label">Tên đăng nhập *</label>
            <input
              type="text"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              required
              minLength={3}
              placeholder="Ví dụ: member5"
              className="twp-input"
            />
          </div>

          <div>
            <label className="twp-label">Mật khẩu *</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              minLength={6}
              placeholder="Tối thiểu 6 ký tự"
              className="twp-input"
            />
          </div>

          <div>
            <label className="twp-label">Họ và tên *</label>
            <input
              type="text"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              required
              placeholder="Ví dụ: Nguyễn Minh Anh"
              className="twp-input"
            />
          </div>

          <div>
            <label className="twp-label">Mã số sinh viên *</label>
            <input
              type="text"
              value={studentCode}
              onChange={(e) => setStudentCode(e.target.value)}
              required
              placeholder="Ví dụ: SE160006"
              className="twp-input uppercase font-mono"
            />
          </div>

          <div>
            <label className="twp-label">Email *</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              placeholder="anh.nm@fpt.edu.vn"
              className="twp-input"
            />
          </div>

          <div>
            <label className="twp-label">Link ảnh đại diện (tùy chọn)</label>
            <input
              type="text"
              value={avatarUrl}
              onChange={(e) => setAvatarUrl(e.target.value)}
              placeholder="Để trống để tự tạo avatar"
              className="twp-input"
            />
          </div>

          <div>
            <label className="twp-label">Quyền hệ thống *</label>
            <LucianDropdown
              value={role}
              onChange={(val) => setRole(val)}
              fullWidth
              showDot
              ariaLabel="Chọn quyền hệ thống"
              options={[
                { value: 'MEMBER', label: 'MEMBER (Thành viên)', desc: 'Làm việc trong Workspace', colorClass: 'u413-c2', icon: <User /> },
                { value: 'ADMIN', label: 'ADMIN (Quản trị viên)', desc: 'Toàn quyền quản trị hệ thống', colorClass: 'u413-c3', icon: <Shield /> },
              ]}
            />
          </div>

          <div>
            <label className="twp-label">Vai trò trong nhóm *</label>
            <LucianDropdown
              value={teamRole}
              onChange={(val) => setTeamRole(val)}
              fullWidth
              showDot
              ariaLabel="Chọn vai trò trong nhóm"
              options={[
                { value: 'MEMBER', label: 'Member (Thành viên thường)', desc: 'Nhận & làm Task', colorClass: 'u413-c0', icon: <User /> },
                { value: 'CO_LEADER', label: 'Co-Leader (Được tạo Task)', desc: 'Tạo Task & Review task mình tạo', colorClass: 'u413-c2', icon: <Award /> },
                { value: 'TEAM_LEADER', label: 'Team Leader (Được tạo Task)', desc: 'Điều phối & tạo/review Task', colorClass: 'u413-c1', icon: <Crown /> },
              ]}
            />
          </div>

          <div
            className="md:col-span-2 lg:col-span-4 flex justify-end pt-4 border-t"
            style={{ borderColor: 'var(--twp-line)' }}
          >
            <button type="submit" disabled={submitting} className="twp-btn-primary">
              <UserPlus className="w-4 h-4" strokeWidth={1.5} />
              <span>{submitting ? 'Đang tạo tài khoản' : 'Tạo tài khoản'}</span>
            </button>
          </div>
        </form>
      </div>

      {/* Existing Members Management Table */}
      <div className="twp-card overflow-hidden">
        <div
          className="px-6 py-4 border-b flex items-center justify-between"
          style={{ borderColor: 'var(--twp-line)' }}
        >
          <h3 className="text-[15px] font-medium leading-6" style={{ color: 'var(--twp-text)' }}>
            Danh sách thành viên
          </h3>
          <span className="font-mono text-[12px] twp-tabular" style={{ color: 'var(--twp-text-muted)' }}>
            {members.length} tài khoản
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
                <th className="py-3 px-4 font-medium">Thành viên</th>
                <th className="py-3 px-4 font-medium">Email & MSSV</th>
                <th className="py-3 px-4 font-medium">Quyền hệ thống</th>
                <th className="py-3 px-4 font-medium">Vai trò nhóm</th>
                <th className="py-3 px-4 font-medium">Phạm vi thao tác</th>
                <th className="py-3 px-4 font-medium text-right">Thao tác</th>
              </tr>
            </thead>
            <tbody className="divide-y" style={{ borderColor: 'var(--twp-line)' }}>
              {loading ? (
                <TableRowsSkeleton columns={6} rows={5} />
              ) : (
                members.map((m, idx) => {
                  const edit = roleEdits[m.id] || { role: m.role, teamRole: m.teamRole || 'MEMBER' };
                  const isSelf = currentUser?.id === m.id;
                  const isDirty = edit.role !== m.role || edit.teamRole !== (m.teamRole || 'MEMBER');

                  return (
                    <tr
                      key={m.id}
                      style={{ '--d': `${idx * 0.04}s`, borderColor: 'var(--twp-line)' }}
                      className="u439-enter transition-colors duration-150 hover:bg-[var(--twp-raised)]"
                    >
                      <td className="py-3 px-4">
                        <div className="flex items-center gap-3">
                          <img
                            src={
                              m.avatarUrl ||
                              `https://api.dicebear.com/7.x/bottts/svg?seed=${m.username}`
                            }
                            alt={m.fullName}
                            className="w-9 h-9 rounded-full object-cover border shrink-0"
                            style={{
                              backgroundColor: 'var(--twp-raised)',
                              borderColor: 'var(--twp-line)',
                            }}
                          />
                          <div>
                            <div className="font-medium" style={{ color: 'var(--twp-text)' }}>
                              {m.fullName}
                              {isSelf && (
                                <span
                                  className="ml-1.5 text-[12px] font-normal"
                                  style={{ color: 'var(--twp-accent-ink)' }}
                                >
                                  (Bạn)
                                </span>
                              )}
                            </div>
                            <div
                              className="text-[12px] font-mono"
                              style={{ color: 'var(--twp-text-muted)' }}
                            >
                              @{m.username}
                            </div>
                          </div>
                        </div>
                      </td>
                      <td className="py-3 px-4">
                        <div style={{ color: 'var(--twp-text-2)' }}>{m.email}</div>
                        <div className="mt-1">
                          <span className="twp-code-tag">{m.studentCode}</span>
                        </div>
                      </td>
                      <td className="py-3 px-4">
                        <LucianDropdown
                          value={edit.role}
                          disabled={isSelf}
                          compact
                          showDot
                          ariaLabel="Đổi quyền hệ thống"
                          onChange={(val) =>
                            setRoleEdits({ ...roleEdits, [m.id]: { ...edit, role: val } })
                          }
                          options={[
                            { value: 'ADMIN', label: 'ADMIN', desc: 'Quản trị toàn hệ thống', colorClass: 'u413-c3', icon: <Shield /> },
                            { value: 'MEMBER', label: 'MEMBER', desc: 'Thành viên dự án', colorClass: 'u413-c2', icon: <User /> },
                          ]}
                        />
                      </td>
                      <td className="py-3 px-4">
                        <LucianDropdown
                          value={edit.teamRole}
                          compact
                          showDot
                          ariaLabel="Đổi vai trò nhóm"
                          onChange={(val) =>
                            setRoleEdits({ ...roleEdits, [m.id]: { ...edit, teamRole: val } })
                          }
                          options={[
                            { value: 'TEAM_LEADER', label: TEAM_ROLE_LABELS.TEAM_LEADER, desc: 'Tạo & review Task', colorClass: 'u413-c1', icon: <Crown /> },
                            { value: 'CO_LEADER', label: TEAM_ROLE_LABELS.CO_LEADER, desc: 'Tạo & review Task', colorClass: 'u413-c2', icon: <Award /> },
                            { value: 'MEMBER', label: TEAM_ROLE_LABELS.MEMBER, desc: 'Thành viên thường', colorClass: 'u413-c0', icon: <User /> },
                          ]}
                        />
                      </td>
                      <td className="py-3 px-4">
                        <span
                          className="text-[12px] font-medium"
                          style={{
                            color: m.canCreateTask ? 'var(--twp-positive)' : 'var(--twp-text-muted)',
                          }}
                        >
                          {m.canCreateTask ? 'Tạo task & Review' : 'Nhận & thực hiện task'}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-right">
                        <div className="inline-flex items-center gap-2">
                          <button
                            onClick={() => handleSaveRole(m.id)}
                            disabled={!isDirty}
                            className="twp-btn-primary h-8 px-3 text-[12px]"
                            title="Lưu thay đổi quyền"
                          >
                            <Save className="w-3.5 h-3.5" strokeWidth={1.5} />
                            <span>Lưu</span>
                          </button>
                          {!isSelf && (
                            <button
                              onClick={() => handleDeleteMember(m)}
                              className="w-8 h-8 rounded-lg border flex items-center justify-center transition-colors duration-150 hover:bg-[var(--twp-danger-soft)]"
                              style={{
                                borderColor: 'var(--twp-line)',
                                color: 'var(--twp-danger)',
                              }}
                              title="Xóa tài khoản"
                              aria-label="Xóa tài khoản"
                            >
                              <Trash2 className="w-4 h-4" strokeWidth={1.5} />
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
    </div>
  );
};

export default AdminMembersPage;
