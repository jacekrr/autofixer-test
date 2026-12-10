export interface RadioStation {
  id: string;
  name: string;
  programs: readonly string[];
}

export interface RadioPlayback {
  stationName: string;
  programName: string;
  stationIndex: number;
}
