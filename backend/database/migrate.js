const fs = require('fs');
const path = require('path');
const db = require('../config/db');

const migrate = async () => {
    try {
        console.log('🚀 Iniciando migración de base de datos...');

        const sqlPath = path.join(__dirname, 'migrations.sql');
        let sql = fs.readFileSync(sqlPath, 'utf8');

        // Limpiar comentarios de tipo --
        sql = sql.replace(/--.*$/gm, '');
        // Limpiar comentarios de tipo /* */
        sql = sql.replace(/\/\*[\s\S]*?\*\//g, '');

        // Separar por ; y limpiar
        const statements = sql
            .split(';')
            .map(s => s.trim())
            .filter(s => s.length > 0);

        console.log(`📑 Ejecutando ${statements.length} sentencias...`);

        for (let i = 0; i < statements.length; i++) {
            const statement = statements[i];
            try {
                await db.query(statement);
                console.log(`✅ [${i + 1}/${statements.length}] Sentencia ejecutada con éxito.`);
            } catch (err) {
                console.error(`❌ Error en sentencia ${i + 1}:`, statement.substring(0, 50) + '...');
                console.error('Mensaje:', err.message);
                // Si la tabla ya existe, no es un error fatal para este script
                if (err.code !== 'ER_TABLE_EXISTS_ERROR') {
                    throw err;
                }
            }
        }

        console.log('✨ Migración completada satisfactoriamente.');
        process.exit(0);
    } catch (error) {
        console.error('💥 Error en la migración:', error.message);
        process.exit(1);
    }
};

migrate();
