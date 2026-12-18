import { ADSGRAM_BLOCK_ID, MONETAG_ZONE_ID } from '../config/adsConfig';
import { safeLocalStorage } from '../utils/safeStorage';

export const UNLOCK_TTL_MS = 60 * 60 * 1000; // 1 hour (60 minutes)

interface AdsgramShowResult {
  done: boolean;
  description?: string;
  state?: 'load' | 'render' | 'playing' | 'destroy';
  error?: boolean;
}

interface AdsgramController {
  show: () => Promise<AdsgramShowResult>;
}

interface StoredUnlockRecord {
  unlockedAt: number;
  expiresAt: number;
}

declare global {
  interface Window {
    Adsgram?: {
      init: (config: { blockId: string }) => AdsgramController;
    };
    [key: string]: unknown;
  }
}

const adsgramControllers = new Map<string, AdsgramController>();
let monetagLoadPromise: Promise<boolean> | null = null;
let inAppInterstitialTriggered = false;

export function isDeviceOnline(): boolean {
  if (typeof navigator === 'undefined') return true;
  return navigator.onLine !== false;
}

/**
 * Wait for or dynamically inject Monetag SDK script when MONETAG_ZONE_ID is configured.
 */
export function ensureMonetagLoaded(): Promise<boolean> {
  const zoneId = MONETAG_ZONE_ID.trim();
  if (!zoneId || typeof document === 'undefined') {
    return Promise.resolve(false);
  }

  const fnName = `show_${zoneId}`;
  if (typeof window[fnName] === 'function') {
    return Promise.resolve(true);
  }

  if (monetagLoadPromise) {
    return monetagLoadPromise;
  }

  monetagLoadPromise = new Promise<boolean>((resolve) => {
    try {
      const existing = document.querySelector<HTMLScriptElement>(
        `script[data-zone="${zoneId}"]`
      );

      let settled = false;
      const finish = (ok: boolean) => {
        if (settled) return;
        settled = true;
        resolve(ok);
      };

      const timeoutId = window.setTimeout(() => {
        finish(typeof window[fnName] === 'function');
      }, 5000);

      const targetScript = existing || document.createElement('script');
      if (!existing) {
        targetScript.src = 'https://libtl.com/sdk.js';
        targetScript.async = true;
        targetScript.setAttribute('data-zone', zoneId);
        targetScript.setAttribute('data-sdk', fnName);
      }

      targetScript.addEventListener(
        'load',
        () => {
          window.clearTimeout(timeoutId);
          finish(typeof window[fnName] === 'function');
        },
        { once: true }
      );
      targetScript.addEventListener(
        'error',
        () => {
          window.clearTimeout(timeoutId);
          finish(false);
        },
        { once: true }
      );

      if (!existing) {
        document.head.appendChild(targetScript);
      }
    } catch {
      resolve(false);
    }
  });

  return monetagLoadPromise;
}

/**
 * Safely trigger Monetag In-App Interstitial once after startup with gentle frequency capping.
 */
export async function triggerMonetagInAppInterstitialOnce(): Promise<void> {
  if (inAppInterstitialTriggered || !isDeviceOnline() || typeof window === 'undefined') {
    return;
  }
  inAppInterstitialTriggered = true;

  const zoneId = MONETAG_ZONE_ID.trim();
  if (!zoneId) return;

  try {
    await ensureMonetagLoaded();
    const showFn = window[`show_${zoneId}`];
    if (typeof showFn === 'function') {
      await (showFn as (options: unknown) => Promise<unknown>)({
        type: 'inApp',
        inAppSettings: {
          frequency: 1,
          capping: 0.25,
          interval: 180,
          timeout: 20,
          everyPage: false,
        },
      });
    }
  } catch {
    // Fail silently if ad network is blocked or unavailable
  }
}

function getAdsgramController(): AdsgramController | null {
  const blockId = ADSGRAM_BLOCK_ID.trim();
  if (!blockId || typeof window === 'undefined' || !window.Adsgram?.init) {
    return null;
  }

  const cached = adsgramControllers.get(blockId);
  if (cached) return cached;

  try {
    const controller = window.Adsgram.init({ blockId });
    adsgramControllers.set(blockId, controller);
    return controller;
  } catch {
    return null;
  }
}

export function getChapterUnlockKey(bookId: string, chapterNumber: number): string {
  return `unlocked_${bookId}_${chapterNumber}`;
}

/**
 * For chapters 2+, returns the even gate chapter that unlocks (N, N+1).
 * Chapter 1 is always free (returns 1).
 */
export function getGateChapterNumber(chapterNumber: number): number {
  if (chapterNumber <= 1) return 1;
  return chapterNumber % 2 === 0 ? chapterNumber : chapterNumber - 1;
}

