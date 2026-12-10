import { useMemo } from "react";
import { StyleSheet, Text, View, useWindowDimensions } from "react-native";
import Svg, { Line, Path } from "react-native-svg";
import { fuelValueToRatio } from "../../domain/createFuelConsumptionSeries";
import { formatFuelValue } from "../../format/formatFuelValue";
import { useFuelTile } from "../../hooks/useFuelTile";
import { useTheme } from "../../theme/ThemeProvider";
import type { FuelPoint } from "../../types/fuel";

export function FuelConsumptionTile() {
  const points = useFuelTile();
  const { theme } = useTheme();
  const { width } = useWindowDimensions();
  const plotWidth = Math.max(width - theme.spacing.lg * 2 - 56, 120);
  const plotHeight = 180;
  const styles = useMemo(
    () =>
      StyleSheet.create({
        tile: {
          flex: 1,
          backgroundColor: theme.colors.surface,
          padding: theme.spacing.lg,
          justifyContent: "center",
          gap: theme.spacing.md,
        },
        title: {
          color: theme.colors.text,
          fontSize: theme.typography.title,
          fontWeight: "700",
        },
        axis: {
          color: theme.colors.textMuted,
          fontSize: theme.typography.label,
        },
        chartRow: {
          flexDirection: "row",
          alignItems: "stretch",
          gap: theme.spacing.sm,
        },
        ticks: {
          width: 48,
          height: plotHeight,
          justifyContent: "space-between",
        },
        tick: {
          color: theme.colors.text,
          fontSize: theme.typography.label,
          textAlign: "right",
        },
        segments: {
          flexDirection: "row",
          justifyContent: "space-between",
          marginLeft: 56,
        },
        segment: {
          color: theme.colors.text,
          fontSize: theme.typography.label,
        },
      }),
    [plotHeight, theme],
  );

  return (
    <View
      style={styles.tile}
      accessibilityLabel="Wykres zużycia paliwa w litrach na 100 kilometrów"
    >
      <Text style={styles.title}>Zużycie paliwa</Text>
      <Text style={styles.axis}>Litry na 100 km</Text>
      <View style={styles.chartRow}>
        <View style={styles.ticks}>
          <Text style={styles.tick}>{formatFuelValue(12)}</Text>
          <Text style={styles.tick}>{formatFuelValue(8)}</Text>
          <Text style={styles.tick}>{formatFuelValue(4)}</Text>
        </View>
        <FuelPlot
          points={points}
          width={plotWidth}
          height={plotHeight}
          lineColor={theme.colors.text}
          gridColor={theme.colors.textMuted}
        />
      </View>
      <View style={styles.segments}>
        {points.map((point) => (
          <Text key={point.segmentNumber} style={styles.segment}>
            {point.segmentNumber}
          </Text>
        ))}
      </View>
      <Text style={styles.axis}>Odcinek</Text>
    </View>
  );
}

function FuelPlot({
  points,
  width,
  height,
  lineColor,
  gridColor,
}: {
  points: readonly FuelPoint[];
  width: number;
  height: number;
  lineColor: string;
  gridColor: string;
}) {
  const lastIndex = points.length - 1;
  const path = points
    .map((point, index) => {
      const x = lastIndex <= 0 ? 0 : (index / lastIndex) * width;
      const y = (1 - fuelValueToRatio(point.litersPer100Km)) * height;
      return `${index === 0 ? "M" : "L"} ${x} ${y}`;
    })
    .join(" ");

  return (
    <Svg width={width} height={height}>
      <Line x1={0} y1={0} x2={width} y2={0} stroke={gridColor} strokeWidth={1} />
      <Line x1={0} y1={height / 2} x2={width} y2={height / 2} stroke={gridColor} strokeWidth={1} />
      <Line x1={0} y1={height} x2={width} y2={height} stroke={gridColor} strokeWidth={2} />
      <Path d={path} stroke={lineColor} strokeWidth={4} fill="none" />
    </Svg>
  );
}
