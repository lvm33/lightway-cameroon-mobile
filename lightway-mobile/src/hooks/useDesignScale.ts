import { useWindowDimensions } from 'react-native';
import { getDesignScale } from '@/constants/design';

export function useDesignScale(): number {
  const { width, height } = useWindowDimensions();
  return getDesignScale(width, height);
}
