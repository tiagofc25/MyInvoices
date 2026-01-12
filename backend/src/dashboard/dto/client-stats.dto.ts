export class ClientSummaryDto {
  id: number;
  companyName: string;
  email: string;
  createdAt: Date;
}

export class ClientStatsDto {
  clientsCount: number;
  clients: ClientSummaryDto[];
}

