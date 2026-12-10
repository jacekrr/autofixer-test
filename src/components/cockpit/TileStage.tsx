import type { ReactNode } from "react";
import { StyleSheet, View } from "react-native";
import Animated from "react-native-reanimated";
import { GestureDetector } from "react-native-gesture-handler";
import { useTileMotion } from "../../hooks/useTileMotion";
import type { TileId } from "../../types/tile";

interface Props {
  desiredTile: TileId;
  canSwipeHorizontal: () => boolean;
  onHorizontal: (direction: -1 | 1) => void;
  onClose: () => void;
  onNext: () => TileId;
  homeSwipeOpensDetails: () => boolean;
  onOpenDetails: () => void;
  renderTile: (tile: TileId) => ReactNode;
}

export function TileStage({
  desiredTile,
  canSwipeHorizontal,
  onHorizontal,
  onClose,
  onNext,
  homeSwipeOpensDetails,
  onOpenDetails,
  renderTile,
}: Props) {
  const motion = useTileMotion(desiredTile, {
    canSwipeHorizontal,
    onHorizontal,
    onClose,
    onNext,
    homeSwipeOpensDetails,
    onOpenDetails,
  });

  return (
    <View
      style={styles.stage}
      onLayout={(event) => motion.onLayoutHeight(event.nativeEvent.layout.height)}
    >
      <GestureDetector gesture={motion.pan}>
        <Animated.View style={[styles.tile, motion.animatedStyle]}>
          {renderTile(motion.visibleTile)}
        </Animated.View>
      </GestureDetector>
    </View>
  );
}

const styles = StyleSheet.create({
  stage: {
    flex: 1,
    overflow: "hidden",
  },
  tile: {
    flex: 1,
  },
});
