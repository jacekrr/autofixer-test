import { useEffect, useState } from "react";
import { useWindowDimensions } from "react-native";
import * as ScreenOrientation from "expo-screen-orientation";

export type ScreenPlacement = "portrait" | "landscape";

const readIntervalMs = 150;

let directionUnlock: Promise<void> | null = null;

function allowEveryDirection(): void {
  if (directionUnlock !== null) {
    return;
  }
  directionUnlock = ScreenOrientation.lockAsync(ScreenOrientation.OrientationLock.ALL).catch(() => {
    directionUnlock = null;
  });
}

function placementFromOrientation(orientation: ScreenOrientation.Orientation): ScreenPlacement | null {
  if (
    orientation === ScreenOrientation.Orientation.PORTRAIT_UP ||
    orientation === ScreenOrientation.Orientation.PORTRAIT_DOWN
  ) {
    return "portrait";
  }
  if (
    orientation === ScreenOrientation.Orientation.LANDSCAPE_LEFT ||
    orientation === ScreenOrientation.Orientation.LANDSCAPE_RIGHT
  ) {
    return "landscape";
  }
  return null;
}

export function useScreenPlacement(): ScreenPlacement {
  const { width, height } = useWindowDimensions();
  const [placement, setPlacement] = useState<ScreenPlacement>(height >= width ? "portrait" : "landscape");

  useEffect(() => {
    setPlacement(height >= width ? "portrait" : "landscape");
  }, [width, height]);

  useEffect(() => {
    let active = true;
    allowEveryDirection();

    const readDirection = () => {
      ScreenOrientation.getOrientationAsync()
        .then((orientation) => {
          if (!active) {
            return;
          }
          const next = placementFromOrientation(orientation);
          if (next !== null) {
            setPlacement(next);
          }
        })
        .catch(() => {
          if (active) {
            setPlacement(height >= width ? "portrait" : "landscape");
          }
        });
    };

    readDirection();
    const timer = setInterval(readDirection, readIntervalMs);
    return () => {
      active = false;
      clearInterval(timer);
    };
  }, [width, height]);

  return placement;
}
