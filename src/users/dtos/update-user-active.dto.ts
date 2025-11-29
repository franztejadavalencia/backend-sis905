import { DbCredentialsDto } from "./db-credentials.dto";

export class UpdateUserActiveDto extends DbCredentialsDto {
	activo: boolean;
}