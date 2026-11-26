// react-native-svg's native-only modules import TurboModuleRegistry, which
// react-native-web doesn't provide. On web those modules are never used.
export * from 'react-native-web';
export const TurboModuleRegistry = { get: () => null, getEnforcing: () => null };
