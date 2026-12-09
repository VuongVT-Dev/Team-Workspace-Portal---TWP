import React, { useState, useEffect } from 'react';
import { extensionApi } from '../api/extensionApi';
import { Copy, Check, ExternalLink } from 'lucide-react';

const ExtensionsPage = () => {
  const [extensions, setExtensions] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState('ALL');
  const [copiedId, setCopiedId] = useState(null);
  const [loading, setLoading] = useState(true);

  const categories = [
    { code: 'ALL', label: 'Tất cả tiêu chuẩn' },
    { code: 'IDE', label: 'IDE & Công cụ' },
    { code: 'LANGUAGE', label: 'Ngôn ngữ & Runtime' },
    { code: 'PLUGIN', label: 'Extensions / Plugins' },
    { code: 'ENV_CONFIG', label: 'Cấu hình mẫu & Snippet' },
  ];

  const categoryLabels = {
    IDE: 'IDE',
    LANGUAGE: 'Runtime',
    PLUGIN: 'Plugin',
    ENV_CONFIG: 'Config',
  };

  const fetchExtensions = async () => {
    setLoading(true);
    try {
      const categoryParam = selectedCategory === 'ALL' ? '' : selectedCategory;
      const res = await extensionApi.getExtensions(categoryParam);
      if (res?.data) {
        setExtensions(res.data);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchExtensions();
  }, [selectedCategory]);

  const handleCopy = (id, text) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  return (
    <div className="twp-page-enter space-y-6">
      {/* Header */}
      <div className="space-y-1">
        <h2 className="text-[24px] font-medium leading-8" style={{ color: 'var(--twp-text)' }}>
          Tiêu chuẩn kỹ thuật & Môi trường
        </h2>
        <p className="text-[13px] leading-5 max-w-3xl" style={{ color: 'var(--twp-text-muted)' }}>
          Quy chuẩn phiên bản IDE, ngôn ngữ, tiện ích mở rộng và lệnh cấu hình dùng chung cho nhóm. Các mục cài đặt có thể linh hoạt theo từng phân hệ phụ trách.
        </p>
      </div>

      {/* Category Filter Strip */}
      <div className="flex flex-wrap items-center gap-2">
        {categories.map((c) => {
          const active = selectedCategory === c.code;
          return (
            <button
              key={c.code}
              onClick={() => setSelectedCategory(c.code)}
              className="h-9 px-4 rounded-md text-[13px] font-medium border transition-colors duration-150"
              style={
                active
                  ? {
                      backgroundColor: 'var(--twp-accent)',
                      color: 'var(--twp-accent-on)',
                      borderColor: 'transparent',
                    }
                  : {
                      backgroundColor: 'var(--twp-card)',
                      color: 'var(--twp-text-2)',
                      borderColor: 'var(--twp-line-strong)',
                    }
              }
            >
              {c.label}
            </button>
          );
        })}
      </div>

      {/* Extension Cards Grid */}
      {loading ? (
        <div className="py-16 text-center text-[13px]" style={{ color: 'var(--twp-text-muted)' }}>
          Đang tải danh sách tiêu chuẩn
        </div>
      ) : extensions.length === 0 ? (
        <div
          className="twp-card py-12 text-center text-[13px]"
          style={{ color: 'var(--twp-text-muted)' }}
        >
          Chưa có mục tiêu chuẩn nào trong nhóm này
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {extensions.map((ext) => (
            <div
              key={ext.id}
              className="twp-card p-5 flex flex-col justify-between gap-4 transition-colors duration-150 hover:border-[var(--twp-line-strong)]"
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <span className="twp-code-tag">
                    {categoryLabels[ext.category] || ext.category}
                  </span>
                  {ext.version && (
                    <span
                      className="text-[12px] font-mono twp-tabular"
                      style={{ color: 'var(--twp-text-muted)' }}
                    >
                      v{ext.version}
                    </span>
                  )}
                </div>

                <div className="space-y-1">
                  <h4
                    className="text-[15px] font-medium leading-6"
                    style={{ color: 'var(--twp-text)' }}
                  >
                    {ext.itemName}
                  </h4>
                  {ext.description && (
                    <p className="text-[13px] leading-5" style={{ color: 'var(--twp-text-2)' }}>
                      {ext.description}
                    </p>
                  )}
                </div>
              </div>

              <div
                className="space-y-3 pt-4 border-t"
                style={{ borderColor: 'var(--twp-line)' }}
              >
                {ext.configSnippet && (
                  <div
                    className="rounded-md p-3 border font-mono text-[12px]"
                    style={{
                      backgroundColor: '#141415',
                      borderColor: 'rgba(237, 237, 237, 0.1)',
                      color: '#EDEDED',
                    }}
                  >
                    <div className="flex items-center justify-between text-[11px] text-[#85858B] mb-2">
                      <span className="font-sans">Lệnh / Cấu hình mẫu</span>
                      <button
                        onClick={() => handleCopy(ext.id, ext.configSnippet)}
                        className="inline-flex items-center gap-1.5 text-[#A1A1A6] hover:text-[#EDEDED] transition-colors duration-150 font-sans"
                        title="Sao chép cấu hình"
                      >
                        {copiedId === ext.id ? (
                          <>
                            <Check className="w-3.5 h-3.5 text-[#4CC38A]" strokeWidth={1.5} />
                            <span className="text-[#4CC38A]">Đã sao chép</span>
                          </>
                        ) : (
                          <>
                            <Copy className="w-3.5 h-3.5" strokeWidth={1.5} />
                            <span>Sao chép</span>
                          </>
                        )}
                      </button>
                    </div>
                    <pre className="overflow-x-auto whitespace-pre-wrap leading-5 text-[#EDEDED]">
                      {ext.configSnippet}
                    </pre>
                  </div>
                )}

                {ext.referenceUrl && (
                  <a
                    href={ext.referenceUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1.5 text-[13px] font-medium hover:underline"
                    style={{ color: 'var(--twp-accent-ink)' }}
                  >
                    <span>Tài liệu tham chiếu</span>
                    <ExternalLink className="w-3.5 h-3.5" strokeWidth={1.5} />
                  </a>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default ExtensionsPage;
