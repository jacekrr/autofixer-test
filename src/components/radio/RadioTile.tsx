import { useEffect, useMemo, useRef } from "react";
import { StyleSheet, Text } from "react-native";
import Animated from "react-native-reanimated";
import { useContentSlide } from "../../hooks/useContentSlide";
import { useRadioTile } from "../../hooks/useRadioTile";
import { hapticSelection } from "../../services/haptics";
import { useTheme } from "../../theme/ThemeProvider";
import { StepButtons } from "../cockpit/StepButtons";

interface Props {
  onRegisterHorizontal: (action: ((direction: -1 | 1) => void) | null) => void;
}

export function RadioTile({ onRegisterHorizontal }: Props) {
  const { playback, go } = useRadioTile();
  const slide = useContentSlide();
  const { theme } = useTheme();
  const styles = useMemo(
    () =>
      StyleSheet.create({
        tile: {
          flex: 1,
          backgroundColor: theme.colors.surface,
          justifyContent: "space-between",
          padding: theme.spacing.lg,
        },
        copy: {
          flex: 1,
          alignItems: "center",
          justifyContent: "center",
          gap: theme.spacing.sm,
        },
        station: {
          color: theme.colors.text,
          fontSize: theme.typography.title,
          fontWeight: "700",
          textAlign: "center",
        },
        program: {
          color: theme.colors.textMuted,
          fontSize: theme.typography.body,
          textAlign: "center",
        },
      }),
    [theme],
  );

  const change = (direction: -1 | 1) => {
    const started = slide.run(direction === -1 ? "left" : "right", () => go(direction));
    if (started) {
      hapticSelection();
    }
  };
  const changeRef = useRef(change);
  changeRef.current = change;

  useEffect(() => {
    onRegisterHorizontal((direction) => changeRef.current(direction));
    return () => onRegisterHorizontal(null);
  }, [onRegisterHorizontal]);

  return (
    <Animated.View
      style={styles.tile}
      onLayout={(event) => slide.onLayoutWidth(event.nativeEvent.layout.width)}
    >
      <Animated.View style={[styles.copy, slide.animatedStyle]}>
        <Text style={styles.station}>{playback.stationName}</Text>
        <Text style={styles.program}>{playback.programName}</Text>
      </Animated.View>
      <StepButtons
        previousLabel="Poprzednia"
        nextLabel="Następna"
        onPrevious={() => change(-1)}
        onNext={() => change(1)}
      />
    </Animated.View>
  );
}
