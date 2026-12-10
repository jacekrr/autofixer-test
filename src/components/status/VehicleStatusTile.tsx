import { useMemo } from "react";
import { StyleSheet, Text, View, useWindowDimensions } from "react-native";
import { layoutScale } from "../../theme/layoutScale";
import { safetyColor } from "../../theme/safetyColor";
import { useTheme } from "../../theme/ThemeProvider";
import type { VehicleStatusView } from "../../types/vehicle";
import { Cc0Icon } from "../icons/Cc0Icon";

interface Props {
  view: VehicleStatusView;
}

export function VehicleStatusTile({ view }: Props) {
  const { theme } = useTheme();
  const { width, height } = useWindowDimensions();
  const scale = layoutScale(width, height);
  const backgroundColor = safetyColor(theme, view.safety);
  const styles = useMemo(
    () =>
      StyleSheet.create({
        tile: {
          flex: 1,
          backgroundColor,
          alignItems: "center",
          justifyContent: "center",
          gap: theme.spacing.lg,
          padding: scale.contentPadding,
        },
        word: {
          color: theme.colors.onSafety,
          fontSize: scale.statusFontSize,
          fontWeight: "700",
        },
      }),
    [backgroundColor, scale.contentPadding, scale.statusFontSize, theme],
  );

  return (
    <View accessibilityLabel={view.word} style={styles.tile}>
      <Cc0Icon iconFile={view.iconFile} color={theme.colors.onSafety} size={scale.statusFontSize} />
      <Text style={styles.word}>{view.word}</Text>
    </View>
  );
}
