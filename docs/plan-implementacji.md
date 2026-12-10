# Plan implementacji — Autofixer

Prototyp kokpitu samochodowego. Jeden ekran, zawsze dokładnie jeden kafelek, dane zapisane w projekcie. Ten dokument jest kontraktem na punkty 2–4. Implementacja startuje dopiero po zatwierdzeniu planu.

Opis jest pisany pełnymi zdaniami. Nazwy plików i bibliotek zostają, bo wskazują konkretny element, i przy pierwszym użyciu jest powiedziane, do czego służą.

Źródła wymagań:

- `docs/autofixer-task-definition.md` — co aplikacja robi
- `.cursor/rules/autofixer-ts.mdc` — jak powstaje kod

## 1. Cel i granice

Aplikacja pokazuje stan auta i pozwala jednym ruchem przejść do usterek, pogody, radia, zużycia paliwa albo katalogu części. Ma być czytelna w kabinie: duży tekst, wysoki kontrast, pełne słowa zamiast skrótów, cele dotykowe co najmniej 56×56 punktów.

To nie jest integracja z natywnym Android Auto (Car App Library). To aplikacja Expo uruchamiana w emulatorze Androida albo iOS przez `npx expo start`, ułożona jak ekran komputera pokładowego.

Poza zakresem:

- backend, logowanie, płatności, koszyk, mapa
- prawdziwy tuner radiowy i sieć pogodowa
- osobne ekrany nawigacji
- tryb kierowcy z blokadą interakcji w czasie jazdy
- biblioteka wykresów `victory-native` i pakiet rysunkowy Skia: wykres zużycia paliwa rysujemy linią w `react-native-svg`, bez osobnej kompilacji aplikacji

## 2. Założenia do zatwierdzenia

Poniższe decyzje nie wynikają wprost z definicji. Są jawne, żeby można je odrzucić przed kodem.

1. **Zawsze widać jeden kafelek.** Gdy żaden nie jest wybrany, widać kafelek główny ze stanem auta. Nowy kafelek nie kładzie się na starym. Najpierw obecny wyjeżdża poza ekran (około 180 ms), a zaraz potem nowy wjeżdża (około 200 ms). Między nimi nie ma pauzy. Całość trwa poniżej pół sekundy. Stary kafelek zjeżdża w dół, nowy wjeżdża z góry.
2. **„Główny” wraca do stanu auta.** Przycisk „Główny” oraz gest w dół robią tę samą zmianę: obecny kafelek wyjeżdża, kafelek główny wjeżdża. Samo wejście na kafelek główny nie losuje nowego stanu. Na kafelku głównym gest w dół nic nie zmienia.
3. **Stan auta ma własne tempo.** Przy starcie i co 30 sekund losowany jest nowy zestaw usterek. Kafelek usterek pokazuje ten aktualny zestaw, a nie osobne losowanie przy otwarciu. Inaczej pasek i treść mogłyby się rozmijać.
4. **Pogoda, radio, produkty i zużycie paliwa losują się przy wejściu.** Nowy zestaw powstaje, gdy kafelek przechodzi z zamkniętego w otwarty. Powtórne dotknięcie już wybranego przycisku nie losuje ponownie. Zestaw zostaje do zamknięcia kafelka.
5. **Szansa stanu auta:** 50% norma (brak usterek), 30% uwaga (jedna usterka `attention`), 20% stop (jedna usterka `critical`). Puste wiadro danej wagi kończy się normą.
6. **Gdy losowanie wróci do normy w trakcie otwartych usterek**, kafelek usterek wyjeżdża, wjeżdża kafelek główny, a przycisk „Usterki” znika.
7. **„Kup części”** jest przy usterce, która w JSON ma `relatedProductId`. Otwiera kafelek produktów ustawiony na ten produkt. Strzałki katalogu dalej przesuwają cały katalog. Wejście z przycisku „Produkty” (bez tego kontekstu) startuje od losowej pozycji.
8. **Radio: strzałki zmieniają stację**, nie utwór w obrębie stacji. Po zmianie stacji wybierany jest jeden program z jej listy.
9. **Obrazki i ikony są plikami CC0 zapisanymi w projekcie.** Aplikacja nie pobiera ich z sieci w czasie działania. Ikony Google Material odpadają, bo ich licencja to Apache 2.0, nie CC0. Lista plików, zestawów i adresów jest w części „Ikony i ich pochodzenie”. Nazwa i obrazek produktu otwierają `https://www.google.com/search?q=` z zakodowaną nazwą produktu. Do otwarcia przeglądarki służy `Linking` z React Native.
10. **Język na ekranie jest polski i dosłowny.** Etykiety: Główny, Usterki, Pogoda, Radio, Zużycie paliwa, Produkty. Na kafelku stanu tylko ikona i jedno słowo: „Norma”, „Uwaga” albo „Stop”. Bez skrótów w rodzaju „RPM” albo „l/100 km” bez rozwinięcia. Oś wykresu mówi „Litry na 100 km”.
11. **Motyw dnia i nocy** jest zestawem nazwanych kolorów, nie kolorów wpisanych w kafelkach. Domyślnie noc. Jeden przycisk 56×56 punktów w cienkim pasku nad kafelkiem przełącza motyw. Nie leży na kolorowym polu stanu, bo tam wolno mieć tylko ikonę i jedno słowo.
12. **Stacje i tytuły audycji są fikcyjne.**
13. **Gest w lewo i w prawo odpowiada przyciskom w lewo i w prawo**, nie zmienia kafelka. Takie przyciski mają radio i produkty. Na kafelku głównym, usterkach, pogodzie i zużyciu paliwa ruch w bok nic nie robi.
14. **Gesty są liczone na całym kafelku.** Ruch krótszy niż 80 punktów i bez wyraźnego pociągnięcia jest ignorowany, żeby wstrząsy auta nie przełączały ekranu. Jeśli palec przejechał dalej w bok niż w dół, liczy się lewo albo prawo. Jeśli dalej w dół, kafelek się zamyka. Ruch w górę nic nie zmienia. Przyciski zostają obok gestów.

