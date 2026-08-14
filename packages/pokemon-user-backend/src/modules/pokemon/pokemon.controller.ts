import { PokemonDto } from '@interview/pokemon-api-types';
import { Controller, Get, Inject } from '@nestjs/common';

import { toPokemonDto } from './pokemon.mapper';
import { PokemonService } from './pokemon.service';

@Controller('pokemon')
export class PokemonController {
  constructor(
    @Inject(PokemonService) private readonly pokemonService: PokemonService
  ) {}

  @Get()
  async list(): Promise<PokemonDto[]> {
    const pokemon = await this.pokemonService.findAll();
    return pokemon.map(toPokemonDto);
  }
}
