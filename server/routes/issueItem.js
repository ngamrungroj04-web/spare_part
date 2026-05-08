"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const db_1 = __importDefault(require("../db"));
const router = (0, express_1.Router)();
router.post('/', async (req, res) => {
    try {
        const { item, employeeId, machineName, alarm, remark, issueQty } = req.body;
        if (!item || !employeeId || !machineName || !alarm || !issueQty) {
            return res.status(400).json({ error: 'Missing required fields' });
        }
        const client = await db_1.default.connect();
        try {
            await client.query('BEGIN');
            const createTableQuery = `
                CREATE TABLE IF NOT EXISTS issue_item (
                    id BIGSERIAL PRIMARY KEY,
                    item_no VARCHAR(50) NOT NULL,
                    part_name VARCHAR(100),
                    spec VARCHAR(100),
                    maker VARCHAR(100),
                    location VARCHAR(50),
                    on_hand_qty INTEGER DEFAULT 0,
                    safety_stock_qty INTEGER DEFAULT 0,
                    safety_stock_date DATE,
                    safety_stock_time TIME WITHOUT TIME ZONE,
                    employee_id VARCHAR(50) NOT NULL,
                    machine_name VARCHAR(50) NOT NULL,
                    alarm VARCHAR(100) NOT NULL,
                    remark TEXT,
                    issue_qty INTEGER DEFAULT 1,
                    issue_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP
                );
            `;
            await client.query(createTableQuery);
            await client.query(`
                DO $$ 
                BEGIN 
                    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='issue_item' AND column_name='issue_qty') THEN 
                        ALTER TABLE issue_item ADD COLUMN issue_qty INTEGER DEFAULT 1; 
                    END IF; 
                END $$;
            `);
            const insertQuery = `
                INSERT INTO issue_item (
                    item_no, part_name, spec, maker, location, 
                    on_hand_qty, safety_stock_qty, safety_stock_date, safety_stock_time,
                    employee_id, machine_name, alarm, remark, issue_qty
                ) VALUES (
                    $1, $2, $3, $4, $5, 
                    $6, $7, $8, $9,
                    $10, $11, $12, $13, $14
                ) RETURNING id;
            `;
            const onHand = (Number(item.on_hand) || 0) - Number(issueQty);
            const safetyStock = Number(item.safety_stock) || 0;
            await client.query(insertQuery, [
                item.item_no,
                item.name_part,
                item.spec,
                item.maker,
                item.location,
                onHand,
                safetyStock,
                item.safety_stock_date || null,
                item.safety_stock_time || null,
                employeeId,
                machineName,
                alarm,
                remark,
                issueQty
            ]);
            const updateStockQuery = `
                UPDATE master_sparepart 
                SET on_hand = on_hand - $2,
                    latest_update_date = CURRENT_DATE,
                    latest_update_time = CURRENT_TIME
                WHERE item_no = $1
            `;
            await client.query(updateStockQuery, [item.item_no, issueQty]);
            await client.query('COMMIT');
            return res.json({ success: true, message: 'Item issued successfully' });
        }
        catch (error) {
            await client.query('ROLLBACK');
            throw error;
        }
        finally {
            client.release();
        }
    }
    catch (error) {
        console.error('Error issuing item:', error);
        return res.status(500).json({ error: 'Internal Server Error' });
    }
});

router.get('/', async (req, res) => {
    try {
        const client = await db_1.default.connect();
        try {
            const query = 'SELECT * FROM issue_item ORDER BY id DESC';
            const result = await client.query(query);
            return res.json(result.rows);
        } finally {
            client.release();
        }
    } catch (error) {
        console.error('Error fetching issue items:', error);
        return res.status(500).json({ error: 'Internal Server Error' });
    }
});

exports.default = router;
