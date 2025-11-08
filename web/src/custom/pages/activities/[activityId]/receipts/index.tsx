import { Icon } from "@/components/icon";
import { Button } from "@/ui/button";
import { Card, CardContent } from "@/ui/card";
import { useLocation, useNavigate, useParams } from "react-router";

const receiptsData = {
  1: [
    {
      id: 1,
      title: "Biedronka - zakupy",
      date: "18 lut",
      category: "Żywność",
      paidBy: "Jan Kowalski",
      amount: 234.5,
      yourShare: 117.25,
      icon: "mdi:food",
      iconBg: "bg-teal-500",
    },
    {
      id: 2,
      title: "Orlen - paliwo",
      date: "18 lut",
      category: "Transport",
      paidBy: "Anna Nowak",
      amount: 320.0,
      yourShare: 64.0,
      icon: "mdi:gas-station",
      iconBg: "bg-cyan-500",
    },
    {
      id: 3,
      title: "Karnet narciarski",
      date: "18 lut",
      category: "Rozrywka",
      paidBy: "Piotr Wiśniewski",
      amount: 450.0,
      yourShare: 90.0,
      icon: "mdi:ski",
      iconBg: "bg-blue-500",
    },
  ],
  2: [
    {
      id: 4,
      title: "Czynsz za luty",
      date: "1 sty",
      category: "Mieszkanie",
      paidBy: "Jan Kowalski",
      amount: 2500.0,
      yourShare: 833.33,
      icon: "mdi:home",
      iconBg: "bg-blue-500",
    },
    {
      id: 5,
      title: "Media - prąd i gaz",
      date: "1 sty",
      category: "Mieszkanie",
      paidBy: "Krzysztof Zieliński",
      amount: 850.0,
      yourShare: 283.33,
      icon: "mdi:lightning-bolt",
      iconBg: "bg-yellow-500",
    },
    {
      id: 6,
      title: "Internet",
      date: "5 sty",
      category: "Mieszkanie",
      paidBy: "Anna Nowak",
      amount: 89.0,
      yourShare: 29.67,
      icon: "mdi:wifi",
      iconBg: "bg-purple-500",
    },
    {
      id: 7,
      title: "Sprzątanie",
      date: "15 sty",
      category: "Usługi",
      paidBy: "Jan Kowalski",
      amount: 200.0,
      yourShare: 66.67,
      icon: "mdi:broom",
      iconBg: "bg-green-500",
    },
  ],
  3: [
    {
      id: 8,
      title: "Tort urodzinowy",
      date: "20 sty",
      category: "Jedzenie",
      paidBy: "Jan Kowalski",
      amount: 180.0,
      yourShare: 22.5,
      icon: "mdi:cake",
      iconBg: "bg-pink-500",
    },
    {
      id: 9,
      title: "Dekoracje",
      date: "19 sty",
      category: "Inne",
      paidBy: "Piotr Wiśniewski",
      amount: 120.0,
      yourShare: 15.0,
      icon: "mdi:balloon",
      iconBg: "bg-red-500",
    },
    {
      id: 10,
      title: "Alkohol",
      date: "20 sty",
      category: "Napoje",
      paidBy: "Maria Dąbrowska",
      amount: 350.0,
      yourShare: 43.75,
      icon: "mdi:bottle-wine",
      iconBg: "bg-purple-600",
    },
    {
      id: 11,
      title: "Pizza",
      date: "20 sty",
      category: "Jedzenie",
      paidBy: "Tomasz Lewandowski",
      amount: 240.0,
      yourShare: 30.0,
      icon: "mdi:pizza",
      iconBg: "bg-orange-500",
    },
  ],
  4: [
    {
      id: 12,
      title: "Lidl - zakupy tygodniowe",
      date: "10 sty",
      category: "Żywność",
      paidBy: "Jan Kowalski",
      amount: 256.5,
      yourShare: 128.25,
      icon: "mdi:cart",
      iconBg: "bg-blue-600",
    },
    {
      id: 13,
      title: "Warzywa na targu",
      date: "10 sty",
      category: "Żywność",
      paidBy: "Anna Nowak",
      amount: 85.0,
      yourShare: 42.5,
      icon: "mdi:carrot",
      iconBg: "bg-green-600",
    },
    {
      id: 14,
      title: "Piekarnia",
      date: "11 sty",
      category: "Żywność",
      paidBy: "Jan Kowalski",
      amount: 45.0,
      yourShare: 22.5,
      icon: "mdi:bread-slice",
      iconBg: "bg-amber-600",
    },
    {
      id: 15,
      title: "Apteka",
      date: "12 sty",
      category: "Zdrowie",
      paidBy: "Anna Nowak",
      amount: 70.0,
      yourShare: 35.0,
      icon: "mdi:medication",
      iconBg: "bg-red-600",
    },
  ],
};

