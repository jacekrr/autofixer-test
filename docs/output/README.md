# Uruchomienie Autofixer w emulatorze

Aplikacja to prototyp kokpitu samochodowego. Nie ma backendu ani logowania. Działa w Expo Go i używa Expo SDK 59.

Ten opis dotyczy emulatora. Na telefonie z zainstalowanym Expo Go w tej samej wersji SDK aplikacja też się otworzy, ale poniżej są kroki dla emulatora.

## Czego potrzebujesz

- Node.js w wersji 22.13 albo nowszej. Expo SDK 59 nie uruchomi się na starszym Node.
- npm, który jest instalowany razem z Node.js.
- Katalog projektu, ten, w którym leży plik `package.json`.

Sprawdzenie wersji Node:

```bash
node -v
```

Jeśli numer jest niższy niż 22.13, zainstaluj nowszego Node.js i otwórz terminal ponownie.

## Instalacja zależności

W katalogu projektu, jeden raz:

```bash
npm install
```

## Android

Emulator Androida działa na Windows, macOS i Linux. Potrzebny jest Android Studio.

1. Zainstaluj Android Studio.
2. W Android Studio otwórz Device Manager i utwórz urządzenie wirtualne, jeśli go jeszcze nie ma.
3. Uruchom to urządzenie i poczekaj, aż pokaże się pulpit Androida. Expo traktuje działający emulator jak podłączone urządzenie.
4. W katalogu projektu uruchom serwer:

```bash
npx expo start
```

5. Gdy w terminalu pojawi się menu, naciśnij klawisz `a`.

To samo robi jedno polecenie, bez czekania na menu:

```bash
npx expo start --android
```

Expo Go w emulatorze musi pasować do SDK 59. Gdy wersje się nie zgadzają, po naciśnięciu `a` Expo proponuje instalację pasującego Expo Go. Zgódź się na tę instalację. Nie używaj starszego Expo Go ze sklepu, jeśli sklep nie ma jeszcze wersji dla SDK 59.

Aplikacja może być obracana. W emulatorze obróć ekran do poziomu i do pionu. Układ ma działać w obu położeniach.

## iOS

Symulator iOS działa tylko na macOS, razem z Xcode. Na Windows tego emulatora nie uruchomisz.

1. Zainstaluj Xcode ze sklepu App Store.
2. Otwórz Xcode raz i dokończ instalację dodatkowych składników, o które poprosi.
3. W katalogu projektu na Macu:

```bash
npm install
npx expo start --ios
```

Możesz też najpierw uruchomić `npx expo start`, a potem nacisnąć klawisz `i`.

Expo Go w symulatorze też musi być w wersji dla SDK 59. Gdy pojawi się komunikat, że projekt nie pasuje do Expo Go, zaktualizuj Expo Go albo pozwól narzędziu Expo zainstalować zgodną wersję.

## Restart aplikacji, która już działa

Emulator i terminal z `npx expo start` zostaw włączone. Nie uruchamiaj serwera drugi raz.

1. Kliknij okno terminala, w którym działa Expo, żeby przyjmowało klawisze.
2. Naciśnij `r`.

Aplikacja w emulatorze ładuje się od początku. Ekran emulatora zostaje otwarty.

Gdy `r` nic nie zmienia, bo ekran w emulatorze stoi w miejscu:

- Na Androidzie zamknij Expo Go w emulatorze, a potem w tym samym terminalu naciśnij `a`.
- Na symulatorze iOS zamknij Expo Go, a potem naciśnij `i`.

## Co powinno być widać

Po otwarciu jest jeden kafelek stanu auta. Na nim jest tylko ikona i jedno słowo: Norma, Uwaga albo Stop. Nad kafelkiem jest przełącznik motywu. Na dole są przyciski: Główny, Pogoda, Radio, Zużycie paliwa i Produkty. Przycisk Usterki jest tylko wtedy, gdy stan nie jest zielony.

Dotknięcie przycisku zjeżdża bieżący kafelek w dół i wjeżdża następny. Gest w dół wraca do kafelka głównego. Na radiu i produktach gest w lewo i w prawo robi to samo co przyciski po bokach.

Wibracja na emulatorze często nic nie robi. Brak wibracji nie oznacza błędu aplikacji.

## Gdy ekran się nie otwiera

Wyczyść pamięć podręczną pakietu i uruchom serwer jeszcze raz:

```bash
npx expo start --clear
```

Potem ponownie naciśnij `a` na Androidzie albo `i` na symulatorze iOS.

Gdy emulator nie jest włączony, samo `npx expo start` pokaże kod i menu, ale nie otworzy aplikacji. Najpierw uruchom emulator, potem naciśnij `a` albo `i`.

## Testy logiki

Testy sprawdzają reguły bez uruchamiania emulatora: stan auta, losowanie usterek, pogody, radia i zużycia paliwa, zakup powiązanej części oraz kolejność kafelków. Nie obejmują wyglądu ani gestów.

W katalogu projektu:

```bash
npm test
```

Wynik jest poprawny, gdy na końcu widzisz informację, że wszystkie testy przeszły, a liczba niezaliczonych wynosi 0. Każdy niezaliczony test podaje nazwę reguły i oczekiwany wynik.

Pojedynczą grupę uruchomisz tak:

```bash
npx tsx --test --test-name-pattern "zużycie paliwa" src/domain/*.test.ts src/format/*.test.ts
```

Zamiast `zużycie paliwa` wpisz fragment nazwy testu, który chcesz zobaczyć.
