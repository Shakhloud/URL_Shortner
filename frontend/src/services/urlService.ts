import api from './api';

export interface UrlData {
  id: number;
  shortCode: string;
  customAlias: string | null;
  longUrl: string;
  shortUrl: string;
  clicks: number;
  createdAt: string;
  updatedAt: string;
  isActive: boolean;
  expiresAt: string | null;
}

export interface CreateUrlData {
  longUrl: string;
  customAlias?: string;
}

export interface PaginatedLinks {
  links: UrlData[];
  pagination: {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
    hasNextPage: boolean;
    hasPrevPage: boolean;
  };
}

export const urlService = {
  async createUrl(data: CreateUrlData): Promise<UrlData> {
    const response = await api.post<UrlData>('/api/links', data);
    return response.data;
  },

  async getMyLinks(page: number = 1, limit: number = 10): Promise<PaginatedLinks> {
    const response = await api.get<PaginatedLinks>('/api/links/me', {
      params: { page, limit },
    });
    return response.data;
  },

  async getUrl(id: number): Promise<UrlData> {
    const response = await api.get<UrlData>(`/api/links/${id}`);
    return response.data;
  },

  async deleteUrl(id: number): Promise<void> {
    await api.delete(`/api/links/${id}`);
  },
};
