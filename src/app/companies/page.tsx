'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { companyApi } from '@/lib/api';
import { LoadingSpinner, EmptyState } from '@/components/Components';

export default function CompaniesPage() {
  const [companies, setCompanies] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');

  useEffect(() => {
    companyApi.getAll().then(res => setCompanies(res.data || [])).finally(() => setLoading(false));
  }, []);

  const filtered = companies.filter(c => c.companyName.toLowerCase().includes(search.toLowerCase()));

  return (
    <div className="page">
      <div className="container">
        <div className="page-header">
          <h1 className="page-title">🏢 Danh sách công ty</h1>
          <p className="page-subtitle">Các doanh nghiệp đang hoạt động trên nền tảng</p>
        </div>

        <div className="search-bar" style={{ marginBottom: 32 }}>
          <input placeholder="Tìm công ty..." value={search} onChange={e => setSearch(e.target.value)} />
        </div>

        {loading ? <LoadingSpinner /> : filtered.length === 0 ? (
          <EmptyState icon="🏢" title="Không tìm thấy công ty" />
        ) : (
          <div className="grid grid-2 fade-in">
            {filtered.map(c => (
              <Link key={c.companyID} href={`/companies/${c.companyID}`} style={{ textDecoration: 'none' }}>
                <div className="card" style={{ cursor: 'pointer' }}>
                  <div style={{ display: 'flex', gap: 20, alignItems: 'flex-start' }}>
                    <div style={{ width: 72, height: 72, borderRadius: 'var(--radius-md)', background: 'var(--gradient-brand-subtle)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '2rem', flexShrink: 0, overflow: 'hidden' }}>
                      {c.logo ? <img src={c.logo} alt={c.companyName} style={{ width: '100%', height: '100%', objectFit: 'cover' }} /> : '🏢'}
                    </div>
                    <div style={{ flex: 1 }}>
                      <h3 style={{ fontWeight: 700, marginBottom: 4 }}>{c.companyName}</h3>
                      {c.industry && <div style={{ fontSize: '0.8rem', color: 'var(--color-primary)', marginBottom: 8 }}>🏷️ {c.industry}</div>}
                      {c.companyDescription && (
                        <p style={{ color: 'var(--color-text-muted)', fontSize: '0.875rem', lineHeight: 1.6, marginBottom: 12, display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' } as React.CSSProperties}>
                          {c.companyDescription}
                        </p>
                      )}
                      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                        {c.website && <a href={c.website} target="_blank" rel="noreferrer" onClick={e => e.stopPropagation()} className="btn btn-ghost btn-sm">🌐 Website</a>}
                        {c.contactEmail && <span style={{ fontSize: '0.8rem', color: 'var(--color-text-muted)', display: 'flex', alignItems: 'center', gap: 4 }}>📧 {c.contactEmail}</span>}
                      </div>
                    </div>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
