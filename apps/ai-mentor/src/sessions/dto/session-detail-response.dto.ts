export class SessionDetailResponseDto {
  id: number;
  created_at: string;
  ended_at: string | null;
  is_active: boolean;
  messages: Array<{ role: string; content: string }>;
}
