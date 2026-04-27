'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { authApi } from '@/lib/api';
import toast from 'react-hot-toast';

export default function RegisterPage() {
  const router = useRouter();
  const [form, setForm] = useState({ username: '', email: '', fullName: '', password: '', userRole: 'User' });
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      await authApi.register(form);
      toast.success('Đăng ký thành công! Vui lòng đăng nhập.');
      router.push('/login');
    } catch (err: any) {
      const errors = err.response?.data?.errors;
      if (errors?.length) errors.forEach((e: string) => toast.error(e));
      else toast.error('Đăng ký thất bại');
    } finally { setLoading(false); }
  };

  return (
    <div className="page" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      <div style={{ width: '100%', maxWidth: 480, padding: '0 24px' }}>
        <div className="card-glass" style={{ padding: '40px 36px' }}>
          <div style={{ textAlign: 'center', marginBottom: 36 }}>
            <div style={{ fontSize: '2.5rem', marginBottom: 12 }}>✨</div>
            <h1 style={{ fontSize: '1.75rem', fontWeight: 800 }}>Tạo tài khoản</h1>
            <p style={{ color: 'var(--color-text-muted)', marginTop: 8 }}>Tham gia cộng đồng đánh giá!</p>
          </div>

          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label className="form-label">Họ tên</label>
              <input id="reg-fullname" className="form-control" placeholder="Nguyễn Văn A" value={form.fullName} onChange={e => setForm({ ...form, fullName: e.target.value })} required />
            </div>
            <div className="form-group">
              <label className="form-label">Tên đăng nhập</label>
              <input id="reg-username" className="form-control" placeholder="username123" value={form.username} onChange={e => setForm({ ...form, username: e.target.value })} required />
            </div>
            <div className="form-group">
              <label className="form-label">Email</label>
              <input id="reg-email" type="email" className="form-control" placeholder="example@email.com" value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} required />
            </div>
            <div className="form-group">
              <label className="form-label">Mật khẩu</label>
              <input id="reg-password" type="password" className="form-control" placeholder="Tối thiểu 6 ký tự" value={form.password} onChange={e => setForm({ ...form, password: e.target.value })} required />
            </div>
            <div className="form-group">
              <label className="form-label">Loại tài khoản</label>
              <select id="reg-role" className="form-control" value={form.userRole} onChange={e => setForm({ ...form, userRole: e.target.value })}>
                <option value="User">👤 Người dùng - Đánh giá sản phẩm</option>
                <option value="Company">🏢 Doanh nghiệp - Đăng sản phẩm</option>
              </select>
            </div>
            <button id="reg-submit" type="submit" className="btn btn-primary" style={{ width: '100%', justifyContent: 'center', padding: '14px' }} disabled={loading}>
              {loading ? '...' : '🎉 Tạo tài khoản'}
            </button>
          </form>

          <div style={{ textAlign: 'center', marginTop: 24, color: 'var(--color-text-muted)', fontSize: '0.9rem' }}>
            Đã có tài khoản? <Link href="/login" style={{ color: 'var(--color-primary)', fontWeight: 600 }}>Đăng nhập</Link>
          </div>
        </div>
      </div>
    </div>
  );
}
