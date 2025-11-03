import { Icon } from "@/components/icon";
import { Button } from "@/ui/button";
import { Card, CardContent } from "@/ui/card";
import { Input } from "@/ui/input";
import { Label } from "@/ui/label";
import { ScrollArea } from "@/ui/scroll-area";
import { useState } from "react";
import { useNavigate, useParams } from "react-router";

interface Product {
  id: string;
  name: string;
  quantity: number;
  price: number;
  totalPrice: number;
}

export default function EditReceipt() {
  const navigate = useNavigate();
  const { activityId, receiptId } = useParams<{
    activityId: string;
    receiptId: string;
  }>();

  const [receiptName, setReceiptName] = useState("Biedronka - zakupy");
  const [date, setDate] = useState("2025-02-15");
  const [paidBy, setPaidBy] = useState("Jan Kowalski");
  const [category, setCategory] = useState("Żywność");

  const users = [
    "Jan Kowalski",
    "Anna Nowak",
    "Piotr Wiśniewski",
    "Maria Kowalczyk",
  ];

  const [products, setProducts] = useState<Product[]>([
    { id: "1", name: "Mleko 2%", quantity: 2, price: 3.49, totalPrice: 6.98 },
    {
      id: "2",
      name: "Chleb pszenny",
      quantity: 1,
      price: 4.5,
      totalPrice: 4.5,
    },
    {
      id: "3",
      name: "Masło extra",
      quantity: 1,
      price: 8.99,
      totalPrice: 8.99,
    },
    { id: "4", name: "Ser żółty", quantity: 1, price: 12.5, totalPrice: 12.5 },
    { id: "5", name: "Pomidory", quantity: 1, price: 5.99, totalPrice: 5.99 },
    { id: "6", name: "Ogórki", quantity: 2, price: 3.99, totalPrice: 7.98 },
    { id: "7", name: "Jabłka", quantity: 1, price: 6.5, totalPrice: 6.5 },
    {
      id: "8",
      name: "Sok pomarańczowy",
      quantity: 3,
      price: 5.99,
      totalPrice: 17.97,
    },
  ]);

  const [showAddModal, setShowAddModal] = useState(false);
  const [newProductName, setNewProductName] = useState("");
  const [newProductQuantity, setNewProductQuantity] = useState("1");
  const [newProductPrice, setNewProductPrice] = useState("0");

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
    navigate(-1);
  };

  return (
    <div className="flex flex-col h-screen">
      <div className="flex items-center justify-between p-4 border-b">
        <div className="flex items-center gap-4">
          <Button variant="ghost" size="icon" onClick={() => navigate(-1)}>
            <Icon icon="mdi:arrow-left" size={24} />
          </Button>
          <h1 className="text-lg font-semibold text-primary">Edytuj paragon</h1>
        </div>
      </div>

      <ScrollArea className="flex-1">
        <div className="p-4 space-y-4">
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

          <Button className="w-full text-lg font-semibold" onClick={handleSave}>
            Zapisz zmiany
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

                <div className="flex justify-between items-center p-4 rounded-lg">
                  <span className="font-medium">Suma</span>
                  <span className="text-xl font-bold text-primary">
                    {(
                      (parseFloat(newProductQuantity) || 0) *
                      (parseFloat(newProductPrice) || 0)
                    ).toFixed(2)}{" "}
                    zł
                  </span>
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
