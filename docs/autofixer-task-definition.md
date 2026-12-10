1. Definicja zadania.
- **Zadanie**: Protoyp aplikacji Autofixer dla Android Auto.
- **Opis ogólny aplikacji**: 
	- Aplikacja wyświetla się na komputerze pokładowym samochodu bądź innym urządzeniu z Android
	- Prezentuje stan techniczny samochodu z możliwością propozycji sprzedaży powiązanych produktów
	- Umożliwia szybkie zorientowanie się w stanie samochodu i decyzje zakupowe

2. Wymagania techniczne.
- React Native z Expo, TypeScript.
- Uruchamia się w emulatorze iOS albo Android (npx expo start).
- To prototyp. Bez backendu i logowania. Dane lokalnie (np. plik JSON z danymi przykładowymi, mock generujący dane itp).

3. Ekran główny - pokazuje JEDEN kafelek i przyciski na dole:
- Po otwarciu kierowca widzi kafelek główny który wizualnie pokazuje stan samochodu:
	- zielony - wszystko w normie, można jechać
	- pomarańczowy - jazda bezpieczna, ale wymaga uwagi
	- czerwony - awaria, jazda niebezpieczna, zatrzymaj się
	- na kafelku głównym tylko ikonki albo pojedyncze słowa, bez rozpraszania uwagi!!!
- Kafelek ostrzeżeń
	- koloru ostrzeżenia (pomarańczowy/czerwony)
	- szczegółowy opis a nie tylko ikony
	- dla niektórych problemów zawiera przycisk -> Kup części, co włącza kafelek z produktami ale zainicjalizowany konkretnym produktem
- Kafelek pogoda
	- zawiera dużą ikonkę pokazującą pogodę (słońce, chmura, chmura z deszczem, śnieg itp.)
	- dopisek z zagrożeniami jeśli występują (np. uwaga - możliwe oblodzenia, albo mgła)
	- kolor zależny od tego czy pogoda bezpieczna do jazdy: zielony, pomarańczowy, czerwony
- kafelek radio
	- napisana nazwa stacji
	- napisana aktualna nazwa programu/piosenki
	- dwa przyciski do zmiany stacji
- kafelek produkty
	- wyświetla jeden produkt, jaki to zależy od kontekstu, jeśli użytkownik otworzył bez kontekstu: losowy
	- wyświetlanie produktu oznacza obrazek, nazwę 
	- obrazek i nazwa to linki do przeglądarki, na razie wpisz google.com z wyszukiwaniem nazwy
	- dwa przyciski przesuwające produkty z katalogu
- na dole przyciski (lista zmienna zależnie od sytuacji)
	- home - w każdej sytuacji wraca do kafelka głównego
	- ostrzeżenia/problemy - pojawia się jeśli kafelek główny w stanie innym niż zielony i wyświetla kafelek szczegółów
	- pogoda - wyświetla kafelek z informacją o pogodzie
	- radio - wyświetla kafelek sterujący radiem
	- produkty - wyświetla kafelek z produktami

To jest prototyp - wszystkie dane losowe/wygenerowane ale część z nich obowiązkowo w lokalnych plikach json:
 - stałe listy (np. warunki pogodowe)
 - katalog produktów
 - stacje radiowe

4. Działanie prototypu
- Interakcje opisane w punkcie 3.
- Otwieranie kafelków generuje losowe dane
- Szanse na awarie na kafelku głównym - co 30 sekund losuj inne warunki

5. Przyciski i drawer
- Po kliknięciu przycisku wysuwa się drawer (panel od dołu albo z boku) - nazwany wyżej kafelkiem.
- Animacja: płynna, z wyczuciem (np. sprężyste otwieranie, zamykanie gestem, animowane pojawianie się elementów).
- Haptyka (np. expo-haptics): przy otwarciu, zamknięciu i tam, gdzie dodaje wrażenia.
- Sposób zmiany kafelka z punktu 5 uzupełnia punkt 8: zawsze widać jeden kafelek, najpierw stary wyjeżdża, potem nowy wjeżdża.
Możesz użyć dowolnych bibliotek, np. react-native-reanimated, react-native-gesture-handler, @gorhom/bottom-sheet, expo-haptics, react-native-svg, @shopify/react-native-skia, victory-native.

