import { Card, CardContent } from "@/ui/card";
import { useTranslation } from "react-i18next";
import { Icon } from "@/components/icon";
import { useNavigate } from "react-router";
import { Button } from "@/ui/button";

const activitiesData = [
  {
    id: 1,
    title: "Wyjazd na narty",
    date: "15 lutego 2025",
    participants: 5,
    totalCost: 2850.0,
    yourBalance: 250.0,
    balanceType: "positive",
  },
  {
    id: 2,
    title: "Wynajem mieszkania",
    date: "1 stycznia 2025",
    participants: 3,
    totalCost: 4500.0,
    yourBalance: -150.0,
    balanceType: "negative",
  },
  {
    id: 3,
    title: "Urodziny Anny",
    date: "20 stycznia 2025",
    participants: 8,
    totalCost: 890.0,
    yourBalance: 0.0,
    balanceType: "neutral",
  },
  {
    id: 4,
    title: "Zakupy spożywcze",
    date: "10 stycznia 2025",
    participants: 2,
    totalCost: 456.5,
    yourBalance: 120.25,
    balanceType: "positive",
  },
];

export default function MyActivities() {
  const { t } = useTranslation();
  const navigate = useNavigate();

  const handleCardClick = (activityId: number) => {
    navigate(`/activities/${activityId}/who-are-you`);
  };

  const handleDetailsClick = (e: React.MouseEvent, activityId: number) => {
    e.stopPropagation();
    navigate(`/activities/${activityId}`);
  };

  return (
    <div className="flex flex-col gap-4 p-4">
      <div className="flex items-center justify-between mb-2">
        <h1 className="text-2xl font-bold">Aktywności</h1>
        <p className="text-sm text-gray-500">Zarządzaj swoimi grupowymi wydatkami</p>
      </div>

      <div className="flex flex-col gap-4">
        {activitiesData.map((activity) => (
          <Card 
            key={activity.id} 
            className="hover:shadow-lg transition-shadow cursor-pointer"
            onClick={() => handleCardClick(activity.id)}
          >
            <CardContent className="p-4 cursor-pointer">
              <div className="flex items-center justify-between">
                <div className="flex flex-col gap-1 flex-1">
                  <h3 className="text-lg font-semibold">{activity.title}</h3>
                  <div className="flex items-center gap-4 text-sm text-gray-500">
                    <div className="flex items-center gap-1">
                      <Icon icon="mdi:calendar" size={16} />
                      <span>{activity.date}</span>
                    </div>
                    <div className="flex items-center gap-1">
                      <Icon icon="mdi:account-group" size={16} />
                      <span>{activity.participants} uczestników</span>
                    </div>
                  </div>
                  <div className="text-sm text-gray-600 mt-1">
                    Łącznie: <span className="font-medium">{activity.totalCost.toFixed(2)} zł</span>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <div className="flex flex-col items-end gap-1">
                    <span className="text-xs text-gray-500">Twoje saldo</span>
                    <span
                      className={`text-xl font-bold ${
                        activity.balanceType === "positive"
                          ? "text-green-500"
                          : activity.balanceType === "negative"
                          ? "text-red-500"
                          : "text-gray-500"
                      }`}
                    >
                      {activity.yourBalance > 0 && "+"}
                      {activity.yourBalance.toFixed(2)} zł
                    </span>
                  </div>

                  <Button 
                    variant="ghost" 
                    size="icon"
                    onClick={(e) => handleDetailsClick(e, activity.id)}
                    className="ml-2 cursor-pointer"
                  >
                    <Icon icon="mdi:chevron-right" size={24} className="text-gray-400" />
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <button className="fixed bottom-6 right-6 w-14 h-14 bg-teal-500 hover:bg-teal-600 text-white rounded-full shadow-lg flex items-center justify-center transition-all">
        <Icon icon="mdi:plus" size={28} />
      </button>
    </div>
  );
}
