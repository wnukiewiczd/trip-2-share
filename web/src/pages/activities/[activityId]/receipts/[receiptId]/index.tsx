import { Icon } from "@/components/icon";
import { Button } from "@/ui/button";
import { Card, CardContent } from "@/ui/card";
import { useNavigate, useParams } from "react-router";
import { lazy } from "react";
const Page403 = lazy(() => import("@/pages/sys/error/Page403"));

const receiptDetailsData = {
  1: {
    title: "Biedronka - zakupy",
    storeName: "Biedronka",
    date: "15 lutego 2025",
    category: "Żywność",
    paidBy: "Jan Kowalski",
    icon: "mdi:food",
    iconBg: "bg-teal-500",
    products: [
      { name: "Mleko 2%", quantity: 2, unitPrice: 3.49, total: 6.98 },
      { name: "Chleb pszenny", quantity: 1, unitPrice: 4.50, total: 4.50 },
      { name: "Masło extra", quantity: 1, unitPrice: 8.99, total: 8.99 },
      { name: "Ser żółty", quantity: 1, unitPrice: 12.50, total: 12.50 },
      { name: "Pomidory", quantity: 1, unitPrice: 5.99, total: 5.99 },
      { name: "Ogórki", quantity: 2, unitPrice: 3.99, total: 7.98 },
      { name: "Jabłka", quantity: 1, unitPrice: 6.50, total: 6.50 },
      { name: "Sok pomarańczowy", quantity: 3, unitPrice: 5.99, total: 17.97 },
    ],
  },
  2: {
    title: "Orlen - paliwo",
    storeName: "Orlen",
    date: "18 lutego 2025",
    category: "Transport",
    paidBy: "Anna Nowak",
    icon: "mdi:gas-station",
    iconBg: "bg-cyan-500",
    products: [
      { name: "Benzyna 95", quantity: 45, unitPrice: 6.89, total: 310.05 },
      { name: "Kawa", quantity: 2, unitPrice: 4.95, total: 9.90 },
    ],
  },
  3: {
    title: "Karnet narciarski",
    storeName: "Ośrodek narciarski",
    date: "18 lutego 2025",
    category: "Rozrywka",
    paidBy: "Piotr Wiśniewski",
    icon: "mdi:ski",
    iconBg: "bg-blue-500",
    products: [
      { name: "Karnet 1-dniowy", quantity: 5, unitPrice: 90.00, total: 450.00 },
    ],
  },
  4: {
    title: "Czynsz za luty",
    storeName: "Zarządca nieruchomości",
    date: "1 stycznia 2025",
    category: "Mieszkanie",
    paidBy: "Jan Kowalski",
    icon: "mdi:home",
    iconBg: "bg-blue-500",
    products: [
      { name: "Czynsz mieszkania", quantity: 1, unitPrice: 2500.00, total: 2500.00 },
    ],
  },
  5: {
    title: "Media - prąd i gaz",
    storeName: "PGE/PGNiG",
    date: "1 stycznia 2025",
    category: "Mieszkanie",
    paidBy: "Krzysztof Zieliński",
    icon: "mdi:lightning-bolt",
    iconBg: "bg-yellow-500",
    products: [
      { name: "Energia elektryczna", quantity: 1, unitPrice: 480.00, total: 480.00 },
      { name: "Gaz ziemny", quantity: 1, unitPrice: 370.00, total: 370.00 },
    ],
  },
  6: {
    title: "Internet",
    storeName: "Orange",
    date: "5 stycznia 2025",
    category: "Mieszkanie",
    paidBy: "Anna Nowak",
    icon: "mdi:wifi",
    iconBg: "bg-purple-500",
    products: [
      { name: "Abonament internetowy", quantity: 1, unitPrice: 89.00, total: 89.00 },
    ],
  },
  7: {
    title: "Sprzątanie",
    storeName: "Firma sprzątająca CleanHome",
    date: "15 stycznia 2025",
    category: "Usługi",
    paidBy: "Jan Kowalski",
    icon: "mdi:broom",
    iconBg: "bg-green-500",
    products: [
      { name: "Sprzątanie mieszkania", quantity: 1, unitPrice: 200.00, total: 200.00 },
    ],
  },
  8: {
    title: "Tort urodzinowy",
    storeName: "Cukiernia Słodki Kąsek",
    date: "20 stycznia 2025",
    category: "Jedzenie",
    paidBy: "Jan Kowalski",
    icon: "mdi:cake",
    iconBg: "bg-pink-500",
    products: [
      { name: "Tort czekoladowy 2kg", quantity: 1, unitPrice: 150.00, total: 150.00 },
      { name: "Świeczki urodzinowe", quantity: 1, unitPrice: 15.00, total: 15.00 },
      { name: "Babeczki", quantity: 10, unitPrice: 1.50, total: 15.00 },
    ],
  },
  9: {
    title: "Dekoracje",
    storeName: "Party Shop",
    date: "19 stycznia 2025",
    category: "Inne",
    paidBy: "Piotr Wiśniewski",
    icon: "mdi:balloon",
    iconBg: "bg-red-500",
    products: [
      { name: "Balony", quantity: 30, unitPrice: 2.00, total: 60.00 },
      { name: "Girlandy", quantity: 3, unitPrice: 15.00, total: 45.00 },
      { name: "Konfetti", quantity: 1, unitPrice: 15.00, total: 15.00 },
    ],
  },
  10: {
    title: "Alkohol",
    storeName: "Sklep monopolowy",
    date: "20 stycznia 2025",
    category: "Napoje",
    paidBy: "Maria Dąbrowska",
    icon: "mdi:bottle-wine",
    iconBg: "bg-purple-600",
    products: [
      { name: "Wino czerwone", quantity: 4, unitPrice: 35.00, total: 140.00 },
      { name: "Piwo kraftowe", quantity: 12, unitPrice: 8.00, total: 96.00 },
      { name: "Prosecco", quantity: 2, unitPrice: 45.00, total: 90.00 },
      { name: "Whisky", quantity: 1, unitPrice: 120.00, total: 120.00 },
    ],
  },
  11: {
    title: "Pizza",
    storeName: "Pizza Hut",
    date: "20 stycznia 2025",
    category: "Jedzenie",
    paidBy: "Tomasz Lewandowski",
    icon: "mdi:pizza",
    iconBg: "bg-orange-500",
    products: [
      { name: "Pizza Pepperoni L", quantity: 3, unitPrice: 45.00, total: 135.00 },
      { name: "Pizza Margherita L", quantity: 2, unitPrice: 38.00, total: 76.00 },
      { name: "Napoje 2L", quantity: 3, unitPrice: 9.00, total: 27.00 },
    ],
  },
  12: {
    title: "Lidl - zakupy tygodniowe",
    storeName: "Lidl",
    date: "10 stycznia 2025",
    category: "Żywność",
    paidBy: "Jan Kowalski",
    icon: "mdi:cart",
    iconBg: "bg-blue-600",
    products: [
      { name: "Kurczak świeży 1kg", quantity: 2, unitPrice: 18.50, total: 37.00 },
      { name: "Ryż jaśminowy 1kg", quantity: 2, unitPrice: 8.99, total: 17.98 },
      { name: "Makaron 500g", quantity: 4, unitPrice: 3.99, total: 15.96 },
      { name: "Pomidory konserwowe", quantity: 6, unitPrice: 2.99, total: 17.94 },
      { name: "Olej rzepakowy", quantity: 2, unitPrice: 9.99, total: 19.98 },
      { name: "Jajka 10szt", quantity: 2, unitPrice: 12.99, total: 25.98 },
      { name: "Ser feta", quantity: 3, unitPrice: 7.99, total: 23.97 },
      { name: "Jogurt naturalny", quantity: 6, unitPrice: 2.49, total: 14.94 },
    ],
  },
  13: {
    title: "Warzywa na targu",
    storeName: "Targ miejski",
    date: "10 stycznia 2025",
    category: "Żywność",
    paidBy: "Anna Nowak",
    icon: "mdi:carrot",
    iconBg: "bg-green-600",
    products: [
      { name: "Marchew 2kg", quantity: 1, unitPrice: 8.00, total: 8.00 },
      { name: "Ziemniaki 5kg", quantity: 1, unitPrice: 15.00, total: 15.00 },
      { name: "Kapusta 1szt", quantity: 1, unitPrice: 12.00, total: 12.00 },
      { name: "Brokuły", quantity: 3, unitPrice: 7.00, total: 21.00 },
      { name: "Papryka", quantity: 5, unitPrice: 4.00, total: 20.00 },
      { name: "Cebula 2kg", quantity: 1, unitPrice: 9.00, total: 9.00 },
    ],
  },
  14: {
    title: "Piekarnia",
    storeName: "Piekarnia Tradycyjna",
    date: "11 stycznia 2025",
    category: "Żywność",
    paidBy: "Jan Kowalski",
    icon: "mdi:bread-slice",
    iconBg: "bg-amber-600",
    products: [
      { name: "Chleb żytni", quantity: 2, unitPrice: 6.50, total: 13.00 },
      { name: "Bułki kajzerki", quantity: 10, unitPrice: 0.80, total: 8.00 },
      { name: "Rogale maślane", quantity: 4, unitPrice: 3.50, total: 14.00 },
      { name: "Drożdżówka z serem", quantity: 2, unitPrice: 5.00, total: 10.00 },
    ],
  },
  15: {
    title: "Apteka",
    storeName: "Apteka Centrum",
    date: "12 stycznia 2025",
    category: "Zdrowie",
    paidBy: "Anna Nowak",
    icon: "mdi:medication",
    iconBg: "bg-red-600",
    products: [
      { name: "Witamina C", quantity: 2, unitPrice: 15.00, total: 30.00 },
      { name: "Ibuprom", quantity: 1, unitPrice: 12.00, total: 12.00 },
      { name: "Plastry na rany", quantity: 1, unitPrice: 8.00, total: 8.00 },
      { name: "Syrop na kaszel", quantity: 1, unitPrice: 20.00, total: 20.00 },
    ],
  },
};


