const db = require('./config/db');

async function check() {
    try {
        console.log('--- Verificando Tablas ---');
        const [tables] = await db.query('SHOW TABLES');
        console.log('Tablas en DB:', tables.map(t => Object.values(t)[0]));

        if (tables.some(t => Object.values(t)[0] === 'user_assignments')) {
            console.log('\n--- Contenido de user_assignments ---');
            const [rows] = await db.query('SELECT * FROM user_assignments');
            console.log('Filas:', rows);
        } else {
            console.log('\n⚠️ La tabla user_assignments NO EXISTE.');
        }

        process.exit(0);
    } catch (err) {
        console.error('Error:', err);
        process.exit(1);
    }
}

check();
