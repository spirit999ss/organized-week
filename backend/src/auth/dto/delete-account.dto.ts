import { IsString, Matches } from 'class-validator';

export class DeleteAccountDto {
  @IsString()
  @Matches(/^DELETE$/, { message: 'confirmation must be exactly DELETE' })
  confirmation!: string;
}
