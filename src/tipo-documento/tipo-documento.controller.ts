import { Body, Controller, Post } from '@nestjs/common';
import { TipoDocumentoService } from './tipo-documento.service';
import { DbCredentialsDto } from 'src/users/dtos/db-credentials.dto';

@Controller('tipo-documento')
export class TipoDocumentoController {
	constructor(private readonly tipoDocumentoService: TipoDocumentoService) {}

  @Post('list')
  async findAll(@Body() creds: DbCredentialsDto) {
    return this.tipoDocumentoService.findAll(creds);
  }
}
