'use client';

import { reactionApi } from '@/lib/api';
import { useAuth } from '@/context/AuthContext';
import Link from 'next/link';
import { useState } from 'react';
import toast from 'react-hot-toast';

// ── Shared UI helpers ──────────────────────────────────────
export function StarRating({
  rating, max = 5, interactive = false, onChange, size = '1rem',
}: {
  rating: number; max?: number; interactive?: boolean;
  onChange?: (r: number) => void; size?: string;
}) {
  return (
    <div className="stars" style={{ fontSize: size }}>
      {Array.from({ length: max }, (_, i) => (
        <span
          key={i}
          className={`star ${i < rating ? '' : 'empty'}`}
          onClick={() => interactive && onChange && onChange(i + 1)}
          style={{ cursor: interactive ? 'pointer' : 'default' }}
        >★</span>
      ))}
    </div>
  );
}

export function LoadingSpinner({ center = true }: { center?: boolean }) {
  if (center) return <div className="loading-center"><div className="spinner" /></div>;
  return <div className="spinner" />;
}

export function Badge({ status }: { status?: string }) {
  const map: Record<string, string> = {
    Pending: 'badge-pending',
    Approved: 'badge-approved',
    Rejected: 'badge-rejected',
  };
  return <span className={`badge ${map[status || ''] || 'badge-primary'}`}>{status}</span>;
}

export function Avatar({ src, name, size = 'md' }: { src?: string; name?: string; size?: string }) {
  if (src) return <img src={src} alt={name} className={`avatar avatar-${size}`} />;
  const initials = name?.split(' ').map(w => w[0]).join('').slice(0, 2).toUpperCase() || '?';
  return <div className={`avatar avatar-${size}`}>{initials}</div>;
}

export function EmptyState({ icon = '📭', title, message }: { icon?: string; title: string; message?: string }) {
  return (
    <div className="empty-state fade-in">
      <div className="empty-state-icon">{icon}</div>
      <div className="empty-state-title">{title}</div>
      {message && <p style={{ color: 'var(--color-text-muted)', marginTop: 8 }}>{message}</p>}
    </div>
  );
}

// ── ReviewCard ──────────────────────────────────────────────
export function ReviewCard({ review, onUpdate }: { review: any; onUpdate?: () => void }) {
  const { isAuthenticated } = useAuth();
  const [likeCount, setLikeCount] = useState(review.likeCount || 0);
  const [liked, setLiked] = useState(review.userLiked || false);

  const handleLike = async () => {
    if (!isAuthenticated) { toast.error('Đăng nhập để thích review'); return; }
    try {
      const res = await reactionApi.toggle({ reviewID: review.reviewID, type: 'Like' });
      setLiked(res.data.reacted);
      setLikeCount(res.data.count);
    } catch { toast.error('Có lỗi xảy ra'); }
  };

  return (
    <div className="card fade-in">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 16 }}>
        <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
          <Avatar src={review.userAvatar} name={review.username} size="md" />
          <div>
            <div style={{ fontWeight: 600 }}>{review.username || 'Ẩn danh'}</div>
            <div style={{ fontSize: '0.8rem', color: 'var(--color-text-muted)' }}>
              {new Date(review.createdAt).toLocaleDateString('vi-VN')}
            </div>
          </div>
        </div>
        <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
          <StarRating rating={review.rating} />
          <Badge status={review.status} />
        </div>
      </div>

      {review.productName && (
        <div style={{ marginBottom: 12 }}>
          <Link href={`/products/${review.productID}`} style={{ fontSize: '0.8rem', color: 'var(--color-primary)', background: 'rgba(99,102,241,0.1)', padding: '4px 12px', borderRadius: 'var(--radius-full)' }}>
            📦 {review.productName}
          </Link>
        </div>
      )}

      <h3 style={{ fontWeight: 700, marginBottom: 8, fontSize: '1rem' }}>{review.title}</h3>
      <p style={{ color: 'var(--color-text-muted)', fontSize: '0.9rem', lineHeight: 1.7, marginBottom: 16 }}>
        {review.content}
      </p>

      {review.image && (
        <img src={review.image} alt="review" style={{ width: '100%', maxHeight: 240, objectFit: 'cover', borderRadius: 'var(--radius-md)', marginBottom: 16 }} />
      )}

      <div style={{ display: 'flex', gap: 16, alignItems: 'center', paddingTop: 16, borderTop: '1px solid var(--color-border)' }}>
        <button onClick={handleLike} style={{ display: 'flex', alignItems: 'center', gap: 6, background: liked ? 'rgba(99,102,241,0.15)' : 'transparent', border: `1px solid ${liked ? 'var(--color-primary)' : 'var(--color-border)'}`, borderRadius: 'var(--radius-full)', padding: '6px 14px', color: liked ? 'var(--color-primary)' : 'var(--color-text-muted)', cursor: 'pointer', transition: 'all 0.2s', fontSize: '0.85rem', fontWeight: 500 }}>
          👍 {likeCount}
        </button>
        <Link href={`/products/${review.productID}`} style={{ display: 'flex', alignItems: 'center', gap: 6, color: 'var(--color-text-muted)', fontSize: '0.85rem' }}>
          💬 {review.commentCount} bình luận
        </Link>
      </div>
    </div>
  );
}

// ── ProductCard ─────────────────────────────────────────────
export function ProductCard({ product }: { product: any }) {
  if (!product) return null;
  const rating = product.averageRating || 0;
  const price = product.productPrice ? product.productPrice.toLocaleString('vi-VN') : 'N/A';
  const reviewCount = product.reviewCount || 0;

  return (
    <Link href={`/products/${product.productID}`} style={{ textDecoration: 'none' }}>
      <div className="card" style={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
        <div style={{ width: '100%', height: 180, background: 'var(--gradient-brand-subtle)', borderRadius: 'var(--radius-md)', marginBottom: 16, overflow: 'hidden', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          {product.productImage
            ? <img src={product.productImage} alt={product.productName} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
            : <span style={{ fontSize: '3rem' }}>📦</span>
          }
        </div>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 8 }}>
          <h3 style={{ fontWeight: 700, fontSize: '1rem', flex: 1 }}>{product.productName || 'Sản phẩm'}</h3>
          <span style={{ fontWeight: 800, color: 'var(--color-primary)', flexShrink: 0, marginLeft: 8 }}>
            {price}₫
          </span>
        </div>
        {product.companyName && <div style={{ fontSize: '0.8rem', color: 'var(--color-text-muted)', marginBottom: 8 }}>🏢 {product.companyName}</div>}
        {product.productDescription && <p style={{ fontSize: '0.8rem', color: 'var(--color-text-muted)', marginBottom: 8, display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' } as React.CSSProperties}>{product.productDescription}</p>}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 'auto', paddingTop: 8, borderTop: '1px solid var(--color-border)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
            <StarRating rating={Math.round(rating)} size="0.8rem" />
            <span style={{ fontSize: '0.8rem', color: 'var(--color-text-muted)' }}>{rating > 0 ? `${rating.toFixed(1)} (${reviewCount})` : 'Chưa có đánh giá'}</span>
          </div>
          <span style={{ fontSize: '0.75rem', background: 'rgba(99,102,241,0.15)', color: 'var(--color-primary)', padding: '3px 10px', borderRadius: 'var(--radius-full)' }}>
            {product.productType || 'Other'}
          </span>
        </div>
      </div>
    </Link>
  );
}
