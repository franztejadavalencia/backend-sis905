import { Injectable, UnauthorizedException } from '@nestjs/common';
import * as sql from 'mssql';
import { buildConfig } from 'src/common/sql-config.helper';
import { DocumentoCredentialsDto } from './dtos/documento-credentials.dto';
import { CreateDocumentoDto } from './dtos/create-documento.dto';
import { throwSqlUnauthorized } from 'src/common/sql-error.helper';
import { UpdateDocumentoDto } from './dtos/update-documento.dto';

@Injectable()
export class DocumentoCorrelativoService {
	async findAll(dto: DocumentoCredentialsDto) {
    const config = buildConfig(dto.user, dto.password);

    try {
      const pool = await sql.connect(config);

      const result = await pool.request().query(`
        SELECT 
          dc.id,
          dc.numero,
          dc.correlativo,
          dc.sintesis,
          dc.fecha_correlativo,
          dc.id_secuencia_correlativo,
          dc.id_usuario,
          u.login_sql AS usuario_login
        FROM CORRELATIVOS.documento_correlativo dc
        INNER JOIN IDENTIDAD.usuario u
          ON u.id = dc.id_usuario
        ORDER BY dc.fecha_correlativo DESC, dc.id DESC;
      `);

      await pool.close();

      return result.recordset;
    } catch (error: any) {
			throwSqlUnauthorized(error, 'Error al listar documentos correlativos');
    }
  }

	async create(dto: CreateDocumentoDto) {
    const config = buildConfig(dto.user, dto.password);
    const {
      id_gestion,
      id_unidad_organizacional,
      id_tipo_documento,
      sintesis,
      correlativo,
      id_usuario,
    } = dto;

    let pool: sql.ConnectionPool | null = null;
    const transaction = new sql.Transaction();

    try {
      pool = await sql.connect(config);
			const transaction = new sql.Transaction(pool);
			await transaction.begin();

      let request = new sql.Request(transaction);
			request.input('id_gestion', sql.Int, id_gestion);
			request.input('id_unidad_organizacional', sql.Int, id_unidad_organizacional);
			request.input('id_tipo_documento', sql.Int, id_tipo_documento);

      let result = await request.query(`
        SELECT id, numero_actual
        FROM CORRELATIVOS.secuencia_correlativo
        WHERE id_gestion = @id_gestion
          AND id_unidad_organizacional = @id_unidad_organizacional
          AND id_tipo_documento = @id_tipo_documento;
      `);

      let id_secuencia: number;
      let numero: number;

      if (result.recordset.length === 0) {
        const reqInsertSec = new sql.Request(transaction);
        reqInsertSec.input('id_gestion', sql.Int, id_gestion);
        reqInsertSec.input(
          'id_unidad_organizacional',
          sql.Int,
          id_unidad_organizacional,
        );
        reqInsertSec.input('id_tipo_documento', sql.Int, id_tipo_documento);

        const insertSec = await reqInsertSec.query(`
          INSERT INTO CORRELATIVOS.secuencia_correlativo (
            id_gestion,
            id_unidad_organizacional,
            id_tipo_documento,
            numero_actual
          )
          VALUES (
            @id_gestion,
            @id_unidad_organizacional,
            @id_tipo_documento,
            1
          );

          SELECT SCOPE_IDENTITY() AS id, 1 AS numero_actual;
        `);

        id_secuencia = insertSec.recordset[0].id;
        numero = insertSec.recordset[0].numero_actual;
      } else {
        id_secuencia = result.recordset[0].id;

        const reqUpdateSec = new sql.Request(transaction);
        reqUpdateSec.input('id_secuencia', sql.Int, id_secuencia);

        const updateSec = await reqUpdateSec.query(`
          UPDATE CORRELATIVOS.secuencia_correlativo
          SET numero_actual = numero_actual + 1
          OUTPUT INSERTED.numero_actual
          WHERE id = @id_secuencia;
        `);

        numero = updateSec.recordset[0].numero_actual;
      }

      const newCorrelativo = correlativo+numero.toString();
      console.log('Nuevo correlativo:', newCorrelativo);
      const reqDoc = new sql.Request(transaction);
      reqDoc.input('numero', sql.Int, numero);
      reqDoc.input('newCorrelativo', sql.NVarChar(50), newCorrelativo);
      reqDoc.input('sintesis', sql.NVarChar(500), sintesis);
      reqDoc.input('id_usuario', sql.Int, id_usuario);
      reqDoc.input('id_secuencia', sql.Int, id_secuencia);

      const insertDoc = await reqDoc.query(`
        INSERT INTO CORRELATIVOS.documento_correlativo (
          numero,
          correlativo,
          sintesis,
          id_usuario,
          id_secuencia_correlativo
        )
        VALUES (
          @numero,
          @newCorrelativo,
          @sintesis,
          @id_usuario,
          @id_secuencia
        );

        SELECT SCOPE_IDENTITY() AS id;
      `);

      const id_documento = insertDoc.recordset[0].id;

      await transaction.commit();
      await pool.close();

      return {
        success: true,
        message: 'Documento correlativo creado correctamente',
        id_documento,
        newCorrelativo,
        numero,
        id_secuencia_correlativo: id_secuencia,
      };
    } catch (error: any) {
      try {
        if (transaction.isActive) {
          await transaction.rollback();
        }
      } catch (rollbackError) {
				throwSqlUnauthorized(rollbackError, 'Error al hacer rollback');
      }
			throwSqlUnauthorized(error, 'Error en create documento_correlativo');
    } finally {
      if (pool && pool.connected) {
        await pool.close();
      }
    }
  }

