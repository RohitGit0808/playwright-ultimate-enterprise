import { APIRequestContext } from '@playwright/test';
import { BaseApiClient } from './base-api.client';
import { API } from '../config/constants';
import type { ApiPost, ApiComment } from '../types';

export class PostsApiClient extends BaseApiClient {
  constructor(request: APIRequestContext, baseUrl: string) {
    super(request, baseUrl);
  }

  async getAllPosts() {
    return this.get<ApiPost[]>(API.POSTS_ENDPOINT);
  }

  async getPostById(id: number) {
    return this.get<ApiPost>(`${API.POSTS_ENDPOINT}/${id}`);
  }

  async getPostsByUser(userId: number) {
    return this.get<ApiPost[]>(API.POSTS_ENDPOINT, { params: { userId } });
  }

  async createPost(payload: Omit<ApiPost, 'id'>) {
    return this.post<ApiPost>(API.POSTS_ENDPOINT, payload);
  }

  async updatePost(id: number, payload: Partial<ApiPost>) {
    return this.put<ApiPost>(`${API.POSTS_ENDPOINT}/${id}`, payload);
  }

  async patchPost(id: number, payload: Partial<ApiPost>) {
    return this.patch<ApiPost>(`${API.POSTS_ENDPOINT}/${id}`, payload);
  }

  async deletePost(id: number) {
    return this.delete(`${API.POSTS_ENDPOINT}/${id}`);
  }

  async getPostComments(postId: number) {
    return this.get<ApiComment[]>(`${API.POSTS_ENDPOINT}/${postId}/comments`);
  }
}
