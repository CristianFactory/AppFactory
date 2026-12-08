export type AdPlacement = "home_banner" | "tool_interstitial" | "tool_rewarded";

export interface BannerConfig {
  enabled: boolean;
  unitId: string | null;
}

/**
 * Port for future native monetization (e.g. Google AdMob via react-native-google-mobile-ads).
 * Keep implementations decoupled from UI screens.
 */
export interface NativeMonetizationPort {
  initialize(): Promise<void>;
  isAvailable(): boolean;
  canRequestAds(): Promise<boolean>;
  getBannerConfig(placement: AdPlacement): BannerConfig;
  showInterstitial(placement?: AdPlacement): Promise<void>;
  showRewarded(placement?: AdPlacement): Promise<{ rewarded: boolean }>;
}
