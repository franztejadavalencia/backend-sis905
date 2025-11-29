import { Module } from '@nestjs/common';
import { AuthController } from './auth/auth.controller';
import { AuthService } from './auth/auth.service';
import { UsersModule } from './users/users.module';
import { PersonaModule } from './persona/persona.module';
import { DocumentoCorrelativoModule } from './documento-correlativo/documento-correlativo.module';
import { TipoDocumentoModule } from './tipo-documento/tipo-documento.module';

@Module({
  imports: [UsersModule, PersonaModule, DocumentoCorrelativoModule, TipoDocumentoModule],
  controllers: [AuthController],
  providers: [AuthService],
})
export class AppModule {}
