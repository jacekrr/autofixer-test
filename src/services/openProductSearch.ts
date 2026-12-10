import { Linking } from "react-native";
import { productSearchUrl } from "../format/productSearchUrl";

export async function openProductSearch(productName: string): Promise<void> {
  try {
    await Linking.openURL(productSearchUrl(productName));
  } catch {
    // Zostawiamy kafelek, gdy przeglądarka się nie otworzy.
  }
}
