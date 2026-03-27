'use client';

import { useEffect, useState, useCallback } from 'react';
import { urlService, UrlData } from '@/services/urlService';
import { useAuthStore } from '@/store/authStore';

export function UrlList() {
  const [urls, setUrls] = useState<UrlData[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState<number | null>(null);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const { logout, user } = useAuthStore();

  const fetchUrls = useCallback(async () => {
    try {
      setIsLoading(true);
      setError(null);
      const data = await urlService.getMyLinks(page, 10);
      setUrls(data.links);
      setTotalPages(data.pagination.totalPages);
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to fetch URLs');
    } finally {
      setIsLoading(false);
    }
  }, [page]);

  useEffect(() => {
    fetchUrls();
  }, [fetchUrls]);

  const handleDelete = async (id: number) => {
    try {
      await urlService.deleteUrl(id);
      setUrls(urls.filter((url) => url.id !== id));
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to delete URL');
    }
  };

  const copyToClipboard = async (text: string, id: number) => {
    await navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('ru-RU', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
  };

  return (
    <div className="bg-white shadow sm:rounded-lg">
      <div className="px-4 py-5 sm:px-6 flex justify-between items-center">
        <h3 className="text-lg font-medium leading-6 text-gray-900">
          Ваши ссылки
        </h3>
        <div className="flex items-center space-x-4">
          <span className="text-sm text-gray-600">{user?.email}</span>
          <button
            onClick={logout}
            className="text-sm text-red-600 hover:text-red-800"
          >
            Выйти
          </button>
        </div>
      </div>

      {error && (
        <div className="px-4 py-3 bg-red-50 text-red-600 text-sm">
          {error}
        </div>
      )}

      {isLoading ? (
        <div className="px-4 py-8 text-center text-gray-600">Загрузка...</div>
      ) : urls.length === 0 ? (
        <div className="px-4 py-8 text-center text-gray-600">
          У вас пока нет ссылок. Создайте свою первую короткую ссылку выше!
        </div>
      ) : (
        <>
          <div className="border-t border-gray-200">
            <ul className="divide-y divide-gray-200">
              {urls.map((url) => (
                <li key={url.id} className="px-4 py-4 sm:px-6">
                  <div className="flex items-center justify-between">
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-blue-600 truncate">
                        {url.shortUrl}
                      </p>
                      <p className="mt-1 text-sm text-gray-600 truncate">
                        {url.longUrl}
                      </p>
                      <p className="mt-1 text-xs text-gray-500">
                        Создано: {formatDate(url.createdAt)} • Кликов: {url.clicks}
                      </p>
                    </div>
                    <div className="flex items-center space-x-2 ml-4">
                      <button
                        onClick={() => copyToClipboard(url.shortUrl, url.id)}
                        className={`text-sm px-3 py-1 rounded ${
                          copiedId === url.id
                            ? 'bg-green-100 text-green-700'
                            : 'text-blue-600 hover:text-blue-800'
                        }`}
                      >
                        {copiedId === url.id ? 'Скопировано!' : 'Копировать'}
                      </button>
                      <button
                        onClick={() => handleDelete(url.id)}
                        className="text-sm text-red-600 hover:text-red-800"
                      >
                        Удалить
                      </button>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          </div>

          {totalPages > 1 && (
            <div className="px-4 py-3 border-t border-gray-200 flex justify-between items-center">
              <button
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                disabled={page === 1}
                className="px-3 py-1 text-sm text-blue-600 hover:text-blue-800 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Назад
              </button>
              <span className="text-sm text-gray-600">
                Страница {page} из {totalPages}
              </span>
              <button
                onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                disabled={page === totalPages}
                className="px-3 py-1 text-sm text-blue-600 hover:text-blue-800 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Вперёд
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
}
