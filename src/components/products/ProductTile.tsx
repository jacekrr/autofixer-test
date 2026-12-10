import { useEffect, useMemo, useRef } from "react";
import { Pressable, StyleSheet, Text } from "react-native";
import Animated from "react-native-reanimated";
import { useContentSlide } from "../../hooks/useContentSlide";
import { useProductTile } from "../../hooks/useProductTile";
import { hapticSelection } from "../../services/haptics";
import { openProductSearch } from "../../services/openProductSearch";
import { useTheme } from "../../theme/ThemeProvider";
import { StepButtons } from "../cockpit/StepButtons";
import { Cc0Icon } from "../icons/Cc0Icon";

interface Props {
  pinnedProductId: string | null;
  onRegisterHorizontal: (action: ((direction: -1 | 1) => void) | null) => void;
}

export function ProductTile({ pinnedProductId, onRegisterHorizontal }: Props) {
  const { product, go } = useProductTile(pinnedProductId);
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
        product: {
          flex: 1,
          alignItems: "center",
          justifyContent: "center",
          gap: theme.spacing.md,
        },
        name: {
          color: theme.colors.text,
          fontSize: theme.typography.title,
          fontWeight: "700",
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

  const openSearch = () => {
    void openProductSearch(product.name);
  };

  return (
    <Animated.View
      style={styles.tile}
      onLayout={(event) => slide.onLayoutWidth(event.nativeEvent.layout.width)}
    >
      <Animated.View style={[styles.product, slide.animatedStyle]}>
        <Pressable accessibilityRole="link" accessibilityLabel={product.name} onPress={openSearch}>
          <Cc0Icon iconFile={product.iconFile} color={theme.colors.text} size={160} />
        </Pressable>
        <Pressable accessibilityRole="link" accessibilityLabel={product.name} onPress={openSearch}>
          <Text style={styles.name}>{product.name}</Text>
        </Pressable>
      </Animated.View>
      <StepButtons
        previousLabel="Poprzedni"
        nextLabel="Następny"
        onPrevious={() => change(-1)}
        onNext={() => change(1)}
      />
    </Animated.View>
  );
}
