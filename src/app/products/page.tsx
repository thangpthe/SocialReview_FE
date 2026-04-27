'use client';

import { useState, useEffect } from 'react';
import { productApi } from '@/lib/api';
import { ProductCard, LoadingSpinner, EmptyState } from '@/components/Components';

const TYPES = ['Tất cả', 'Electronics', 'Fashion', 'Food', 'Beauty', 'Sports', 'Books', 'Home'];

export default function ProductsPage() {
  const [products, setProducts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [type, setType] = useState('');
  const [rating, setRating] = useState('');
  const [search, setSearch] = useState('');

  const fetchProducts = async () => {
    setLoading(true);
    try {
      const res = await productApi.getAll();
      let data = res.data || [];
      if (type) data = data.filter((p: any) => p.productType === type);
      if (rating) data = data.filter((p: any) => (p.averageRating || 0) >= parseInt(rating));
      setProducts(data);
    } catch (err) {
      console.error('Error fetching products:', err);
    } finally { setLoading(false); }
  };

  useEffect(() => { fetchProducts(); }, [type, rating]);

  const filtered = search
    ? products.filter(p => p.productName.toLowerCase().includes(search.toLowerCase()) || p.companyName?.toLowerCase().includes(search.toLowerCase()))
    : products;

  return (
    <div className="page">
      <div className="container">
        <div className="page-header">
          <h1 className="page-title">📦 Sản phẩm</h1>
          <p className="page-subtitle">Khám phá và đánh giá sản phẩm từ các thương hiệu hàng đầu</p>
        </div>

        {/* Filters */}
        <div style={{ display: 'flex', gap: 16, marginBottom: 32, flexWrap: 'wrap', alignItems: 'center' }}>
          <div className="search-bar" style={{ flex: 1, maxWidth: 360 }}>
            <input placeholder="Tìm sản phẩm..." value={search} onChange={e => setSearch(e.target.value)} />
          </div>

          <select className="form-control" style={{ width: 200 }} value={type} onChange={e => setType(e.target.value)}>
            <option value="">🏷️ Tất cả loại</option>
            {TYPES.slice(1).map(t => <option key={t} value={t}>{t}</option>)}
          </select>

          <select className="form-control" style={{ width: 180 }} value={rating} onChange={e => setRating(e.target.value)}>
            <option value="">⭐ Tất cả đánh giá</option>
            {[5, 4, 3, 2, 1].map(r => <option key={r} value={r}>⭐ {r}+ sao</option>)}
          </select>

          <div style={{ marginLeft: 'auto', color: 'var(--color-text-muted)', fontSize: '0.875rem' }}>
            {filtered.length} sản phẩm
          </div>
        </div>

        {/* Type tabs */}
        <div style={{ display: 'flex', gap: 8, marginBottom: 32, overflowX: 'auto', paddingBottom: 8 }}>
          {TYPES.map(t => (
            <button
              key={t}
              onClick={() => setType(t === 'Tất cả' ? '' : t)}
              className={`btn btn-sm ${(t === 'Tất cả' && !type) || t === type ? 'btn-primary' : 'btn-ghost'}`}
            >
              {t}
            </button>
          ))}
        </div>

        {loading ? <LoadingSpinner /> : filtered.length === 0
          ? <EmptyState icon="📦" title="Không tìm thấy sản phẩm" message="Thử tìm với từ khóa khác" />
          : <div className="grid grid-3 fade-in">{filtered.map(p => <ProductCard key={p.productID} product={p} />)}</div>
        }
      </div>
    </div>
  );
}
