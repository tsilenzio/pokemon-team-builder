import { CreateProfileRequest } from '@interview/pokemon-api-types';
import { Transform } from 'class-transformer';
import { IsNotEmpty, IsString, MaxLength } from 'class-validator';

export class CreateProfileDto implements CreateProfileRequest {
  // trims before validating, so "   " fails IsNotEmpty and " Red " lands as
  // "Red". The column is unbounded text, the length cap is an API decision
  @Transform(({ value }) =>
    typeof value === 'string' ? value.trim() : value
  )
  @IsString()
  @IsNotEmpty()
  @MaxLength(50)
  name!: string;
}
