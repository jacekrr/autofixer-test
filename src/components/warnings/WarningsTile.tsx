import { useMemo } from "react";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { useWarningRows } from "../../hooks/useWarningRows";
import { safetyColor } from "../../theme/safetyColor";
import { useTheme } from "../../theme/ThemeProvider";
import type { VehicleCondition } from "../../types/vehicle";

interface Props {
  condition: VehicleCondition;
  onBuy: (productId: string) => void;
}

export function WarningsTile({ condition, onBuy }: Props) {
  const rows = useWarningRows(condition);
  const { theme } = useTheme();
  const backgroundColor = safetyColor(theme, condition.safety);
  const styles = useMemo(
    () =>
      StyleSheet.create({
        tile: {
          flex: 1,
          backgroundColor,
        },
        content: {
          flexGrow: 1,
          justifyContent: "center",
          padding: theme.spacing.lg,
          gap: theme.spacing.lg,
        },
        block: {
          gap: theme.spacing.sm,
        },
        title: {
          color: theme.colors.onSafety,
          fontSize: theme.typography.title,
          fontWeight: "700",
        },
        description: {
          color: theme.colors.onSafety,
          fontSize: theme.typography.body,
        },
        button: {
          minHeight: theme.touchTarget,
          borderRadius: theme.radius.md,
          backgroundColor: theme.colors.surface,
          alignItems: "center",
          justifyContent: "center",
          paddingHorizontal: theme.spacing.lg,
        },
        buttonLabel: {
          color: theme.colors.text,
          fontSize: theme.typography.label,
          fontWeight: "700",
        },
        empty: {
          color: theme.colors.onSafety,
          fontSize: theme.typography.title,
          fontWeight: "700",
          textAlign: "center",
        },
      }),
    [backgroundColor, theme],
  );

  return (
    <ScrollView style={styles.tile} contentContainerStyle={styles.content}>
      {rows.length === 0 ? <Text style={styles.empty}>Brak usterek</Text> : null}
      {rows.map((row) => (
        <View key={row.id} style={styles.block}>
          <Text style={styles.title}>{row.title}</Text>
          <Text style={styles.description}>{row.description}</Text>
          {row.productId !== null ? (
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={`Kup części: ${row.title}`}
              style={styles.button}
              onPress={() => {
                if (row.productId !== null) {
                  onBuy(row.productId);
                }
              }}
            >
              <Text style={styles.buttonLabel}>Kup części</Text>
            </Pressable>
          ) : null}
        </View>
      ))}
    </ScrollView>
  );
}