## 3. Decyzje techniczne

| Temat | Decyzja |
| --- | --- |
| SDK | Expo SDK 59 (aktualna stabilna linia, dokumentacja `docs.expo.dev/versions/v59.0.0`). React Native i React takie, jakie wygeneruje szablon. Dokumentacja SDK 59 podaje React Native 0.89 i React 19.3. Wersje zapisują się w `package.json` przy tworzeniu projektu, nie są wpisywane ręcznie. |
| Node | SDK 59 wymaga Node `>= 22.13`. Na tej maszynie jest Node `v24.13.0` i npm `11.6.2`. |
| Szablon | `blank-typescript`. Bez Expo Routera — aplikacja ma jeden ekran, a szablon `default` narzuciłby routing plikowy. |
| Nawigacja | Stan lokalny aktywnego kafelka. Bez React Navigation. |
| Język | TypeScript strict. Dodatkowo `noUncheckedIndexedAccess`. |
| Alias ścieżek | Importy względne. Bez nowej wtyczki aliasów. |
| Stan globalny | React context tylko dla motywu i dla stanu auta (tick 30 s). Reszta w hookach kafelków. Bez Reduxa i Zustand. |
| Losowość | `Math.random` wyłącznie w `src/services/randomSource.ts`. Funkcje domenowe dostają `RandomSource`. Komponenty go nie widzą. |
| JSON | Importowane tylko przez serwisy. Wejście traktowane jako `unknown` i sprawdzane strażnikami typów. Zły mock rzuca błąd ze ścieżką pliku — to dane autora prototypu, nie dane użytkownika. |
| Orientacja | `orientation: "default"` w konfiguracji Expo, układ działa w pionie i w poziomie. |
| Ograniczenie ruchu | Gdy system prosi o ograniczenie animacji, kafelek zmienia się krótkim prostym ruchem w tym samym czasie, bez sprężystego odbicia. |

Jeśli przy instalacji okaże się, że szablon `blank-typescript` bez dopisku wersji tworzy inny SDK niż 59, albo emulator nie uruchamia SDK 59, praca staje. Wersja nie jest obniżana po cichu.

## 4. Biblioteki

Wszystkie są w Expo Go dla SDK 59. Nie potrzeba `npx expo prebuild` ani dev clienta. Instalacja wyłącznie przez `npx expo install`, żeby wersje zgadzały się z SDK.

| Pakiet | Po co | Dlaczego nie sam React Native |
| --- | --- | --- |
| `expo-haptics` | Wibracja przy otwarciu, zamknięciu, zmianie stacji, zmianie produktu i „Kup części”. Wymaganie definicji. | RN nie ma API haptyki. |
| `react-native-reanimated` | Sprężyste wjechanie panelu i animowane wejście treści. | `Animated` słabo prowadzi gest ze sprężyną na wątku UI. |
| `react-native-worklets` | Wymagany partner Reanimated w SDK 59 (`npx expo install react-native-reanimated react-native-worklets`). | Osobno nie wnosi funkcji produktu. |
| `react-native-gesture-handler` | Zamknięcie panelu gestem w dół. Korzeń `GestureHandlerRootView`. | `PanResponder` jest mniej przewidywalny przy takim panelu. |
| `react-native-svg` | Wyświetla zapisane ikony SVG i rysuje wykres zużycia paliwa (linia, osie, podpisy). | Sam React Native nie rysuje ścieżek SVG. |
| `react-native-safe-area-context` | Pasek i kafelek nie wchodzą pod systemowy pasek i wycięcie. | Sam `SafeAreaView` z RN jest gorszym źródłem insetów. Jeśli szablon już go ma, nie instalujemy drugi raz. |

Świadomie pominięte, mimo że definicja podaje je jako przykłady:

- `@gorhom/bottom-sheet` — kafelek ma wyjechać w całości i zrobić miejsce następnemu, a nie zostać arkuszem wysuniętym nad telefonem. Wyjazd i gest da się zrobić bibliotekami animacji już wymienionymi wyżej. Ta biblioteka nie jest też gwarantowana w Expo Go.
- `victory-native` w aktualnej wersji 44 oraz pakiet `react-native-skia` 2.15 — wykres wymagałby osobnej kompilacji aplikacji, bo Expo Go ma inny pakiet rysunkowy (`@shopify/react-native-skia`). Zostajemy przy Expo Go i rysujemy wykres w `react-native-svg`.

Otwieranie przeglądarki: `Linking` z `react-native`, bez `expo-linking`, o ile szablon go nie doda sam.

