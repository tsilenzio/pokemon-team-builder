import { TeamDto } from '@interview/pokemon-api-types';
import {
  Body,
  Controller,
  Get,
  Inject,
  Param,
  ParseUUIDPipe,
  Put,
} from '@nestjs/common';

import { ReplaceTeamDto } from './dto/replace-team.dto';
import { toTeamDto } from './team.mapper';
import { TeamService } from './team.service';

@Controller('profiles/:profileId/team')
export class TeamController {
  constructor(
    @Inject(TeamService) private readonly teamService: TeamService
  ) {}

  @Get()
  async get(
    @Param('profileId', ParseUUIDPipe) profileId: string
  ): Promise<TeamDto> {
    return toTeamDto(await this.teamService.getTeam(profileId));
  }

  @Put()
  async replace(
    @Param('profileId', ParseUUIDPipe) profileId: string,
    @Body() body: ReplaceTeamDto
  ): Promise<TeamDto> {
    return toTeamDto(
      await this.teamService.replaceTeam(profileId, body.pokemonIds)
    );
  }
}
