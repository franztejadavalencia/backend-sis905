import * as sql from 'mssql';

export function buildConfig(dbUser: string, dbPassword: string): sql.config {
	return {
		user: dbUser,
		password: dbPassword,
		server: 'localhost',
		database: 'SIS905',
		options: {
			encrypt: true,
			trustServerCertificate: true,
		},
	};
}