## 5. Ekran i przepływy

Układ w każdej orientacji:

```
+----------------------------------+
|                        [motyw]   |
+----------------------------------+
|                                  |
|         jeden kafelek            |
|                                  |
+----------------------------------+
| Główny | Usterki? | Pogoda | Radio | Zużycie paliwa | Produkty |
+----------------------------------+
```

Pasek motywu jest osobnym rzędem nad kafelkiem i ma wysokość celu dotykowego. Kolorowe pole kafelka zaczyna się pod nim. Dolny pasek jest zawsze widoczny. Zmiana kafelka dzieje się tylko w środkowym polu.

„Usterki” jest w pasku tylko wtedy, gdy stan jest inny niż norma. „Zużycie paliwa” jest w pasku zawsze.

Na wąskim ekranie etykieta może zająć dwa wiersze, ale nie jest skracana. Wysokość przycisku zostaje co najmniej 56 punktów. Jeśli rząd się nie mieści, pasek dolny przewija się w bok. Przewijanie paska nie jest gestem kafelka.

```mermaid
flowchart TD
  start[Start aplikacji] --> roll[Losowanie stanu auta]
  roll --> home[Kafelek stanu]
  tick[Co 30 s nowe losowanie] --> home
  home --> bar[Pasek dolny]
  bar --> weather[Kafelek pogody]
  bar --> radio[Kafelek radia]
  bar --> fuel[Kafelek zużycia paliwa]
  bar --> products[Kafelek produktów]
  bar --> warnings[Kafelek usterek]
  warnings --> buy[Kup części z konkretnym produktem]
  buy --> products
  weather --> close[Główny albo gest w dół]
  radio --> close
  fuel --> close
  products --> close
  warnings --> close
  close --> home
```

Zachowanie przycisków:

| Przycisk | Widoczność | Skutek |
| --- | --- | --- |
| Główny | zawsze | obecny kafelek wyjeżdża, wjeżdża kafelek stanu |
| Usterki | stan wymaga uwagi albo nakazuje stop | kafelek usterek dla bieżącego losowania |
| Pogoda | zawsze | kafelek pogody, nowy zestaw przy otwarciu |
| Radio | zawsze | kafelek radia, nowa stacja i program przy otwarciu |
| Zużycie paliwa | zawsze | kafelek z wykresem, nowa seria przy otwarciu |
| Produkty | zawsze | kafelek produktu od losowej pozycji |

Każda zmiana kafelka używa tego samego ruchu: stary zjeżdża w dół przez około 180 ms, nowy wjeżdża z góry przez około 200 ms, bez pauzy między nimi.

Aktywny przycisk ma wyraźne wypełnienie. Nieaktywne przyciski pozostają czytelne. Minimalny cel dotykowy: 56×56 dp. Na wąskim ekranie etykieta może zejść do ikony z `accessibilityLabel`, wysokość 56 dp zostaje, rząd nie owija się na dwa poziomy.

Kafelek usterek:

- tło w kolorze najwyższej wagi (przy jednym problemie: pomarańcz albo czerwień)
- tytuł problemu i krótki opis, nie sama ikona
- przycisk „Kup części” tylko gdy jest powiązany produkt

Kafelek pogody:

- duża ikona warunków
- nazwa warunków
- linia zagrożenia tylko gdy JSON ją ma
- kolor kafelka: zielony / pomarańczowy / czerwony według `safety`

Kafelek radia:

- nazwa stacji, pod nią nazwa programu
- dwa przyciski: poprzednia i następna stacja, z zawijaniem listy
- gest w lewo robi to samo co lewy przycisk, gest w prawo to samo co prawy
- przy zmianie stacji kafelek zostaje; nazwa stacji i programu wyjeżdża w stronę gestu albo przycisku, nowa wjeżdża z przeciwnej strony; łącznie około 220 ms

Kafelek produktów:

- jedna pozycja: ikona i nazwa
- oba elementy otwierają wyszukiwanie Google
- dwa przyciski przesuwają katalog z zawijaniem
- gest w lewo robi to samo co lewy przycisk, gest w prawo to samo co prawy
- przy zmianie produktu kafelek zostaje na ekranie; stara treść wyjeżdża w stronę przycisku albo gestu, nowa wjeżdża z przeciwnej strony; łącznie około 220 ms

Kafelek zużycia paliwa:

- tytuł „Zużycie paliwa”
- jeden wykres liniowy z 8 punktami
- każdy punkt to zużycie na kolejnym odcinku, od 4,0 do 12,0 litrów na 100 km, z jednym miejscem po przecinku
- oś pozioma: „Odcinek” i numery 1–8
- oś pionowa: „Litry na 100 km”
- seria jest losowana przy otwarciu i stoi w miejscu do zamknięcia
- nie ma przycisków w lewo i w prawo, więc gest w bok nic nie robi

## 6. Dane lokalne

Pliki JSON w `src/mocks/`. Komponenty ich nie importują.

### `vehicle-issues.json`

Pola: `id`, `severity` (`attention` | `critical`), `title`, `description`, `relatedProductId` (`string` albo `null`).

