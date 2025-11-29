import {
  Body,
  Controller,
  Delete,
  Param,
  ParseIntPipe,
  Post,
  Put,
} from '@nestjs/common';
import { PersonaService } from './persona.service';
import { PersonaCredentialsDto } from './dtos/persona-credentials.dto';
import { CreatePersonaDto } from './dtos/create-persona.dto';
import { UpdatePersonaDto } from './dtos/update-persona.dto';

@Controller('persona')
export class PersonaController {
	constructor(private readonly personaService: PersonaService) {}

	@Post('list')
  findAll(@Body() dto: PersonaCredentialsDto) {
    return this.personaService.findAll(dto);
  }

	@Post(':id/get')
  findOne(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: PersonaCredentialsDto,
  ) {
    return this.personaService.findOne(id, dto);
  }

	@Post()
  create(@Body() dto: CreatePersonaDto) {
    return this.personaService.create(dto);
  }

	@Put(':id')
  update(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdatePersonaDto,
  ) {
    return this.personaService.update(id, dto);
  }

	@Delete(':id')
  remove(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: PersonaCredentialsDto,
  ) {
    return this.personaService.remove(id, dto);
  }
}
