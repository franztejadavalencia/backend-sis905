import { Injectable } from '@nestjs/common';
import * as sql from 'mssql';
import { DbCredentialsDto } from './dtos/db-credentials.dto';
import { UpdateUserActiveDto } from './dtos/update-user-active.dto';
import { throwSqlUnauthorized } from 'src/common/sql-error.helper';
import { buildConfig } from 'src/common/sql-config.helper';

@Injectable()
export class UsersService {

	async findAll(creds: DbCredentialsDto) {
		const config = buildConfig(creds.user, creds.password);
		try {
			const pool = await sql.connect(config);
			const result = await pool.request().query(`
				SELECT 
          u.id,
          u.login_sql,
          u.activo,
          p.nombre       AS nombre_persona,
          p.email        AS email,
          uo.nombre      AS unidad_nombre,
          uo.sigla       AS unidad_sigla
        FROM IDENTIDAD.usuario u
        INNER JOIN IDENTIDAD.persona p
          ON p.id = u.id_persona
        INNER JOIN CORRELATIVOS.unidad_organizacional uo
          ON uo.id = p.id_unidad_organizacional
        ORDER BY p.nombre;
			`);
			await pool.close();
			return result.recordset;
		} catch (error) {
			throwSqlUnauthorized(error, 'Error al listar usuarios');
		}
	}

	async findOne(id: number, creds: DbCredentialsDto) {
		const config = buildConfig(creds.user, creds.password);
		try {
			const pool = await sql.connect(config);
			const result = await pool.request()
      .input('id', sql.Int, id)
      .query(`
        SELECT 
          u.id,
          u.login_sql,
          u.activo,
          p.nombre       AS nombre_persona,
          p.email        AS email,
          uo.nombre      AS unidad_nombre,
          uo.sigla       AS unidad_sigla
        FROM IDENTIDAD.usuario u
        INNER JOIN IDENTIDAD.persona p
          ON p.id = u.id_persona
        INNER JOIN CORRELATIVOS.unidad_organizacional uo
          ON uo.id = p.id_unidad_organizacional
        WHERE u.id = @id;
      `);
			await pool.close();
			return result.recordset[0] ?? null;
		} catch (error) {
			throwSqlUnauthorized(error, 'Error al listar el usuario');
		}
	}

	async updateActivo(id: number, dto: UpdateUserActiveDto) {
		const config = buildConfig(dto.user, dto.password);
		try {
			const pool = await sql.connect(config);
			const request = await pool.request();
			request.input('id', sql.Int, id);
			request.input('activo', sql.Bit, dto.activo ? 1 : 0);
			const result = await request.query(`
				UPDATE IDENTIDAD.usuario
        SET activo = @activo
        WHERE id = @id;

        SELECT @@ROWCOUNT AS rowsAffected;
			`);
			await pool.close();
			const rowsAffected = result.recordset[0]?.rowsAffected ?? 0;
			if (rowsAffected === 0) {
        return {
          success: false,
          message: `No se encontró usuario con id = ${id} o no se actualizó nada.`,
        };
      }

      return {
        success: true,
        message: `Usuario ${id} actualizado correctamente.`,
      };
		} catch (error) {
			throwSqlUnauthorized(error, 'Error al actualizar el campo activo');
		}
	}
}
