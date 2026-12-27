import { IsDateString } from 'class-validator';
export class ReprogramTaskDto {
  @IsDateString() scheduledDate!: string;
}
