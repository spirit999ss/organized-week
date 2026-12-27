import { IsDateString } from 'class-validator';
export class WeeklyTasksDto {
  @IsDateString() startDate!: string;
}
