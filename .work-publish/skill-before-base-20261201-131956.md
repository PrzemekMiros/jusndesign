---
name: opisy-produktow
description: Generowanie i optymalizacja opisów produktów w sklepie PrestaShop zgodnie z zasadami SEO.
---

# Instrukcja generowania opisów produktów

1. Przeczytaj w całości plik references/prompt.md.
2. Stosuj wszystkie zawarte w nim instrukcje.
3. Nie wymyślaj parametrów technicznych produktów.
4. Zachowaj wymagane formatowanie HTML.
5. Zweryfikuj zgodność wygenerowanego opisu z instrukcją.
6. Nie aktualizuj bazy danych bez zgody użytkownika.

## Zintegrowany proces

1. Oryginał CSV umieść w `produkty/source/`.
2. Jeżeli jest tylko jeden plik CSV, użyj go. Przy wielu plikach poproś o wybór i nie łącz ich.
3. Uruchom:
   `node produkty/scripts/process.mjs prepare`
4. Otrzymasz unikalny identyfikator operacji, kopię archiwalną i sumę SHA-256.
5. Po wygenerowaniu opisu zapisuj dane bieżąco do pliku CSV w `produkty/generated/`; nie nadpisuj poprzednich operacji ani wyników wznowienia.
6. Dla istniejących produktów aktualizuj PrestaShop w trybie produkcyjnym dopiero po odrębnej zgodzie użytkownika.
7. Po każdej aktualizacji pobierz ponownie dane produktu i zapisz ich rzeczywisty stan do dodatkowego pliku w `produkty/generated/`.
8. Automatycznie uruchom:
   `node produkty/scripts/process.mjs validate --source <źródło> --generated <plik> [--actual <rzeczywisty CSV>]`
9. Walidacja musi zapisać raporty w `produkty/reports/` i archiwizować wyniki operacji.

## Tryb testowy

Przed produkcyjnym użyciem uruchom:
`node produkty/scripts/test.mjs`

Tryb testowy nie aktualizuje tabel PrestaShop.