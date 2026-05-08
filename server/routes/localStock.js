"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const db_1 = __importDefault(require("../db"));
const router = (0, express_1.Router)();
router.get('/', async (req, res) => {
    const itemNo = req.query.itemNo;
    const spec = req.query.spec;
    const getAll = req.query.getAll;
    if (getAll === 'true') {
        try {
            const query = 'SELECT item_no FROM master_sparepart ORDER BY item_no ASC';
            const result = await db_1.default.query(query);
            return res.json(result.rows);
        }
        catch (error) {
            console.error('Database query error:', error);
            return res.status(500).json({ error: 'Internal Server Error' });
        }
    }
    if (!itemNo && !spec) {
        return res.status(400).json({ error: 'Item No or Spec is required' });
    }
    try {
        let query = 'SELECT * FROM master_sparepart WHERE 1=1';
        const values = [];
        let paramIndex = 1;
        if (itemNo) {
            let baseItemNo = itemNo;
            const mcIndex = baseItemNo.toUpperCase().indexOf('-MC');
            if (mcIndex !== -1) {
                baseItemNo = baseItemNo.substring(0, mcIndex);
            }
            query += ` AND item_no ILIKE $${paramIndex}`;
            values.push(`${baseItemNo}%`);
            paramIndex++;
        }
        if (spec) {
            query += ` AND spec ILIKE $${paramIndex}`;
            values.push(`%${spec}%`);
            paramIndex++;
        }
        const result = await db_1.default.query(query, values);
        return res.json(result.rows);
    }
    catch (error) {
        console.error('Database query error:', error);
        return res.status(500).json({ error: 'Internal Server Error' });
    }
});
router.post('/', async (req, res) => {
    try {
        const { ITEM_NO, ITEM_NAME, SPEC, MAKER, ACCOUNT, SAFETY_STOCK, ON_HAND, UNIT, UNIT_PRICE, MAIN_LOCATION, REMARK, CL_CODE, LATEST_UPDATE_DATE, LATEST_UPDATE_TIME, isManualEdit } = req.body;
        if (!ITEM_NO) {
            return res.status(400).json({ error: 'Item No is required' });
        }
        const checkQuery = 'SELECT item_no FROM master_sparepart WHERE item_no = $1';
        const checkResult = await db_1.default.query(checkQuery, [ITEM_NO]);
        if (checkResult.rows.length > 0) {
            if (isManualEdit) {
                const updateQuery = `
                    UPDATE master_sparepart SET
                        name_part = $2, spec = $3, maker = $4, account = $5, safety_stock = $6, on_hand = $7, unit = $8, unit_price = $9, location = $10, remark = $11, cl_code = $12, latest_update_date = $13, latest_update_time = $14
                    WHERE item_no = $1
                `;
                const safeValues = [
                    ITEM_NO, ITEM_NAME || null, SPEC || null, MAKER || null, ACCOUNT || null, SAFETY_STOCK ? parseFloat(SAFETY_STOCK) : 0, ON_HAND ? parseFloat(ON_HAND) : 0, UNIT || null, UNIT_PRICE ? parseFloat(UNIT_PRICE) : 0, MAIN_LOCATION || null, REMARK || null, CL_CODE || null, LATEST_UPDATE_DATE || null, LATEST_UPDATE_TIME || null
                ];
                await db_1.default.query(updateQuery, safeValues);
            }
            else {
                const updateQuery = `
                    UPDATE master_sparepart SET
                        name_part = $2, spec = $3, maker = $4, account = $5, safety_stock = $6, on_hand = $7, unit = $8, location = $9, remark = $10, cl_code = $11, latest_update_date = $12, latest_update_time = $13
                    WHERE item_no = $1
                `;
                const safeValues = [
                    ITEM_NO, ITEM_NAME || null, SPEC || null, MAKER || null, ACCOUNT || null, SAFETY_STOCK ? parseFloat(SAFETY_STOCK) : 0, ON_HAND ? parseFloat(ON_HAND) : 0, UNIT || null, MAIN_LOCATION || null, REMARK || null, CL_CODE || null, LATEST_UPDATE_DATE || null, LATEST_UPDATE_TIME || null
                ];
                await db_1.default.query(updateQuery, safeValues);
            }
            return res.json({ message: 'Item updated successfully' });
        }
        else {
            const finalUnitPrice = isManualEdit ? (UNIT_PRICE ? parseFloat(UNIT_PRICE) : 0) : 0;
            const insertQuery = `
                INSERT INTO master_sparepart (
                    item_no, name_part, spec, maker, account, safety_stock, on_hand, unit, unit_price, location, remark, cl_code, latest_update_date, latest_update_time
                ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14)
            `;
            const safeValues = [
                ITEM_NO, ITEM_NAME || null, SPEC || null, MAKER || null, ACCOUNT || null, SAFETY_STOCK ? parseFloat(SAFETY_STOCK) : 0, ON_HAND ? parseFloat(ON_HAND) : 0, UNIT || null, finalUnitPrice, MAIN_LOCATION || null, REMARK || null, CL_CODE || null, LATEST_UPDATE_DATE || null, LATEST_UPDATE_TIME || null
            ];
            await db_1.default.query(insertQuery, safeValues);
            return res.json({ message: 'Item added successfully' });
        }
    }
    catch (error) {
        console.error('Database operation error:', error);
        return res.status(500).json({ error: error.message || 'Internal Server Error' });
    }
});
router.delete('/', async (req, res) => {
    try {
        const itemNo = req.query.itemNo;
        if (!itemNo) {
            return res.status(400).json({ error: 'Item No is required' });
        }
        const query = 'DELETE FROM master_sparepart WHERE item_no = $1';
        await db_1.default.query(query, [itemNo]);
        return res.json({ message: 'Item deleted successfully' });
    }
    catch (error) {
        console.error('Database operation error:', error);
        return res.status(500).json({ error: 'Internal Server Error' });
    }
});
exports.default = router;
