'use client';

import { useState, useEffect } from 'react';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import { companyApi, productApi } from '@/lib/api';
import { LoadingSpinner, EmptyState } from '@/components/Components';
import toast from 'react-hot-toast';

export default function CompanyProfilePage() {
  const params = useParams();
  const id = params.id as string;
  const [company, setCompany] = useState<any>(null);
  const [products, setProducts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState('about');

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [compRes, prodRes] = await Promise.all([
          companyApi.getById(parseInt(id)),
          productApi.getAll(),
        ]);
        setCompany(compRes.data);
        const all: any[] = prodRes.data || [];
        setProducts(all.filter(p => p.companyID === parseInt(id)));
      } catch (err) {
        toast.error('Lỗi tải thông tin công ty');
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [id]);

  if (loading) return <div className="page"><LoadingSpinner /></div>;
  if (!company) return <div className="page"><EmptyState icon="🏢" title="Không tìm thấy công ty" /></div>;

  return (
    <div className="page">
      <div className="container">
        {/* Header */}
        <div style={{ background: 'var(--gradient-brand-subtle)', borderRadius: 'var(--radius-lg)', padding: 40, marginBottom: 40 }}>
          <div style={{ display: 'flex', gap: 32, alignItems: 'flex-start' }}>
            <div style={{ width: 120, height: 120, borderRadius: 'var(--radius-lg)', background: 'var(--gradient-brand)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '3rem', flexShrink: 0, overflow: 'hidden' }}>
              {company.logo ? <img src={company.logo} alt={company.companyName} style={{ width: '100%', height: '100%', objectFit: 'cover' }} /> : '🏢'}
            </div>
            <div style={{ flex: 1 }}>
              <h1 style={{ fontSize: '2rem', fontWeight: 800, marginBottom: 8 }}>{company.companyName}</h1>
              {company.industry && (
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 16, color: 'var(--color-text-muted)' }}>
                  <span>🏷️ {company.industry}</span>
                </div>
              )}
              <p style={{ color: 'var(--color-text-muted)', marginBottom: 16, maxWidth: 600 }}>{company.companyDescription}</p>
              <div style={{ display: 'flex', gap: 16, flexWrap: 'wrap' }}>
                {company.website && <a href={company.website} target="_blank" rel="noreferrer" className="btn btn-primary">🌐 Truy cập website</a>}
                {company.contactEmail && <a href={`mailto:${company.contactEmail}`} className="btn btn-ghost">📧 {company.contactEmail}</a>}
                {company.phone && <a href={`tel:${company.phone}`} className="btn btn-ghost">📞 {company.phone}</a>}
              </div>
            </div>
          </div>
        </div>

        {/* Tabs */}
        <div style={{ display: 'flex', gap: 4, marginBottom: 32, borderBottom: '1px solid var(--color-border)', paddingBottom: 16 }}>
          {(['about', 'products', 'reviews'] as const).map(t => (
            <button key={t} onClick={() => setTab(t)} style={{ padding: '12px 20px', background: 'transparent', border: 'none', color: tab === t ? 'var(--color-primary)' : 'var(--color-text-muted)', fontWeight: tab === t ? 600 : 400, cursor: 'pointer', borderBottom: tab === t ? '2px solid var(--color-primary)' : 'none', transition: 'all 0.2s' }}>
              {t === 'about' && '📋 Thông tin'}
              {t === 'products' && `📦 Sản phẩm (${products.length})`}
              {t === 'reviews' && '⭐ Đánh giá'}
            </button>
          ))}
        </div>

        {/* Content */}
        {tab === 'about' && (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 24 }}>
            {[
              { icon: '🏢', label: 'Tên công ty', value: company.companyName },
              { icon: '📝', label: 'Mô tả', value: company.companyDescription },
              { icon: '🏷️', label: 'Lĩnh vực', value: company.industry },
              { icon: '🌐', label: 'Website', value: company.website ? <a href={company.website} target="_blank" rel="noreferrer" style={{ color: 'var(--color-primary)' }}>{company.website}</a> : 'N/A' },
              { icon: '📧', label: 'Email', value: company.contactEmail },
              { icon: '📞', label: 'Điện thoại', value: company.phone },
            ].map((item, i) => (
              <div key={i} className="card">
                <div style={{ fontSize: '1.5rem', marginBottom: 8 }}>{item.icon}</div>
                <div style={{ color: 'var(--color-text-muted)', fontSize: '0.85rem', marginBottom: 4 }}>{item.label}</div>
                <div style={{ fontWeight: 600 }}>{item.value}</div>
              </div>
            ))}
          </div>
        )}

        {tab === 'products' && (
          products.length === 0 ? (
            <EmptyState icon="📦" title="Chưa có sản phẩm" />
          ) : (
            <div className="grid grid-3">
              {products.map(p => (
                <Link key={p.productID} href={`/products/${p.productID}`} style={{ textDecoration: 'none' }}>
                  <div className="card" style={{ cursor: 'pointer', height: '100%', display: 'flex', flexDirection: 'column' }}>
                    <div style={{ width: '100%', height: 200, borderRadius: 'var(--radius-md)', background: 'var(--gradient-brand-subtle)', marginBottom: 16, overflow: 'hidden', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                      {p.productImage ? <img src={p.productImage} alt={p.productName} style={{ width: '100%', height: '100%', objectFit: 'cover' }} /> : <div style={{ fontSize: '3rem' }}>📦</div>}
                    </div>
                    <h3 style={{ fontWeight: 700, marginBottom: 8 }}>{p.productName || 'Sản phẩm'}</h3>
                    {p.productDescription && <p style={{ color: 'var(--color-text-muted)', fontSize: '0.85rem', marginBottom: 12, display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' } as React.CSSProperties}>{p.productDescription}</p>}
                    <div style={{ marginTop: 'auto', paddingTop: 12, borderTop: '1px solid var(--color-border)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <span style={{ fontWeight: 700, color: 'var(--color-primary)' }}>{p.productPrice ? p.productPrice.toLocaleString('vi-VN') : 'N/A'}₫</span>
                      <span style={{ fontSize: '0.8rem', color: 'var(--color-text-muted)', background: 'rgba(99,102,241,0.1)', padding: '2px 8px', borderRadius: 'var(--radius-full)' }}>{p.productType || 'Other'}</span>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          )
        )}

        {tab === 'reviews' && (
          <div className="card">
            <div style={{ textAlign: 'center', padding: 40, color: 'var(--color-text-muted)' }}>
              <div style={{ fontSize: '2rem', marginBottom: 16 }}>⭐</div>
              <p>Xem đánh giá sản phẩm của công ty này từ trang chi tiết sản phẩm</p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
