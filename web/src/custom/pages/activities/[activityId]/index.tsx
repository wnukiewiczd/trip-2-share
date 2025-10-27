import { Icon } from "@/components/icon";
import { Button } from "@/ui/button";
import { useNavigate, useParams } from "react-router";
const activityDetailsData = {
  1: {
    title: "Wyjazd na narty",
    date: "15 lutego 2025",
    participants: [
      { id: 1, name: "Jan Kowalski", avatar: "J", color: "bg-teal-500" },
      { id: 2, name: "Anna Nowak", avatar: "A", color: "bg-teal-500" },
      { id: 3, name: "Piotr Wiśniewski", avatar: "P", color: "bg-teal-500" },
      { id: 4, name: "Maria Dąbrowska", avatar: "M", color: "bg-teal-500" },
      { id: 5, name: "Tomasz Lewandowski", avatar: "T", color: "bg-teal-500" },
    ],
  },
  2: {
    title: "Wynajem mieszkania",
    date: "1 stycznia 2025",
    participants: [
      { id: 1, name: "Jan Kowalski", avatar: "J", color: "bg-teal-500" },
      { id: 2, name: "Anna Nowak", avatar: "A", color: "bg-teal-500" },
      { id: 3, name: "Krzysztof Zieliński", avatar: "K", color: "bg-teal-500" },
    ],
  },
  3: {
    title: "Urodziny Anny",
    date: "20 stycznia 2025",
    participants: [
      { id: 1, name: "Jan Kowalski", avatar: "J", color: "bg-teal-500" },
      { id: 2, name: "Anna Nowak", avatar: "A", color: "bg-teal-500" },
      { id: 3, name: "Piotr Wiśniewski", avatar: "P", color: "bg-teal-500" },
      { id: 4, name: "Maria Dąbrowska", avatar: "M", color: "bg-teal-500" },
      { id: 5, name: "Tomasz Lewandowski", avatar: "T", color: "bg-teal-500" },
      { id: 6, name: "Katarzyna Kamińska", avatar: "K", color: "bg-teal-500" },
      { id: 7, name: "Marek Wójcik", avatar: "M", color: "bg-teal-500" },
      { id: 8, name: "Agnieszka Kowalczyk", avatar: "A", color: "bg-teal-500" },
    ],
  },
  4: {
    title: "Zakupy spożywcze",
    date: "10 stycznia 2025",
    participants: [
      { id: 1, name: "Jan Kowalski", avatar: "J", color: "bg-teal-500" },
      { id: 2, name: "Anna Nowak", avatar: "A", color: "bg-teal-500" },
    ],
  },
};

export default function ActivityDetails() {
  const navigate = useNavigate();
  const { activityId } = useParams<{ activityId: string }>();
  const activity = activityDetailsData[Number(activityId)];

  if (!activity) {
    return <div>Aktywność nie znaleziona</div>;
  }

  return (
    <div className="flex flex-col h-screen">
      <div className="flex items-center gap-4 p-4 border-b">
        <Button variant="ghost" size="icon" onClick={() => navigate(-1)}>
          <Icon icon="mdi:arrow-left" size={24} />
        </Button>
        <h1 className="text-lg font-semibold">Szczegóły aktywności</h1>
      </div>

      <div className="flex-1 overflow-y-auto">
        <div className="p-4">
          <div className="mb-4">
            <label className="text-sm text-gray-500 mb-1 block">Nazwa aktywności</label>
            <h2 className="text-xl font-semibold">{activity.title}</h2>
          </div>
          <div className="mb-6">
            <label className="text-sm text-gray-500 mb-1 block">Data</label>
            <div className="flex items-center gap-2">
              <Icon icon="mdi:calendar" size={18} className="text-gray-500" />
              <span>{activity.date}</span>
            </div>
          </div>
          <div className="border-t pt-4">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <Icon icon="mdi:account-group" size={20} className="text-gray-500" />
                <span className="font-medium">Uczestnicy ({activity.participants.length})</span>
              </div>
              <Button variant="ghost" size="sm" className="text-teal-500">
                <Icon icon="mdi:account-plus" size={20} />
                <span className="ml-1">Dodaj</span>
              </Button>
            </div>

            <div className="flex flex-col">
              {activity.participants.map((participant, index) => (
                <div 
                  key={participant.id} 
                  className={`flex items-center justify-between py-3 ${
                    index !== activity.participants.length - 1 ? 'border-b' : ''
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <div 
                      className={`w-10 h-10 rounded-full ${participant.color} flex items-center justify-center text-white font-medium`}
                    >
                      {participant.avatar}
                    </div>
                    <span>{participant.name}</span>
                  </div>
                  <Button variant="ghost" size="icon">
                    <Icon icon="mdi:delete-outline" size={20} className="text-red-500" />
                  </Button>
                </div>
              ))}
            </div>
          </div>
          
          <div className="mt-6 pb-4">
            <Button className="w-full bg-teal-500 hover:bg-teal-600 text-white">
              <Icon icon="mdi:pencil" size={20} className="mr-2" />
              Edytuj aktywność
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}