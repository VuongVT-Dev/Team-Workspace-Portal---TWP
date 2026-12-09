import React, { useState } from 'react';
import { documentApi } from '../../api/documentApi';
import {
  Upload,
  FileText,
  Download,
  X,
  Network,
  Presentation,
  BookOpen,
  FileArchive,
} from 'lucide-react';
import { TableRowsSkeleton } from '../lucian/SkeletonPrimitives';
import LucianDropdown from '../lucian/LucianDropdown';

const DocumentsTab = ({ documents, loading = false, onRefresh }) => {
  const [file, setFile] = useState(null);
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState('Báo cáo & Tài liệu SRS');
  const [uploading, setUploading] = useState(false);
  const [showUploadModal, setShowUploadModal] = useState(false);

  const handleUpload = async (e) => {
    e.preventDefault();
    if (!file) {
      alert('Vui lòng chọn một tập tin');
      return;
    }

    setUploading(true);
    const formData = new FormData();
    formData.append('file', file);
    formData.append('title', title || file.name);
    formData.append('category', category);

    try {
      await documentApi.uploadDocument(formData);
      onRefresh();
      setShowUploadModal(false);
      setFile(null);
      setTitle('');
      alert('Đã tải lên tài liệu');
    } catch (err) {
      alert(err.response?.data?.message || 'Không thể tải tập tin lên');
    } finally {
      setUploading(false);
    }
  };

  const formatFileSize = (kb) => {
    if (!kb) return '0 KB';
    if (kb >= 1024) return `${(kb / 1024).toFixed(1)} MB`;
    return `${kb} KB`;
  };

  return (
    <div className="space-y-4">
      {/* Top Toolbar */}
      <div className="twp-card p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <h3 className="text-[14px] font-medium leading-5" style={{ color: 'var(--twp-text)' }}>
            Kho tài liệu đồ án
          </h3>
          <p className="text-[12px] leading-4" style={{ color: 'var(--twp-text-muted)' }}>
            Lưu trữ tập trung báo cáo, sơ đồ kiến trúc và slide thuyết trình của nhóm
          </p>
        </div>
        <button
          onClick={() => setShowUploadModal(true)}
          className="twp-btn-primary self-start sm:self-auto"
        >
          <Upload className="w-4 h-4" strokeWidth={1.5} />
          <span>Tải lên tài liệu</span>
        </button>
      </div>

      {/* Upload Modal */}
      {showUploadModal && (
        <div className="twp-modal-backdrop">
          <div className="twp-modal max-w-md">
            <div
              className="px-6 py-4 border-b flex items-center justify-between"
              style={{
                backgroundColor: 'var(--twp-raised)',
                borderColor: 'var(--twp-line)',
              }}
            >
              <h4 className="text-[15px] font-medium" style={{ color: 'var(--twp-text)' }}>
                Tải lên tài liệu mới
              </h4>
              <button
                onClick={() => setShowUploadModal(false)}
                className="w-8 h-8 rounded-lg flex items-center justify-center transition-colors duration-150 hover:bg-[var(--twp-card)]"
                style={{ color: 'var(--twp-text-muted)' }}
                aria-label="Đóng"
              >
                <X className="w-4 h-4" strokeWidth={1.5} />
              </button>
            </div>
            <form onSubmit={handleUpload} className="p-6 space-y-4">
              <div>
                <label className="twp-label">Tên tài liệu hiển thị</label>
                <input
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="Ví dụ: Đặc tả SRS v2.0"
                  className="twp-input"
                />
              </div>

              <div>
                <label className="twp-label">Phân loại tài liệu</label>
                <LucianDropdown
                  value={category}
                  onChange={(val) => setCategory(val)}
                  fullWidth
                  showDot
                  ariaLabel="Chọn phân loại tài liệu"
                  options={[
                    {
                      value: 'Báo cáo & Tài liệu SRS',
                      label: 'Báo cáo & Tài liệu SRS',
                      desc: 'Đặc tả yêu cầu & báo cáo đồ án',
                      colorClass: 'u413-c1',
                      icon: <FileText />,
                    },
                    {
                      value: 'Sơ đồ thiết kế CSDL / Kiến trúc',
                      label: 'Sơ đồ CSDL / Kiến trúc',
                      desc: 'ERD, Use Case, System Design',
                      colorClass: 'u413-c2',
                      icon: <Network />,
                    },
                    {
                      value: 'Slide thuyết trình',
                      label: 'Slide thuyết trình',
                      desc: 'Bài trình bày bảo vệ đồ án',
                      colorClass: 'u413-c3',
                      icon: <Presentation />,
                    },
                    {
                      value: 'Tài liệu tham khảo / Research',
                      label: 'Tài liệu tham khảo',
                      desc: 'Nghiên cứu, bài báo, hướng dẫn',
                      colorClass: 'u413-c4',
                      icon: <BookOpen />,
                    },
                    {
                      value: 'Source Code / Archive ZIP',
                      label: 'Source Code / Archive ZIP',
                      desc: 'Tệp nén mã nguồn & tài nguyên',
                      colorClass: 'u413-c0',
                      icon: <FileArchive />,
                    },
                  ]}
                />
              </div>

              <div>
                <label className="twp-label">Chọn tập tin từ máy tính *</label>
                <input
                  type="file"
                  onChange={(e) => setFile(e.target.files[0])}
                  required
                  className="twp-input h-auto py-2"
                />
              </div>

              <div
                className="pt-4 flex items-center justify-end gap-2 border-t"
                style={{ borderColor: 'var(--twp-line)' }}
              >
                <button
                  type="button"
                  onClick={() => setShowUploadModal(false)}
                  className="twp-btn-secondary"
                >
                  Hủy
                </button>
                <button type="submit" disabled={uploading} className="twp-btn-primary">
                  {uploading ? 'Đang tải lên' : 'Tải lên'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Documents Table */}
      <div className="twp-card overflow-hidden">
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
                <th className="py-3 px-4 font-medium">Tên tài liệu</th>
                <th className="py-3 px-4 font-medium">Phân loại</th>
                <th className="py-3 px-4 font-medium">Định dạng</th>
                <th className="py-3 px-4 font-medium text-right">Dung lượng</th>
                <th className="py-3 px-4 font-medium">Người đăng</th>
                <th className="py-3 px-4 font-medium">Ngày đăng</th>
                <th className="py-3 px-4 font-medium text-right">Thao tác</th>
              </tr>
            </thead>
            <tbody className="divide-y" style={{ borderColor: 'var(--twp-line)' }}>
              {loading ? (
                <TableRowsSkeleton columns={7} rows={4} />
              ) : documents.length === 0 ? (
                <tr>
                  <td
                    colSpan="7"
                    className="py-10 text-center text-[13px]"
                    style={{ color: 'var(--twp-text-muted)' }}
                  >
                    Chưa có tài liệu nào được tải lên
                  </td>
                </tr>
              ) : (
                documents.map((doc, idx) => (
                  <tr
                    key={doc.id}
                    style={{ '--d': `${idx * 0.04}s`, borderColor: 'var(--twp-line)' }}
                    className="u439-enter transition-colors duration-150 hover:bg-[var(--twp-raised)]"
                  >
                    <td className="py-3 px-4 font-medium" style={{ color: 'var(--twp-text)' }}>
                      <div className="flex items-center gap-2">
                        <FileText
                          className="w-4 h-4 shrink-0"
                          style={{ color: 'var(--twp-text-muted)' }}
                          strokeWidth={1.5}
                        />
                        <span>{doc.title}</span>
                      </div>
                    </td>
                    <td className="py-3 px-4">
                      <span className="twp-badge">{doc.category}</span>
                    </td>
                    <td className="py-3 px-4">
                      <span className="twp-code-tag">{(doc.fileType || 'FILE').toUpperCase()}</span>
                    </td>
                    <td
                      className="py-3 px-4 text-right font-mono text-[12px] twp-tabular"
                      style={{ color: 'var(--twp-text-2)' }}
                    >
                      {formatFileSize(doc.fileSizeKb)}
                    </td>
                    <td className="py-3 px-4" style={{ color: 'var(--twp-text-2)' }}>
                      {doc.uploadedBy?.fullName || 'Ẩn danh'}
                    </td>
                    <td
                      className="py-3 px-4 font-mono text-[12px] twp-tabular"
                      style={{ color: 'var(--twp-text-muted)' }}
                    >
                      {new Date(doc.uploadedAt).toLocaleDateString('vi-VN')}
                    </td>
                    <td className="py-3 px-4 text-right">
                      <a
                        href={doc.fileUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="twp-btn-secondary h-8 px-3 text-[12px]"
                      >
                        <Download className="w-3.5 h-3.5" strokeWidth={1.5} />
                        <span>Tải về</span>
                      </a>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default DocumentsTab;
