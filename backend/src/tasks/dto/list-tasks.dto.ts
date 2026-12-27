import { Type } from 'class-transformer';
import { IsIn, IsInt, IsOptional, IsString, Max, Min } from 'class-validator';
export class ListTasksDto {
  @IsOptional() @IsIn(['PENDING', 'COMPLETED']) filter?: 'PENDING' | 'COMPLETED';
  @IsOptional() @IsString() cursor?: string;
  @IsOptional() @Type(() => Number) @IsInt() @Min(1) @Max(100) limit?: number;
}
