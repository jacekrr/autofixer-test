import { useCallback, useRef } from "react";
import { Easing, ReduceMotion, useAnimatedStyle, useSharedValue, withTiming } from "react-native-reanimated";
import { scheduleOnRN } from "react-native-worklets";
import { useReduceMotion } from "./useReduceMotion";

const contentExitMs = 100;
const contentEnterMs = 120;

export function useContentSlide() {
  const translateX = useSharedValue(0);
  const width = useSharedValue(0);
  const busy = useRef(false);
  const commitRef = useRef<() => void>(() => {});
  const reduceMotion = useReduceMotion();
  const reduceRef = useRef(reduceMotion);
  reduceRef.current = reduceMotion;

  const onLayoutWidth = useCallback(
    (nextWidth: number) => {
      width.set(nextWidth);
    },
    [width],
  );

  const markIdle = useCallback(() => {
    busy.current = false;
  }, []);

  const beginEnter = useCallback(
    (sign: number, distance: number) => {
      commitRef.current();
      const easing = reduceRef.current ? Easing.linear : Easing.out(Easing.cubic);
      requestAnimationFrame(() => {
        translateX.set(-sign * distance);
        requestAnimationFrame(() => {
          translateX.set(
            withTiming(0, { duration: contentEnterMs, easing, reduceMotion: ReduceMotion.Never }, (finished) => {
              if (finished) {
                scheduleOnRN(markIdle);
              }
            }),
          );
        });
      });
    },
    [markIdle, translateX],
  );

  const run = useCallback(
    (exitTo: "left" | "right", commit: () => void): boolean => {
      if (busy.current) {
        return false;
      }
      busy.current = true;
      commitRef.current = commit;
      const sign = exitTo === "left" ? -1 : 1;
      const distance = Math.max(width.get(), 1);
      const easing = reduceRef.current ? Easing.linear : Easing.out(Easing.cubic);
      translateX.set(
        withTiming(
          sign * distance,
          { duration: contentExitMs, easing, reduceMotion: ReduceMotion.Never },
          (finished) => {
            if (finished) {
              scheduleOnRN(beginEnter, sign, distance);
            } else {
              scheduleOnRN(markIdle);
            }
          },
        ),
      );
      return true;
    },
    [beginEnter, markIdle, translateX, width],
  );

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: translateX.get() }],
  }));

  return { animatedStyle, onLayoutWidth, run };
}
