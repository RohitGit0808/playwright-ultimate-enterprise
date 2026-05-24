import { test, expect } from '../../src/fixtures';
import { assertApiStatus, assertApiResponseShape } from '../../src/utils/assertions';
import type { ApiUser } from '../../src/types';

test.describe('Users API — Contract & Data Validation @api', () => {

  test('GET /users — should return all 10 users', async ({ usersApiClient }) => {
    const { data, status } = await usersApiClient.getAllUsers();

    assertApiStatus(status);
    expect(data).toHaveLength(10);
  });

  test('GET /users/:id — should return user with complete profile', async ({ usersApiClient }) => {
    const { data, status } = await usersApiClient.getUserById(1);

    assertApiStatus(status);
    assertApiResponseShape<ApiUser>(data, ['id', 'name', 'username', 'email', 'address', 'phone', 'company']);
    expect(data.id).toBe(1);
    expect(data.email).toMatch(/@/);
  });

  test('GET /users/:id — email format should be valid for all users', async ({ usersApiClient }) => {
    const { data } = await usersApiClient.getAllUsers();
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    data.forEach((user) => {
      expect(user.email, `Invalid email for user ${user.id}: ${user.email}`).toMatch(emailRegex);
    });
  });

  test('GET /users/:id/posts — should return posts for a user', async ({ usersApiClient }) => {
    const { data, status } = await usersApiClient.getUserPosts(1);
    assertApiStatus(status);
    expect(data.length).toBeGreaterThan(0);
    data.forEach((post) => expect(post.userId).toBe(1));
  });

  test('GET /users/:id/todos — should return todos with completion status', async ({ usersApiClient }) => {
    const { data, status } = await usersApiClient.getUserTodos(1);
    assertApiStatus(status);
    expect(data.length).toBeGreaterThan(0);
    data.forEach((todo) => {
      expect(typeof todo.completed).toBe('boolean');
    });
    const completedCount = data.filter((t) => t.completed).length;
    expect(completedCount).toBeGreaterThanOrEqual(0);
  });

  test('all users should have unique ids and usernames @regression', async ({ usersApiClient }) => {
    const { data } = await usersApiClient.getAllUsers();
    const ids = data.map((u) => u.id);
    const usernames = data.map((u) => u.username);
    expect(new Set(ids).size).toBe(ids.length);
    expect(new Set(usernames).size).toBe(usernames.length);
  });

  test('all users should have address with city and zipcode @regression', async ({ usersApiClient }) => {
    const { data } = await usersApiClient.getAllUsers();
    data.forEach((user) => {
      expect(user.address.city).toBeTruthy();
      expect(user.address.zipcode).toBeTruthy();
    });
  });

  test('GET /users?username= — should filter by username', async ({ usersApiClient }) => {
    const { data, status } = await usersApiClient.getUserByUsername('Bret');
    assertApiStatus(status);
    expect(data.length).toBe(1);
    expect(data[0].username).toBe('Bret');
  });
});