	async remove(id: number, dto: DocumentoCredentialsDto) {
    const config = buildConfig(dto.user, dto.password);
    let pool: sql.ConnectionPool | null = null;

    try {
      pool = await sql.connect(config);

      const request = pool.request();
      request.input('id', sql.Int, id);

      const result = await request.query(`
        DELETE FROM CORRELATIVOS.documento_correlativo
        WHERE id = @id;

        SELECT @@ROWCOUNT AS rowsAffected;
      `);

      const rowsAffected = result.recordset[0]?.rowsAffected ?? 0;

      if (rowsAffected === 0) {
        return {
          success: false,
          message: `No se encontró documento_correlativo con id = ${id}`,
        };
      }

      return {
        success: true,
        message: `Documento correlativo ${id} eliminado (número queda sin reutilizar).`,
      };
    } catch (error: any) {
			throwSqlUnauthorized(error, 'Error al eliminar documento_correlativo');
    } finally {
      if (pool?.connected) await pool.close();
    }
  }

	async update(id: number, dto: UpdateDocumentoDto) {
		const config = buildConfig(dto.user, dto.password);
		let pool: sql.ConnectionPool | null = null;

		try {
			pool = await sql.connect(config);

			const request = pool.request();
			request.input('id', sql.Int, id);
			request.input('sintesis', sql.NVarChar(500), dto.sintesis);

			const result = await request.query(`
				UPDATE CORRELATIVOS.documento_correlativo
				SET sintesis = @sintesis
				WHERE id = @id;

				SELECT @@ROWCOUNT AS rowsAffected;
			`);

			const rowsAffected = result.recordset[0]?.rowsAffected ?? 0;

			if (rowsAffected === 0) {
				return {
					success: false,
					message: `No se actualizó ningún documento_correlativo con id = ${id}`,
				};
			}

			return {
				success: true,
				message: `Documento correlativo ${id} actualizado correctamente.`,
			};
		} catch (error: any) {
			throwSqlUnauthorized(error, 'Error al actualizar documento_correlativo');
		} finally {
			if (pool?.connected) await pool.close();
		}
	}
}
