import type { Activity } from "./types";

export const MOCK_ACTIVITY_ID = "550e8400-e29b-41d4-a716-446655440000";

export const MOCK_ACTIVITY: Activity = {
	id: MOCK_ACTIVITY_ID,
	name: "Weekend w Tatrach",
	description: "Wspólny wypad na narty i planszówki.",
	createdAt: "2023-10-27T10:00:00Z",
	creatorId: "u1",
	participants: [
		{ id: "u1", nickname: "Johnny", firstName: "Jan", lastName: "Kowalski" },
		{ id: "u2", nickname: "MartaW", firstName: "Marta", lastName: "Wiśniewska" },
		{ id: "u3", nickname: "Tomek_123" }, // No full name
		{ id: "u4", nickname: "Anna", firstName: "Anna", lastName: "Nowak" },
	],
	receipts: [
		{
			id: "r1",
			name: "Zakupy na drogę",
			storeName: "Biedronka",
			date: "2023-10-27",
			totalAmount: 245.5,
			payerIds: ["u1"],
			splitMethod: "ITEMIZED",
			items: [
				{
					id: "i1",
					name: "Napoje i przekąski",
					price: 120.0,
					assignments: [
						{ userId: "u1", value: 1, type: "SHARE" },
						{ userId: "u2", value: 1, type: "SHARE" },
						{ userId: "u3", value: 1, type: "SHARE" },
						{ userId: "u4", value: 1, type: "SHARE" },
					],
				},
				{
					id: "i2",
					name: "Alkohol",
					price: 80.5,
					assignments: [],
				},
				{
					id: "i3",
					name: "Kosmetyki Marty",
					price: 45.0,
					assignments: [{ userId: "u2", value: 1, type: "SHARE" }],
				},
			],
		},
		{
			id: "r2",
			name: "Tankowanie",
			storeName: "Orlen",
			date: "2023-10-27",
			totalAmount: 350.0,
			payerIds: ["u2"],
			splitMethod: "PERCENTAGE",
			globalSplit: [
				{ userId: "u1", value: 25, type: "PERCENTAGE" },
				{ userId: "u2", value: 25, type: "PERCENTAGE" },
				{ userId: "u3", value: 25, type: "PERCENTAGE" },
				{ userId: "u4", value: 25, type: "PERCENTAGE" },
			],
			items: [{ id: "i4", name: "Paliwo do pełna", price: 350.0, assignments: [] }],
		},
		{
			id: "r3",
			name: "Wspólny obiad",
			storeName: "Karczma Góralska",
			date: "2023-10-28",
			totalAmount: 420.0,
			payerIds: ["u3", "u1"],
			splitMethod: "ITEMIZED",
			items: [
				{
					id: "i5",
					name: "Zestaw Obiadowy (Mięso)",
					price: 280.0,
					assignments: [
						{ userId: "u1", value: 1, type: "QUANTITY" },
						{ userId: "u2", value: 0.5, type: "QUANTITY" }, // Ate half portion
						{ userId: "u3", value: 1.5, type: "QUANTITY" }, // Ate 1.5 portion
						{ userId: "u4", value: 1, type: "QUANTITY" },
					],
				},
				{
					id: "i6",
					name: "Desery",
					price: 140.0,
					assignments: [
						{ userId: "u2", value: 50, type: "PERCENTAGE" },
						{ userId: "u4", value: 50, type: "PERCENTAGE" },
					],
				},
			],
		},
	],
	transfers: [
		{ fromUserId: "u4", toUserId: "u1", amount: 120.5 },
		{ fromUserId: "u4", toUserId: "u2", amount: 87.5 },
		{ fromUserId: "u1", toUserId: "u3", amount: 45.0 },
	],
};
