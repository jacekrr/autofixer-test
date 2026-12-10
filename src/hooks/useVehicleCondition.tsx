import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { rollNextVehicleCondition, rollVehicleCondition } from "../domain/rollVehicleCondition";
import { loadVehicleIssues } from "../services/loadVehicleIssues";
import { mathRandomSource } from "../services/randomSource";
import type { VehicleCondition } from "../types/vehicle";

const intervalMs = 30_000;

const VehicleConditionContext = createContext<VehicleCondition | null>(null);

function useVehicleConditionState(): VehicleCondition {
  const issues = useMemo(() => loadVehicleIssues(), []);
  const [condition, setCondition] = useState<VehicleCondition>(() =>
    rollVehicleCondition(issues, mathRandomSource),
  );

  useEffect(() => {
    const timer = setInterval(() => {
      setCondition((current) => rollNextVehicleCondition(issues, current, mathRandomSource));
    }, intervalMs);
    return () => {
      clearInterval(timer);
    };
  }, [issues]);

  return condition;
}

export function VehicleConditionProvider({ children }: { children: ReactNode }) {
  const condition = useVehicleConditionState();
  return (
    <VehicleConditionContext.Provider value={condition}>{children}</VehicleConditionContext.Provider>
  );
}

export function useVehicleCondition(): VehicleCondition {
  const condition = useContext(VehicleConditionContext);
  if (condition === null) {
    throw new Error("Stan auta jest dostępny tylko wewnątrz VehicleConditionProvider");
  }
  return condition;
}
