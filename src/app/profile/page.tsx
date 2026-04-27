'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { profileApi, uploadApi } from '@/lib/api';
import { useAuth } from '@/context/AuthContext';
import { Avatar, StarRating, Badge, LoadingSpinner, EmptyState } from '@/components/Components';
import toast from 'react-hot-toast';

export default function ProfilePage() {
  const { isAuthenticated } = useAuth();
  const router = useRouter();
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(false);
  const [form, setForm] = useState({ fullName: '', avatar: '' });

  useEffect(() => {
    if (!isAuthenticated) { router.push('/login'); return; }
    profileApi.getMy().then(res => {
      setData(res.data);
      setForm({ fullName: res.data.user.fullName, avatar: res.data.user.avatar || '' });
    }).finally(() => setLoading(false));
  }, [isAuthenticated]);

  const handleAvatarChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    toast.loading('Đang tải ảnh...');
    try {
      const res = await uploadApi.avatar(file);
      setForm(f => ({ ...f, avatar: res.data.url }));
      toast.dismiss(); toast.success('Tải ảnh thành công');
    } catch { toast.dismiss(); toast.error('Lỗi tải ảnh'); }
  };

  const handleSave = async () => {
    try {
      await profileApi.update(form);
      setData((d: any) => ({ ...d, user: { ...d.user, ...form } }));
      setEditing(false);
      toast.success('Cập nhật hồ sơ thành công');
    } catch { toast.error('Có lỗi xảy ra'); }
  };

  if (loading) return <div className="page"><LoadingSpinner /></div>;
  if (!data) return null;

  const { user, reviews } = data;

  return (
    <div className="page">
      <div className="container" style={{ maxWidth: 900 }}>
        {/* Profile Header */}
        <div className="card-glass" style={{ marginBottom: 40, padding: '40px' }}>
          <div style={{ display: 'flex', gap: 32, alignItems: 'center', flexWrap: 'wrap' }}>
            <div style={{ position: 'relative' }}>
              <Avatar src={editing ? form.avatar : user.avatar} name={user.fullName} size="xl" />
              {editing && (
                <label style={{ position: 'absolute', bottom: 0, right: 0, background: 'var(--gradient-brand)', borderRadius: '50%', width: 32, height: 32, display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', fontSize: '1rem' }}>
                  📷
                  <input type="file" accept="image/*" onChange={handleAvatarChange} style={{ display: 'none' }} />
                </label>
              )}
            </div>

            <div style={{ flex: 1 }}>
              {editing ? (
                <div>
                  <input className="form-control" value={form.fullName} onChange={e => setForm(f => ({ ...f, fullName: e.target.value }))} style={{ marginBottom: 16, fontSize: '1.5rem', fontWeight: 700 }} />
                  <div style={{ display: 'flex', gap: 12 }}>
                    <button onClick={handleSave} className="btn btn-primary">💾 Lưu</button>
                    <button onClick={() => setEditing(false)} className="btn btn-ghost">Hủy</button>
                  </div>
                </div>
              ) : (
                <div>
                  <h1 style={{ fontSize: '1.75rem', fontWeight: 800, marginBottom: 8 }}>{user.fullName}</h1>
                  <div style={{ color: 'var(--color-text-muted)', marginBottom: 8 }}>@{user.username}</div>
                  <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
                    <span className="badge badge-primary">{user.role}</span>
                    <span style={{ color: 'var(--color-text-muted)', fontSize: '0.875rem' }}>
                      📅 Tham gia {new Date(user.createdAt).toLocaleDateString('vi-VN')}
                    </span>
                    <span style={{ color: 'var(--color-text-muted)', fontSize: '0.875rem' }}>
                      💬 {reviews.length} đánh giá
                    </span>
                  </div>
                </div>
              )}
            </div>

            {!editing && (
              <button onClick={() => setEditing(true)} className="btn btn-outline">✏️ Chỉnh sửa</button>
            )}
          </div>
        </div>

        {/* Reviews */}
        <h2 style={{ fontSize: '1.5rem', fontWeight: 800, marginBottom: 24 }}>📝 Đánh giá của tôi ({reviews.length})</h2>
        {reviews.length === 0 ? (
          <EmptyState icon="📝" title="Chưa có đánh giá" message="Hãy chia sẻ trải nghiệm về sản phẩm bạn đã dùng!" />
        ) : (
          <div className="grid grid-2">
            {reviews.map((r: any) => (
              <Link key={r.reviewID} href={`/products/${r.productID}`} style={{ textDecoration: 'none' }}>
                <div className="card">
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 12 }}>
                    <div>
                      <div style={{ fontWeight: 700, marginBottom: 4 }}>{r.title}</div>
                      <div style={{ fontSize: '0.8rem', color: 'var(--color-text-muted)' }}>📦 {r.productName}</div>
                    </div>
                    <Badge status={r.status} />
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <StarRating rating={r.rating} size="0.9rem" />
                    <span style={{ fontSize: '0.8rem', color: 'var(--color-text-muted)' }}>
                      {new Date(r.createdAt).toLocaleDateString('vi-VN')}
                    </span>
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
