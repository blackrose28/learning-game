import { test, expect, type APIRequestContext } from '@playwright/test';

/**
 * The app takes the child's reasoning settings from the server record, and
 * adventure-mission.spec.ts enables Adventure missions there. Disable them
 * again for this spec (demo parent: parent123) so no mission offer can
 * replace the game mid-flight, whatever ran before.
 */
async function disableAdventureMissionOnServer(request: APIRequestContext) {
  const login = await request.post('/api/auth/parent/login', {
    data: { email: 'parent@math-archer.local', password: 'parent123' },
  });
  expect(login.ok()).toBe(true);
  const { token } = (await login.json()) as { token: string };
  const update = await request.put('/api/parent/children/player-local', {
    headers: { Authorization: `Bearer ${token}` },
    data: {
      reasoningSettings: { schemaVersion: 1, adventureEnabled: false, enabledFamilies: [] },
      // Slow speed stretches the impact-to-advance window from under a
      // second to ~2.4s, so the fade can be observed on slow machines.
      animationSpeed: 'slow',
    },
  });
  expect(update.ok()).toBe(true);
}

// The flying projectile must fade out the moment it hits the target. The
// flight animation ends with the arrow pinned on the target at full opacity,
// so without an impact fade it lingers there until the next question
// advances (about 0.9s on Normal speed). Only a real browser can catch this:
// jsdom cannot evaluate CSS animations, so the unit tests pin the classes
// the fade is keyed off and this spec checks the computed result.
test('flying projectile fades out on impact instead of lingering on the target', async ({
  page,
  request,
}) => {
  // Slow machines need more than the default 30s for load + mission handling.
  test.setTimeout(60000);
  await disableAdventureMissionOnServer(request);
  // Fresh session so no Adventure reasoning mission is offered on load
  // (the mission cadence is every 5 arrows).
  await page.addInitScript(() => {
    const date = new Date().toLocaleDateString('en-CA', { timeZone: 'Asia/Ho_Chi_Minh' });
    const session = {
      id: `session_${date}_projectile`,
      playerId: 'player-local',
      date,
      arrowsAllowed: 50,
      arrowsUsed: 0,
      hits: 0,
      status: 'in_progress',
      startedAt: new Date().toISOString(),
    };
    localStorage.setItem(`math_archer_session_player-local_${date}`, JSON.stringify(session));
    localStorage.setItem('math_archer_sessions_index_player-local', JSON.stringify([date]));
    // Keep Adventure reasoning missions out of this spec where the profile
    // allows it; the defer loop below covers profiles where the server-side
    // settings re-enable them after hydration.
    localStorage.setItem(
      'math_archer_reasoning_settings_player-local',
      JSON.stringify({ schemaVersion: 1, adventureEnabled: false, enabledFamilies: [] })
    );
  });

  await page.goto('/');
  await page.getByRole('button', { name: 'Play Game' }).click();

  // An Adventure reasoning mission may be offered on load instead of the
  // game (a resumable one left by an earlier run, or the 5-arrow cadence).
  // It cannot be skipped, but starting it and pausing it right away defers
  // the offer and returns to the game. Wait for whichever surface appears
  // first instead of a fixed delay: on a slow machine the mission offer can
  // render after a fixed wait has already elapsed.
  const missionHeading = page.getByRole('heading', { name: /Nhiệm vụ suy luận/ });
  const targetCard = page.getByTestId('target-card');

  // Defer a mission offer/in-progress mission and wait for the game. Auth
  // hydration can reset the page's deferral and re-offer a resumable mission
  // mid-test, so this runs inside the attempt loop below, not just once.
  async function deferMissionAndReachGame() {
    await expect
      .poll(
        async () =>
          (await missionHeading.isVisible().catch(() => false)) ||
          (await targetCard.isVisible().catch(() => false)),
        { timeout: 15000 }
      )
      .toBe(true);
    if (await missionHeading.isVisible().catch(() => false)) {
      // Either the offer (start it first) or a mission already in progress
      // (pause it directly); both paths land back on the game.
      const startButton = page.getByRole('button', { name: 'Bắt đầu nhiệm vụ' });
      if (await startButton.isVisible().catch(() => false)) {
        await startButton.click();
      }
      await page.getByRole('button', { name: /Tạm dừng, làm tiếp sau/ }).click();
    }
    await expect(targetCard).toBeVisible();
  }

  // Capture the impact state by polling in the page, not by a fixed
  // wall-clock wait: on a slow machine a fixed wait can land after the
  // next question has already advanced and unmounted the arrow. The fade
  // (0.1s) finishes well before the advance on every speed, so the moment
  // the flying arrow's computed opacity hits 0 is the moment to check.
  // The poll also reports a mission re-offer, so the attempt can defer it
  // and answer a fresh question instead of waiting on a replaced game.
  type ImpactState = {
    flyingPresent: boolean;
    flyingOpacity: string;
    flyingAnimation: string;
    embeddedPresent: boolean;
    hitState: string | null;
  };
  let state: ImpactState | null = null;
  for (let attempt = 0; attempt < 3 && !state; attempt++) {
    await deferMissionAndReachGame();

    // Read the problem off the target and answer it.
    const targetText = (await page.getByTestId('question-expression').innerText()) ?? '';
    const match = targetText.match(/(\d+)\s*([+\-×÷])\s*(\d+)/);
    expect(match).not.toBeNull();
    const [, left, operator, right] = match as unknown as [string, string, string, string];
    const answer =
      operator === '+'
        ? Number(left) + Number(right)
        : operator === '-'
          ? Number(left) - Number(right)
          : operator === '×'
            ? Number(left) * Number(right)
            : Number(left) / Number(right);
    // Record the impact state in-page from before the click: a 16ms recorder
    // keeps the first faded-arrow snapshot it sees, so a janky main thread
    // cannot skip the window between two test-side polls.
    await page.evaluate(() => {
      const w = window as unknown as { __impact?: unknown; __impactTimer?: number };
      w.__impact = null;
      window.clearInterval(w.__impactTimer);
      w.__impactTimer = window.setInterval(() => {
        const headings = [...document.querySelectorAll('h1')];
        if (headings.some((h) => /Nhiệm vụ suy luận/.test(h.textContent ?? ''))) {
          w.__impact = { mission: true };
          window.clearInterval(w.__impactTimer);
          return;
        }
        const flying = document.querySelector('[data-testid="flying-arrow"]');
        if (!flying) return;
        const style = getComputedStyle(flying);
        // Opacity alone is not the impact signal: the flight animation's 0%
        // keyframe is also opacity 0, and this recorder starts before the
        // click, so it would capture the flight's first frame. Only the
        // impact fade counts.
        if (style.opacity !== '0' || style.animationName !== 'arrow-impact-fade') return;
        w.__impact = {
          flyingPresent: true,
          flyingOpacity: style.opacity,
          flyingAnimation: style.animationName,
          embeddedPresent: document.querySelector('[data-testid="embedded-arrow"]') !== null,
          hitState: document
            .querySelector('[data-testid="target-card"]')
            ?.getAttribute('data-hit-state'),
        };
        window.clearInterval(w.__impactTimer);
      }, 16);
    });
    await page.locator(`[data-testid^="choice-"][data-value="${answer}"]`).first().click();

    const outcome = await page
      .waitForFunction(
        () => (window as unknown as { __impact?: unknown }).__impact ?? null,
        undefined,
        { timeout: 10000, polling: 100 }
      )
      .then((handle) => handle.jsonValue())
      .catch(() => null);
    if (outcome && !('mission' in outcome)) {
      state = outcome as ImpactState;
    }
  }
  expect(state, 'impact fade state captured').not.toBeNull();
  state = state as ImpactState;

  // The flying projectile is gone; the stuck-in-target visual belongs to the
  // target itself and must still be showing.
  expect(state.flyingPresent).toBe(true);
  expect(state.flyingOpacity).toBe('0');
  expect(state.flyingAnimation).toBe('arrow-impact-fade');
  expect(state.embeddedPresent).toBe(true);
  expect(state.hitState).toBe('hit');
});
