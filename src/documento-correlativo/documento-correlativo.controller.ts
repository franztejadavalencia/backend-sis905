import { Body, Controller, Delete, Param, ParseIntPipe, Post, Put } from '@nestjs/common';
import { DocumentoCorrelativoService } from './documento-correlativo.service';
import { DocumentoCredentialsDto } from './dtos/documento-credentials.dto';
import { CreateDocumentoDto } from './dtos/create-documento.dto';
import { UpdateDocumentoDto } from './dtos/update-documento.dto';

@Controller('documento-correlativo')
export class DocumentoCorrelativoController {
	constructor(private readonly documentoService: DocumentoCorrelativoService) {}

	@Post('list')
  findAll(@Body() dto: DocumentoCredentialsDto) {
    return this.documentoService.findAll(dto);
  }

	@Post()
  create(@Body() dto: CreateDocumentoDto) {
    return this.documentoService.create(dto);
  }

	@Delete(':id')
  remove(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: DocumentoCredentialsDto,
  ) {
    return this.documentoService.remove(id, dto);
  }

	@Put(':id')
  update(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdateDocumentoDto,
  ) {
    return this.documentoService.update(id, dto);
  }
}
