'use client';

import { useState } from 'react';
import { UrlForm } from '@/components/UrlForm';
import { UrlList } from '@/components/UrlList';
import { AuthForm } from '@/components/AuthForm';
import { useAuthStore } from '@/store/authStore';

export default function Home() {
  const { isAuthenticated } = useAuthStore();
  const [refreshKey, setRefreshKey] = useState(0);

  const handleUrlCreated = () => {
    setRefreshKey((prev) => prev + 1);
  };

  return (
    <main className="min-h-screen py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-4xl mx-auto">
        <div className="text-center mb-12">
          <h1 className="text-4xl font-bold text-gray-900 mb-4">
            🔗 URL Shortener
          </h1>
          <p className="text-lg text-gray-600">
            Создавайте короткие, запоминающиеся ссылки за секунды
          </p>
        </div>

        {!isAuthenticated ? (
          <AuthForm />
        ) : (
          <>
            <UrlForm onSuccess={handleUrlCreated} />
            <UrlList key={refreshKey} />
          </>
        )}
      </div>
    </main>
  );
}
