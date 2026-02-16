const db = require('./backend/config/db');

async function debugSeed() {
    try {
        console.log('Testing Course Insert...');
        const [res] = await db.query(
            'INSERT INTO courses (slug, title, description, icon, color) VALUES (?, ?, ?, ?, ?) ON DUPLICATE KEY UPDATE title=VALUES(title)',
            ['test-slug', 'Test Title', 'Desc', 'icon', 'color']
        );
        console.log('Insert Result:', JSON.stringify(res));

        const dbId = res.insertId || (await db.query('SELECT id FROM courses WHERE slug = ?', ['test-slug']))[0][0].id;
        console.log('Final DB ID:', dbId);

        process.exit(0);
    } catch (err) {
        console.error('❌ Error details:', err.message);
        console.error('Stack:', err.stack);
        process.exit(1);
    }
}

debugSeed();
