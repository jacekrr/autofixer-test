import { statusIconFile } from "../services/iconFiles";
import { formatSafetyWord } from "./formatSafetyWord";
import type { VehicleCondition, VehicleStatusView } from "../types/vehicle";

export function toVehicleStatusView(condition: VehicleCondition): VehicleStatusView {
  return {
    safety: condition.safety,
    word: formatSafetyWord(condition.safety),
    iconFile: statusIconFile[condition.safety],
  };
}
