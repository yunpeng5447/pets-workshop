import { test, expect } from '@playwright/test';

test.describe('Wordsteps vocabulary app', () => {
  test('shows the daily overview and starts a word lesson', async ({ page }) => {
    await page.goto('/');

    await expect(page).toHaveTitle(/词间 - 让每个单词都读得清/);
    await expect(page.getByRole('heading', { name: /把每一次开口/ })).toBeVisible();
    await expect(page.getByText('今日新学')).toBeVisible();
    await expect(page.getByText('待复习错词')).toBeVisible();

    await page.getByRole('button', { name: /开始今天的学习/ }).click();
    await expect(page.getByRole('heading', { name: 'curious' })).toBeVisible();
    await expect(page.locator('[data-view="study"] [data-us-ipa]')).toHaveText('/ˈkjʊriəs/');
    await expect(page.getByText('重读音节')).toBeVisible();
    await expect(page.getByText('The curious child asked many questions.')).toBeVisible();
    await page.getByRole('button', { name: /我学会了/ }).click();
    await expect(page.getByRole('heading', { name: 'journey' })).toBeVisible();
    await page.locator('[data-view-link="home"]').click();
    await expect(page.locator('[data-today-new]')).toHaveText('1');
  });

  test('offers recall and spelling exercises and records progress', async ({ page }) => {
    await page.goto('/?view=study');

    await page.getByRole('tab', { name: /看词回忆释义/ }).click();
    await page.getByRole('button', { name: '显示释义' }).click();
    await expect(page.locator('[data-meaning-answer]')).toContainText('好奇的；求知欲强的');
    await page.getByRole('button', { name: '我记得' }).click();
    await expect(page.getByText('答对了！这个词已经加入你的学习进度。')).toBeVisible();

    await page.getByRole('tab', { name: /拼写填空/ }).click();
    await page.getByLabel('单词拼写').fill('curious');
    await page.getByRole('button', { name: '检查拼写' }).click();
    await expect(page.getByText('答对了！这个词已经加入你的学习进度。')).toBeVisible();

    await page.getByRole('tab', { name: /听音选词/ }).click();
    await page.getByRole('button', { name: 'curious', exact: true }).click();
    await expect(page.getByText('答对了！这个词已经加入你的学习进度。')).toBeVisible();

    await page.getByRole('link', { name: '学习进度' }).click();
    await expect(page.getByRole('heading', { name: '学习进度' })).toBeVisible();
    await expect(page.locator('[data-mastered-count]')).toHaveText('1');
    await expect(page.locator('[data-attempt-count]')).toHaveText('3');
    await page.reload();
    await expect(page.locator('[data-attempt-count]')).toHaveText('3');
  });

  test('adds missed words to review and clears them after a correct review', async ({ page }) => {
    await page.goto('/?view=study');

    await page.getByRole('tab', { name: /看词回忆释义/ }).click();
    await page.getByRole('button', { name: '显示释义' }).click();
    await page.getByRole('button', { name: '需要复习' }).click();
    await expect(page.getByText('再记一下：curious — 好奇的；求知欲强的')).toBeVisible();

    await page.getByRole('link', { name: '错词复习' }).click();
    await expect(page.locator('[data-review-list] .review-word')).toHaveText('curious');
    await page.getByRole('button', { name: /开始复习/ }).click();
    await expect(page.getByRole('heading', { name: '单词学习' })).toBeVisible();
    await page.getByRole('button', { name: '显示释义' }).click();
    await page.getByRole('button', { name: '我记得' }).click();

    await page.getByRole('link', { name: '错词复习' }).click();
    await expect(page.getByText('暂时没有待复习的错词')).toBeVisible();
  });

  test('reports when the external pronunciation service is unavailable', async ({ page }) => {
    await page.route('https://api.dictionaryapi.dev/**', (route) => route.abort());
    await page.goto('/?view=study');
    await page.getByRole('button', { name: '播放美式发音' }).click();

    await expect(page.locator('[data-audio-status]')).toContainText('标准音频暂不可用');
  });
});
