import { IsString, MinLength } from 'class-validator';

export class CompleteDeviceLimitLoginDto {
  @IsString()
  @MinLength(1)
  loginAttemptToken!: string;

  @IsString()
  @MinLength(1)
  disconnectSessionId!: string;
}
