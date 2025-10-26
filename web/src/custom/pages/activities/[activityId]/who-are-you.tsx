import { Icon } from "@/components/icon";
import { Button } from "@/ui/button";
import { useNavigate, useParams } from "react-router";

const activityParticipants = {
  1: [
    { id: 1, name: "Jan Kowalski", avatar: "J", color: "bg-teal-500" },
    { id: 2, name: "Anna Nowak", avatar: "A", color: "bg-teal-500" },
    { id: 3, name: "Piotr Wiśniewski", avatar: "P", color: "bg-teal-500" },
    { id: 4, name: "Maria Dąbrowska", avatar: "M", color: "bg-teal-500" },
    { id: 5, name: "Tomasz Lewandowski", avatar: "T", color: "bg-teal-500" },
  ],
  2: [
    { id: 1, name: "Jan Kowalski", avatar: "J", color: "bg-teal-500" },
    { id: 2, name: "Anna Nowak", avatar: "A", color: "bg-teal-500" },
    { id: 3, name: "Krzysztof Zieliński", avatar: "K", color: "bg-teal-500" },
  ],
  3: [
    { id: 1, name: "Jan Kowalski", avatar: "J", color: "bg-teal-500" },
    { id: 2, name: "Anna Nowak", avatar: "A", color: "bg-teal-500" },
    { id: 3, name: "Piotr Wiśniewski", avatar: "P", color: "bg-teal-500" },
    { id: 4, name: "Maria Dąbrowska", avatar: "M", color: "bg-teal-500" },
    { id: 5, name: "Tomasz Lewandowski", avatar: "T", color: "bg-teal-500" },
    { id: 6, name: "Katarzyna Kamińska", avatar: "K", color: "bg-teal-500" },
    { id: 7, name: "Marek Wójcik", avatar: "M", color: "bg-teal-500" },
    { id: 8, name: "Agnieszka Kowalczyk", avatar: "A", color: "bg-teal-500" },
  ],
  4: [
    { id: 1, name: "Jan Kowalski", avatar: "J", color: "bg-teal-500" },
    { id: 2, name: "Anna Nowak", avatar: "A", color: "bg-teal-500" },
  ],
};

const activityTitles = {
  1: "Wyjazd na narty",
  2: "Wynajem mieszkania",
  3: "Urodziny Anny",
  4: "Zakupy spożywcze",
};

export default function WhoAreYou() {
  const navigate = useNavigate();
  const { activityId } = useParams<{ activityId: string }>();
  const participants = activityParticipants[Number(activityId)] || [];
  const activityTitle = activityTitles[Number(activityId)] || "Aktywność";

  const handleParticipantSelect = (participantId: number, participantName: string) => {

    navigate(`/activities/${activityId}/receipts`, { 
      state: { participantId, participantName } 
    });
  };

  return (
    <div className="flex flex-col h-screen bg-background">
      <div className="flex items-center gap-4 p-4 border-b">
        <Button variant="ghost" size="icon" onClick={() => navigate(-1)}>
          <Icon icon="mdi:arrow-left" size={24} />
        </Button>
      </div>

      <div className="flex-1 flex flex-col items-center justify-start p-6 pt-12">
        <h1 className="text-2xl font-bold mb-2">Kim jesteś?</h1>
        <p className="text-sm text-gray-500 mb-8">{activityTitle}</p>
        <p className="text-base text-gray-600 mb-8">Wybierz swoje imię z listy uczestników</p>

        <div className="grid grid-cols-2 gap-4 w-full max-w-2xl">
          {participants.map((participant) => (
            <button
              key={participant.id}
              onClick={() => handleParticipantSelect(participant.id, participant.name)}
              className="flex flex-col items-center justify-center p-6 bg-card hover:bg-accent rounded-lg transition-colors border"
            >
              <div
                className={`w-16 h-16 rounded-full ${participant.color} flex items-center justify-center text-white font-bold text-2xl mb-3`}
              >
                {participant.avatar}
              </div>
              <span className="text-base font-medium">{participant.name}</span>
            </button>
          ))}
        </div>

        <div className="mt-8 w-full max-w-2xl flex flex-col gap-3">
          <Button variant="outline" className="w-full border-teal-500 text-teal-500 hover:bg-teal-50">
            <Icon icon="mdi:account-plus" size={20} className="mr-2" />
            Dodaj uczestnika
          </Button>
          <p className="text-center text-sm text-gray-500">
            Nie ma Cię na liście? Dodaj siebie jako uczestnika
          </p>
        </div>
      </div>
    </div>
  );
}
