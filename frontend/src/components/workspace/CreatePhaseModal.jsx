import React, { useState } from 'react';
import { workspaceApi } from '../../api/workspaceApi';
import { X, AlertCircle } from 'lucide-react';

const CreatePhaseModal = ({ isOpen, onClose, onCreated }) => {
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [displayOrder, setDisplayOrder] = useState(1);
  const [startDate, setStartDate] = useState(new Date().toISOString().split('T')[0]);
  const [endDate, setEndDate] = useState(
    new Date(Date.now() + 21 * 86400000).toISOString().split('T')[0]
  );
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  if (!isOpen) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      await workspaceApi.createPhase({
        name,
        description,
        displayOrder: Number(displayOrder),
        startDate,
        endDate,
      });
      onCreated();
      onClose();
      setName('');
      setDescription('');
    } catch (err) {
      setError(err.response?.data?.message || 'Không thể tạo Phase. Chỉ tài khoản Admin mới có quyền này.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="twp-modal-backdrop">
      <div className="twp-modal max-w-md">
        <div
          className="px-6 py-4 border-b flex items-center justify-between"
          style={{
            backgroundColor: 'var(--twp-raised)',
            borderColor: 'var(--twp-line)',
          }}
        >
          <div>
            <h3 className="text-[15px] font-medium" style={{ color: 'var(--twp-text)' }}>
              Thiết lập Phase mới
            </h3>
            <p className="text-[12px] mt-0.5" style={{ color: 'var(--twp-text-muted)' }}>
              Dành cho quản trị viên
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
            className="mx-6 mt-4 p-3 rounded-lg border text-[13px] flex items-start gap-2"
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

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <div>
            <label className="twp-label">Tên Phase *</label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
              className="twp-input"
              placeholder="Ví dụ: Giai đoạn 4 — Nghiệm thu và bảo vệ đồ án"
            />
          </div>

          <div>
            <label className="twp-label">Mô tả mục tiêu</label>
            <textarea
              rows={2}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="twp-textarea"
              placeholder="Phạm vi và tiêu chí nghiệm thu của giai đoạn"
            />
          </div>

          <div>
            <label className="twp-label">Thứ tự hiển thị</label>
            <input
              type="number"
              value={displayOrder}
              onChange={(e) => setDisplayOrder(e.target.value)}
              min="1"
              required
              className="twp-input font-mono twp-tabular"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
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
              <label className="twp-label">Ngày kết thúc *</label>
              <input
                type="date"
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
                required
                className="twp-input font-mono twp-tabular"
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
            <button type="submit" disabled={loading} className="twp-btn-primary">
              {loading ? 'Đang tạo' : 'Lưu Phase'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default CreatePhaseModal;
