import React from 'react';
import { Platform, StyleSheet, View } from 'react-native';
import Animated, {
  Extrapolation,
  SharedValue,
  interpolate,
  useAnimatedScrollHandler,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
} from 'react-native-reanimated';
import { BlurView } from 'expo-blur';
import { RADII } from '../../theme';

interface DepthCarouselItemProps<T> {
  item: T;
  index: number;
  itemWidth: number;
  snapInterval: number;
  scrollX: SharedValue<number>;
  renderItem: (item: T, index: number) => React.ReactNode;
}

function DepthCarouselItem<T>({
  item,
  index,
  itemWidth,
  snapInterval,
  scrollX,
  renderItem,
}: DepthCarouselItemProps<T>) {
  const reducedMotion = useReducedMotion();
  const centerOffset = index * snapInterval;

  const cardStyle = useAnimatedStyle(() => {
    if (reducedMotion) {
      return {
        opacity: 1,
        transform: [{ scale: 1 }],
      };
    }
    const input = [
      centerOffset - snapInterval,
      centerOffset,
      centerOffset + snapInterval,
    ];
    return {
      opacity: interpolate(scrollX.value, input, [0.65, 1, 0.65], Extrapolation.CLAMP),
      transform: [
        {
          scale: interpolate(scrollX.value, input, [0.88, 1, 0.88], Extrapolation.CLAMP),
        },
      ],
    };
  });

  const veilStyle = useAnimatedStyle(() => {
    if (reducedMotion) return { opacity: 0 };
    const input = [
      centerOffset - snapInterval,
      centerOffset,
      centerOffset + snapInterval,
    ];
    return {
      opacity: interpolate(scrollX.value, input, [0.55, 0, 0.55], Extrapolation.CLAMP),
    };
  });

  return (
    <Animated.View style={[{ width: itemWidth }, cardStyle]}>
      <View style={styles.itemInner}>
        {renderItem(item, index)}
        {!reducedMotion && (
          <Animated.View
            pointerEvents="none"
            style={[StyleSheet.absoluteFill, styles.veilWrap, veilStyle]}
          >
            {Platform.OS === 'web' ? (
              <View style={[StyleSheet.absoluteFill, styles.webVeil]} />
            ) : (
              <BlurView intensity={14} tint="dark" style={StyleSheet.absoluteFill} />
            )}
          </Animated.View>
        )}
      </View>
    </Animated.View>
  );
}

interface DepthCarouselProps<T> {
  data: T[];
  itemWidth: number;
  gap?: number;
  sidePadding?: number;
  renderItem: (item: T, index: number) => React.ReactNode;
  keyExtractor?: (item: T, index: number) => string;
}

/**
 * Perspective Depth Carousel.
 * Center card sits forward at scale 1.0, opacity 1.0; neighboring cards recede
 * to scale 0.88, opacity 0.65 with a soft blur veil.
 * Respects useReducedMotion().
 */
export function DepthCarousel<T>({
  data,
  itemWidth,
  gap = 12,
  sidePadding = 16,
  renderItem,
  keyExtractor,
}: DepthCarouselProps<T>) {
  const scrollX = useSharedValue(0);
  const snapInterval = itemWidth + gap;

  const onScroll = useAnimatedScrollHandler({
    onScroll: (e) => {
      scrollX.value = e.contentOffset.x;
    },
  });

  return (
    <Animated.ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      snapToInterval={snapInterval}
      decelerationRate="fast"
      onScroll={onScroll}
      scrollEventThrottle={16}
      contentContainerStyle={{
        paddingHorizontal: sidePadding,
        gap,
      }}
    >
      {data.map((item, idx) => (
        <DepthCarouselItem
          key={keyExtractor ? keyExtractor(item, idx) : String(idx)}
          item={item}
          index={idx}
          itemWidth={itemWidth}
          snapInterval={snapInterval}
          scrollX={scrollX}
          renderItem={renderItem}
        />
      ))}
    </Animated.ScrollView>
  );
}

const styles = StyleSheet.create({
  itemInner: {
    borderRadius: RADII.lg,
    overflow: 'hidden',
  },
  veilWrap: {
    borderRadius: RADII.lg,
    overflow: 'hidden',
  },
  webVeil: {
    backgroundColor: 'rgba(5, 7, 6, 0.28)',
  },
});
