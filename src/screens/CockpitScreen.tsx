import { useCallback, useEffect, useMemo, useRef } from "react";
import { StyleSheet, View } from "react-native";
import { StatusBar } from "expo-status-bar";
import { SafeAreaView } from "react-native-safe-area-context";
import { BottomBar, barItems } from "../components/cockpit/BottomBar";
import { ThemeToggle } from "../components/cockpit/ThemeToggle";
import { TileStage } from "../components/cockpit/TileStage";
import { FuelConsumptionTile } from "../components/fuel/FuelConsumptionTile";
import { ProductTile } from "../components/products/ProductTile";
import { RadioTile } from "../components/radio/RadioTile";
import { VehicleStatusTile } from "../components/status/VehicleStatusTile";
import { WarningsTile } from "../components/warnings/WarningsTile";
import { WeatherTile } from "../components/weather/WeatherTile";
import { useCockpitNavigation } from "../hooks/useCockpitNavigation";
import { useVehicleCondition, VehicleConditionProvider } from "../hooks/useVehicleCondition";
import { nextContentTile } from "../domain/nextContentTile";
import { toVehicleStatusView } from "../format/toVehicleStatusView";
import { useTheme } from "../theme/ThemeProvider";
import type { TileId } from "../types/tile";

export function CockpitScreen() {
  return (
    <VehicleConditionProvider>
      <Cockpit />
    </VehicleConditionProvider>
  );
}

function Cockpit() {
  const { theme } = useTheme();
  const condition = useVehicleCondition();
  const navigation = useCockpitNavigation();
  const horizontalRef = useRef<((direction: -1 | 1) => void) | null>(null);
  const safetyRef = useRef(condition.safety);
  const desiredTileRef = useRef(navigation.desiredTile);
  safetyRef.current = condition.safety;
  desiredTileRef.current = navigation.desiredTile;
  const registerHorizontal = useCallback((action: ((direction: -1 | 1) => void) | null) => {
    horizontalRef.current = action;
  }, []);
  const openNextTile = useCallback(() => {
    const next = nextContentTile(desiredTileRef.current, safetyRef.current);
    navigation.openTile(next);
    return next;
  }, [navigation]);
  const statusView = useMemo(() => toVehicleStatusView(condition), [condition]);
  const items = useMemo(() => barItems(condition.safety !== "safe"), [condition.safety]);

  useEffect(() => {
    if (condition.safety === "safe" && navigation.desiredTile === "warnings") {
      navigation.closeToHome();
    }
  }, [condition.safety, navigation.closeToHome, navigation.desiredTile]);

  const styles = useMemo(
    () =>
      StyleSheet.create({
        screen: {
          flex: 1,
          backgroundColor: theme.colors.background,
        },
        topBar: {
          height: theme.touchTarget,
          flexDirection: "row",
          alignItems: "center",
          justifyContent: "flex-end",
          paddingHorizontal: theme.spacing.sm,
        },
      }),
    [theme],
  );

  const renderTile = (tile: TileId) => {
    if (tile === "home") {
      return <VehicleStatusTile view={statusView} />;
    }
    if (tile === "warnings") {
      return <WarningsTile condition={condition} onBuy={navigation.openProductsFor} />;
    }
    if (tile === "weather") {
      return <WeatherTile />;
    }
    if (tile === "radio") {
      return <RadioTile onRegisterHorizontal={registerHorizontal} />;
    }
    if (tile === "fuel") {
      return <FuelConsumptionTile />;
    }
    return (
      <ProductTile
        pinnedProductId={navigation.productContext?.productId ?? null}
        onRegisterHorizontal={registerHorizontal}
      />
    );
  };

  return (
    <SafeAreaView style={styles.screen}>
      <StatusBar style={theme.id === "night" ? "light" : "dark"} />
      <View style={styles.topBar}>
        <ThemeToggle />
      </View>
      <TileStage
        desiredTile={navigation.desiredTile}
        canSwipeHorizontal={() => horizontalRef.current !== null}
        onHorizontal={(direction) => horizontalRef.current?.(direction)}
        onClose={navigation.closeToHome}
        onNext={openNextTile}
        homeSwipeOpensDetails={() => safetyRef.current !== "safe"}
        onOpenDetails={() => navigation.openTile("warnings")}
        renderTile={renderTile}
      />
      <BottomBar items={items} activeTile={navigation.desiredTile} onPress={navigation.openTile} />
    </SafeAreaView>
  );
}
