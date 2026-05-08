const db = require('./db').default;
async function test() {
    try {
        const client = await db.connect();
        console.log("Connected to DB");
        const res = await client.query('SELECT * FROM issue_item ORDER BY id DESC');
        console.log("Found rows:", res.rows.length);
        client.release();
        process.exit(0);
    } catch (e) {
        console.error("DB Error:", e);
        process.exit(1);
    }
}
test();
