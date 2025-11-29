import { Injectable } from '@nestjs/common';
import * as sql from 'mssql';
import { buildConfig } from 'src/common/sql-config.helper';
import { PersonaCredentialsDto } from './dtos/persona-credentials.dto';
import { CreatePersonaDto } from './dtos/create-persona.dto';
import { UpdatePersonaDto } from './dtos/update-persona.dto';
import { throwSqlUnauthorized } from 'src/common/sql-error.helper';

@Injectable()
export class PersonaService {
	 async findAll(dto: PersonaCredentialsDto) {
    const config = buildConfig(dto.user, dto.password);

    try {
      const pool = await sql.connect(config);

      const result = await pool.request().query(`
        SELECT 
          p.id,
          p.nombre,
          p.email,
          p.id_unidad_organizacional
        FROM IDENTIDAD.persona p
        ORDER BY p.nombre;
      `);

      await pool.close();
      return result.recordset;
    } catch (error: any) {
      throwSqlUnauthorized(error, 'Error en listar personas');
    }
  }

	async findOne(id: number, dto: PersonaCredentialsDto) {
    const config = buildConfig(dto.user, dto.password);

    try {
      const pool = await sql.connect(config);

      const request = pool.request();
      request.input('id', sql.Int, id);

      const result = await request.query(`
        SELECT 
          p.id,
          p.nombre,
          p.email,
          p.id_unidad_organizacional
        FROM IDENTIDAD.persona p
        WHERE p.id = @id;
      `);

      await pool.close();

      if (result.recordset.length === 0) {
        return {
          success: false,
          message: `No se encontró persona con id = ${id}`,
        };
      }

      return {
        success: true,
        data: result.recordset[0],
      };
    } catch (error: any) {
			throwSqlUnauthorized(error, 'Error al obtener persona');
    }
  }

	async create(dto: CreatePersonaDto) {
    const config = buildConfig(dto.user, dto.password);

    try {
      const pool = await sql.connect(config);

      const request = pool.request();
      request.input('nombre', sql.NVarChar(200), dto.nombre);
      request.input('email', sql.NVarChar(200), dto.email);
      request.input('id_unidad_organizacional', sql.Int, dto.id_unidad_organizacional);

      const result = await request.query(`
        INSERT INTO IDENTIDAD.persona (nombre, email, id_unidad_organizacional)
        VALUES (@nombre, @email, @id_unidad_organizacional);

        SELECT SCOPE_IDENTITY() AS id;
      `);

      await pool.close();

      const newId = result.recordset[0]?.id;

      return {
        success: true,
        message: 'Persona creada correctamente',
        id: newId,
      };
    } catch (error: any) {
			throwSqlUnauthorized(error, 'Error al crear persona');
    }
  }

	async update(id: number, dto: UpdatePersonaDto) {
    const config = buildConfig(dto.user, dto.password);

    try {
      const pool = await sql.connect(config);

      const request = pool.request();
      request.input('id', sql.Int, id);
      request.input('nombre', sql.NVarChar(200), dto.nombre);
      request.input('email', sql.NVarChar(200), dto.email);
      request.input('id_unidad_organizacional', sql.Int, dto.id_unidad_organizacional);

      const result = await request.query(`
        UPDATE IDENTIDAD.persona
        SET 
          nombre = @nombre,
          email = @email,
          id_unidad_organizacional = @id_unidad_organizacional
        WHERE id = @id;

        SELECT @@ROWCOUNT AS rowsAffected;
      `);

      await pool.close();

      const rowsAffected = result.recordset[0]?.rowsAffected ?? 0;

      if (rowsAffected === 0) {
        return {
          success: false,
          message: `No se actualizó ninguna persona con id = ${id}`,
        };
      }

      return {
        success: true,
        message: `Persona ${id} actualizada correctamente`,
      };
    } catch (error: any) {
			throwSqlUnauthorized(error, 'Error al actualizar persona');
    }
  }

	async remove(id: number, dto: PersonaCredentialsDto) {
    const config = buildConfig(dto.user, dto.password);

    try {
      const pool = await sql.connect(config);

      const request = pool.request();
      request.input('id', sql.Int, id);

      const result = await request.query(`
        DELETE FROM IDENTIDAD.persona
        WHERE id = @id;

        SELECT @@ROWCOUNT AS rowsAffected;
      `);

      await pool.close();

      const rowsAffected = result.recordset[0]?.rowsAffected ?? 0;

      if (rowsAffected === 0) {
        return {
          success: false,
          message: `No se eliminó ninguna persona con id = ${id}`,
        };
      }

      return {
        success: true,
        message: `Persona ${id} eliminada correctamente`,
      };
    } catch (error: any) {
			throwSqlUnauthorized(error, 'Error al eliminar persona');
    }
  }
}