const activityTitles = {
  1: "Wyjazd na narty",
  2: "Wynajem mieszkania",
  3: "Urodziny Anny",
  4: "Zakupy spożywcze",
};

export default function Receipts() {
  const navigate = useNavigate();
  const location = useLocation();
  const { activityId } = useParams<{ activityId: string }>();

  const participantName = location.state?.participantName || "Użytkownik";
  const receipts = receiptsData[Number(activityId)] || [];
  const activityTitle = activityTitles[Number(activityId)] || "Aktywność";

  const totalExpenses = receipts.reduce((sum, r) => sum + r.amount, 0);
  const totalPaid = receipts
    .filter((r) => r.paidBy === participantName)
    .reduce((sum, r) => sum + r.amount, 0);
  const totalYourShare = receipts.reduce((sum, r) => sum + r.yourShare, 0);
  const yourBalance = totalPaid - totalYourShare;

  const handleReceiptClick = (receiptId: number) => {
    navigate(`/activities/${activityId}/receipts/${receiptId}`);
  };

  return (
    <div className="flex flex-col h-screen">
      <div className="flex items-center justify-between p-4 border-b">
        <div className="flex items-center gap-4">
          <Button variant="ghost" size="icon" onClick={() => navigate(-1)}>
            <Icon icon="mdi:arrow-left" size={24} />
          </Button>
          <div>
            <h1 className="text-lg font-semibold">{activityTitle}</h1>
            <p className="text-sm text-gray-500">{participantName}</p>
          </div>
        </div>
        <Button variant="ghost" size="icon">
          <Icon icon="mdi:share-variant" size={24} className="text-teal-500" />
        </Button>
      </div>

      <div className="flex-1 overflow-y-auto">
        <div className="p-4">
          <Card className="mb-6">
            <CardContent className="p-4">
              <h2 className="text-base font-semibold mb-4">Podsumowanie</h2>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-sm text-gray-500">Suma wydatków</p>
                  <p className="text-lg font-semibold">
                    {totalExpenses.toFixed(2)} zł
                  </p>
                </div>
                <div>
                  <p className="text-sm text-gray-500">Twój udział</p>
                  <p className="text-lg font-semibold">
                    {totalYourShare.toFixed(2)} zł
                  </p>
                </div>
                <div>
                  <p className="text-sm text-gray-500">Zapłaciłeś</p>
                  <p className="text-lg font-semibold">
                    {totalPaid.toFixed(2)} zł
                  </p>
                </div>
                <div>
                  <p className="text-sm text-gray-500">Twoje saldo</p>
                  <p
                    className={`text-lg font-semibold ${
                      yourBalance >= 0 ? "text-green-500" : "text-red-500"
                    }`}
                  >
                    {yourBalance >= 0 ? "+" : ""}
                    {yourBalance.toFixed(2)} zł
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
          <div className="mb-4 flex justify-between items-center">
            <h2 className="text-base font-semibold">
              Paragony ({receipts.length})
            </h2>
            <Button
              size="sm"
              onClick={() =>
                navigate(`/activities/${activityId}/receipts/upload`)
              }
            >
              <Icon icon="mdi:plus" size={16} className="mr-1" />
              Dodaj paragon
            </Button>
          </div>

          <div className="flex flex-col gap-3">
            {receipts.map((receipt) => (
              <Card
                key={receipt.id}
                className="hover:shadow-md transition-shadow cursor-pointer"
                onClick={() => handleReceiptClick(receipt.id)}
              >
                <CardContent className="p-4">
                  <div className="flex items-center gap-3">
                    <div className="flex-1 min-w-0">
                      <h3 className="font-semibold text-base">
                        {receipt.title}
                      </h3>
                      <p className="text-sm text-gray-500">{receipt.date}</p>
                      <div className="flex items-center gap-2 mt-1">
                        <span className="text-xs text-teal-500">
                          {receipt.category}
                        </span>
                        <span className="text-xs text-gray-400">
                          Zapłacił: {receipt.paidBy}
                        </span>
                      </div>
                    </div>
                    <div className="text-right shrink-0">
                      <p className="text-xs text-gray-500">Suma</p>
                      <p className="text-sm font-semibold">
                        {receipt.amount.toFixed(2)} zł
                      </p>
                      <p className="text-xs text-gray-500 mt-1">Twój udział</p>
                      <p className="text-sm font-semibold text-green-500">
                        {receipt.yourShare.toFixed(2)} zł
                      </p>
                    </div>
                    <Icon
                      icon="mdi:chevron-right"
                      size={20}
                      className="text-gray-400"
                    />
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
