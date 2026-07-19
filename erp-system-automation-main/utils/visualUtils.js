/**
 * Visual test-execution utilities.
 *
 * Injects a floating "Running Test" toast banner into the live browser DOM so
 * a human watching a headed run can see which test case is about to execute.
 * The banner is purely cosmetic: it never intercepts pointer events and is
 * fully removed from the DOM before the test's real actions begin.
 *
 * Wired in once via the modulePageFixture in utils/fixtures.js — individual
 * specs never need to call this directly.
 */

/* global window, document, requestAnimationFrame -- used only inside page.evaluate()/addInitScript() callbacks, which run in the browser */

const BANNER_ID = '__pw_test_name_banner__';
const CURSOR_ID = '__pw_visual_cursor__';

/** How long the banner stays fully visible (ms). Human-readable sweet spot. */
const BANNER_HOLD_MS = 2500;

/** Fade in/out transition duration (ms). Must match the style transition below. */
const BANNER_FADE_MS = 350;

/**
 * Visual effects (banner, cursor, human typing) are for humans watching a
 * headed local run — skipped entirely on CI and headless runs so they never
 * slow down runs where nobody is watching.
 * (Same headless logic as playwright.config.js.)
 */
export const isVisualMode = !process.env.CI && process.env.HEADLESS !== 'true';

/** Per-character delay for human-style typing (ms). */
export const HUMAN_TYPE_DELAY_MS = 90;

/** Interpolation steps for smooth mouse glides — more steps = smoother path. */
const CURSOR_MOVE_STEPS = 14;

/**
 * Injects the toast banner announcing the current test, holds it on screen
 * for ~2.5s, then smoothly fades it out and removes it from the DOM.
 *
 * Safe to call on any page state — if the page navigates mid-animation or the
 * document is not available, the helper degrades silently instead of failing
 * the test.
 *
 * @param {import('@playwright/test').Page} page
 * @param {string} title
 */
export async function showTestNameBanner(page, title) {
  if (!isVisualMode) return;

  try {
    await page.evaluate(
      ({ id, text, fadeMs }) => {
        // Defensive: clear any stale banner from a previous test that was
        // interrupted mid-animation.
        document.getElementById(id)?.remove();

        const banner = document.createElement('div');
        banner.id = id;
        banner.textContent = text;

        Object.assign(banner.style, {
          position: 'fixed',
          top: '24px',
          left: '50%',
          transform: 'translateX(-50%) translateY(-12px)',
          zIndex: '2147483647', // max int32 — above every app overlay/modal
          background: '#1E293B', // dark slate
          color: '#38BDF8', // sky blue
          padding: '14px 28px',
          borderRadius: '12px',
          fontFamily: "ui-sans-serif, system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif",
          fontSize: '16px',
          fontWeight: '600',
          letterSpacing: '0.02em',
          boxShadow: '0 10px 30px rgba(15, 23, 42, 0.45), 0 0 0 1px rgba(56, 189, 248, 0.25)',
          opacity: '0',
          transition: `opacity ${fadeMs}ms ease, transform ${fadeMs}ms ease`,
          pointerEvents: 'none', // never block clicks under the toast
          maxWidth: '90vw',
          whiteSpace: 'nowrap',
          overflow: 'hidden',
          textOverflow: 'ellipsis',
        });

        document.body.appendChild(banner);

        // Next frame → CSS transition kicks in (fade + slide down).
        requestAnimationFrame(() => {
          banner.style.opacity = '1';
          banner.style.transform = 'translateX(-50%) translateY(0)';
        });
      },
      { id: BANNER_ID, text: `🚀 Running Test: ${title}`, fadeMs: BANNER_FADE_MS }
    );

    // Hold fully visible so a human can actually read it.
    await page.waitForTimeout(BANNER_FADE_MS + BANNER_HOLD_MS);
  } catch {
    // Page navigated / closed mid-injection — cosmetic only, never fail the test.
  }

  await removeTestNameBanner(page);
}

/**
 * Smoothly fades the banner out, then removes it from the DOM entirely so it
 * can never interfere with screenshots, visual diffs, or locator queries.
 *
 * @param {import('@playwright/test').Page} page
 */
