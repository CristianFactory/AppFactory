import type { AdPlacement, BannerConfig, NativeMonetizationPort } from "./types";

/**
 * Empty monetization adapter used until Google AdMob SDK is integrated.
 * Performs zero network calls and displays no ads.
 */
export class NoopMonetizationAdapter implements NativeMonetizationPort {
  async initialize(): Promise<void> {
    /* Intentionally empty until AdMob SDK is added. */
  }

  isAvailable(): boolean {
    return false;
  }

  async canRequestAds(): Promise<boolean> {
    return false;
  }

  getBannerConfig(_placement: AdPlacement): BannerConfig {
    return { enabled: false, unitId: null };
  }

  async showInterstitial(_placement?: AdPlacement): Promise<void> {
    /* Intentionally empty until AdMob SDK is added. */
  }

  async showRewarded(_placement?: AdPlacement): Promise<{ rewarded: boolean }> {
    return { rewarded: false };
  }
}
