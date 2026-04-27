'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useState } from 'react';
import { useAuth } from '@/context/AuthContext';

function Avatar({ src, name, size = 'md' }: { src?: string; name?: string; size?: string }) {
  if (src) return <img src={src} alt={name} className={`avatar avatar-${size}`} />;
  const initials = name?.split(' ').map((w: string) => w[0]).join('').slice(0, 2).toUpperCase() || '?';
  return <div className={`avatar avatar-${size}`}>{initials}</div>;
}

export default function Navbar() {
  const { user, isAuthenticated, isAdmin, isCompany, logout } = useAuth();
  const router = useRouter();
  const pathname = usePathname();
  const [menuOpen, setMenuOpen] = useState(false);
  const [searchQ, setSearchQ] = useState('');

  const handleLogout = () => {
    logout();
    router.push('/');
  };

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQ.trim()) {
      router.push(`/search?q=${encodeURIComponent(searchQ.trim())}`);
      setSearchQ('');
    }
  };

  const isActive = (path: string) => pathname === path;

  return (
    <nav style={navStyle}>
      <div className="container" style={{ display: 'flex', alignItems: 'center', gap: 24, height: '100%' }}>
        {/* Logo */}
        <Link href="/" style={logoStyle}>
          <span style={{ background: 'var(--gradient-brand)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', backgroundClip: 'text', fontWeight: 900, fontSize: '1.4rem' }}>
            Trustify
          </span>
        </Link>

        {/* Nav Links */}
        <div style={{ display: 'flex', gap: 4, marginLeft: 8 }}>
          {[
            { href: '/', label: 'Trang chủ' },
            { href: '/products', label: 'Sản phẩm' },
            { href: '/companies', label: 'Công ty' },
          ].map(({ href, label }) => (
            <Link key={href} href={href} style={{ ...navLinkStyle, color: isActive(href) ? 'var(--color-primary)' : 'var(--color-text-muted)' }}>
              {label}
            </Link>
          ))}
          {isAdmin && <Link href="/admin" style={{ ...navLinkStyle, color: isActive('/admin') ? 'var(--color-accent)' : 'var(--color-text-muted)' }}>Admin</Link>}
          {isCompany && <Link href="/dashboard" style={{ ...navLinkStyle, color: isActive('/dashboard') ? 'var(--color-secondary)' : 'var(--color-text-muted)' }}>Dashboard</Link>}
        </div>

        {/* Spacer */}
        <div style={{ flex: 1 }} />

        {/* Search */}
        <form onSubmit={handleSearch} className="search-bar" style={{ maxWidth: 300 }}>
          <input
            value={searchQ}
            onChange={(e) => setSearchQ(e.target.value)}
            placeholder="Tìm sản phẩm..."
            style={{ minWidth: 0 }}
          />
          <button type="submit" style={searchBtnStyle}>🔍</button>
        </form>

        {/* Auth */}
        {isAuthenticated ? (
          <div style={{ position: 'relative' }}>
            <button onClick={() => setMenuOpen(!menuOpen)} style={{ display: 'flex', alignItems: 'center', gap: 10, background: 'rgba(255,255,255,0.06)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-full)', padding: '6px 14px 6px 6px', cursor: 'pointer', color: 'var(--color-text)' }}>
              <Avatar src={user?.avatar} name={user?.fullName} size="sm" />
              <span style={{ fontWeight: 600, fontSize: '0.875rem' }}>{user?.fullName}</span>
              <span style={{ fontSize: '0.7rem', color: 'var(--color-text-muted)' }}>▼</span>
            </button>
            {menuOpen && (
              <div style={dropdownStyle} onClick={() => setMenuOpen(false)}>
                <Link href="/profile" style={dropItemStyle}>👤 Hồ sơ</Link>
                <hr style={{ border: 'none', borderTop: '1px solid var(--color-border)', margin: '4px 0' }} />
                <button onClick={handleLogout} style={{ ...dropItemStyle, width: '100%', textAlign: 'left', background: 'none', border: 'none', color: 'var(--color-error)', cursor: 'pointer' }}>🚪 Đăng xuất</button>
              </div>
            )}
          </div>
        ) : (
          <div style={{ display: 'flex', gap: 10 }}>
            <Link href="/login" className="btn btn-ghost btn-sm">Đăng nhập</Link>
            <Link href="/register" className="btn btn-primary btn-sm">Đăng ký</Link>
          </div>
        )}
      </div>
    </nav>
  );
}

const navStyle: React.CSSProperties = {
  position: 'fixed', top: 0, left: 0, right: 0, zIndex: 100,
  height: 'var(--nav-height)',
  background: 'rgba(10,14,26,0.85)',
  backdropFilter: 'blur(12px)',
  borderBottom: '1px solid var(--color-border)',
};
const logoStyle: React.CSSProperties = { display: 'flex', alignItems: 'center', gap: 8, flexShrink: 0 };
const navLinkStyle: React.CSSProperties = {
  padding: '8px 16px', borderRadius: 'var(--radius-sm)',
  fontSize: '0.9rem', fontWeight: 500, transition: 'all 0.15s',
  textDecoration: 'none',
};
const searchBtnStyle: React.CSSProperties = {
  background: 'var(--gradient-brand)', border: 'none', borderRadius: 'var(--radius-full)',
  width: 36, height: 36, display: 'flex', alignItems: 'center', justifyContent: 'center',
  cursor: 'pointer', flexShrink: 0,
};
const dropdownStyle: React.CSSProperties = {
  position: 'absolute', top: 'calc(100% + 8px)', right: 0,
  minWidth: 200, background: 'var(--color-surface-2)',
  border: '1px solid var(--color-border)', borderRadius: 'var(--radius-md)',
  padding: 8, boxShadow: 'var(--shadow-lg)', zIndex: 200,
};
const dropItemStyle: React.CSSProperties = {
  display: 'block', padding: '10px 16px', borderRadius: 'var(--radius-sm)',
  fontSize: '0.9rem', color: 'var(--color-text)', cursor: 'pointer',
  textDecoration: 'none', transition: 'background 0.15s',
};
