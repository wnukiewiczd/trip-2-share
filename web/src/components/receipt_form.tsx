import React, { useState, ChangeEvent, FormEvent } from "react";

function UploadReceiptForm() {
  const [file, setFile] = useState<File | null>(null);

  const handleFileChange = (event: ChangeEvent<HTMLInputElement>) => {
    if (event.target.files && event.target.files.length > 0) {
      setFile(event.target.files[0]);
    }
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!file) {
      console.log("Nie wybrano pliku");
      return;
    }
    const receiptFormData = new FormData();
    receiptFormData.append("receipt_image", file);
    try {
      const receiptResponse = await fetch("http://localhost:8000/api/receipt/processData", {
        method: "POST",
        body: receiptFormData,
      });
      if (!receiptResponse.ok) {
        throw new Error("Błąd odpowiedzi z serwera: " + receiptResponse.status);
      }
      const data = await receiptResponse.json();
      console.log("Odpowiedź z backendu:", data);
    } catch (error) {
      console.error("Błąd podczas wysyłania pliku:", error);
    }
  };

  return (
    <div>
      <h1>Formularz uploadu paragonu</h1>
      <form onSubmit={handleSubmit}>
        <label>
          Wybierz zdjęcie paragonu:
          <input type="file" accept="image/*" onChange={handleFileChange} />
          <br />
        </label>
        <button type="submit">Wyślij zdjęciee</button>
      </form>
    </div>
  );
}

export default UploadReceiptForm;
