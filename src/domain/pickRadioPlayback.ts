import type { RadioPlayback, RadioStation } from "../types/radio";
import type { RandomSource } from "../types/random";

export function pickRadioPlayback(
  stations: readonly RadioStation[],
  random: RandomSource,
  stationIndex?: number,
): RadioPlayback {
  if (stations.length === 0) {
    throw new Error("Katalog stacji jest pusty");
  }
  const index = stationIndex ?? random.nextInt(stations.length);
  const station = stations[index];
  if (station === undefined) {
    throw new Error("Nie udało się wybrać stacji");
  }
  if (station.programs.length === 0) {
    throw new Error("Wybrana stacja nie ma programu");
  }
  const program = station.programs[random.nextInt(station.programs.length)];
  if (program === undefined) {
    throw new Error("Nie udało się wybrać programu");
  }
  return {
    stationName: station.name,
    programName: program,
    stationIndex: index,
  };
}
