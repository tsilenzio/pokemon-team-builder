import { ProfileDto } from '@interview/pokemon-api-types';
import { Body, Controller, Get, Inject, Post } from '@nestjs/common';

import { CreateProfileDto } from './dto/create-profile.dto';
import { toProfileDto } from './profile.mapper';
import { ProfileService } from './profile.service';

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
    @Body() body: CreateProfileDto
  ): Promise<ProfileDto> {
    const profile = await this.profileService.create(body.name);
    return toProfileDto(profile);
  }
}
