import { IsIn } from 'class-validator';
import { PREDEFINED_AVATARS } from '../avatars';

export class UpdateAvatarDto {
  @IsIn(PREDEFINED_AVATARS, { message: 'avatarKey must be a predefined avatar' })
  avatarKey!: string;
}
