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
      amount: 234.50,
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
      amount: 320.00,
      yourShare: 64.00,
      icon: "mdi:gas-station",
      iconBg: "bg-teal-500",
    },
    {
      id: 3,
      title: "Karnet narciarski",
      date: "18 lut",
      category: "Rozrywka",
      paidBy: "Piotr Wiśniewski",
      amount: 450.00,
      yourShare: 90.00,
      icon: "mdi:ski",
      iconBg: "bg-teal-500",
    },
  ],
};

export default function Receipts() {
  const navigate = useNavigate();
  const location = useLocation();
  const { activityId } = useParams<{ activityId: string }>();
  
  const participantName = location.state?.participantName || "Użytkownik";
  const receipts = receiptsData[Number(activityId)] || [];

  const totalExpenses = receipts.reduce((sum, r) => sum + r.amount, 0);
  const totalPaid = receipts.filter(r => r.paidBy === participantName).reduce((sum, r) => sum + r.amount, 0);
  const totalYourShare = receipts.reduce((sum, r) => sum + r.yourShare, 0);
  const yourBalance = totalPaid - totalYourShare;

  return (
    <div className="flex flex-col h-screen">
      <div className="flex items-center justify-between p-4 border-b">
        <div className="flex items-center gap-4">
          <Button variant="ghost" size="icon" onClick={() => navigate(-1)}>
            <Icon icon="mdi:arrow-left" size={24} />
          </Button>
          <div>
            <h1 className="text-lg font-semibold">Wyjazd na narty</h1>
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
                  <p className="text-lg font-semibold">{totalExpenses.toFixed(2)} zł</p>
                </div>
                <div>
                  <p className="text-sm text-gray-500">Twój udział</p>
                  <p className="text-lg font-semibold">{totalYourShare.toFixed(2)} zł</p>
                </div>
                <div>
                  <p className="text-sm text-gray-500">Zapłaciłeś</p>
                  <p className="text-lg font-semibold">{totalPaid.toFixed(2)} zł</p>
                </div>
                <div>
                  <p className="text-sm text-gray-500">Twoje saldo</p>
                  <p className={`text-lg font-semibold ${yourBalance >= 0 ? 'text-green-500' : 'text-red-500'}`}>
                    {yourBalance >= 0 ? '+' : ''}{yourBalance.toFixed(2)} zł
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
          <div className="mb-4">
            <h2 className="text-base font-semibold mb-3">Paragony ({receipts.length})</h2>
          </div>

          <div className="flex flex-col gap-3">
            {receipts.map((receipt) => (
              <Card key={receipt.id} className="hover:shadow-md transition-shadow cursor-pointer">
                <CardContent className="p-4">
                  <div className="flex items-center gap-3">
                    <div className={`w-12 h-12 rounded-lg ${receipt.iconBg} flex items-center justify-center shrink-0`}>
                      <Icon icon={receipt.icon} size={24} className="text-white" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <h3 className="font-semibold text-base">{receipt.title}</h3>
                      <p className="text-sm text-gray-500">{receipt.date}</p>
                      <div className="flex items-center gap-2 mt-1">
                        <span className="text-xs text-teal-500">{receipt.category}</span>
                        <span className="text-xs text-gray-400">Zapłacił: {receipt.paidBy}</span>
                      </div>
                    </div>
                    <div className="text-right shrink-0">
                      <p className="text-xs text-gray-500">Suma</p>
                      <p className="text-sm font-semibold">{receipt.amount.toFixed(2)} zł</p>
                      <p className="text-xs text-gray-500 mt-1">Twój udział</p>
                      <p className="text-sm font-semibold text-green-500">{receipt.yourShare.toFixed(2)} zł</p>
                    </div>
                    <Icon icon="mdi:chevron-right" size={20} className="text-gray-400" />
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
