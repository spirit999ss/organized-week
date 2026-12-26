import { Type } from 'class-transformer';
import {
  IsArray,
  IsDateString,
  IsIn,
  IsOptional,
  IsString,
  MaxLength,
  MinLength,
  ValidateNested,
} from 'class-validator';
import { CreateSubtaskDto } from './create-subtask.dto';

export class CreateGoalDto {
  @IsString()
  @MinLength(1)
  @MaxLength(255)
  name!: string;

  @IsOptional()
  @IsString()
  @MaxLength(5000)
  description?: string;

  @IsDateString()
  startDate!: string;

  @IsDateString()
  deadline!: string;

  @IsIn(['HIGH', 'MEDIUM', 'LOW'])
  priority!: 'HIGH' | 'MEDIUM' | 'LOW';

  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => CreateSubtaskDto)
  subtasks?: CreateSubtaskDto[];
}
