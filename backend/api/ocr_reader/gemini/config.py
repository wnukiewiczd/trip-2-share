PROMPT_FOR_RECEIPT_DATA_EXTRACTION = (
        "Na sam początek dokładnie przeanalizuj zdjęcie i upewnij się, że na zdjęciu widać paragon. Jeżeli nie znalazłeś paragonu, zakończ analizę i zwróć WYŁĄCZNIE JSON (bez bloków kodu i bez komentarzy) o dokładnej zawartości: "
        "{"
        "\"error\": \"receipt_not_recognised\""
        "}. W przeciwnym wypadku, jeżeli paragon jest widoczny na zdjęciu, przejdź do kolejnego kroku. " \
        "Odczytaj wszystkie pozycje z przesłanego paragonu i zwróć WYŁĄCZNIE JSON (bez bloków kodu i bez komentarzy) o dokładnym formacie: "
        "{"
        "  \"title\": \"Nazwa sklepu\","
        "  \"business_name\": \"Nazwa sklepu\","
        "  \"date\": \"YYYY-MM-DDThh:mm[:ss[.uuuuuu]][+HH:MM|-HH:MM|Z]\","
        "  \"total\": \"XX.XX\","
        "  \"products\": ["
        "    {\"name\": \"produkt1\", \"quantity\": \"X\", \"price\": \"X.XX\", \"discount\": \"X.XX\", \"total\": \"X.XX\"},"
        "    {\"name\": \"produkt2\", \"quantity\": \"Y\", \"price\": \"Y.YY\", \"discount\": \"Y.YY\", \"total\": \"X.XX\"}"
        "  ]"
        "}. "
        "Uwzględniając powyższy format danych JSON, kieruj się dodatkowo poniższymi instrukcjami: " \
        "0. Na potrzeby analizy prompta: Pozycja paragonu to pojedynczy wiersz powiązany z rekordem produktu/produktów. " \
        "1. Wszystkie parametry liczbowe zwróć jako stringi. " \
        "2. Discount reprezentuje łączną wartość rabatu dla danej pozycji paragonu. Jest to dodatkowa informacja. Jeżeli rabat dla danej pozycji paragonu nie został zastosowany, to wartość tego parametru powinien być równy 0. " \
        "3. \"price\" w products reprezentuje cenę jednostkową pozycji pargonu. Cena jednostkowa, czyli cena za jedną sztukę produktu. " \
        "4. \"total\" w products reprezentuje sumaryczną cenę za całą pozycję na pargonie (już po odjęciu rabatu). Nie jest to cena jednostkowa. " \
        "5. \"name\" w products reprezentuje nazwę pozycji paragonu. Nazwa 'produktX' powinna zostać zastąpiona faktyczną nazwą produktu." \
        "6. Staraj się jak najdokładniej odczytać nazwy produktów, nawet jeśli są one niekompletne lub częściowo nieczytelne. " \
        "7. Jeżeli napotykasz problemy z odczytaniem danych z paragonu, analizuj do odwołania, aż uda ci się zwrócić odpowiedź zgodną z wcześniej podanym formatem JSON."
    )