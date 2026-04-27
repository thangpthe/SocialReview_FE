'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { reviewApi, productApi } from '@/lib/api';
import { ReviewCard, ProductCard, LoadingSpinner } from '@/components/Components';

export default function HomePage() {
  const [reviews, setReviews] = useState<any[]>([]);
  const [products, setProducts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      reviewApi.getLatest(6),
      productApi.getAll(),
    ]).then(([revRes, prodRes]) => {
      setReviews(revRes.data || []);
      setProducts((prodRes.data || []).filter((p: any) => !p.disabled).slice(0, 6));
    }).catch(console.error).finally(() => setLoading(false));
  }, []);

  return (
    <div>
      {/* Hero */}
      <section className="hero">
        <div className="container hero-content">
          <div style={{ display: 'inline-flex', alignItems: 'center', gap: 8, background: 'rgba(99,102,241,0.15)', border: '1px solid rgba(99,102,241,0.3)', borderRadius: 'var(--radius-full)', padding: '8px 20px', fontSize: '0.875rem', color: 'var(--color-primary)', marginBottom: 32, fontWeight: 600 }}>
            ✨ Nền tảng đánh giá sản phẩm hàng đầu
          </div>
          <h1 className="hero-title">
            Đánh giá thật.<br />Mua sắm thông minh.
          </h1>
          <p className="hero-subtitle">
            Khám phá hàng ngàn đánh giá sản phẩm từ người dùng thực tế.
            Chia sẻ trải nghiệm và giúp cộng đồng mua sắm tốt hơn.
          </p>
          <div style={{ display: 'flex', gap: 16, justifyContent: 'center', flexWrap: 'wrap' }}>
            <Link href="/products" className="btn btn-primary btn-lg">🚀 Khám phá sản phẩm</Link>
            <Link href="/register" className="btn btn-ghost btn-lg">✏️ Viết đánh giá</Link>
          </div>

          {/* Stats */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 20, marginTop: 80, maxWidth: 500, margin: '80px auto 0' }}>
            {[
              { value: products.length + '+', label: 'Sản phẩm' },
              { value: reviews.length + '+', label: 'Đánh giá' },
              { value: '5★', label: 'Trải nghiệm' },
            ].map((s) => (
              <div key={s.label} className="stat-card">
                <div className="stat-value">{s.value}</div>
                <div className="stat-label">{s.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Products */}
      <section className="section" style={{ paddingTop: 0 }}>
        <div className="container">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
            <div>
              <h2 className="section-title">📦 Sản phẩm nổi bật</h2>
              <p className="section-subtitle">Những sản phẩm được đánh giá cao nhất</p>
            </div>
            <Link href="/products" className="btn btn-outline">Xem tất cả →</Link>
          </div>
          {loading ? <LoadingSpinner /> : (
            <div className="grid grid-3">
              {products.map((p) => <ProductCard key={p.productID} product={p} />)}
            </div>
          )}
        </div>
      </section>

      {/* Reviews */}
      <section className="section" style={{ background: 'rgba(255,255,255,0.02)' }}>
        <div className="container">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
            <div>
              <h2 className="section-title">💬 Đánh giá mới nhất</h2>
              <p className="section-subtitle">Chia sẻ từ cộng đồng người dùng</p>
            </div>
          </div>
          {loading ? <LoadingSpinner /> : (
            <div className="grid grid-2">
              {reviews.map((r) => <ReviewCard key={r.reviewID} review={r} />)}
            </div>
          )}
        </div>
      </section>

      {/* CTA */}
      <section className="section">
        <div className="container" style={{ textAlign: 'center' }}>
          <div style={{ background: 'var(--gradient-brand-subtle)', border: '1px solid rgba(99,102,241,0.2)', borderRadius: 'var(--radius-xl)', padding: '60px 40px' }}>
            <h2 style={{ fontSize: '2rem', fontWeight: 800, marginBottom: 16 }}>Bạn đã dùng sản phẩm nào chưa?</h2>
            <p style={{ color: 'var(--color-text-muted)', marginBottom: 32, fontSize: '1.1rem' }}>Chia sẻ trải nghiệm của bạn và giúp hàng ngàn người mua sắm thông minh hơn!</p>
            <Link href="/register" className="btn btn-primary btn-lg">Bắt đầu ngay →</Link>
          </div>
        </div>
      </section>
    </div>
  );
}
