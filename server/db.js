"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const pg_1 = require("pg");
const pool = new pg_1.Pool({
    user: 'postgres',
    host: 'localhost',
    database: 'sparepart_mm',
    password: 'bangpa1n',
    port: 5433,
});
exports.default = pool;
