import { Controller, Post, Put, Body, Param, ParseIntPipe } from '@nestjs/common';
import { UsersService } from './users.service';
import { DbCredentialsDto } from './dtos/db-credentials.dto';
import { UpdateUserActiveDto } from './dtos/update-user-active.dto';

@Controller('users')
export class UsersController {
	constructor(private readonly usersService: UsersService) {}

	@Post('list')
	findAll(@Body() creds: DbCredentialsDto) {
		return this.usersService.findAll(creds);
	}

	@Post(':id')
	findOne(
		@Param('id', ParseIntPipe) id: number,
		@Body() creds: DbCredentialsDto,
	) {
		return this.usersService.findOne(id, creds);
	}

	@Put(':id/activo')
	updateActivo(
		@Param('id', ParseIntPipe) id: number,
		@Body() dto: UpdateUserActiveDto,
	) {
		return this.usersService.updateActivo(id, dto);
	}
}