export async function removeTestNameBanner(page) {
  if (!isVisualMode) return;

  try {
    const existed = await page.evaluate(
      ({ id }) => {
        const banner = document.getElementById(id);
        if (!banner) return false;
        banner.style.opacity = '0';
        banner.style.transform = 'translateX(-50%) translateY(-12px)';
        return true;
      },
      { id: BANNER_ID }
    );

    if (!existed) return;

    // Let the fade-out transition finish before yanking the node.
    await page.waitForTimeout(BANNER_FADE_MS);
    await page.evaluate(({ id }) => document.getElementById(id)?.remove(), { id: BANNER_ID });
  } catch {
    // Page already navigated away — the banner died with the old document.
  }
}

/**
 * Installs a visible fake cursor that follows every real mouse movement and
 * pulses a ripple on each click, so a human watching the run can see exactly
 * where "the hand" is. Installed via addInitScript, so it survives every
 * navigation. Purely cosmetic: pointer-events none, cleans itself up with the
 * document.
 *
 * Wired in once as an auto-fixture in utils/test-base.js — specs never call
 * this directly.
 *
 * @param {import('@playwright/test').Page} page
 */
export async function installVisualCursor(page) {
  if (!isVisualMode) return;

  await page.addInitScript(
    ({ id }) => {
      if (window.__pwVisualCursorInstalled) return;
      window.__pwVisualCursorInstalled = true;

      const ensureCursor = () => {
        if (!document.body) return null;
        let cursor = document.getElementById(id);
        if (cursor) return cursor;

        cursor = document.createElement('div');
        cursor.id = id;
        Object.assign(cursor.style, {
          position: 'fixed',
          top: '0px',
          left: '0px',
          width: '18px',
          height: '18px',
          borderRadius: '50%',
          background: 'rgba(56, 189, 248, 0.35)', // sky blue core
          border: '2px solid #38BDF8',
          boxShadow: '0 0 12px rgba(56, 189, 248, 0.9)',
          transform: 'translate(-50%, -50%)',
          transition: 'left 40ms linear, top 40ms linear',
          zIndex: '2147483646', // just under the test-name banner
          pointerEvents: 'none',
        });
        document.body.appendChild(cursor);
        return cursor;
      };

      // Follow every (trusted) mousemove Playwright generates.
      document.addEventListener(
        'mousemove',
        (e) => {
          const cursor = ensureCursor();
          if (!cursor) return;
          cursor.style.left = `${e.clientX}px`;
          cursor.style.top = `${e.clientY}px`;
        },
        { capture: true, passive: true }
      );

      // Click ripple — a ring that expands and fades where the click landed.
      document.addEventListener(
        'mousedown',
        (e) => {
          if (!document.body) return;
          const ripple = document.createElement('div');
          Object.assign(ripple.style, {
            position: 'fixed',
            left: `${e.clientX}px`,
            top: `${e.clientY}px`,
            width: '18px',
            height: '18px',
            borderRadius: '50%',
            border: '3px solid #38BDF8',
            transform: 'translate(-50%, -50%) scale(1)',
            transition: 'transform 450ms ease-out, opacity 450ms ease-out',
            opacity: '0.9',
            zIndex: '2147483646',
            pointerEvents: 'none',
          });
          document.body.appendChild(ripple);
          requestAnimationFrame(() => {
            ripple.style.transform = 'translate(-50%, -50%) scale(3)';
            ripple.style.opacity = '0';
          });
          setTimeout(() => ripple.remove(), 500);
        },
        { capture: true, passive: true }
      );
    },
    { id: CURSOR_ID }
  );
}

/**
 * Glide the mouse to the center of a locator in a smooth, human-looking path
 * (Playwright interpolates the mousemove events between the current mouse
 * position and the target). No-op in headless/CI mode, and never fails the
 * test — the click that follows still does its own actionability checks.
 *
 * @param {import('@playwright/test').Page} page
 * @param {import('@playwright/test').Locator} locator
 */
export async function humanMoveTo(page, locator) {
  if (!isVisualMode) return;

  try {
    await locator.scrollIntoViewIfNeeded();
    const box = await locator.boundingBox();
    if (!box) return;
    await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2, {
      steps: CURSOR_MOVE_STEPS,
    });
  } catch {
    // Cosmetic glide only — element may have detached/moved; the real click
    // that follows will handle (or report) that properly.
  }
}
