import { Pool } from 'pg';

const pool = new Pool({
    user: 'postgres',
    host: 'localhost',
    database: 'sparepart_mm',
    password: 'bangpa1n',
    port: 5433,
});

export default pool;
