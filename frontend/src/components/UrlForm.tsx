'use client';

import { useState } from 'react';
import { urlService, CreateUrlData } from '@/services/urlService';

interface UrlFormProps {
  onSuccess: () => void;
}

export function UrlForm({ onSuccess }: UrlFormProps) {
  const [formData, setFormData] = useState({
    longUrl: '',
    customAlias: '',
  });
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [createdUrl, setCreatedUrl] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError(null);
    setCreatedUrl(null);

    try {
      const data: CreateUrlData = {
        longUrl: formData.longUrl,
      };
      
      if (formData.customAlias) {
        data.customAlias = formData.customAlias;
      }

      const result = await urlService.createUrl(data);
      setCreatedUrl(result.shortUrl);
      setFormData({ longUrl: '', customAlias: '' });
      onSuccess();
    } catch (err: any) {
      setError(err.response?.data?.message || 'Не удалось создать короткую ссылку');
    } finally {
      setIsLoading(false);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const copyToClipboard = async (text: string) => {
    await navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="bg-white py-8 px-4 shadow sm:rounded-lg sm:px-10 mb-8">
      <form onSubmit={handleSubmit} className="space-y-6">
        <div>
          <label htmlFor="longUrl" className="block text-sm font-medium text-gray-700">
            Длинный URL
          </label>
          <input
            type="url"
            name="longUrl"
            id="longUrl"
            required
            value={formData.longUrl}
            onChange={handleChange}
            placeholder="https://example.com/very/long/url"
            className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm p-2 border text-gray-900 bg-white"
          />
        </div>

        <div>
          <label htmlFor="customAlias" className="block text-sm font-medium text-gray-700">
            Кастомный алиас (необязательно)
          </label>
          <input
            type="text"
            name="customAlias"
            id="customAlias"
            value={formData.customAlias}
            onChange={handleChange}
            placeholder="my-custom-code"
            pattern="^[a-zA-Z0-9_-]+$"
            title="Только буквы, цифры, дефис и подчёркивание"
            className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm p-2 border text-gray-900 bg-white"
          />
        </div>

        {error && (
          <div className="text-red-600 text-sm bg-red-50 p-3 rounded">{error}</div>
        )}

        {createdUrl && (
          <div className="flex items-center space-x-2 bg-green-50 p-3 rounded">
            <div className="text-green-600 text-sm flex-1 font-medium">
              {createdUrl}
            </div>
            <button
              type="button"
              onClick={() => copyToClipboard(createdUrl)}
              className={`px-3 py-1 rounded text-sm ${
                copied
                  ? 'bg-green-600 text-white'
                  : 'text-blue-600 hover:text-blue-800 border border-blue-600'
              }`}
            >
              {copied ? 'Скопировано!' : 'Копировать'}
            </button>
          </div>
        )}

        <button
          type="submit"
          disabled={isLoading}
          className="w-full flex justify-center py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50"
        >
          {isLoading ? 'Создание...' : 'Создать короткую ссылку'}
        </button>
      </form>
    </div>
  );
}