function readValidUnlockExpiry(bookId: string, chapterNumber: number): number | null {
  const key = getChapterUnlockKey(bookId, chapterNumber);
  const raw = safeLocalStorage.getItem(key);
  if (!raw) return null;

  try {
    const parsed = JSON.parse(raw) as Partial<StoredUnlockRecord>;
    if (
      parsed &&
      typeof parsed.expiresAt === 'number' &&
      Number.isFinite(parsed.expiresAt)
    ) {
      if (Date.now() > parsed.expiresAt) {
        safeLocalStorage.removeItem(key);
        return null;
      }
      return parsed.expiresAt;
    }
  } catch {
    // Legacy or malformed entry — clear it so timed unlock is enforced
  }

  safeLocalStorage.removeItem(key);
  return null;
}

export function getChapterUnlockExpiry(bookId: string, chapterNumber: number): number | null {
  if (chapterNumber <= 1) return null;
  const gateChapter = getGateChapterNumber(chapterNumber);
  const gateExpiry = readValidUnlockExpiry(bookId, gateChapter);
  if (gateExpiry === null) return null;

  if (chapterNumber === gateChapter) {
    return gateExpiry;
  }

  const oddExpiry = readValidUnlockExpiry(bookId, chapterNumber);
  if (oddExpiry === null) return null;
  return Math.min(gateExpiry, oddExpiry);
}

/**
 * Chapter 1 is ALWAYS free.
 * Even chapters (2, 4, 6...) require an active non-expired unlock.
 * Odd chapters (3, 5, 7...) require both their own record and their preceding even chapter (2, 4, 6...) to be unlocked and unexpired.
 */
export function isChapterUnlocked(bookId: string, chapterNumber: number): boolean {
  if (chapterNumber <= 1) return true;
  return getChapterUnlockExpiry(bookId, chapterNumber) !== null;
}

/**
 * Unlock the even gate chapter N and the following odd chapter N+1 for 1 hour (60 minutes).
 */
export function markChapterUnlocked(bookId: string, chapterNumber: number): number {
  const gateChapter = getGateChapterNumber(chapterNumber);
  if (gateChapter <= 1) return Date.now() + UNLOCK_TTL_MS;

  const now = Date.now();
  const expiresAt = now + UNLOCK_TTL_MS;
  const payload = JSON.stringify({ unlockedAt: now, expiresAt } satisfies StoredUnlockRecord);

  safeLocalStorage.setItem(getChapterUnlockKey(bookId, gateChapter), payload);
  safeLocalStorage.setItem(getChapterUnlockKey(bookId, gateChapter + 1), payload);

  return expiresAt;
}

/**
 * Clean up any expired unlock keys on startup.
 */
export function purgeExpiredChapterUnlocks(): void {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return;
    const keysToCheck: string[] = [];
    for (let i = 0; i < window.localStorage.length; i++) {
      const key = window.localStorage.key(i);
      if (key && key.startsWith('unlocked_')) {
        keysToCheck.push(key);
      }
    }
    const now = Date.now();
    for (const key of keysToCheck) {
      const raw = safeLocalStorage.getItem(key);
      if (!raw) continue;
      try {
        const parsed = JSON.parse(raw) as Partial<StoredUnlockRecord>;
        if (
          !parsed ||
          typeof parsed.expiresAt !== 'number' ||
          !Number.isFinite(parsed.expiresAt) ||
          now > parsed.expiresAt
        ) {
          safeLocalStorage.removeItem(key);
        }
      } catch {
        safeLocalStorage.removeItem(key);
      }
    }
  } catch {
    // ignore restricted WebView storage errors
  }
}

export interface RewardedAdOutcome {
  unlocked: boolean;
  provider: 'adsgram' | 'monetag' | 'promo_fallback' | 'offline';
}

/**
 * Require online connectivity first.
 * Attempt AdsGram rewarded ad -> fallback to Monetag -> graceful 3-second promo notice (only when online).
 */
export async function showRewardedChapterAd(
  onPromoFallbackStart?: () => void
): Promise<RewardedAdOutcome> {
  if (!isDeviceOnline()) {
    return { unlocked: false, provider: 'offline' };
  }

  // 1. Try AdsGram
  const adsgram = getAdsgramController();
  if (adsgram) {
    try {
      const result = await adsgram.show();
      if (result && result.done !== false) {
        return { unlocked: true, provider: 'adsgram' };
      }
    } catch {
      // Fall through to Monetag
    }
  }

  if (!isDeviceOnline()) {
    return { unlocked: false, provider: 'offline' };
  }

  // 2. Try Monetag
  const zoneId = MONETAG_ZONE_ID.trim();
  if (zoneId) {
    try {
      const loaded = await ensureMonetagLoaded();
      const showFn = loaded ? window[`show_${zoneId}`] : undefined;
      if (typeof showFn === 'function') {
        await (showFn as () => Promise<unknown>)();
        return { unlocked: true, provider: 'monetag' };
      }
    } catch {
      // Fall through to promo notice
    }
  }

  if (!isDeviceOnline()) {
    return { unlocked: false, provider: 'offline' };
  }

  // 3. Graceful 3-second promo notice ONLY when online
  onPromoFallbackStart?.();
  await new Promise<void>((resolve) => {
    window.setTimeout(resolve, 3000);
  });

  if (!isDeviceOnline()) {
    return { unlocked: false, provider: 'offline' };
  }

  return { unlocked: true, provider: 'promo_fallback' };
}
