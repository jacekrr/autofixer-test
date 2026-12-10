import * as Haptics from "expo-haptics";

async function runHaptic(action: () => Promise<void>): Promise<void> {
  try {
    await action();
  } catch {
    // Emulator bez wibratora nie może przerwać ekranu.
  }
}

export function hapticImpactMedium(): void {
  void runHaptic(() => Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium));
}

export function hapticImpactLight(): void {
  void runHaptic(() => Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light));
}

export function hapticSelection(): void {
  void runHaptic(() => Haptics.selectionAsync());
}
