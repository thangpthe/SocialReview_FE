import type { Metadata } from 'next';
import './globals.css';
import { AuthProvider } from '@/context/AuthContext';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import { Toaster } from 'react-hot-toast';

export const metadata: Metadata = {
  title: 'Trustify — Nền tảng đánh giá sản phẩm hàng đầu',
  description: 'Khám phá hàng ngàn đánh giá sản phẩm từ người dùng thực tế. Chia sẻ trải nghiệm và giúp cộng đồng mua sắm tốt hơn.',
  keywords: 'đánh giá, sản phẩm, review, shopping, Việt Nam',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="vi">
      <head>
        <link
          href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700;800;900&display=swap"
          rel="stylesheet"
        />
      </head>
      <body>
        <AuthProvider>
          <Navbar />
          <main style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
            {children}
          </main>
          <Footer />
          <Toaster
            position="bottom-right"
            toastOptions={{
              style: {
                background: 'var(--color-surface-2)',
                color: 'var(--color-text)',
                border: '1px solid var(--color-border)',
                borderRadius: 'var(--radius-md)',
              },
              success: { iconTheme: { primary: 'var(--color-success)', secondary: 'white' } },
              error: { iconTheme: { primary: 'var(--color-error)', secondary: 'white' } },
            }}
          />
        </AuthProvider>
      </body>
    </html>
  );
}
