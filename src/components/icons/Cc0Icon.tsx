import { useMemo, useState } from "react";
import { StyleSheet, View } from "react-native";
import { SvgXml } from "react-native-svg";
import { readIconMarkup, tintSvg } from "../../services/tintSvg";

interface Props {
  iconFile: string;
  color: string;
  size: number;
}

export function Cc0Icon({ iconFile, color, size }: Props) {
  const [unreadable, setUnreadable] = useState(false);
  const xml = useMemo(() => {
    try {
      const next = tintSvg(readIconMarkup(iconFile), color);
      return next.includes("&") ? null : next;
    } catch {
      return null;
    }
  }, [color, iconFile]);
  const styles = useMemo(
    () =>
      StyleSheet.create({
        fallback: {
          width: size,
          height: size,
          borderRadius: size / 4,
          backgroundColor: color,
          opacity: 0.25,
        },
      }),
    [color, size],
  );

  if (unreadable || xml === null) {
    return <View style={styles.fallback} />;
  }

  return (
    <SvgXml
      xml={xml}
      width={size}
      height={size}
      fallback={<View style={styles.fallback} />}
      onError={() => setUnreadable(true)}
    />
  );
}
