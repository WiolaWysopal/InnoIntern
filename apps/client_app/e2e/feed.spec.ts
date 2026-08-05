import { expect, test } from '@playwright/test';

test('shows missing token message when user is not authenticated', async ({
  page,
}) => {
  await page.goto('/feed');

  await expect(
    page.getByText('Missing access token. Please log in first.')
  ).toBeVisible();
});

test('renders feed for authenticated user', async ({ page }) => {
  await page.route('**/internal/auth/me', async (route) => {
    await route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify({
        id: 'user-1',
      }),
    });
  });

  await page.route('**/users/user-1', async (route) => {
    await route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify({
        id: 'user-1',
        profiles: [{ id: 'profile-1' }],
      }),
    });
  });

  await page.route('**/posts/feed**', async (route) => {
    await route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify({
        items: [
          {
            id: 'post-1',
            profileId: 'profile-1',
            content: 'E2E test post',
            createdAt: '2026-01-01T10:00:00.000Z',
            updatedAt: '2026-01-01T10:00:00.000Z',
            isArchived: false,
            profile: {
              id: 'profile-1',
              username: 'john',
              displayName: 'John Doe',
              avatarUrl: null,
            },
            assets: [],
            _count: {
              likes: 0,
              comments: 0,
            },
          },
        ],
        total: 1,
        page: 1,
        limit: 10,
      }),
    });
  });

  await page.addInitScript(() => {
    window.localStorage.setItem('auth_token', 'fake-access-token');
    window.localStorage.setItem('refresh_token_id', 'fake-refresh-token');
  });

  await page.goto('/feed');

  await expect(page.getByRole('heading', { name: 'Feed' })).toBeVisible();
  await expect(page.getByText('E2E test post')).toBeVisible();
});
