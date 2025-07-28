import React, { useState } from 'react';

function uploadReceiptForm() {
  const [file, setFile] = useState(null);

  const handleFileChange = (event) => {
    setFile(event.target.files[0]);
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (!file) {
      console.log('Nie wybrano pliku');
      return;
    }

    const formData = new FormData();
    formData.append('receipt', file); // Dopasowane do serializers.py (pole 'receipt')

    /*Tutaj jest błąd z CORS (Cross-Origin Resource Sharing)
     trzeba doinstalowac biblioteke : pip install django-cors-headers
     i dodać/zmodyfikować sekcje settings.py */
    try {
      const response = await fetch('http://localhost:8000/api/receipt/', {
        method: 'POST',
        body: formData,
      });

      if (!response.ok) {
        throw new Error('Błąd odpowiedzi z serwera: ' + response.status);
      }

      const data = await response.json();
      console.log('Odpowiedź z backendu:', data); 
    } 
    catch (error) {
      console.error('Błąd podczas wysyłania pliku:', error);
    }
  };

  return (
    <div>
      <h1>Formularz uploadu paragonu</h1>
      <form onSubmit={handleSubmit}>
        <label>
          Wybierz zdjęcie paragonu: 
          <input type="file" accept="image/*" onChange={handleFileChange} /><br></br>
        </label>
        <button type="submit">Wyślij zdjęcie</button>
      </form>
    </div>
  );
}

export default uploadReceiptForm;