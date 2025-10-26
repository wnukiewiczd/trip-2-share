import Icon from "@/components/icon/icon";
import { Card, CardContent } from "@/ui/card";
import { Text } from "@/ui/typography";
import { useTranslation } from "react-i18next";
import { useNavigate } from "react-router";

const payableActivities = [
    { 
        id: 2,
        activityName: "Wynajem mieszkania", 
        amount: 150.00, 
        recipient: "Jan Kowalski",
        icon: "mdi:home",
        iconBg: "bg-indigo-500",
    },
    { 
        id: 3,
        activityName: "Urodziny Anny", 
        amount: 36.75, 
        recipient: "Maria Dąbrowska",
        icon: "mdi:cake",
        iconBg: "bg-pink-500",
    },
];

export default function SettlementsPayable() {
    const { t } = useTranslation();
    const navigate = useNavigate();

    const totalToPay = payableActivities.reduce((sum, a) => sum + a.amount, 0);

    const handleActivityClick = (activityId: number) => {
        navigate(`/my-activities/${activityId}/receipts`);
    };

    return (
        <Card className="flex flex-col p-6">
            <div className="flex items-center justify-between mb-6 pb-4 border-b">
                <div className="flex items-center gap-4">
                    <div className="rounded-xl p-3 bg-red-500 shadow-lg flex items-center justify-center">
                        <Icon icon="mdi:cash-minus" size={32} className="text-white" />
                    </div>
                    <div className="flex flex-col justify-center">
                        <Text variant="h3" className="text-5xl font-bold text-gray-900 dark:text-gray-100">
                            Łącznie do zapłaty
                        </Text>
                    </div>
                </div>
                <div className="ml-auto">
                    <Text variant="h3" className="text-5xl font-semibold text-red-600">
                        {totalToPay.toFixed(2)} zł
                    </Text>
                </div>
            </div>
            <div className="flex-1 overflow-x-auto">
                <table className="w-full text-sm">
                    <tbody>
                        {payableActivities.map((activity) => (
                            <tr 
                                key={activity.id} 
                                className="border-b last:border-0 cursor-pointer hover:bg-accent transition-colors"
                                onClick={() => handleActivityClick(activity.id)}
                            >
                                <td className="py-3">
                                    <div className="font-semibold">{activity.activityName}</div>
                                    <div className="text-xs text-gray-500">
                                        Przelej na konto: <span className="font-medium">{activity.recipient}</span>
                                    </div>
                                </td>
                                <td className="py-3 text-right">
                                    <div className="font-semibold text-lg text-red-500">
                                        {activity.amount.toFixed(2)} zł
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
