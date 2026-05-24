import { test, expect } from '../../src/fixtures';
import { HTTP_STATUS, API } from '../../src/config/constants';
import { assertApiStatus, assertApiResponseShape, assertResponseTime } from '../../src/utils/assertions';
import type { ApiPost } from '../../src/types';
import { faker } from '@faker-js/faker';

test.describe('Posts API — CRUD Operations @api', () => {

  test('GET /posts — should return all 100 posts', async ({ postsApiClient }) => {
    const start = Date.now();
    const { data, status } = await postsApiClient.getAllPosts();
    const duration = Date.now() - start;

    assertApiStatus(status);
    expect(data).toHaveLength(100);
    assertResponseTime(duration, 3000, 'GET /posts');

    const firstPost = data[0];
    assertApiResponseShape<ApiPost>(firstPost, ['userId', 'id', 'title', 'body']);
  });

  test('GET /posts/:id — should return a specific post', async ({ postsApiClient }) => {
    const { data, status } = await postsApiClient.getPostById(1);

    assertApiStatus(status);
    expect(data.id).toBe(1);
    expect(data.userId).toBeGreaterThan(0);
    expect(data.title).toBeTruthy();
    expect(data.body).toBeTruthy();
  });

  test('GET /posts?userId=1 — should filter posts by user', async ({ postsApiClient }) => {
    const { data, status } = await postsApiClient.getPostsByUser(1);

    assertApiStatus(status);
    expect(data.length).toBeGreaterThan(0);
    data.forEach((post) => expect(post.userId).toBe(1));
  });

  test('POST /posts — should create a new post', async ({ postsApiClient }) => {
    const newPost = {
      userId: 1,
      title: faker.lorem.sentence(),
      body: faker.lorem.paragraph(),
    };

    const { data, status } = await postsApiClient.createPost(newPost);

    assertApiStatus(status, HTTP_STATUS.CREATED);
    expect(data.id).toBeDefined();
    expect(data.title).toBe(newPost.title);
    expect(data.body).toBe(newPost.body);
    expect(data.userId).toBe(newPost.userId);
  });

  test('PUT /posts/:id — should fully replace a post', async ({ postsApiClient }) => {
    const updated: ApiPost = {
      id: 1,
      userId: 1,
      title: faker.lorem.sentence(),
      body: faker.lorem.paragraph(),
    };

    const { data, status } = await postsApiClient.updatePost(1, updated);

    assertApiStatus(status);
    expect(data.id).toBe(1);
    expect(data.title).toBe(updated.title);
  });

  test('PATCH /posts/:id — should partially update a post title', async ({ postsApiClient }) => {
    const newTitle = faker.lorem.sentence();
    const { data, status } = await postsApiClient.patchPost(1, { title: newTitle });

    assertApiStatus(status);
    expect(data.title).toBe(newTitle);
  });

  test('DELETE /posts/:id — should delete a post', async ({ postsApiClient }) => {
    const { status } = await postsApiClient.deletePost(1);
    expect(status).toBeLessThan(300);
  });

  test('GET /posts/:id/comments — should return comments for a post', async ({ postsApiClient }) => {
    const { data, status } = await postsApiClient.getPostComments(1);

    assertApiStatus(status);
    expect(data.length).toBeGreaterThan(0);
    data.forEach((comment) => {
      expect(comment.postId).toBe(1);
      expect(comment.email).toMatch(/@/);
    });
  });

  test('GET /posts/:id — should return 404 for non-existent post', async ({ postsApiClient }) => {
    const { status } = await postsApiClient.getPostById(99999);
    assertApiStatus(status, HTTP_STATUS.NOT_FOUND);
  });

  test('should validate all 100 posts have required fields @regression', async ({ postsApiClient }) => {
    const { data } = await postsApiClient.getAllPosts();
    data.forEach((post, index) => {
      expect(post.id, `Post #${index} missing id`).toBeDefined();
      expect(post.userId, `Post #${index} missing userId`).toBeDefined();
      expect(post.title, `Post #${index} empty title`).toBeTruthy();
      expect(post.body, `Post #${index} empty body`).toBeTruthy();
    });
  });
});
