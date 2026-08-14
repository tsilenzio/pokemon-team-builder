import { ProfileDto } from '@interview/pokemon-api-types';
import {
  Body,
  Controller,
  Get,
  Inject,
  Post,
  ValidationPipe,
} from '@nestjs/common';

import { CreateProfileDto } from './dto/create-profile.dto';
import { toProfileDto } from './profile.mapper';
import { ProfileService } from './profile.service';

// the build strips decorator metadata, so each @Body names its DTO explicitly
// via expectedType instead of relying on a global pipe
const validateBody = (expectedType: object) =>
  new ValidationPipe({ whitelist: true, expectedType: expectedType as never });

@Controller('profiles')
export class ProfileController {
  constructor(
    @Inject(ProfileService) private readonly profileService: ProfileService
  ) {}

  @Get()
  async list(): Promise<ProfileDto[]> {
    const profiles = await this.profileService.findAll();
    return profiles.map(toProfileDto);
  }

  @Post()
  async create(
    @Body(validateBody(CreateProfileDto)) body: CreateProfileDto
  ): Promise<ProfileDto> {
    const profile = await this.profileService.create(body.name);
    return toProfileDto(profile);
  }
}
