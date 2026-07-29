import { Image, Platform } from 'react-native';

if (Platform.OS === 'web') {
  const webImage = Image as any;

  webImage.resolveAssetSource ??= (source: unknown) => {
    if (typeof source === 'string') return { uri: source };
    if (source && typeof source === 'object') return source;
    return { uri: '' };
  };
}
