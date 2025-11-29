import { Injectable } from '@nestjs/common';
import * as sql from 'mssql';
import { DbCredentialsDto } from 'src/users/dtos/db-credentials.dto';
import { buildConfig } from 'src/common/sql-config.helper';
import { throwSqlUnauthorized } from 'src/common/sql-error.helper'; 

@Injectable()
export class TipoDocumentoService {
  async findAll(creds: DbCredentialsDto) {
    const config = buildConfig(creds.user, creds.password);

    try {
      const pool = await sql.connect(config);

      const result = await pool.request().query(`
        SELECT
          id,
          nombre,
          prefijo
        FROM CORRELATIVOS.tipo_documento
        ORDER BY nombre;
      `);

      await pool.close();

      // devolvemos directamente el recordset (lista)
      return result.recordset;
    } catch (error) {
      throwSqlUnauthorized(error, 'Error al listar tipos de documento');
    }
  }
}
