const path = require('path');
const { getDefaultConfig } = require('expo/metro-config');

const config = getDefaultConfig(__dirname);
const webShims = {
  '@expo/ui': path.resolve(__dirname, 'lib/web-shims/expo-ui.tsx'),
  '@expo/ui/jetpack-compose': path.resolve(__dirname, 'lib/web-shims/expo-ui-jetpack.ts'),
  '@expo/ui/swift-ui': path.resolve(__dirname, 'lib/web-shims/expo-ui-swift.ts'),
  '@expo/ui/swift-ui/modifiers': path.resolve(__dirname, 'lib/web-shims/expo-ui-modifiers.ts'),
  '@expo/ui/community/menu': path.resolve(__dirname, 'lib/web-shims/react-native-menu.tsx'),
  '@react-native-menu/menu': path.resolve(__dirname, 'lib/web-shims/react-native-menu.tsx'),
  'expo-mpv': path.resolve(__dirname, 'lib/web-shims/expo-mpv.tsx'),
};

config.resolver.resolveRequest = (context, moduleName, platform) => {
  if (platform === 'web' && webShims[moduleName]) {
    return context.resolveRequest(context, webShims[moduleName], platform);
  }
  return context.resolveRequest(context, moduleName, platform);
};

module.exports = config;