| id | waga | produkt |
| --- | --- | --- |
| `cisnienie-opon` | attention | `opony` |
| `klocki-hamulcowe` | attention | `klocki` |
| `plyn-spryskiwaczy` | attention | `plyn` |
| `wycieraczki` | attention | `wycieraczki` |
| `filtr-kabinowy` | attention | `filtr` |
| `temperatura-silnika` | critical | `plyn-chlodniczy` |
| `akumulator` | critical | `akumulator` |
| `cisnienie-oleju` | critical | `olej` |
| `uklad-hamulcowy` | critical | `klocki` |
| `kontrolka-silnika` | critical | brak przycisku zakupu |

Opisy są jednozdaniowe, do odczytu w kabinie.

### `weather-conditions.json`

Pola: `id`, `label`, `icon`, `safety` (`safe` | `caution` | `danger`), `hazardNote` (`string` albo `null`).

Klucz `icon` nie jest rysunkiem. Wskazuje plik z części „Ikony i ich pochodzenie”:

- `sun` → `sun.svg`
- `cloud` → `cloud.svg`
- `rain` → `rain.svg`
- `fog` → `fog.svg`
- `wind` → `wind.svg`
- `storm` → `storm-sun.svg`
- `snow` → `snow.svg`
- `ice` → `snowflake.svg`

| id | bezpieczeństwo | zagrożenie |
| --- | --- | --- |
| słońce, zachmurzenie | safe | brak |
| deszcz | caution | śliska nawierzchnia |
| mgła | caution | ograniczona widoczność |
| silny wiatr | caution | boczne podmuchy |
| burza, śnieg, oblodzenie | danger | krótki komunikat w JSON |

### `radio-stations.json`

Pola: `id`, `name`, `programs` (co najmniej jeden string).

Pięć fikcyjnych stacji, po trzy programy: Trasa FM, Nocna Fala, Miasto 88, Auto Klasyka, Pogoda i Droga.

### `products.json`

Pola: `id`, `name`, `iconFile`. `iconFile` wskazuje lokalny plik z części „Ikony i ich pochodzenie”, nie adres w internecie.

Osiem pozycji: klocki hamulcowe, olej silnikowy, płyn do spryskiwaczy, akumulator, opony letnie, płyn chłodniczy, pióra wycieraczek, filtr kabinowy. Identyfikatory produktów są takie same jak `relatedProductId` usterek.

## 7. Architektura

```
App.tsx
src/
  types/          kontrakty domenowe, bez copy formatowanego ad hoc
  mocks/          JSON
  services/       odczyt JSON, RandomSource, haptyka, otwarcie URL
  domain/         czyste funkcje, bez Reacta
  format/         słowa statusu i URL wyszukiwania
  hooks/          stan gotowy dla widoku i proste akcje
  theme/          tokeny dnia i nocy, provider
  components/     układ, StyleSheet, onPress
  screens/        CockpitScreen
```

Zasady zależności:

- `components` i `screens` nie importują `src/mocks` ani `Math.random`, nie trzymają `setInterval` i nie liczą progów bezpieczeństwa
- `domain` i `format` nie importują Reacta
- hook składa serwis, domenę i formatowanie w gotowy model widoku
- stan auta, który zmienia się co 30 sekund, siedzi osobno; pogoda, radio, zużycie paliwa i produkty mają własny stan i nie rysują się ponownie co 30 sekund, gdy ich kafelek nie jest na ekranie

### Pliki

Typy:

- `src/types/safety.ts` — `DrivingSafety`
- `src/types/vehicle.ts`
- `src/types/weather.ts`
- `src/types/radio.ts`
- `src/types/product.ts`
- `src/types/tile.ts` — identyfikator kafelka, w tym `fuel`, oraz kontekst produktu
- `src/types/fuel.ts` — punkt wykresu zużycia
- `src/types/random.ts` — `RandomSource`
- `src/types/theme.ts`

Domena:

- `src/domain/deriveVehicleSafety.ts`
- `src/domain/rollVehicleCondition.ts`
- `src/domain/pickWeatherCondition.ts`
- `src/domain/pickRadioPlayback.ts`
- `src/domain/cycleIndex.ts`
- `src/domain/findProductIndex.ts`
- `src/domain/createFuelConsumptionSeries.ts`

Formatowanie:

- `src/format/formatSafetyWord.ts` — `safe` → „Norma”, `caution` → „Uwaga”, `danger` → „Stop”
- `src/format/formatFuelValue.ts` — liczba z jednym miejscem po przecinku, bez jednostki w samym formaterze liczby; jednostka jest osobnym napisem „Litry na 100 km”
- `src/format/productSearchUrl.ts`

Serwisy:

- `src/services/randomSource.ts`
- `src/services/loadVehicleIssues.ts`
- `src/services/loadWeatherConditions.ts`
- `src/services/loadRadioStations.ts`
- `src/services/loadProducts.ts`
- `src/services/haptics.ts`
- `src/services/openProductSearch.ts`

Hooki:

- `src/hooks/useVehicleCondition.ts` — interwał 30 s, sprzątanie w `useEffect`, pierwsze losowanie przy montowaniu
- `src/hooks/useCockpitNavigation.ts` — aktywny kafelek, kontekst produktu, otwórz / zamknij
- `src/hooks/useWeatherTile.ts`
- `src/hooks/useRadioTile.ts`
- `src/hooks/useProductTile.ts`
- `src/hooks/useFuelTile.ts`
- `src/hooks/useTheme.ts` — reeksport z providera, jeśli tak wyjdzie krócej

