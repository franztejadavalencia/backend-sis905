import { DocumentoCredentialsDto } from './documento-credentials.dto';

export class CreateDocumentoDto extends DocumentoCredentialsDto {
  id_gestion: number;
  id_unidad_organizacional: number;
  id_tipo_documento: number;
  sintesis: string;
  correlativo: string;
  id_usuario: number;
}
