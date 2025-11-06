import { Icon } from "@/components/icon";
import { Button } from "@/ui/button";
import { Card, CardContent } from "@/ui/card";
import { useState, useRef } from "react";
import { useNavigate, useParams } from "react-router";
import { extractReceiptData } from "@/custom/react-shared-temporary/api/services/receipt-service";

export default function UploadReceipt() {
  const navigate = useNavigate();
  const { activityId } = useParams<{ activityId: string }>();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [selectedImage, setSelectedImage] = useState<string | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);

  const handleFileSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (e) => {
      setSelectedImage(e.target?.result as string);
    };
    reader.readAsDataURL(file);
  };

  const handleUpload = async () => {
    if (!selectedImage) return;

    setIsProcessing(true);

    try {
      console.log("Wysyłam obraz do API...");

      const receiptData = await extractReceiptData({
        imageUri: selectedImage,
      });

      console.log("Dane z OCR otrzymane:", receiptData);

      navigate(`/activities/${activityId}/receipts/create`, {
        state: {
          imageUri: selectedImage,
          ocrData: receiptData.data,
        },
      });
    } catch (error) {
      console.error("Błąd podczas przetwarzania obrazu:", error);
      alert("Nie udało się przetworzyć paragonu. Sprawdź konsolę.");
    } finally {
      setIsProcessing(false);
    }
  };

  const handleRemoveImage = () => {
    setSelectedImage(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  return (
    <div className="flex flex-col h-screen">
      <div className="flex items-center justify-between p-4 border-b">
        <div className="flex items-center gap-4">
          <Button variant="ghost" size="icon" onClick={() => navigate(-1)}>
            <Icon icon="mdi:arrow-left" size={24} />
          </Button>
          <h1 className="text-lg font-semibold text-primary">Dodaj paragon</h1>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-6">
        <div className="max-w-2xl mx-auto space-y-6">
          {!selectedImage ? (
            <>
              <div className="text-center mb-8">
                <h2 className="text-xl font-semibold mb-2">
                  Wybierz zdjęcie paragonu z galerii
                </h2>
              </div>

              <Card
                className="border-2 border-dashed hover:border-primary transition-colors cursor-pointer"
                onClick={() => fileInputRef.current?.click()}
              >
                <CardContent className="p-12 text-center">
                  <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-primary/10 mb-4">
                    <Icon
                      icon="mdi:image-outline"
                      size={32}
                      className="text-primary"
                    />
                  </div>
                  <h3 className="text-lg font-semibold mb-2">
                    Wybierz z galerii
                  </h3>
                  <p className="text-sm text-gray-500">
                    Przeglądaj swoje zdjęcia
                  </p>
                </CardContent>
              </Card>

              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                onChange={handleFileSelect}
                className="hidden"
              />

              <Card className="bg-blue-50 dark:bg-blue-950 border-blue-200 dark:border-blue-800">
                <CardContent className="p-4">
                  <p className="text-sm text-blue-700 dark:text-blue-300 text-center">
                    Upewnij się, że paragon jest dobrze widoczny i czytelny
                  </p>
                </CardContent>
              </Card>
            </>
          ) : (
            <>
              <Card className="border-2">
                <CardContent className="p-0">
                  <img
                    src={selectedImage}
                    alt="Podgląd paragonu"
                    className="w-full h-96 object-contain bg-gray-100 dark:bg-gray-900"
                  />
                </CardContent>
              </Card>

              <div className="space-y-3">
                {isProcessing ? (
                  <div className="flex flex-col items-center py-6">
                    <Icon
                      icon="mdi:loading"
                      size={48}
                      className="text-primary animate-spin mb-3"
                    />
                    <p className="text-gray-500">Przetwarzanie...</p>
                  </div>
                ) : (
                  <>
                    <Button
                      className="w-full h-14"
                      size="lg"
                      onClick={handleUpload}
                    >
                      <Icon icon="mdi:upload" size={20} className="mr-2" />
                      Przetwórz paragon
                    </Button>

                    <Button
                      variant="outline"
                      className="w-full h-14"
                      size="lg"
                      onClick={handleRemoveImage}
                    >
                      Wybierz inne zdjęcie
                    </Button>
                  </>
                )}
              </div>

              <Card className="bg-blue-50 dark:bg-blue-950 border-blue-200 dark:border-blue-800">
                <CardContent className="p-4">
                  <p className="text-sm text-blue-700 dark:text-blue-300 text-center">
                    Automatycznie odczytamy produkty i ceny z paragonu
                  </p>
                </CardContent>
              </Card>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
