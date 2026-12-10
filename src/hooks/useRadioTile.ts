import { useCallback, useMemo, useState } from "react";
import { cycleIndex } from "../domain/cycleIndex";
import { pickRadioPlayback } from "../domain/pickRadioPlayback";
import { loadRadioStations } from "../services/loadRadioStations";
import { mathRandomSource } from "../services/randomSource";
import type { RadioPlayback } from "../types/radio";

export interface RadioTileState {
  playback: RadioPlayback;
  go: (direction: -1 | 1) => void;
}

export function useRadioTile(): RadioTileState {
  const stations = useMemo(() => loadRadioStations(), []);
  const [playback, setPlayback] = useState<RadioPlayback>(() =>
    pickRadioPlayback(stations, mathRandomSource),
  );

  const go = useCallback(
    (direction: -1 | 1) => {
      setPlayback((current) =>
        pickRadioPlayback(
          stations,
          mathRandomSource,
          cycleIndex(current.stationIndex, stations.length, direction),
        ),
      );
    },
    [stations],
  );

  return { playback, go };
}