Widok:

- `src/screens/CockpitScreen.tsx` — składa pasek, kafelek stanu i panel
- `src/components/cockpit/BottomBar.tsx`
- `src/components/cockpit/TileStage.tsx` — jeden kafelek, wyjazd, wjazd i gesty
- `src/components/cockpit/ThemeToggle.tsx`
- `src/components/status/VehicleStatusTile.tsx`
- `src/components/warnings/WarningsTile.tsx`
- `src/components/weather/WeatherTile.tsx`
- `src/components/radio/RadioTile.tsx`
- `src/components/products/ProductTile.tsx`
- `src/components/fuel/FuelConsumptionTile.tsx` — tytuł i wykres
- `src/components/icons/Cc0Icon.tsx` — rysuje lokalny plik SVG kolorem z motywu
- `assets/icons/` — kopie plików CC0
- `assets/icons/ZRODLA.md` — ta sama lista pochodzenia co w tym planie
- `src/theme/nightTheme.ts`, `src/theme/dayTheme.ts`, `src/theme/ThemeProvider.tsx`, `src/theme/layoutScale.ts`

`layoutScale.ts` jest czystą funkcją: z szerokości i wysokości okna zwraca rozmiar słowa statusu i odstępy. Komponent nie liczy tego sam.

## 8. Kontrakty

```ts
type DrivingSafety = "safe" | "caution" | "danger";
type TileId = "home" | "warnings" | "weather" | "radio" | "fuel" | "products";

interface RandomSource {
  next(): number; // [0, 1)
  nextInt(upperExclusive: number): number;
}

interface VehicleIssue {
  id: string;
  severity: "attention" | "critical";
  title: string;
  description: string;
  relatedProductId: string | null;
}

interface VehicleCondition {
  safety: DrivingSafety;
  issues: readonly VehicleIssue[];
}

interface WeatherCondition {
  id: string;
  label: string;
  icon: "sun" | "cloud" | "rain" | "fog" | "wind" | "storm" | "snow" | "ice";
  safety: DrivingSafety;
  hazardNote: string | null;
}

interface RadioStation {
  id: string;
  name: string;
  programs: readonly string[];
}

interface RadioPlayback {
  stationName: string;
  programName: string;
  stationIndex: number;
}

interface Product {
  id: string;
  name: string;
  iconFile: string;
}

interface FuelPoint {
  segmentNumber: number;
  litersPer100Km: number;
}
```

Model widoku kafelka stanu, budowany w hooku:

```ts
interface VehicleStatusView {
  safety: DrivingSafety;
  word: string;
  iconFile: string;
}
```

Komponent statusu dostaje ten obiekt i tokeny koloru. Nie zna katalogu usterek.

## 9. Logika domenowa

`deriveVehicleSafety(issues)`:

- brak wpisów → `safe`
- którykolwiek `critical` → `danger`
- w przeciwnym razie → `caution`

`rollVehicleCondition(issues, random)`:

- dzieli katalog na `attention` i `critical`
- losuje próg 0,50 / 0,80
- wybiera jeden element ze wylosowanego wiadra przez `nextInt`
- zwraca `VehicleCondition` już z policzonym `safety`

Funkcja nie pamięta poprzedniego stanu. Przy ticku 30 s hook porównuje wynik z bieżącym stanem (`safety` i lista `id`). Gdy są identyczne, woła losowanie ponownie, najwyżej dwa dodatkowe razy. Trzeci wynik zostaje nawet wtedy, gdy się powtarza. Pierwsze losowanie przy starcie nie ma z czym się porównywać.

`pickWeatherCondition` i start radia używają `nextInt` na długości listy. Program stacji jest losowany z `programs`. Pusta lista programów nie przechodzi strażnika przy starcie serwisu.

`cycleIndex(current, length, direction)` zawija indeks. Używane przez radio i produkty.

`findProductIndex(products, productId)` zwraca indeks albo `-1`. Funkcja łącząca dane z widokiem przy `-1` bierze indeks 0, jeśli katalog nie jest pusty. Przycisk „Kup części” i tak nie powstaje, gdy identyfikator nie istnieje w katalogu — widok dostaje gotową flagę `canBuy`.

`createFuelConsumptionSeries(random)` zwraca 8 punktów. Numer odcinka to 1, 2, … 8. Zużycie jest losowane z zakresu od 4,0 do 12,0 litrów na 100 km i zaokrąglane do jednego miejsca po przecinku. Funkcja nie zna Reacta.

Zmiana stanu auta co 30 sekund nie resetuje otwartej pogody, radia, zużycia paliwa ani produktów. Resetuje tylko usterki i — jeśli nowy stan jest spokojny — wywozi ich kafelek i wwozi kafelek główny.

## 10. Motyw i hierarchia

Tokeny, nie kolory w komponentach. Ten sam zestaw kluczy w obu skórach:

- `background`, `surface`, `text`, `textMuted`, `bar`, `barActive`, `onBar`
- `safe`, `caution`, `danger`, `onSafety`
- `spacing`, `radius`, `touchTarget` (56)
- skala pisma: słowo statusu, tytuł, opis, etykieta przycisku

Noc jest domyślna: ciemne tło, jasny tekst, nasycone ale nie neonowe statusy. Dzień rozjaśnia tło i pasek, kolory statusów zostają na tyle ciemne, żeby biały `onSafety` trzymał kontrast.

