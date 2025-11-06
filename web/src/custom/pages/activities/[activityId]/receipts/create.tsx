import { Icon } from "@/components/icon";
import { Button } from "@/ui/button";
import { Card, CardContent } from "@/ui/card";
import { Input } from "@/ui/input";
import { Label } from "@/ui/label";
import { ScrollArea } from "@/ui/scroll-area";
import { useState, useEffect } from "react";
import { useNavigate, useParams, useLocation } from "react-router";

interface Product {
  id: string;
  name: string;
  quantity: number;
  price: number;
  totalPrice: number;
}

export default function CreateReceipt() {
  const navigate = useNavigate();
  const location = useLocation();
  const { activityId } = useParams<{ activityId: string }>();

  const imageUri = location.state?.imageUri;
  const ocrData = location.state?.ocrData;

  const [receiptName, setReceiptName] = useState("");
  const [date, setDate] = useState(new Date().toISOString().split("T")[0]);
  const [paidBy, setPaidBy] = useState("Jan Kowalski");
  const [category, setCategory] = useState("");

  const users = [
    "Jan Kowalski",
    "Anna Nowak",
    "Piotr Wiśniewski",
    "Maria Kowalczyk",
  ];

  const [products, setProducts] = useState<Product[]>([]);
  const [showAddModal, setShowAddModal] = useState(false);
  const [newProductName, setNewProductName] = useState("");
  const [newProductQuantity, setNewProductQuantity] = useState("1");
  const [newProductPrice, setNewProductPrice] = useState("0");

  useEffect(() => {
    if (ocrData) {
      console.log("📋 Otrzymane dane OCR:", ocrData);

      if (ocrData.storeName) {
        setReceiptName(ocrData.storeName);
        console.log("🏪 Ustawiono nazwę z OCR:", ocrData.storeName);
      }

      if (ocrData.date) {
        try {
          const dateObj = new Date(ocrData.date);
          const formattedDate = dateObj.toISOString().split("T")[0];
          setDate(formattedDate);
          console.log("📅 Ustawiono datę z OCR:", formattedDate);
        } catch (e) {
          console.warn("⚠️ Nie udało się sparsować daty:", ocrData.date);
        }
      }

      if (ocrData.category) {
        setCategory(ocrData.category);
        console.log("🏷️ Ustawiono kategorię z OCR:", ocrData.category);
      }

      if (Array.isArray(ocrData.products) && ocrData.products.length > 0) {
        const importedProducts: Product[] = ocrData.products.map(
          (product: any, index: number) => ({
            id: `ocr-${index}-${Date.now()}`,
            name: product.name || product.description || `Produkt ${index + 1}`,
            quantity: parseFloat(product.quantity) || 1,
            price: parseFloat(product.price) || 0,
            totalPrice:
              (parseFloat(product.quantity) || 1) *
              (parseFloat(product.price) || 0),
          })
        );

        setProducts(importedProducts);
        console.log(
          "🛒 Importowano produkty z OCR:",
          importedProducts.length,
          "szt"
        );
        console.table(importedProducts);
      }
    }
  }, [ocrData]);

  const updateProduct = (
    id: string,
    field: keyof Product,
    value: string | number
  ) => {
    setProducts(
      products.map((product) => {
        if (product.id === id) {
          const updatedProduct = { ...product, [field]: value };

          if (field === "quantity" || field === "price") {
            const quantity =
              field === "quantity"
                ? (value as number)
                : updatedProduct.quantity;
            const price =
              field === "price" ? (value as number) : updatedProduct.price;
            updatedProduct.totalPrice = quantity * price;
          }

          return updatedProduct;
        }
        return product;
      })
    );
  };

  const addProduct = () => {
    if (!newProductName.trim()) {
      alert("Podaj nazwę produktu");
      return;
    }

    const quantity = parseFloat(newProductQuantity) || 0;
    const price = parseFloat(newProductPrice) || 0;

    const newProduct: Product = {
      id: Date.now().toString(),
      name: newProductName.trim(),
      quantity,
      price,
      totalPrice: quantity * price,
    };

    setProducts([...products, newProduct]);
    setShowAddModal(false);
    setNewProductName("");
    setNewProductQuantity("1");
    setNewProductPrice("0");
  };

  const removeProduct = (id: string) => {
    if (confirm("Czy na pewno chcesz usunąć ten produkt?")) {
      setProducts(products.filter((product) => product.id !== id));
    }
  };

  const totalAmount = products.reduce(
    (sum, product) => sum + product.totalPrice,
    0
  );

  const handleSave = () => {
    if (!receiptName.trim()) {
      alert("Podaj nazwę paragonu");
      return;
    }

    console.log("💾 Zapisuję paragon:", {
      nazwa: receiptName,
      data: date,
      zaplacilOsoba: paidBy,
      kategoria: category,
      produkty: products,
      sumaCalkowita: totalAmount,
    });

    alert("Paragon został zapisany");
    navigate(`/activities/${activityId}/receipts`);
  };

  return (
    <div className="flex flex-col h-screen">
      <div className="flex items-center justify-between p-4 border-b">
        <div className="flex items-center gap-4">
          <Button variant="ghost" size="icon" onClick={() => navigate(-1)}>
            <Icon icon="mdi:arrow-left" size={24} />
          </Button>
          <h1 className="text-lg font-semibold text-primary">Utwórz paragon</h1>
        </div>
      </div>

      <ScrollArea className="flex-1">
        <div className="p-4 space-y-4">
          {imageUri && (
            <Card>
              <CardContent className="p-3">
                <img
                  src={imageUri}
                  alt="Paragon"
                  className="w-full h-48 object-contain bg-gray-100 dark:bg-gray-900 rounded"
                />
              </CardContent>
            </Card>
          )}

          <Card>
            <CardContent className="p-4 space-y-4">
              <h2 className="text-base font-semibold">Podstawowe informacje</h2>

              <div className="space-y-2">
                <Label>Nazwa paragonu</Label>
                <Input
                  value={receiptName}
                  onChange={(e) => setReceiptName(e.target.value)}
                  placeholder="Wpisz nazwę"
                />
              </div>

              <div className="space-y-2">
                <Label>Data zakupu</Label>
                <div className="relative">
                  <Input
                    type="date"
                    value={date}
                    onChange={(e) => setDate(e.target.value)}
                    className="cursor-pointer [&::-webkit-calendar-picker-indicator]:absolute [&::-webkit-calendar-picker-indicator]:w-full [&::-webkit-calendar-picker-indicator]:h-full [&::-webkit-calendar-picker-indicator]:opacity-0 [&::-webkit-calendar-picker-indicator]:cursor-pointer"
                  />
                  <Icon
                    icon="mdi:calendar"
                    size={20}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label>Zapłacił</Label>
                <select
                  className="w-full h-10 px-3 border rounded-md bg-background text-foreground [&>option]:bg-background [&>option]:text-foreground"
                  value={paidBy}
                  onChange={(e) => setPaidBy(e.target.value)}
                >
                  {users.map((user) => (
                    <option key={user} value={user}>
                      {user}
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-2">
                <Label>Kategoria</Label>
                <Input
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  placeholder="Kategoria"
                />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-4 space-y-4">
              <div className="flex justify-between items-center">
                <h2 className="text-base font-semibold">
                  Produkty ({products.length})
                </h2>
                <Button size="sm" onClick={() => setShowAddModal(true)}>
                  <Icon icon="mdi:plus" size={16} className="mr-1" />
                  Dodaj
                </Button>
              </div>

              {products.map((product, index) => (
                <Card key={product.id} className="border">
                  <CardContent className="p-3 space-y-3">
                    <div className="flex justify-between items-center">
                      <span className="text-sm font-semibold text-gray-500">
                        Produkt {index + 1}
                      </span>
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => removeProduct(product.id)}
                      >
                        <Icon
                          icon="mdi:delete-outline"
                          size={20}
                          className="text-red-500"
                        />
                      </Button>
                    </div>

                    <div className="space-y-2">
                      <Label>Nazwa produktu</Label>
                      <Input
                        value={product.name}
                        onChange={(e) =>
                          updateProduct(product.id, "name", e.target.value)
                        }
                        placeholder="Nazwa"
                      />
                    </div>

                    <div className="grid grid-cols-2 gap-2">
                      <div className="space-y-2">
                        <Label>Ilość</Label>
                        <Input
                          type="number"
                          value={product.quantity}
                          onChange={(e) =>
                            updateProduct(
                              product.id,
                              "quantity",
                              parseFloat(e.target.value) || 0
                            )
                          }
                        />
                      </div>

                      <div className="space-y-2">
                        <Label>Cena jedn.</Label>
                        <Input
                          type="number"
                          step="0.01"
                          value={product.price}
                          onChange={(e) =>
                            updateProduct(
                              product.id,
                              "price",
                              parseFloat(e.target.value) || 0
                            )
                          }
                        />
                      </div>
                    </div>

                    <div className="space-y-2">
                      <Label>Suma</Label>
                      <div className="h-10 px-3 border rounded-md bg-background flex items-center justify-end">
                        <span className="font-semibold">
                          {product.totalPrice.toFixed(2)} zł
                        </span>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}

              {products.length === 0 && (
                <p className="text-center text-gray-500 py-6">
                  Brak produktów. Dodaj pierwszy produkt.
                </p>
              )}
            </CardContent>
          </Card>
          <Card className="bg-primary text-white">
            <CardContent className="p-5 flex justify-between items-center">
              <span className="text-lg font-semibold">Suma całkowita</span>
              <span className="text-2xl font-bold">
                {totalAmount.toFixed(2)} zł
              </span>
            </CardContent>
          </Card>

          <Button className="w-full" size="lg" onClick={handleSave}>
            Zapisz paragon
          </Button>
        </div>
      </ScrollArea>

      {showAddModal && (
        <div className="fixed inset-0 bg-black/50 flex items-end justify-center z-50">
          <Card className="w-full max-w-2xl rounded-t-3xl max-h-[80vh] overflow-hidden">
            <CardContent className="p-0">
              <div className="flex justify-between items-center p-5 border-b">
                <h3 className="text-lg font-semibold">Dodaj nowy produkt</h3>
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => setShowAddModal(false)}
                >
                  <Icon icon="mdi:close" size={24} />
                </Button>
              </div>

              <div className="p-5 space-y-4">
                <div className="space-y-2">
                  <Label>Nazwa produktu</Label>
                  <Input
                    value={newProductName}
                    onChange={(e) => setNewProductName(e.target.value)}
                    placeholder="Wpisz nazwę produktu"
                  />
                </div>

                <div className="space-y-2">
                  <Label>Ilość</Label>
                  <Input
                    type="number"
                    value={newProductQuantity}
                    onChange={(e) => setNewProductQuantity(e.target.value)}
                  />
                </div>

                <div className="space-y-2">
                  <Label>Cena jedn.</Label>
                  <Input
                    type="number"
                    step="0.01"
                    value={newProductPrice}
                    onChange={(e) => setNewProductPrice(e.target.value)}
                  />
                </div>

                <div className="space-y-2">
                  <Label>Suma</Label>
                  <div className="h-10 px-3 border rounded-md bg-background flex items-center justify-end">
                    <span className="text-lg font-bold text-primary">
                      {(
                        (parseFloat(newProductQuantity) || 0) *
                        (parseFloat(newProductPrice) || 0)
                      ).toFixed(2)}{" "}
                      zł
                    </span>
                  </div>
                </div>
              </div>

              <div className="flex gap-3 p-5 border-t">
                <Button
                  variant="outline"
                  className="flex-1"
                  onClick={() => setShowAddModal(false)}
                >
                  Anuluj
                </Button>
                <Button className="flex-1" onClick={addProduct}>
                  Dodaj produkt
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
}
