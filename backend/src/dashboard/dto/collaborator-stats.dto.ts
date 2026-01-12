export class CollaboratorSummaryDto {
  id: number;
  firstName: string;
  lastName: string;
  email: string;
  role: string;
  addedAt: Date;
}

export class CollaboratorStatsDto {
  collaboratorsCount: number;
  collaborators: CollaboratorSummaryDto[];
}