Hierarchia:

1. Słowo i ikona stanu albo duża ikona pogody — największy element.
2. Nazwa stacji, nazwa produktu, tytuł usterki.
3. Opis, zagrożenie, nazwa programu.
4. Pasek akcji, stały na dole.

Kafelek stanu nie pokazuje opisu usterki. Kafelek stanu wypełnia się kolorem `safety`: zielony przy normie, pomarańczowy przy uwadze, czerwony przy stopie. Na tym polu są tylko ikona i jedno słowo w kolorze `onSafety`. Radio i produkty używają `surface`. Pogoda i usterki używają koloru `safety`, tak jak kafelek stanu.

Style powstają funkcją `createStyles(theme)` trzymaną w `useMemo`. `StyleSheet.create` na poziomie modułu nie może znać motywu.

## 11. Animacja, gest, haptyka

Zmiana kafelka, zarówno z przycisku, jak i ze udanego gestu w dół:

1. Widoczny kafelek zjeżdża w dół poza ekran. Czas około 180 ms.
2. Bez pauzy nowy kafelek wjeżdża z góry. Czas około 200 ms.
3. Łącznie poniżej pół sekundy. Ruch jest płynny i bez długiego odbicia, bo odbicie przedłużyłoby czas bez pełnej informacji.
4. W jednej chwili kierowca czyta jeden kafelek. Następny pojawia się na ekranie dopiero, gdy poprzedni już zjechał.

Zmiana stacji albo produktu nie zmienia kafelka. Zmienia się tylko środek:

1. Stara nazwa wyjeżdża w stronę gestu albo w stronę naciśniętego przycisku.
2. Nowa nazwa wjeżdża z przeciwnej strony.
3. Łącznie około 220 ms.

Gesty, jeden palec, cała powierzchnia kafelka. Punkt poniżej oznacza jednostkę niezależną od gęstości ekranu, w React Native zapisywaną jako dp:

- Ruch krótszy niż 80 punktów, który nie jest szybkim pociągnięciem, nic nie zmienia. Kafelek wraca na miejsce w około 160 ms. Dzięki temu wstrząs auta nie zamyka ekranu.
- Jeśli palec przejechał dalej w bok niż w dół, liczy się lewo albo prawo. Jeśli dalej w dół niż w bok, liczy się zamknięcie. Jeden gest nie robi obu rzeczy. Ruch w górę nic nie zmienia.
- Gest w dół na kafelku innym niż główny: kafelek jedzie za palcem. Po puszczeniu, gdy zjechał o więcej niż 25% wysokości albo pociągnięcie było szybkie, dojeżdża poza ekran i od razu wjeżdża kafelek główny. W przeciwnym razie wraca. Dopóki palec trzyma kafelek w połowie drogi, jego treść nadal widać.
- Gest w dół na kafelku głównym nic nie zmienia.
- Gest w lewo robi dokładnie to samo co przycisk w lewo. Gest w prawo robi dokładnie to samo co przycisk w prawo. Dotyczy to tylko radia i produktów.
- Na kafelku głównym, usterkach, pogodzie i zużyciu paliwa nie ma przycisków w lewo i w prawo, więc ruch w bok nic nie zmienia.
- Przyciski w lewo i w prawo mają co najmniej 56×56 punktów i odstęp co najmniej 16 punktów.

Wibracja (`expo-haptics`):

| Zdarzenie | Odczucie |
| --- | --- |
| wjazd kafelka | średnie stuknięcie |
| powrót do kafelka głównego, przyciskiem albo gestem | lekkie stuknięcie |
| zmiana stacji lub produktu | krótkie kliknięcie wyboru |
| „Kup części” | średnie stuknięcie |

Wibrację wywołujemy ze zwykłego kodu ekranu. Jeśli trzeba ją odpalić z kodu animacji, nazwę funkcji przerzucającej wywołanie bierzemy z typów zainstalowanej biblioteki animacji, a nie z pamięci. `src/services/haptics.ts` łapie błąd wywołania. Emulator bez wibratora nie może przerwać działania ekranu.

Przycisk paska: stan wybrany to wypełnienie kolorem, nie sama zmiana grubości liter.

## 12. Wydajność

- Licznik 30 sekund jest jeden, w `useVehicleCondition`, i jest zatrzymywany przy zamknięciu ekranu.
- Wspólny stan auta nie trzyma pogody, radia, zużycia paliwa ani produktu.
- W spoczynku na ekranie jest zbudowany tylko widoczny kafelek. Następny powstaje, gdy poprzedni już zjechał, więc pomiar co 30 sekund nie przerysowuje ukrytych kafelków.
- Pasek dostaje poziom bezpieczeństwa i identyfikator wybranego kafelka, nie cały katalog.
- Brak losowania i liczników w trakcie rysowania klatki.

## 13. Podział na kolejne punkty

### Punkt 2 — struktura

