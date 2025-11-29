import { PersonaCredentialsDto } from './persona-credentials.dto';

export class UpdatePersonaDto extends PersonaCredentialsDto {
  nombre: string;
  email: string;
  id_unidad_organizacional: number;
}
