const fetch = require('node-fetch');

const BASE_URL = 'http://localhost:3000/api/local-stock';
const ITEM_NO = 'TEST-PRICE-001';

async function runTest() {
    try {
        // 1. Cleanup
        await fetch(`${BASE_URL}?itemNo=${ITEM_NO}`, { method: 'DELETE' });
        console.log('Cleaned up test item.');

        // 2. Auto Sync Insert (Should have price 0)
        console.log('Testing Auto Sync Insert...');
        await fetch(BASE_URL, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                ITEM_NO,
                ITEM_NAME: 'Test Item',
                UNIT_PRICE: 100, // Should be ignored
                isManualEdit: false
            })
        });

        let res = await fetch(`${BASE_URL}?itemNo=${ITEM_NO}`);
        let data = await res.json();
        let item = data[0];
        if (item.unit_price === 0) {
            console.log('PASS: Auto Sync Insert set price to 0.');
        } else {
            console.error(`FAIL: Auto Sync Insert price is ${item.unit_price}, expected 0.`);
        }

        // 3. Manual Edit (Should update price)
        console.log('Testing Manual Edit...');
        await fetch(BASE_URL, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                ITEM_NO,
                ITEM_NAME: 'Test Item',
                UNIT_PRICE: 500,
                isManualEdit: true
            })
        });

        res = await fetch(`${BASE_URL}?itemNo=${ITEM_NO}`);
        data = await res.json();
        item = data[0];
        if (item.unit_price === 500) {
            console.log('PASS: Manual Edit updated price to 500.');
        } else {
            console.error(`FAIL: Manual Edit price is ${item.unit_price}, expected 500.`);
        }

        // 4. Auto Sync Update (Should PRESERVE price 500, ignoring incoming 999)
        console.log('Testing Auto Sync Update...');
        await fetch(BASE_URL, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                ITEM_NO,
                ITEM_NAME: 'Test Item Updated',
                UNIT_PRICE: 999, // Should be ignored
                isManualEdit: false
            })
        });

        res = await fetch(`${BASE_URL}?itemNo=${ITEM_NO}`);
        data = await res.json();
        item = data[0];
        if (item.unit_price === 500) {
            console.log('PASS: Auto Sync Update preserved price 500.');
        } else {
            console.error(`FAIL: Auto Sync Update price is ${item.unit_price}, expected 500.`);
        }

        // Cleanup
        await fetch(`${BASE_URL}?itemNo=${ITEM_NO}`, { method: 'DELETE' });

    } catch (err) {
        console.error('Test failed:', err);
    }
}

runTest();
