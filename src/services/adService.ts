import { ADSGRAM_BLOCK_ID, MONETAG_ZONE_ID } from '../config/adsConfig';
import { safeLocalStorage } from '../utils/safeStorage';

interface AdsgramShowResult {
  done: boolean;
  description?: string;
  state?: 'load' | 'render' | 'playing' | 'destroy';
  error?: boolean;
}

interface AdsgramController {
  show: () => Promise<AdsgramShowResult>;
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

/**
 * Dynamically inject Monetag SDK script when MONETAG_ZONE_ID is configured.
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
      if (existing) {
        resolve(typeof window[fnName] === 'function');
        return;
      }

      const script = document.createElement('script');
      script.src = 'https://libtl.com/sdk.js';
      script.async = true;
      script.setAttribute('data-zone', zoneId);
      script.setAttribute('data-sdk', fnName);

      script.onload = () => {
        resolve(typeof window[fnName] === 'function');
      };
      script.onerror = () => {
        resolve(false);
      };

      document.head.appendChild(script);
    } catch {
      resolve(false);
    }
  });

  return monetagLoadPromise;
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

export function isChapterUnlocked(bookId: string, chapterNumber: number): boolean {
  if (chapterNumber <= 2) return true;
  return safeLocalStorage.getItem(getChapterUnlockKey(bookId, chapterNumber)) === '1';
}

export function markChapterUnlocked(bookId: string, chapterNumber: number): void {
  safeLocalStorage.setItem(getChapterUnlockKey(bookId, chapterNumber), '1');
}

export interface RewardedAdOutcome {
  unlocked: boolean;
  provider: 'adsgram' | 'monetag' | 'promo_fallback';
}

/**
 * Attempt AdsGram rewarded ad -> fallback to Monetag -> graceful 3-second promo notice.
 */
export async function showRewardedChapterAd(
  onPromoFallbackStart?: () => void
): Promise<RewardedAdOutcome> {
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

  // 3. Graceful 3-second promo notice so the reader is never trapped
  onPromoFallbackStart?.();
  await new Promise<void>((resolve) => {
    window.setTimeout(resolve, 3000);
  });

  return { unlocked: true, provider: 'promo_fallback' };
}
