import { useMemo } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { useScreenPlacement } from "../../hooks/useScreenPlacement";
import { barIconFile } from "../../services/iconFiles";
import { useTheme } from "../../theme/ThemeProvider";
import type { TileId } from "../../types/tile";
import { Cc0Icon } from "../icons/Cc0Icon";

export interface BarItem {
  id: TileId;
  label: string;
  visible: boolean;
}

interface Props {
  items: readonly BarItem[];
  activeTile: TileId;
  onPress: (tile: TileId) => void;
}

const iconForTile: Record<TileId, string> = {
  home: barIconFile.home,
  warnings: barIconFile.warnings,
  weather: barIconFile.weather,
  radio: barIconFile.radio,
  fuel: barIconFile.fuel,
  products: barIconFile.products,
};

export function BottomBar({ items, activeTile, onPress }: Props) {
  const { theme } = useTheme();
  const placement = useScreenPlacement();
  const visibleItems = items.filter((item) => item.visible);
  const portrait = placement === "portrait";
  const styles = useMemo(
    () =>
      StyleSheet.create({
        bar: {
          flexDirection: "row",
          flexWrap: "wrap",
          backgroundColor: theme.colors.bar,
          padding: theme.spacing.xs,
        },
        slot: {
          width: portrait ? "33.333%" : `${100 / Math.max(visibleItems.length, 1)}%`,
          padding: theme.spacing.xs,
        },
        button: {
          minHeight: theme.touchTarget,
          borderRadius: theme.radius.md,
          alignItems: "center",
          justifyContent: "center",
          paddingHorizontal: theme.spacing.xs,
          paddingVertical: theme.spacing.xs,
          gap: 4,
        },
        buttonActive: {
          backgroundColor: theme.colors.barActive,
        },
        label: {
          color: theme.colors.onBar,
          fontSize: theme.typography.label,
          fontWeight: "700",
          textAlign: "center",
        },
      }),
    [portrait, theme, visibleItems.length],
  );

  return (
    <View style={styles.bar}>
      {visibleItems.map((item) => {
        const active = item.id === activeTile;
        return (
          <View key={item.id} style={styles.slot}>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={item.label}
              accessibilityState={{ selected: active }}
              style={[styles.button, active ? styles.buttonActive : null]}
              onPress={() => onPress(item.id)}
            >
              <Cc0Icon iconFile={iconForTile[item.id]} color={theme.colors.onBar} size={28} />
              <Text style={styles.label}>{item.label}</Text>
            </Pressable>
          </View>
        );
      })}
    </View>
  );
}

export function barItems(showWarnings: boolean): readonly BarItem[] {
  return [
    { id: "home", label: "Główny", visible: true },
    { id: "warnings", label: "Usterki", visible: showWarnings },
    { id: "weather", label: "Pogoda", visible: true },
    { id: "radio", label: "Radio", visible: true },
    { id: "fuel", label: "Zużycie paliwa", visible: true },
    { id: "products", label: "Produkty", visible: true },
  ];
}