1. Utworzyć projekt Expo w tym katalogu szablonem `blank-typescript`, bez nadpisywania `docs/`, `.cursor/` i `.git/`. Katalog nie jest pusty; jeśli CLI odmówi, szablon powstaje obok i pliki projektu są przenoszone, a dokumenty zostają.
2. Ustawić nazwę aplikacji na Autofixer i orientację `default`.
3. Dodać `noUncheckedIndexedAccess`, jeśli szablon go nie ma. `strict` zostaje włączony.
4. Dodać pliki typów, JSON z katalogami z sekcji 6 oraz obiekty tokenów dnia i nocy.
5. Skopiować ikony z części „Ikony i ich pochodzenie” do `assets/icons/` i zapisać `assets/icons/ZRODLA.md` z tą samą listą. Przed kopiowaniem sprawdzić, że adres źródłowy zwraca plik. Nie podmieniać brakującego pliku inną ikoną po cichu.
6. Nie dodawać komponentów zwracających `null` ani pustych `TODO`. Hooki, serwisy, domena i widoki powstają w punkcie 3, gdy mają treść.
7. `App.tsx` szablonu nadal uruchamia pustą aplikację.
8. Sprawdzić `npx tsc --noEmit`.

### Punkt 3 — implementacja

Kolejność:

1. Zainstalować biblioteki z sekcji 4.
2. Serwisy odczytu JSON i `RandomSource`.
3. Funkcje domenowe i formatowanie.
4. Provider motywu, provider albo hook stanu auta.
5. Nawigacja kafelków i funkcje zestawów pogody, radia, produktów oraz zużycia paliwa.
6. Ikony, kafelki, pasek, zmiana kafelka, wykres, `CockpitScreen`.
7. Podmienić `App.tsx`: `GestureHandlerRootView`, safe area, motyw, ekran.
8. Dostroić czas wyjazdu i wjazdu oraz skalę pisma na szerokim i wąskim oknie. Czas całej zmiany kafelka zostaje poniżej pół sekundy.
9. `npx tsc --noEmit` oraz kontrola, że żaden komponent nie importuje `src/mocks`.

### Punkt 4 — uruchomienie

Osobny plik w `docs/` z krokami emulatora Androida i iOS oraz `npx expo start`. Nie powstaje w tym punkcie.

## 14. Weryfikacja po implementacji

- `npx tsc --noEmit` bez błędów
- start: widać tylko „Norma”, „Uwaga” albo „Stop”, pasek motywu i pasek dolny
- przy normie nie ma przycisku Usterki; przy uwadze i stopie jest
- po 30 sekundach stan potrafi się zmienić bez resetu otwartego radia, pogody, zużycia paliwa i produktu
- zmiana kafelka: stary zjeżdża, nowy wjeżdża, całość poniżej pół sekundy, widać jeden kafelek
- gest w dół wraca do kafelka głównego; na kafelku głównym nic nie robi
- gest w lewo i w prawo na radiu i produktach robi to samo co przyciski; na pozostałych kafelkach nic nie robi
- krótki ruch poniżej 80 punktów nie przełącza ekranu
- usterka z produktem otwiera właściwą część; usterka silnika nie ma „Kup części”
- nazwa i ikona produktu otwierają wyszukiwanie Google
- kafelek „Zużycie paliwa” pokazuje wykres 8 punktów z podpisami „Odcinek” i „Litry na 100 km”; ponowne otwarcie daje inną serię
- przełącznik motywu zmienia tło i tekst przez nazwane kolory, kolory nie są wpisane w kafelkach
- cele głównych akcji mają co najmniej 56 punktów
- każdy plik w `assets/icons/` jest wymieniony w `assets/icons/ZRODLA.md` razem z adresem źródłowym

## 15. Macierz wymagań

| Wymaganie | Miejsce |
| --- | --- |
| Expo, TypeScript, emulator, brak backendu | sekcje 3 i 13 |
| Jeden kafelek i pasek | sekcje 2 i 5 |
| Najpierw wyjazd, potem wjazd, krótko | sekcje 2, 5 i 11 |
| Zielony / pomarańczowy / czerwony, ikona i jedno słowo | sekcje 8, 10 i 16 |
| Usterki z opisem i „Kup części” | sekcje 5 i 6 |
| Pogoda: ikona, zagrożenie, kolor jazdy | sekcje 5, 6 i 16 |
| Radio: stacja, program, dwie strzałki, gest w bok | sekcje 5, 9 i 11 |
| Produkt: obraz, nazwa, Google, dwie strzałki, losowy albo z kontekstu | sekcje 2, 5, 9 i 16 |
| Zużycie paliwa: przycisk i losowy wykres | sekcje 5, 9 i 11 |
| Ikony CC0 z podanym plikiem i adresem | sekcja 16 |
| Pełne słowa, bez żargonu na ekranie | założenie 10 i sekcja 5 |
| JSON na pogodę, katalog i stacje | sekcja 6 |
| Losowanie przy otwarciu i co 30 s dla awarii | sekcje 2 i 9 |
| Gesty wygodne w aucie i wibracja | sekcja 11 |
| Spokojna estetyka, responsywność, skórki bez wpisanych kolorów | sekcje 10 i 12 |
| Warstwy typów, danych, funkcji łączących i cienkich widoków | sekcja 7 |

## 16. Ikony i ich pochodzenie

