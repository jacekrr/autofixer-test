import { useMemo } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { barIconFile } from "../../services/iconFiles";
import { useTheme } from "../../theme/ThemeProvider";
import { Cc0Icon } from "../icons/Cc0Icon";

interface Props {
  previousLabel: string;
  nextLabel: string;
  onPrevious: () => void;
  onNext: () => void;
}

export function StepButtons({ previousLabel, nextLabel, onPrevious, onNext }: Props) {
  const { theme } = useTheme();
  const styles = useMemo(
    () =>
      StyleSheet.create({
        row: {
          flexDirection: "row",
          gap: theme.spacing.md,
        },
        button: {
          flex: 1,
          minHeight: theme.touchTarget,
          borderRadius: theme.radius.md,
          borderWidth: 1,
          borderColor: theme.colors.textMuted,
          backgroundColor: theme.colors.background,
          alignItems: "center",
          justifyContent: "center",
          flexDirection: "row",
          gap: 6,
          paddingHorizontal: theme.spacing.sm,
        },
        label: {
          color: theme.colors.text,
          fontSize: 15,
          fontWeight: "600",
          flexShrink: 1,
        },
      }),
    [theme],
  );

  return (
    <View style={styles.row}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={previousLabel}
        style={styles.button}
        onPress={onPrevious}
      >
        <Cc0Icon iconFile={barIconFile.previous} color={theme.colors.text} size={22} />
        <Text numberOfLines={1} style={styles.label}>{previousLabel}</Text>
      </Pressable>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={nextLabel}
        style={styles.button}
        onPress={onNext}
      >
        <Text numberOfLines={1} style={styles.label}>{nextLabel}</Text>
        <Cc0Icon iconFile={barIconFile.next} color={theme.colors.text} size={22} />
      </Pressable>
    </View>
  );
}