6. Wizualizacja i estetyka
- Używaj prostej estetyki (aplikacja nie może męczyć wzroku, brak przesycenia elementami) ale profesjonalnej i estetycznej
- Preferuj użyteczność nad estetykę
- Duża responsywność
- Od początku zakładaj centralizację wizualizacji tak aby łatwo można było wprowadzić skórki zmieniające wygląd aplikacji (nie hardkoduj!)
- Pamietaj o spójności wizualnej i zaplanuj sensowną hierarchię.

7. Obrazki i ikony.
- Obrazki i ikony w prototypie biorą się z zasobów na licencji CC0 (domena publiczna).
- Ikony Google Material nie spełniają tego warunku: oficjalny zestaw jest na licencji Apache 2.0 (https://github.com/google/material-design-icons). Nie używamy ich.
- Używamy zestawu Linea Iconset (autor Dario Ferrando, licencja CC0 1.0) oraz, tam gdzie Linea nie ma znaku samochodowego, zestawu Maki (autor Mapbox, licencja CC0 1.0).
- Każdy użyty plik jest zapisany lokalnie. W dokumentacji planu i w pliku źródeł obok ikon podane jest: co to jest, z jakiego zestawu i z jakiego adresu pochodzi. Aplikacja nie dociąga ikon z internetu w czasie działania.
- Szczegółowa lista plików jest w `docs/plan-implementacji.md`, w części „Ikony i ich pochodzenie”.

8. Jeden kafelek i zmiana kafelka.
- Zawsze widać dokładnie jeden kafelek. Gdy żaden nie jest wybrany, widać kafelek główny.
- Zmiana kafelka nie jest natychmiastowym podmienieniem. Najpierw obecny kafelek wyjeżdża poza ekran, a zaraz potem nowy wjeżdża. Między wyjazdem a wjazdem nie ma pauzy.
- Wyjazd trwa około 180 ms, wjazd około 200 ms. Całość trwa poniżej pół sekundy, żeby kierowca nie został z pustym ekranem.
- Kierunek: stary kafelek zjeżdża w dół, nowy wjeżdża z góry. Dotyczy to także powrotu do kafelka głównego.

9. Język na ekranie.
- Napisy są pełnymi słowami po polsku. Bez żargonu i bez skrótów, które trzeba zgadywać.
- Przycisk opisany w punkcie 3 jako „home” ma na ekranie etykietę „Główny”.
- Słowa na kafelku stanu: „Norma”, „Uwaga”, „Stop”.
- Nowy przycisk i kafelek nazywają się „Zużycie paliwa”, bez skracania tej nazwy.

10. Gesty.
- Gest w dół zamyka aktywny kafelek i pokazuje kafelek główny. Na kafelku głównym gest w dół nic nie zmienia.
- Gest w lewo robi to samo co przycisk w lewo. Gest w prawo robi to samo co przycisk w prawo.
- Takie przyciski są na kafelku radia (zmiana stacji) i na kafelku produktów (zmiana produktu). Na pozostałych kafelkach ruch w bok nic nie zmienia.
- Gesty są liczone na całej powierzchni kafelka, nie na małym uchwycie.
- Ruch musi mieć co najmniej 80 punktów albo być wyraźnym pociągnięciem. Krótszy ruch jest ignorowany, żeby wstrząsy w aucie nie przełączały ekranu.
- Jeden gest robi jedną rzecz. Jeśli palec przejechał dalej w bok niż w dół, liczy się lewo albo prawo. Jeśli dalej w dół niż w bok, kafelek się zamyka. Ruch w górę nic nie zmienia.
- Przyciski zostają. Gest jest drugą drogą do tego samego skutku. Cele dotykowe mają co najmniej 56 na 56 punktów.

11. Kafelek „Zużycie paliwa”.
- Na dolnym pasku jest zawsze widoczny przycisk „Zużycie paliwa”.
- Kafelek pokazuje jeden wykres liniowy. Dane są losowane przy każdym otwarciu kafelka i nie zmieniają się, dopóki kafelek jest otwarty.
- Wykres ma 8 punktów. Każdy punkt to zużycie na kolejnym odcinku jazdy, od 4,0 do 12,0 litrów na 100 km.
- Oś pozioma jest podpisana „Odcinek” (numery 1–8). Oś pionowa jest podpisana „Litry na 100 km”.
- Na tym kafelku nie ma przycisków w lewo i w prawo.
- Wykres jest rysowany biblioteką `react-native-svg` (linia, osie, podpisy). Aktualna biblioteka `victory-native` wymaga pakietu graficznego, którego nie ma w Expo Go, i wymuszałaby osobną kompilację aplikacji. Dlatego jej nie używamy.

