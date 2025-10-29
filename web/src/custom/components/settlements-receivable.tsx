import Icon from "@/components/icon/icon";
import { Card, CardContent } from "@/ui/card";
import { Text } from "@/ui/typography";
import { useTranslation } from "react-i18next";
import { useNavigate } from "react-router";

const receivableActivities = [
    { 
        id: 1,
        activityName: "Wyjazd na narty", 
        amount: 262.15, 
        payer: "Jan Kowalski",
        icon: "mdi:ski",
        iconBg: "bg-blue-500",
    },
    { 
        id: 4,
        activityName: "Zakupy spożywcze", 
        amount: 120.25, 
        payer: "Anna Nowak",
        icon: "mdi:cart",
        iconBg: "bg-green-500",
    },
];

export default function SettlementsReceivable() {
    const { t } = useTranslation();
    const navigate = useNavigate();

    const totalToReceive = receivableActivities.reduce((sum, a) => sum + a.amount, 0);

    const handleActivityClick = (activityId: number) => {
        navigate(`/activities/${activityId}/receipts`);
    };

    return (
        <Card className="flex flex-col p-6">
            <div className="flex items-center justify-between mb-6 pb-4 border-b">
                <div className="flex items-center gap-4">
                    <div className="rounded-xl p-3 bg-green-500 shadow-lg flex items-center justify-center">
                        <Icon icon="mdi:cash-plus" size={32} className="text-white" />
                    </div>
                    <div className="flex flex-col justify-center">
                        <Text variant="h3" className="text-5xl font-bold text-gray-900 dark:text-gray-100">
                            Łącznie do otrzymania
                        </Text>
                    </div>
                </div>
                <div className="ml-auto">
                    <Text variant="h3" className="text-5xl font-bold text-green-600">
                        {totalToReceive.toFixed(2)} zł
                    </Text>
                </div>
            </div>

            <div className="flex-1 overflow-x-auto">
                <table className="w-full text-sm">
                    <tbody>
                        {receivableActivities.map((activity) => (
                            <tr 
                                key={activity.id} 
                                className="border-b last:border-0 cursor-pointer hover:bg-accent transition-colors"
                                onClick={() => handleActivityClick(activity.id)}
                            >
                                <td className="py-3">
                                    <div className="font-semibold">{activity.activityName}</div>
                                    <div className="text-xs text-gray-500">
                                        Do otrzymania od: <span className="font-medium">{activity.payer}</span>
                                    </div>
                                </td>
                                <td className="py-3 text-right">
                                    <div className="font-bold text-lg text-green-500">
                                        +{activity.amount.toFixed(2)} zł
                                    </div>
                                </td>
                                <td className="py-3 text-right w-10">
                                    <Icon icon="mdi:chevron-right" size={20} className="text-gray-400" />
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </Card>
    );
}