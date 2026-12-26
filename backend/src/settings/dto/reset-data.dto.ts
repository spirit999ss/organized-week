import { ArrayNotEmpty, IsArray, IsIn, IsString } from 'class-validator';

export const RESETTABLE_MODULES = ['goals', 'vision', 'habits', 'tasks', 'notifications'] as const;

export type ResettableModule = (typeof RESETTABLE_MODULES)[number];

export class ResetDataDto {
  @IsArray()
  @ArrayNotEmpty()
  @IsIn(RESETTABLE_MODULES, { each: true })
  modules!: ResettableModule[];

  @IsString()
  confirmation!: string;
}
