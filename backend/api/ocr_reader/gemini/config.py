PROMPT_FOR_RECEIPT_DATA_EXTRACTION = (
        "Odczytaj wszystkie pozycje z przesłanego paragonu i zwróć WYŁĄCZNIE JSON (bez bloków kodu i bez komentarzy) "
        "o dokładnym formacie: "
        "{"
        "  \"title\": \"Nazwa sklepu\","
        "  \"business_name\": \"Nazwa sklepu\","
        "  \"date\": \"YYYY-MM-DDThh:mm[:ss[.uuuuuu]][+HH:MM|-HH:MM|Z]\","
        "  \"total\": \"XX.XX\","
        "  \"products\": ["
        "    {\"name\": \"produkt1\", \"quantity\": \"X\", \"price\": \"X.XX\", \"discount\": \"X.XX\"},"
        "    {\"name\": \"produkt2\", \"quantity\": \"Y\", \"price\": \"Y.YY\", \"discount\": \"Y.YY\"}"
        "  ]"
        "}. "
        "Wszystkie liczby (quantity, price, total) zwróć jako stringi. Pamietaj ze price ma byc jako cena za wszystkie sztuki danego produktu, a nie cena jednostkowa. " \
        "Tak samo sytuacja ma wygladac z discount - ma byc to laczna wartosc rabatu dla danej pozycji."
    )