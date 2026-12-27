import { IsDateString, IsIn, IsString } from 'class-validator';

export class UpsertHabitRecordDto {
  @IsDateString()
  date!: string;

  @IsString()
  @IsIn(['COMPLETED', 'PARTIALLY_COMPLETED'])
  status!: 'COMPLETED' | 'PARTIALLY_COMPLETED';
}
