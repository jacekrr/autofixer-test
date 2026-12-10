import { useMemo } from "react";
import { Pressable, StyleSheet } from "react-native";
import { barIconFile } from "../../services/iconFiles";
import { hapticSelection } from "../../services/haptics";
import { useTheme } from "../../theme/ThemeProvider";
import { Cc0Icon } from "../icons/Cc0Icon";

export function ThemeToggle() {
  const { theme, toggleTheme } = useTheme();
  const showingNight = theme.id === "night";
  const styles = useMemo(
    () =>
      StyleSheet.create({
        button: {
          width: theme.touchTarget,
          height: theme.touchTarget,
          alignItems: "center",
          justifyContent: "center",
        },
      }),
    [theme],
  );

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={showingNight ? "Włącz motyw dzienny" : "Włącz motyw nocny"}
      style={styles.button}
      onPress={() => {
        hapticSelection();
        toggleTheme();
      }}
    >
      <Cc0Icon
        iconFile={showingNight ? barIconFile.day : barIconFile.night}
        color={theme.colors.text}
        size={32}
      />
    </Pressable>
  );
}