Ikony Google Material nie są używane. Oficjalne repozytorium [google/material-design-icons](https://github.com/google/material-design-icons) podaje licencję Apache 2.0, a nie CC0.

Bierzemy dwa zestawy na licencji CC0 1.0. Pliki są kopiowane do projektu. Aplikacja nie pobiera ich przy uruchomieniu.

**Linea Iconset**, autor Dario Ferrando, licencja CC0 1.0. Manifest zestawu podaje stronę `http://www.linea.io/`. Pliki bierzemy z kopii, w której leżą pojedyncze SVG i plik licencji: [thecreation/standard-icons](https://github.com/thecreation/standard-icons), gałąź `master`. Tekst licencji: [modules/linea-weather/LICENSE](https://github.com/thecreation/standard-icons/blob/master/modules/linea-weather/LICENSE). Ta sama licencja jest w pozostałych katalogach Linea. Adres pliku ma postać `https://raw.githubusercontent.com/thecreation/standard-icons/master/modules/<katalog>/icons/<plik>.svg`.

**Maki**, autor Mapbox, licencja CC0 1.0. Używamy go tylko tam, gdzie Linea nie ma znaku związanego z samochodem albo paliwem. Repozytorium: [mapbox/maki](https://github.com/mapbox/maki), gałąź `main`, katalog `icons`. Licencja: [LICENSE.txt](https://github.com/mapbox/maki/blob/main/LICENSE.txt). Adres pliku ma postać `https://raw.githubusercontent.com/mapbox/maki/main/icons/<plik>.svg`.

Linea nie ma osobnych znaków klocków, opon, wycieraczek ani kanistra oleju. Przy częściach używamy najbliższego istniejącego znaku CC0, a obok zawsze jest pełna nazwa produktu. Ikona nie jest jedyną informacją.

| Po co | Zestaw | Plik źródłowy | Kopia w projekcie |
| --- | --- | --- | --- |
| Przycisk „Główny” | Linea Basic | `linea-basic/icons/home.svg` | `assets/icons/linea/basic/home.svg` |
| Przycisk „Usterki” i słowo „Uwaga” | Linea Arrows | `linea-arrows/icons/exclamation.svg` | `assets/icons/linea/arrows/exclamation.svg` |
| Przycisk „Pogoda” i słońce | Linea Weather | `linea-weather/icons/sun.svg` | `assets/icons/linea/weather/sun.svg` |
| Przycisk „Radio” | Linea Music | `linea-music/icons/radio-portable.svg` | `assets/icons/linea/music/radio-portable.svg` |
| Przycisk „Produkty” | Linea Ecommerce | `linea-ecommerce/icons/cart.svg` | `assets/icons/linea/ecommerce/cart.svg` |
| Przycisk „Zużycie paliwa” | Maki | `icons/fuel.svg` | `assets/icons/maki/fuel.svg` |
| Słowo „Norma” | Linea Arrows | `linea-arrows/icons/circle-check.svg` | `assets/icons/linea/arrows/circle-check.svg` |
| Słowo „Stop” | Linea Music | `linea-music/icons/stop-button.svg` | `assets/icons/linea/music/stop-button.svg` |
| Motyw nocny | Linea Weather | `linea-weather/icons/moon.svg` | `assets/icons/linea/weather/moon.svg` |
| Przycisk w lewo | Linea Arrows | `linea-arrows/icons/left.svg` | `assets/icons/linea/arrows/left.svg` |
| Przycisk w prawo | Linea Arrows | `linea-arrows/icons/right.svg` | `assets/icons/linea/arrows/right.svg` |
| Zachmurzenie | Linea Weather | `linea-weather/icons/cloud.svg` | `assets/icons/linea/weather/cloud.svg` |
| Deszcz | Linea Weather | `linea-weather/icons/rain.svg` | `assets/icons/linea/weather/rain.svg` |
| Mgła | Linea Weather | `linea-weather/icons/fog.svg` | `assets/icons/linea/weather/fog.svg` |
| Silny wiatr | Linea Weather | `linea-weather/icons/wind.svg` | `assets/icons/linea/weather/wind.svg` |
| Burza | Linea Weather | `linea-weather/icons/storm-sun.svg` | `assets/icons/linea/weather/storm-sun.svg` |
| Śnieg | Linea Weather | `linea-weather/icons/snow.svg` | `assets/icons/linea/weather/snow.svg` |
| Oblodzenie | Linea Weather | `linea-weather/icons/snowflake.svg` | `assets/icons/linea/weather/snowflake.svg` |
| Klocki hamulcowe | Maki | `icons/car-repair.svg` | `assets/icons/maki/car-repair.svg` |
| Olej silnikowy | Maki | `icons/hardware.svg` | `assets/icons/maki/hardware.svg` |
| Płyn do spryskiwaczy | Maki | `icons/drinking-water.svg` | `assets/icons/maki/drinking-water.svg` |
| Akumulator | Maki | `icons/charging-station.svg` | `assets/icons/maki/charging-station.svg` |
| Opony letnie | Maki | `icons/car.svg` | `assets/icons/maki/car.svg` |
| Płyn chłodniczy | Linea Weather | `linea-weather/icons/drop.svg` | `assets/icons/linea/weather/drop.svg` |
| Pióra wycieraczek | Linea Weather | `linea-weather/icons/rain.svg` | już skopiowane jako deszcz |
| Filtr kabinowy | Linea Weather | `linea-weather/icons/wind.svg` | już skopiowane jako wiatr |

Deszcz i wiatr są użyte drugi raz przy częściach, bo w tych zestawach CC0 nie ma bliższego znaku wycieraczki ani filtra. Nazwa produktu stoi obok ikony.
