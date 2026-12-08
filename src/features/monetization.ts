// Implement this port in the future native app. No SDK, ads or network calls.
export interface NativeMonetization {
  isAvailable(): boolean;
  showInterstitial(): Promise<void>;
  showRewarded(): Promise<{ rewarded: boolean }>;
}
