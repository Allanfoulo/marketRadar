export const Platform = {
  REDDIT: 'REDDIT',
  HELLOPETER: 'HELLOPETER',
  X_PLATFORM: 'X_PLATFORM',
  RSS: 'RSS',
} as const;

export type Platform = typeof Platform[keyof typeof Platform];

export const PlatformValues: Platform[] = ['REDDIT', 'HELLOPETER', 'X_PLATFORM', 'RSS'];

export function isValidPlatform(value: string): value is Platform {
  return PlatformValues.includes(value as Platform);
}
