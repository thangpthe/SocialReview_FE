'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { companyApi, productApi, categoryApi } from '@/lib/api';
import { useAuth } from '@/context/AuthContext';
import { StarRating, LoadingSpinner, Badge, EmptyState } from '@/components/Components';
import toast from 'react-hot-toast';

export default function DashboardPage() {
  const { isAuthenticated, isCompany } = useAuth();
  const router = useRouter();
  const [stats, setStats] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [showProductForm, setShowProductForm] = useState(false);
  const [categories, setCategories] = useState<any[]>([]);
  const [productForm, setProductForm] = useState({ categoryID: '', productName: '', productDescription: '', productImage: '', productPrice: '', productType: 'Electronics' });
  const [hasCompany, setHasCompany] = useState(true);
  const [companyForm, setCompanyForm] = useState({ companyName: '', companyDescription: '', industry: '', website: '', contactEmail: '', phone: '' });

  useEffect(() => {
    if (!isAuthenticated) { router.push('/login'); return; }
    Promise.all([
      companyApi.getDashboard().catch(() => null),
      categoryApi.getAll(),
    ]).then(([statsRes, catRes]) => {
      if (statsRes) setStats(statsRes.data);
      else setHasCompany(false);
      setCategories(catRes.data || []);
    }).finally(() => setLoading(false));
  }, [isAuthenticated]);

  const handleCreateCompany = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await companyApi.create(companyForm);
      toast.success('Tạo công ty thành công!');
      window.location.reload();
    } catch (err: any) { toast.error(err.response?.data?.message || 'Lỗi tạo công ty'); }
  };

  const handleCreateProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await productApi.create({ ...productForm, categoryID: parseInt(productForm.categoryID), productPrice: parseInt(productForm.productPrice) });
      toast.success('Tạo sản phẩm thành công!');
      setShowProductForm(false);
      window.location.reload();
    } catch { toast.error('Lỗi tạo sản phẩm'); }
  };

  if (loading) return <div className="page"><LoadingSpinner /></div>;

  if (!hasCompany) return (
    <div className="page">
      <div className="container" style={{ maxWidth: 600 }}>
        <div className="page-header"><h1 className="page-title">🏢 Tạo công ty</h1></div>
        <div className="card-glass" style={{ padding: 40 }}>
          <p style={{ color: 'var(--color-text-muted)', marginBottom: 24 }}>Bạn chưa có công ty. Tạo ngay để bắt đầu đăng sản phẩm!</p>
          <form onSubmit={handleCreateCompany}>
            {[
              { key: 'companyName', label: 'Tên công ty', required: true },
              { key: 'companyDescription', label: 'Mô tả', type: 'textarea' },
              { key: 'industry', label: 'Lĩnh vực' },
              { key: 'website', label: 'Website' },
              { key: 'contactEmail', label: 'Email liên hệ', type: 'email' },
              { key: 'phone', label: 'Số điện thoại' },
            ].map(({ key, label, type, required }) => (
              <div key={key} className="form-group">
                <label className="form-label">{label}</label>
                {type === 'textarea' ? (
                  <textarea className="form-control" value={(companyForm as any)[key]} onChange={e => setCompanyForm(f => ({ ...f, [key]: e.target.value }))} rows={3} />
                ) : (
                  <input type={type || 'text'} className="form-control" required={required} value={(companyForm as any)[key]} onChange={e => setCompanyForm(f => ({ ...f, [key]: e.target.value }))} />
                )}
              </div>
            ))}
            <button type="submit" className="btn btn-primary btn-lg" style={{ width: '100%', justifyContent: 'center' }}>🏢 Tạo công ty</button>
          </form>
        </div>
      </div>
    </div>
  );

  return (
    <div className="page">
      <div className="container">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 40 }}>
          <div>
            <h1 className="page-title">📊 Dashboard - {stats?.company?.companyName}</h1>
            <p className="page-subtitle">Quản lý sản phẩm và theo dõi đánh giá</p>
          </div>
          <button onClick={() => setShowProductForm(true)} className="btn btn-primary">+ Thêm sản phẩm</button>
        </div>

        {/* Stats */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 20, marginBottom: 40 }}>
          {[
            { label: 'Sản phẩm', value: stats?.totalProducts, icon: '📦' },
            { label: 'Đánh giá', value: stats?.totalReviews, icon: '⭐' },
            { label: 'Chờ duyệt', value: stats?.pendingReviews, icon: '⏳' },
            { label: 'Rating TB', value: stats?.averageRating?.toFixed(1), icon: '🏆' },
          ].map(s => (
            <div key={s.label} className="stat-card">
              <div style={{ fontSize: '2rem', marginBottom: 8 }}>{s.icon}</div>
              <div className="stat-value">{s.value ?? '—'}</div>
              <div className="stat-label">{s.label}</div>
            </div>
          ))}
        </div>

        {/* Products Table */}
        <div style={{ marginBottom: 40 }}>
          <h2 style={{ fontSize: '1.25rem', fontWeight: 700, marginBottom: 20 }}>📦 Sản phẩm của bạn</h2>
          {!stats?.products?.length ? (
            <EmptyState icon="📦" title="Chưa có sản phẩm" message="Thêm sản phẩm đầu tiên của bạn!" />
          ) : (
            <div className="table-wrapper">
              <table>
                <thead>
                  <tr><th>Sản phẩm</th><th>Giá</th><th>Loại</th><th>Đánh giá</th><th>Rating</th></tr>
                </thead>
                <tbody>
                  {stats.products.map((p: any) => (
                    <tr key={p.productID}>
                      <td><Link href={`/products/${p.productID}`} style={{ fontWeight: 600, color: 'var(--color-primary)' }}>{p.productName}</Link></td>
                      <td>{p.productPrice?.toLocaleString('vi-VN')}₫</td>
                      <td><span className="badge badge-primary">{p.productType}</span></td>
                      <td>{p.reviewCount}</td>
                      <td><StarRating rating={Math.round(p.avgRating)} size="0.85rem" /></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Recent Reviews */}
        {stats?.recentReviews?.length > 0 && (
          <div>
            <h2 style={{ fontSize: '1.25rem', fontWeight: 700, marginBottom: 20 }}>💬 Đánh giá gần đây</h2>
            <div className="grid grid-2">
              {stats.recentReviews.map((r: any) => (
                <div key={r.reviewID} className="card">
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
                    <span style={{ fontWeight: 600 }}>{r.title}</span>
                    <Badge status={r.status} />
                  </div>
                  <div style={{ fontSize: '0.8rem', color: 'var(--color-text-muted)', marginBottom: 8 }}>by {r.username} · {r.productName}</div>
                  <StarRating rating={r.rating} size="0.85rem" />
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Product Form Modal */}
        {showProductForm && (
          <div className="modal-overlay" onClick={() => setShowProductForm(false)}>
            <div className="modal fade-in" onClick={e => e.stopPropagation()}>
              <div className="modal-header">
                <h2 className="modal-title">+ Thêm sản phẩm mới</h2>
                <button onClick={() => setShowProductForm(false)} style={{ background: 'none', border: 'none', fontSize: '1.5rem', cursor: 'pointer', color: 'var(--color-text-muted)' }}>×</button>
              </div>
              <form onSubmit={handleCreateProduct}>
                <div className="form-group">
                  <label className="form-label">Tên sản phẩm *</label>
                  <input className="form-control" required value={productForm.productName} onChange={e => setProductForm(f => ({ ...f, productName: e.target.value }))} />
                </div>
                <div className="form-group">
                  <label className="form-label">Danh mục *</label>
                  <select className="form-control" required value={productForm.categoryID} onChange={e => setProductForm(f => ({ ...f, categoryID: e.target.value }))}>
                    <option value="">Chọn danh mục</option>
                    {categories.map(c => <option key={c.categoryID} value={c.categoryID}>{c.categoryName}</option>)}
                  </select>
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
                  <div className="form-group">
                    <label className="form-label">Giá (VNĐ) *</label>
                    <input type="number" className="form-control" required value={productForm.productPrice} onChange={e => setProductForm(f => ({ ...f, productPrice: e.target.value }))} />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Loại sản phẩm *</label>
                    <input className="form-control" required value={productForm.productType} onChange={e => setProductForm(f => ({ ...f, productType: e.target.value }))} />
                  </div>
                </div>
                <div className="form-group">
                  <label className="form-label">Mô tả</label>
                  <textarea className="form-control" rows={3} value={productForm.productDescription} onChange={e => setProductForm(f => ({ ...f, productDescription: e.target.value }))} />
                </div>
                <div className="form-group">
                  <label className="form-label">Link ảnh sản phẩm</label>
                  <input className="form-control" placeholder="https://..." value={productForm.productImage} onChange={e => setProductForm(f => ({ ...f, productImage: e.target.value }))} />
                </div>
                <div style={{ display: 'flex', gap: 12 }}>
                  <button type="submit" className="btn btn-primary">✅ Tạo sản phẩm</button>
                  <button type="button" className="btn btn-ghost" onClick={() => setShowProductForm(false)}>Hủy</button>
                </div>
              </form>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
