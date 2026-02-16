const db = require('./backend/config/db');

async function test() {
    try {
        const [rows] = await db.query('SELECT 1 + 1 AS result');
        console.log('✅ Prueba de consulta exitosa:', rows[0].result);
        process.exit(0);
    } catch (err) {
        console.error('❌ Fallo en la prueba de consulta:', err.message);
        process.exit(1);
    }
}

test();
