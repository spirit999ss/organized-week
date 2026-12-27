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
import { CreateTaskSubtaskDto } from './create-subtask.dto';
export class CreateTaskDto {
  @IsString() @MinLength(1) @MaxLength(255) title!: string;
  @IsOptional() @IsString() @MaxLength(5000) description?: string;
  @IsDateString() startDate!: string;
  @IsDateString() dueDate!: string;
  @IsDateString() scheduledDate!: string;
  @IsIn(['HIGH', 'MEDIUM', 'LOW']) priority!: 'HIGH' | 'MEDIUM' | 'LOW';
  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => CreateTaskSubtaskDto)
  subtasks?: CreateTaskSubtaskDto[];
}
