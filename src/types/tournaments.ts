export type Tournament = CreateTournament & {
  id: string;
  createdAt: string;
  updatedAt: string;
  status: string;
  organizerId: string;
};

export type CreateTournament = {
  name: string;
  location: string;
  startDate: string;
  endDate: string;
  rules: string | null;
  description: string | null;
};

export type UpdateTournament = Partial<CreateTournament>;
