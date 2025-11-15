PROMPT_FOR_RECEIPT_DATA_EXTRACTION = (
        "Odczytaj wszystkie pozycje z przesłanego paragonu i zwróć WYŁĄCZNIE JSON (bez bloków kodu i bez komentarzy) "
        "o dokładnym formacie: "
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
        "5. \"name\" w products reprezentuje nazwę pozycji paragonu. Nazwa 'produktX' powinna zostać zastąpiona faktyczną nazwą produktu."
    )