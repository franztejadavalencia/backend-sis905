import { Module } from '@nestjs/common';
import { DocumentoCorrelativoService } from './documento-correlativo.service';
import { DocumentoCorrelativoController } from './documento-correlativo.controller';

@Module({
  providers: [DocumentoCorrelativoService],
  controllers: [DocumentoCorrelativoController]
})
export class DocumentoCorrelativoModule {}
