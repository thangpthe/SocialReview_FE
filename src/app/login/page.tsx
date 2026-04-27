'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { useAuth } from '@/context/AuthContext';
import { authApi } from '@/lib/api';
import toast from 'react-hot-toast';

export default function LoginPage() {
  const { login } = useAuth();
  const router = useRouter();
  const [form, setForm] = useState({ username: '', password: '' });
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await authApi.login(form);
      login(res.data);
      toast.success(`Chào mừng ${res.data.fullName}!`);
      const role = res.data.role;
      if (role === 'Admin') router.push('/admin');
      else if (role === 'Company') router.push('/dashboard');
      else router.push('/');
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Đăng nhập thất bại');
    } finally { setLoading(false); }
  };

  return (
    <div className="page" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      <div style={{ width: '100%', maxWidth: 440, padding: '0 24px' }}>
        <div className="card-glass" style={{ padding: '40px 36px' }}>
          <div style={{ textAlign: 'center', marginBottom: 36 }}>
            <div style={{ fontSize: '2.5rem', marginBottom: 12 }}>👋</div>
            <h1 style={{ fontSize: '1.75rem', fontWeight: 800 }}>Đăng nhập</h1>
            <p style={{ color: 'var(--color-text-muted)', marginTop: 8 }}>Chào mừng bạn quay lại!</p>
          </div>

          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label className="form-label">Tên đăng nhập</label>
              <input id="login-username" className="form-control" placeholder="Nhập tên đăng nhập" value={form.username} onChange={e => setForm({ ...form, username: e.target.value })} required />
            </div>
            <div className="form-group">
              <label className="form-label">Mật khẩu</label>
              <input id="login-password" type="password" className="form-control" placeholder="Nhập mật khẩu" value={form.password} onChange={e => setForm({ ...form, password: e.target.value })} required />
            </div>
            <button id="login-submit" type="submit" className="btn btn-primary" style={{ width: '100%', justifyContent: 'center', padding: '14px' }} disabled={loading}>
              {loading ? '...' : '🚀 Đăng nhập'}
            </button>
          </form>

          <div style={{ textAlign: 'center', marginTop: 24, color: 'var(--color-text-muted)', fontSize: '0.9rem' }}>
            Chưa có tài khoản? <Link href="/register" style={{ color: 'var(--color-primary)', fontWeight: 600 }}>Đăng ký ngay</Link>
          </div>
        </div>
      </div>
    </div>
  );
}
