'use client';

import { useState, useEffect } from 'react';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import { productApi, reviewApi, uploadApi } from '@/lib/api';
import { StarRating, LoadingSpinner, Badge, Avatar, EmptyState, ReviewCard } from '@/components/Components';
import { useAuth } from '@/context/AuthContext';
import toast from 'react-hot-toast';

export default function ProductDetailPage() {
  const params = useParams();
  const id = params.id as string;
  const { isAuthenticated } = useAuth();
  const [product, setProduct] = useState<any>(null);
  const [reviews, setReviews] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [showReviewForm, setShowReviewForm] = useState(false);
  const [reviewForm, setReviewForm] = useState({ title: '', content: '', rating: 5, image: '' });
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    Promise.all([
      productApi.getDetail(parseInt(id)),
      reviewApi.getByProduct(parseInt(id)),
    ]).then(([pRes, rRes]) => {
      setProduct(pRes.data);
      setReviews(rRes.data || []);
    }).finally(() => setLoading(false));
  }, [id]);

  const handleImageChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      toast.loading('Đang tải ảnh...');
      try {
        const res = await uploadApi.image(file);
        setReviewForm(f => ({ ...f, image: res.data.url }));
        toast.dismiss();
        toast.success('Tải ảnh thành công');
      } catch { toast.dismiss(); toast.error('Lỗi tải ảnh'); }
    }
  };

  const handleSubmitReview = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isAuthenticated) { toast.error('Vui lòng đăng nhập'); return; }
    setSubmitting(true);
    try {
      await reviewApi.create({ ...reviewForm, productID: parseInt(id) });
      toast.success('Đánh giá của bạn đã được gửi, chờ duyệt!');
      setShowReviewForm(false);
      setReviewForm({ title: '', content: '', rating: 5, image: '' });
    } catch (err: any) { toast.error(err.response?.data?.message || 'Lỗi gửi đánh giá'); }
    finally { setSubmitting(false); }
  };

  if (loading) return <div className="page"><LoadingSpinner /></div>;
  if (!product) return <div className="page"><EmptyState title="Không tìm thấy sản phẩm" /></div>;

  const avgRating = product.averageRating;

  return (
    <div className="page">
      <div className="container">
        {/* Breadcrumb */}
        <div style={{ marginBottom: 32, fontSize: '0.875rem', color: 'var(--color-text-muted)' }}>
          <Link href="/" style={{ color: 'var(--color-text-muted)' }}>Trang chủ</Link>
          {' / '}
          <Link href="/products" style={{ color: 'var(--color-text-muted)' }}>Sản phẩm</Link>
          {' / '}
          <span style={{ color: 'var(--color-text)' }}>{product.productName}</span>
        </div>

        {/* Product Header */}
        <div style={{ display: 'grid', gridTemplateColumns: '380px 1fr', gap: 40, marginBottom: 60 }}>
          <div>
            <div style={{ borderRadius: 'var(--radius-xl)', overflow: 'hidden', background: 'var(--gradient-brand-subtle)', aspectRatio: '1', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              {product.productImage
                ? <img src={product.productImage} alt={product.productName} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                : <span style={{ fontSize: '5rem' }}>📦</span>
              }
            </div>
          </div>

          <div>
            <div style={{ marginBottom: 12 }}>
              {product.categoryName && <span style={{ fontSize: '0.8rem', background: 'rgba(99,102,241,0.15)', color: 'var(--color-primary)', padding: '4px 12px', borderRadius: 'var(--radius-full)' }}>{product.categoryName}</span>}
            </div>
            <h1 style={{ fontSize: '2rem', fontWeight: 800, marginBottom: 12 }}>{product.productName}</h1>
            {product.companyName && (
              <Link href="/companies" style={{ display: 'inline-flex', alignItems: 'center', gap: 8, color: 'var(--color-text-muted)', marginBottom: 20 }}>
                🏢 {product.companyName}
              </Link>
            )}

            <div style={{ display: 'flex', alignItems: 'center', gap: 16, marginBottom: 24 }}>
              <StarRating rating={Math.round(avgRating || 0)} size="1.5rem" />
              <span style={{ fontSize: '2rem', fontWeight: 800, color: 'var(--color-warning)' }}>{avgRating?.toFixed(1) || 'N/A'}</span>
              <span style={{ color: 'var(--color-text-muted)' }}>({product.reviewCount} đánh giá)</span>
            </div>

            <div style={{ fontSize: '2.5rem', fontWeight: 900, background: 'var(--gradient-brand)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', backgroundClip: 'text', marginBottom: 24 }}>
              {product.productPrice?.toLocaleString('vi-VN')}₫
            </div>

            {product.productDescription && (
              <p style={{ color: 'var(--color-text-muted)', lineHeight: 1.8, marginBottom: 24 }}>{product.productDescription}</p>
            )}

            <div style={{ display: 'flex', gap: 12 }}>
              {isAuthenticated ? (
                <button onClick={() => setShowReviewForm(!showReviewForm)} className="btn btn-primary btn-lg">
                  ✏️ Viết đánh giá
                </button>
              ) : (
                <Link href="/login" className="btn btn-primary btn-lg">🔑 Đăng nhập để đánh giá</Link>
              )}
            </div>
          </div>
        </div>

        {/* Review Form */}
        {showReviewForm && (
          <div className="card-glass" style={{ marginBottom: 40 }}>
            <h3 style={{ fontWeight: 700, marginBottom: 24 }}>✏️ Viết đánh giá của bạn</h3>
            <form onSubmit={handleSubmitReview}>
              <div className="form-group">
                <label className="form-label">Đánh giá sao</label>
                <StarRating rating={reviewForm.rating} interactive onChange={(r) => setReviewForm(f => ({ ...f, rating: r }))} size="2rem" />
              </div>
              <div className="form-group">
                <label className="form-label">Tiêu đề</label>
                <input className="form-control" placeholder="Nhập tiêu đề đánh giá" value={reviewForm.title} onChange={e => setReviewForm(f => ({ ...f, title: e.target.value }))} required />
              </div>
              <div className="form-group">
                <label className="form-label">Nội dung</label>
                <textarea className="form-control" placeholder="Chia sẻ trải nghiệm của bạn..." value={reviewForm.content} onChange={e => setReviewForm(f => ({ ...f, content: e.target.value }))} required rows={5} />
              </div>
              <div className="form-group">
                <label className="form-label">Ảnh (tùy chọn)</label>
                <input type="file" accept="image/*" onChange={handleImageChange} className="form-control" />
                {reviewForm.image && <img src={reviewForm.image} alt="preview" style={{ marginTop: 12, maxHeight: 200, borderRadius: 'var(--radius-md)' }} />}
              </div>
              <div style={{ display: 'flex', gap: 12 }}>
                <button type="submit" className="btn btn-primary" disabled={submitting}>
                  {submitting ? '...' : '🚀 Gửi đánh giá'}
                </button>
                <button type="button" className="btn btn-ghost" onClick={() => setShowReviewForm(false)}>Hủy</button>
              </div>
            </form>
          </div>
        )}

        {/* Reviews */}
        <h2 style={{ fontSize: '1.5rem', fontWeight: 800, marginBottom: 24 }}>
          💬 Đánh giá ({reviews.length})
        </h2>
        {reviews.length === 0
          ? <EmptyState icon="💬" title="Chưa có đánh giá" message="Hãy là người đầu tiên đánh giá sản phẩm này!" />
          : (
            <div className="grid grid-2">
              {reviews.map((r) => <ReviewCard key={r.reviewID} review={r} />)}
            </div>
          )
        }
      </div>
    </div>
  );
}