export default function ReceiptDetails() {
  const navigate = useNavigate();
  const { activityId, receiptId } = useParams<{ activityId: string; receiptId: string }>();
  const receipt = receiptDetailsData[Number(receiptId)];

  if (!receipt) {
    return <Page403 />;
  }

  const totalAmount = receipt.products.reduce((sum, p) => sum + p.total, 0);

  return (
    <div className="flex flex-col h-screen">
      <div className="flex items-center justify-between p-4 border-b">
        <div className="flex items-center gap-4">
          <Button variant="ghost" size="icon" onClick={() => navigate(-1)}>
            <Icon icon="mdi:arrow-left" size={24} />
          </Button>
          <h1 className="text-lg font-semibold">Szczegóły paragonu</h1>
        </div>
        <Button variant="ghost" size="icon" className="text-teal-500">
          <span className="text-sm">Edytuj</span>
        </Button>
      </div>

      <div className="flex-1 overflow-y-auto">
        <div className="p-4">
          <Card className="mb-6">
            <CardContent className="p-4">
              <div className="flex items-center gap-4 mb-4">
                <div className={`w-16 h-16 rounded-lg ${receipt.iconBg} flex items-center justify-center`}>
                  <Icon icon={receipt.icon} size={32} className="text-white" />
                </div>
                <div className="flex-1">
                  <h2 className="text-xl font-bold">{receipt.title}</h2>
                  <p className="text-sm text-gray-500">{receipt.storeName}</p>
                </div>
              </div>

              <div className="space-y-2 text-sm">
                <div className="flex items-center gap-2">
                  <Icon icon="mdi:calendar" size={18} className="text-gray-500" />
                  <span className="text-gray-600">Data zakupu</span>
                  <span className="ml-auto font-medium">{receipt.date}</span>
                </div>
                <div className="flex items-center gap-2">
                  <Icon icon="mdi:account" size={18} className="text-gray-500" />
                  <span className="text-gray-600">Zapłacił</span>
                  <span className="ml-auto font-medium">{receipt.paidBy}</span>
                </div>
              </div>
            </CardContent>
          </Card>

          <Button className="w-full bg-teal-500 hover:bg-teal-600 text-white mb-6">
            <Icon icon="mdi:share-variant" size={20} className="mr-2" />
            Podziel koszty
          </Button>

          <div className="mb-4">
            <h3 className="text-base font-semibold mb-3">Produkty ({receipt.products.length})</h3>
          </div>

          <div className="space-y-2">
            {receipt.products.map((product, index) => (
              <div key={index} className="flex items-center justify-between py-3 border-b last:border-b-0">
                <div className="flex-1">
                  <p className="font-medium">{product.name}</p>
                  <p className="text-sm text-gray-500">
                    {product.quantity} × {product.unitPrice.toFixed(2)} zł
                  </p>
                </div>
                <p className="font-semibold">{product.total.toFixed(2)} zł</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}