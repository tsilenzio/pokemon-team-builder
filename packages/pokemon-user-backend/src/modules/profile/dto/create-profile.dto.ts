import { CreateProfileRequest } from '@interview/pokemon-api-types';
import { IsNotEmpty, IsString } from 'class-validator';

export class CreateProfileDto implements CreateProfileRequest {
  @IsString()
  @IsNotEmpty()
  name!: string;
}
