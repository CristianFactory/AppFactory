import { NoopMonetizationAdapter } from "./noop-adapter";
import type { NativeMonetizationPort } from "./types";

export type { AdPlacement, BannerConfig, NativeMonetizationPort } from "./types";
export { NoopMonetizationAdapter } from "./noop-adapter";

/**
 * Active monetization service instance. Swap with an AdMob adapter when ready.
 */
export const monetizationService: NativeMonetizationPort = new NoopMonetizationAdapter();
