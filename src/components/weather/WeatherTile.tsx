import { useMemo } from "react";
import { StyleSheet, Text, View } from "react-native";
import { useWeatherTile } from "../../hooks/useWeatherTile";
import { weatherIconFile } from "../../services/iconFiles";
import { safetyColor } from "../../theme/safetyColor";
import { useTheme } from "../../theme/ThemeProvider";
import { Cc0Icon } from "../icons/Cc0Icon";

export function WeatherTile() {
  const condition = useWeatherTile();
  const { theme } = useTheme();
  const backgroundColor = safetyColor(theme, condition.safety);
  const styles = useMemo(
    () =>
      StyleSheet.create({
        tile: {
          flex: 1,
          backgroundColor,
          alignItems: "center",
          justifyContent: "center",
          padding: theme.spacing.lg,
          gap: theme.spacing.md,
        },
        label: {
          color: theme.colors.onSafety,
          fontSize: theme.typography.title,
          fontWeight: "700",
          textAlign: "center",
        },
        hazard: {
          color: theme.colors.onSafety,
          fontSize: theme.typography.body,
          textAlign: "center",
        },
      }),
    [backgroundColor, theme],
  );

  return (
    <View style={styles.tile}>
      <Cc0Icon iconFile={weatherIconFile[condition.icon]} color={theme.colors.onSafety} size={160} />
      <Text style={styles.label}>{condition.label}</Text>
      {condition.hazardNote !== null ? <Text style={styles.hazard}>{condition.hazardNote}</Text> : null}
    </View>
  );
}
