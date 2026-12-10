import type { RadioStation } from "../types/radio";
import rawStations from "../mocks/radio-stations.json";
import { isRecord, readString } from "./mockJson";

const filePath = "src/mocks/radio-stations.json";

function readPrograms(value: unknown): readonly string[] {
  if (!Array.isArray(value) || value.length === 0) {
    throw new Error(`${filePath}: stacja musi mieć co najmniej jeden program`);
  }
  return value.map((program) => {
    if (typeof program !== "string" || program.trim().length === 0) {
      throw new Error(`${filePath}: nazwa programu musi być niepustym tekstem`);
    }
    return program;
  });
}

function readStation(value: unknown): RadioStation {
  if (!isRecord(value)) {
    throw new Error(`${filePath}: stacja musi być obiektem`);
  }
  return {
    id: readString(value, "id", filePath),
    name: readString(value, "name", filePath),
    programs: readPrograms(value.programs),
  };
}

export function loadRadioStations(): readonly RadioStation[] {
  if (!Array.isArray(rawStations) || rawStations.length === 0) {
    throw new Error(`${filePath}: katalog stacji jest pusty`);
  }
  return rawStations.map(readStation);
}
