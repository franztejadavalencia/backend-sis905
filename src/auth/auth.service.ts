import { Injectable, UnauthorizedException } from '@nestjs/common';
import * as sql from 'mssql';
import { throwSqlUnauthorized } from 'src/common/sql-error.helper';

@Injectable()
export class AuthService {
	async login(user: string, password: string) {
		const config: sql.config = {
			user,
			password,
			server: 'localhost',
			database: 'SIS905',
			options: {
				encrypt: true,
				trustServerCertificate: true,
			},
		};

		try {
			const pool = await sql.connect(config);
			const result = await pool.request().query(`SELECT TOP 1 1 as ok`);

			const request = pool.request();
			request.input('login_sql', sql.NVarChar(100), user);

			const resultUsuario = await request.query(`
				SELECT id 
				FROM IDENTIDAD.usuario
				WHERE login_sql = @login_sql;
			`);

			await pool.close();
			if (resultUsuario.recordset.length === 0) {
				// Si conecta pero no existe usuario en tabla IDENTIDAD.usuario
				return {
					success: true,
					message: 'Conexión exitosa, pero el login_sql no existe en IDENTIDAD.usuario',
					login_sql: user,
					is_usuario: null,
				};
			}

			const id_usuario = resultUsuario.recordset[0].id;

			return {
				success: true,
				message: 'Conexión exitosa a SQL Server',
				login_sql: user,
				id_usuario: id_usuario,
			};
		} catch (error) {
			throwSqlUnauthorized(error, 'Error al conectar a SQL Server');
		}
	}
}