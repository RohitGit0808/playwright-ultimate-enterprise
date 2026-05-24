import { APIRequestContext } from '@playwright/test';
import { BaseApiClient } from './base-api.client';
import { API } from '../config/constants';
import type { ApiUser, ApiPost, ApiTodo } from '../types';

export class UsersApiClient extends BaseApiClient {
  constructor(request: APIRequestContext, baseUrl: string) {
    super(request, baseUrl);
  }

  async getAllUsers() {
    return this.get<ApiUser[]>(API.USERS_ENDPOINT);
  }

  async getUserById(id: number) {
    return this.get<ApiUser>(`${API.USERS_ENDPOINT}/${id}`);
  }

  async getUserPosts(userId: number) {
    return this.get<ApiPost[]>(`${API.USERS_ENDPOINT}/${userId}/posts`);
  }

  async getUserTodos(userId: number) {
    return this.get<ApiTodo[]>(`${API.USERS_ENDPOINT}/${userId}/todos`);
  }

  async getUserByUsername(username: string) {
    return this.get<ApiUser[]>(API.USERS_ENDPOINT, { params: { username } });
  }
}
