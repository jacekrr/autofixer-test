import { useCallback, useEffect, useRef, useState } from "react";
import { Easing, ReduceMotion, useAnimatedStyle, useSharedValue, withTiming } from "react-native-reanimated";
import {
  usePanGesture,
  type PanGestureActiveEvent,
  type PanGestureDeactivateEvent,
} from "react-native-gesture-handler";
import { scheduleOnRN } from "react-native-worklets";
import type { TileId } from "../types/tile";
import { useReduceMotion } from "./useReduceMotion";

const tileExitMs = 180;
const tileEnterMs = 200;
const tileCancelMs = 160;
const gestureCommitDistance = 80;
const gestureFlickVelocity = 800;

type MotionPhase = "shown" | "dragging" | "leaving" | "arriving";

interface TileMotionOptions {
  canSwipeHorizontal: () => boolean;
  onHorizontal: (direction: -1 | 1) => void;
  onClose: () => void;
  onNext: () => TileId;
  homeSwipeOpensDetails: () => boolean;
  onOpenDetails: () => void;
}

export function useTileMotion(desiredTile: TileId, options: TileMotionOptions) {
  const [visibleTile, setVisibleTile] = useState<TileId>(desiredTile);
  const visibleRef = useRef(visibleTile);
  const desiredRef = useRef(desiredTile);
  const phaseRef = useRef<MotionPhase>("shown");
  const optionsRef = useRef(options);
  optionsRef.current = options;
  const translateY = useSharedValue(0);
  const areaHeight = useSharedValue(400);
  const reduceMotion = useReduceMotion();
  const reduceRef = useRef(reduceMotion);
  reduceRef.current = reduceMotion;

  const timing = useCallback((duration: number) => {
    return {
      duration,
      easing: reduceRef.current ? Easing.linear : Easing.out(Easing.cubic),
      reduceMotion: ReduceMotion.Never,
    };
  }, []);

  const finishEnter = useCallback(() => {
    phaseRef.current = "shown";
    if (desiredRef.current !== visibleRef.current) {
      commitExitRef.current();
    }
  }, []);

  const finishExit = useCallback(() => {
    const next = desiredRef.current;
    visibleRef.current = next;
    setVisibleTile(next);
    phaseRef.current = "arriving";
    const distance = Math.max(areaHeight.get(), 1);
    requestAnimationFrame(() => {
      translateY.set(-distance);
      requestAnimationFrame(() => {
        translateY.set(
          withTiming(0, timing(tileEnterMs), (finished) => {
            if (finished) {
              scheduleOnRN(finishEnter);
            }
          }),
        );
      });
    });
  }, [areaHeight, finishEnter, timing, translateY]);

  const commitExitRef = useRef<() => void>(() => {});
  commitExitRef.current = () => {
    if (phaseRef.current === "leaving" || phaseRef.current === "arriving") {
      return;
    }
    if (desiredRef.current === visibleRef.current && phaseRef.current !== "dragging") {
      return;
    }
    phaseRef.current = "leaving";
    const distance = Math.max(areaHeight.get(), 1);
    translateY.set(
      withTiming(distance, timing(tileExitMs), (finished) => {
        if (finished) {
          scheduleOnRN(finishExit);
        }
      }),
    );
  };

  useEffect(() => {
    desiredRef.current = desiredTile;
    if (desiredTile !== visibleRef.current) {
      commitExitRef.current();
    }
  }, [desiredTile]);

  const snapBack = useCallback(() => {
    phaseRef.current = "shown";
    translateY.set(withTiming(0, timing(tileCancelMs)));
  }, [timing, translateY]);

  const onUpdate = useCallback(
    (event: PanGestureActiveEvent) => {
      if (phaseRef.current === "leaving" || phaseRef.current === "arriving") {
        return;
      }
      const horizontal = Math.abs(event.translationX);
      const vertical = Math.abs(event.translationY);
      const detailsFromHome = visibleRef.current === "home" && optionsRef.current.homeSwipeOpensDetails();
      if (detailsFromHome && event.translationY > 0 && vertical >= horizontal) {
        phaseRef.current = "dragging";
        translateY.set(event.translationY);
        return;
      }
      if (visibleRef.current !== "home" && event.translationY > 0 && vertical >= horizontal) {
        phaseRef.current = "dragging";
        translateY.set(event.translationY);
        return;
      }
      if (phaseRef.current === "dragging") {
        translateY.set(0);
      }
    },
    [translateY],
  );

  const openTileFromGesture = (tile: TileId, open: () => void) => {
    desiredRef.current = tile;
    open();
    commitExitRef.current();
  };

  const onDeactivate = useCallback(
    (event: PanGestureDeactivateEvent) => {
      if (phaseRef.current === "leaving" || phaseRef.current === "arriving") {
        return;
      }
      if (event.canceled) {
        snapBack();
        return;
      }
      const horizontal = Math.abs(event.translationX);
      const vertical = Math.abs(event.translationY);
      const flicked =
        Math.max(Math.abs(event.velocityX), Math.abs(event.velocityY)) >= gestureFlickVelocity;
      const committed = Math.max(horizontal, vertical) >= gestureCommitDistance || flicked;
      if (!committed) {
        if (phaseRef.current === "dragging") {
          snapBack();
        }
        return;
      }
      if (visibleRef.current === "home" && optionsRef.current.homeSwipeOpensDetails()) {
        openTileFromGesture("warnings", optionsRef.current.onOpenDetails);
        return;
      }
      if (event.translationY > 0 && vertical >= horizontal && visibleRef.current !== "home") {
        desiredRef.current = "home";
        optionsRef.current.onClose();
        commitExitRef.current();
        return;
      }
      if (event.translationY < 0 && vertical > horizontal) {
        const next = optionsRef.current.onNext();
        desiredRef.current = next;
        commitExitRef.current();
        return;
      }
      const passedSide = horizontal >= gestureCommitDistance || Math.abs(event.velocityX) >= gestureFlickVelocity;
      if (horizontal > vertical && passedSide && optionsRef.current.canSwipeHorizontal()) {
        if (phaseRef.current === "dragging") {
          translateY.set(withTiming(0, timing(tileCancelMs)));
        }
        phaseRef.current = "shown";
        optionsRef.current.onHorizontal(event.translationX < 0 ? -1 : 1);
        return;
      }
      if (phaseRef.current === "dragging") {
        snapBack();
        return;
      }
      phaseRef.current = "shown";
    },
    [snapBack, timing, translateY],
  );

  const pan = usePanGesture({
    runOnJS: true,
    activeOffsetX: [-12, 12],
    activeOffsetY: [-12, 12],
    onUpdate,
    onDeactivate,
  });

  const onLayoutHeight = useCallback(
    (height: number) => {
      if (height > 0) {
        areaHeight.set(height);
      }
    },
    [areaHeight],
  );

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: translateY.get() }],
  }));

  return { visibleTile, pan, animatedStyle, onLayoutHeight };
}
