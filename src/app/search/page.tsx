'use client';

import { Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import { useState, useEffect } from 'react';
import { productApi } from '@/lib/api';
import { ProductCard, LoadingSpinner, EmptyState } from '@/components/Components';

function SearchContent() {
  const searchParams = useSearchParams();
  const q = searchParams.get('q') || '';
  const [results, setResults] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!q) return;
    setLoading(true);
    productApi.search(q).then(res => setResults(res.data || [])).finally(() => setLoading(false));
  }, [q]);

  return (
    <div className="page">
      <div className="container">
        <div className="page-header">
          <h1 className="page-title">🔍 Tìm kiếm</h1>
          {q && <p className="page-subtitle">Kết quả cho: &quot;<strong style={{ color: 'var(--color-primary)' }}>{q}</strong>&quot; — {results.length} sản phẩm</p>}
        </div>

        {loading ? <LoadingSpinner /> : !q ? (
          <EmptyState icon="🔍" title="Nhập từ khóa để tìm kiếm" message="Tìm sản phẩm, thương hiệu, loại sản phẩm..." />
        ) : results.length === 0 ? (
          <EmptyState icon="😕" title="Không tìm thấy kết quả" message={`Không có sản phẩm nào khớp với "${q}"`} />
        ) : (
          <div className="grid grid-3 fade-in">
            {results.map(p => <ProductCard key={p.productID} product={p} />)}
          </div>
        )}
      </div>
    </div>
  );
}

export default function SearchPage() {
  return (
    <Suspense fallback={<div className="page"><LoadingSpinner /></div>}>
      <SearchContent />
    </Suspense>
  );
}
