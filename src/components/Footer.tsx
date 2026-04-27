export default function Footer() {
  return (
    <footer style={{
      background: 'var(--color-surface)',
      borderTop: '1px solid var(--color-border)',
      padding: '40px 0',
      marginTop: 'auto',
    }}>
      <div className="container" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 16 }}>
        <div>
          <span style={{ background: 'var(--gradient-brand)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', backgroundClip: 'text', fontWeight: 900, fontSize: '1.2rem' }}>
            Trustify
          </span>
          <p style={{ color: 'var(--color-text-muted)', fontSize: '0.875rem', marginTop: 4 }}>
            Nền tảng đánh giá sản phẩm hàng đầu
          </p>
        </div>
        <div style={{ color: 'var(--color-text-subtle)', fontSize: '0.85rem' }}>
          © {new Date().getFullYear()} Trustify. All rights reserved.
        </div>
      </div>
    </footer>
  );
}
