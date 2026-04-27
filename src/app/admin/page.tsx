'use client';

import { useState, useEffect, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { adminApi } from '@/lib/api';
import { useAuth } from '@/context/AuthContext';
import { Badge, LoadingSpinner, Avatar, EmptyState } from '@/components/Components';
import toast from 'react-hot-toast';

const TABS = [
  { id: 'stats', label: '📊 Tổng quan' },
  { id: 'reviews', label: '⭐ Đánh giá' },
  { id: 'users', label: '👥 Người dùng' },
  { id: 'companies', label: '🏢 Công ty' },
  { id: 'products', label: '📦 Sản phẩm' },
  { id: 'reports', label: '🚩 Báo cáo' },
];

export default function AdminPage() {
  const { isAuthenticated, isAdmin } = useAuth();
  const router = useRouter();
  const [tab, setTab] = useState('stats');
  const [stats, setStats] = useState<any>(null);
  const [data, setData] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [reviewFilter, setReviewFilter] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [userRoleFilter, setUserRoleFilter] = useState('');

  useEffect(() => {
    if (!isAuthenticated) { router.push('/login'); return; }
    if (!isAdmin) { router.push('/'); return; }
  }, [isAuthenticated, isAdmin]);

  const fetchData = useCallback(async () => {
    setLoading(true);
    try {
      if (tab === 'stats') {
        const res = await adminApi.getStats();
        setStats(res.data);
      } else if (tab === 'reviews') {
        const res = await adminApi.getReviews(reviewFilter || undefined);
        setData(res.data || []);
      } else if (tab === 'users') {
        const res = await adminApi.getUsers();
        setData(res.data || []);
      } else if (tab === 'companies') {
        const res = await adminApi.getCompanies();
        setData(res.data || []);
      } else if (tab === 'products') {
        const res = await adminApi.getProducts();
        setData(res.data || []);
      } else if (tab === 'reports') {
        const res = await adminApi.getReports();
        setData(res.data || []);
      }
    } catch (err: any) {
      toast.error('Lỗi tải dữ liệu: ' + err.response?.data?.message);
    } finally { setLoading(false); }
  }, [tab, reviewFilter]);

  useEffect(() => {
    setSearchQuery('');
    fetchData();
  }, [fetchData]);

  const handleReviewStatus = async (id: number, status: string) => {
    try {
      await adminApi.updateReviewStatus(id, status);
      toast.success('Cập nhật trạng thái thành công');
      setData(d => d.map(r => r.reviewID === id ? { ...r, status } : r));
    } catch (err: any) {
      toast.error('Lỗi cập nhật: ' + err.response?.data?.message);
    }
  };

  const handleDelete = async (type: string, id: number) => {
    if (!confirm('Xác nhận xóa? Hành động này không thể hoàn tác.')) return;
    try {
      if (type === 'review') await adminApi.deleteReview(id);
      else if (type === 'user') await adminApi.deleteUser(id);
      else if (type === 'company') await adminApi.deleteCompany(id);
      else if (type === 'product') await adminApi.deleteProduct(id);
      else if (type === 'report') await adminApi.deleteReport(id);
      toast.success('Xóa thành công');
      fetchData();
    } catch (err: any) {
      toast.error('Lỗi xóa: ' + err.response?.data?.message);
    }
  };

  const getFilteredData = () => {
    if (!searchQuery) return data;
    const query = searchQuery.toLowerCase();
    if (tab === 'reviews') return data.filter(r => r.title?.toLowerCase().includes(query) || r.username?.toLowerCase().includes(query) || r.productName?.toLowerCase().includes(query));
    if (tab === 'users') {
      let filtered = data.filter(u => u.username?.toLowerCase().includes(query) || u.fullName?.toLowerCase().includes(query) || u.email?.toLowerCase().includes(query));
      if (userRoleFilter) filtered = filtered.filter(u => u.role === userRoleFilter);
      return filtered;
    }
    if (tab === 'companies') return data.filter(c => c.companyName?.toLowerCase().includes(query) || c.industry?.toLowerCase().includes(query));
    if (tab === 'products') return data.filter(p => p.productName?.toLowerCase().includes(query) || p.companyName?.toLowerCase().includes(query));
    if (tab === 'reports') return data.filter(r => r.reporterName?.toLowerCase().includes(query) || r.reason?.toLowerCase().includes(query));
    return data;
  };

  const filteredData = getFilteredData();

  return (
    <div className="page">
      <div className="container">
        <div className="page-header">
          <h1 className="page-title">🛡️ Admin Dashboard</h1>
          <p className="page-subtitle">Quản lý toàn bộ hệ thống Trustify</p>
        </div>

        {/* Tabs */}
        <div style={{ display: 'flex', gap: 4, marginBottom: 32, overflowX: 'auto', paddingBottom: 8 }}>
          {TABS.map(t => (
            <button key={t.id} onClick={() => setTab(t.id)}
              className={`btn btn-sm ${tab === t.id ? 'btn-primary' : 'btn-ghost'}`}
              style={{ whiteSpace: 'nowrap' }}>
              {t.label}
            </button>
          ))}
        </div>

        {loading ? <LoadingSpinner /> : (
          <>
            {/* Stats Tab */}
            {tab === 'stats' && stats && (
              <div>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', gap: 20, marginBottom: 40 }}>
                  {[
                    { label: 'Người dùng', value: stats.totalUsers, icon: '👥' },
                    { label: 'Công ty', value: stats.totalCompanies, icon: '🏢' },
                    { label: 'Sản phẩm', value: stats.totalProducts, icon: '📦' },
                    { label: 'Đánh giá', value: stats.totalReviews, icon: '⭐' },
                    { label: 'Chờ duyệt', value: stats.pendingReviews, icon: '⏳' },
                    { label: 'Bình luận', value: stats.totalComments, icon: '💬' },
                  ].map(s => (
                    <div key={s.label} className="stat-card">
                      <div style={{ fontSize: '2rem', marginBottom: 8 }}>{s.icon}</div>
                      <div style={{ fontSize: '2rem', fontWeight: 800, marginBottom: 4, color: 'var(--color-primary)' }}>{s.value}</div>
                      <div style={{ color: 'var(--color-text-muted)', fontSize: '0.85rem' }}>{s.label}</div>
                    </div>
                  ))}
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(120px, 1fr))', gap: 16 }}>
                  {TABS.slice(1).map(t => (
                    <button key={t.id} onClick={() => setTab(t.id)} className="btn btn-ghost" style={{ padding: '16px', fontSize: '0.95rem', justifyContent: 'center' }}>
                      {t.label}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Search Bar */}
            {tab !== 'stats' && (
              <div style={{ marginBottom: 20, display: 'flex', gap: 12, flexWrap: 'wrap' }}>
                <input
                  type="text"
                  placeholder={`Tìm kiếm ${tab === 'reviews' ? 'đánh giá, tác giả...' : tab === 'users' ? 'người dùng, email...' : tab === 'companies' ? 'công ty...' : tab === 'products' ? 'sản phẩm...' : '...'}`}
                  value={searchQuery}
                  onChange={e => setSearchQuery(e.target.value)}
                  className="form-control"
                  style={{ flex: 1, minWidth: 200 }}
                />
                {tab === 'users' && (
                  <select value={userRoleFilter} onChange={e => setUserRoleFilter(e.target.value)} className="form-control" style={{ width: 'auto' }}>
                    <option value="">Tất cả vai trò</option>
                    <option value="Admin">Admin</option>
                    <option value="Company">Company</option>
                    <option value="User">User</option>
                  </select>
                )}
              </div>
            )}

            {/* Reviews Tab */}
            {tab === 'reviews' && (
              <div>
                <div style={{ display: 'flex', gap: 8, marginBottom: 20 }}>
                  {['', 'Pending', 'Approved', 'Rejected'].map(s => (
                    <button key={s} onClick={() => setReviewFilter(s)} className={`btn btn-sm ${reviewFilter === s ? 'btn-primary' : 'btn-ghost'}`}>
                      {s || 'Tất cả'}
                    </button>
                  ))}
                </div>
                <div className="table-wrapper">
                  <table>
                    <thead><tr><th>Tiêu đề</th><th>Tác giả</th><th>Sản phẩm</th><th>Rating</th><th>Trạng thái</th><th>Ngày tạo</th><th>Thao tác</th></tr></thead>
                    <tbody>
                      {filteredData.length === 0 ? (
                        <tr><td colSpan={7} style={{ textAlign: 'center', padding: 40, color: 'var(--color-text-muted)' }}>Không tìm thấy đánh giá nào</td></tr>
                      ) : filteredData.map(r => (
                        <tr key={r.reviewID}>
                          <td style={{ fontWeight: 600, maxWidth: 200 }}>{r.title}</td>
                          <td>{r.username}</td>
                          <td style={{ color: 'var(--color-text-muted)', fontSize: '0.85rem' }}>{r.productName}</td>
                          <td>{'⭐'.repeat(r.rating)}</td>
                          <td><Badge status={r.status} /></td>
                          <td style={{ fontSize: '0.85rem', color: 'var(--color-text-muted)' }}>{new Date(r.createdAt).toLocaleDateString('vi-VN')}</td>
                          <td>
                            <div style={{ display: 'flex', gap: 6 }}>
                              {r.status !== 'Approved' && <button className="btn btn-sm" style={{ background: 'rgba(16,185,129,0.15)', color: 'var(--color-success)', border: '1px solid rgba(16,185,129,0.3)' }} onClick={() => handleReviewStatus(r.reviewID, 'Approved')}>✓</button>}
                              {r.status !== 'Rejected' && <button className="btn btn-sm" style={{ background: 'rgba(245,158,11,0.15)', color: 'var(--color-warning)', border: '1px solid rgba(245,158,11,0.3)' }} onClick={() => handleReviewStatus(r.reviewID, 'Rejected')}>✗</button>}
                              <button className="btn btn-danger btn-sm" onClick={() => handleDelete('review', r.reviewID)}>🗑️</button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {/* Users Tab */}
            {tab === 'users' && (
              <div className="table-wrapper">
                <table>
                  <thead><tr><th>Người dùng</th><th>Username</th><th>Email</th><th>Role</th><th>Trạng thái</th><th>Ngày tạo</th><th>Thao tác</th></tr></thead>
                  <tbody>
                    {filteredData.length === 0 ? (
                      <tr><td colSpan={7} style={{ textAlign: 'center', padding: 40, color: 'var(--color-text-muted)' }}>Không tìm thấy người dùng nào</td></tr>
                    ) : filteredData.map(u => (
                      <tr key={u.id}>
                        <td><div style={{ display: 'flex', alignItems: 'center', gap: 12 }}><Avatar src={u.avatar} name={u.fullName} size="sm" />{u.fullName}</div></td>
                        <td style={{ color: 'var(--color-text-muted)' }}>@{u.username}</td>
                        <td style={{ fontSize: '0.85rem', color: 'var(--color-text-muted)' }}>{u.email}</td>
                        <td><span className="badge badge-primary">{u.role}</span></td>
                        <td><span className={`badge ${u.isActive ? 'badge-approved' : 'badge-rejected'}`}>{u.isActive ? 'Active' : 'Blocked'}</span></td>
                        <td style={{ color: 'var(--color-text-muted)', fontSize: '0.85rem' }}>{new Date(u.createdAt).toLocaleDateString('vi-VN')}</td>
                        <td>
                          <div style={{ display: 'flex', gap: 6 }}>
                            <button className="btn btn-ghost btn-sm" onClick={async () => { try { await adminApi.toggleUserActive(u.id); fetchData(); toast.success('Cập nhật thành công'); } catch { toast.error('Lỗi cập nhật'); }}}>{u.isActive ? '🔒' : '🔓'}</button>
                            <button className="btn btn-danger btn-sm" onClick={() => handleDelete('user', u.id)}>🗑️</button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}

            {/* Companies Tab */}
            {tab === 'companies' && (
              <div className="table-wrapper">
                <table>
                  <thead><tr><th>Công ty</th><th>Lĩnh vực</th><th>Email</th><th>Điện thoại</th><th>Website</th><th>Thao tác</th></tr></thead>
                  <tbody>
                    {filteredData.length === 0 ? (
                      <tr><td colSpan={6} style={{ textAlign: 'center', padding: 40, color: 'var(--color-text-muted)' }}>Không tìm thấy công ty nào</td></tr>
                    ) : filteredData.map(c => (
                      <tr key={c.companyID}>
                        <td style={{ fontWeight: 600 }}><Link href={`/companies/${c.companyID}`} style={{ color: 'var(--color-primary)' }}>{c.companyName}</Link></td>
                        <td>{c.industry}</td>
                        <td style={{ fontSize: '0.85rem' }}>{c.contactEmail}</td>
                        <td style={{ fontSize: '0.85rem' }}>{c.phone}</td>
                        <td>{c.website && <a href={c.website} target="_blank" rel="noreferrer" style={{ color: 'var(--color-primary)' }}>↗</a>}</td>
                        <td><button className="btn btn-danger btn-sm" onClick={() => handleDelete('company', c.companyID)}>🗑️</button></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}

            {/* Products Tab */}
            {tab === 'products' && (
              <div className="table-wrapper">
                <table>
                  <thead><tr><th>Sản phẩm</th><th>Công ty</th><th>Giá</th><th>Rating</th><th>Trạng thái</th><th>Thao tác</th></tr></thead>
                  <tbody>
                    {filteredData.length === 0 ? (
                      <tr><td colSpan={6} style={{ textAlign: 'center', padding: 40, color: 'var(--color-text-muted)' }}>Không tìm thấy sản phẩm nào</td></tr>
                    ) : filteredData.map(p => (
                      <tr key={p.productID}>
                        <td style={{ fontWeight: 600 }}><Link href={`/products/${p.productID}`} style={{ color: 'var(--color-primary)' }}>{p.productName}</Link></td>
                        <td><Link href={`/companies/${p.companyID}`} style={{ color: 'var(--color-primary)' }}>{p.companyName}</Link></td>
                        <td>{p.productPrice?.toLocaleString('vi-VN')}₫</td>
                        <td>{p.averageRating?.toFixed(1) || '—'} ({p.reviewCount})</td>
                        <td><span className={`badge ${p.disabled ? 'badge-rejected' : 'badge-approved'}`}>{p.disabled ? 'Ẩn' : 'Hiển thị'}</span></td>
                        <td>
                          <div style={{ display: 'flex', gap: 6 }}>
                            <button className="btn btn-ghost btn-sm" onClick={async () => { try { await adminApi.toggleProductDisabled(p.productID); fetchData(); toast.success('Cập nhật thành công'); } catch { toast.error('Lỗi cập nhật'); }}}>{p.disabled ? '👁️' : '🙈'}</button>
                            <button className="btn btn-danger btn-sm" onClick={() => handleDelete('product', p.productID)}>🗑️</button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}

            {/* Reports Tab */}
            {tab === 'reports' && (
              <div className="table-wrapper">
                <table>
                  <thead><tr><th>Người báo cáo</th><th>Đối tượng</th><th>Lý do</th><th>Ngày</th><th>Thao tác</th></tr></thead>
                  <tbody>
                    {filteredData.length === 0 ? (
                      <tr><td colSpan={5} style={{ textAlign: 'center', padding: 40, color: 'var(--color-text-muted)' }}>Không tìm thấy báo cáo nào</td></tr>
                    ) : filteredData.map(r => (
                      <tr key={r.reportID}>
                        <td>{r.reporterName}</td>
                        <td><span className="badge badge-primary">{r.targetType} #{r.targetID}</span></td>
                        <td style={{ maxWidth: 300 }}>{r.reason}</td>
                        <td style={{ fontSize: '0.85rem', color: 'var(--color-text-muted)' }}>{new Date(r.createdAt).toLocaleDateString('vi-VN')}</td>
                        <td><button className="btn btn-danger btn-sm" onClick={() => handleDelete('report', r.reportID)}>🗑️</button></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
