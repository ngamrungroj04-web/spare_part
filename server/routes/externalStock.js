"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const fs = require("fs");
const path = require("path");
const router = (0, express_1.Router)();

function getSettings() {
    try {
        const filePath = path.join(__dirname, '../../settings.csv');
        if (!fs.existsSync(filePath)) return { apiUrl: '', apiToken: '' };
        const fileContent = fs.readFileSync(filePath, 'utf8');
        const lines = fileContent.trim().split('\n');
        if (lines.length <= 1) return { apiUrl: '', apiToken: '' };
        const lastLine = lines[lines.length - 1];
        const values = lastLine.match(/(".*?"|[^",\s]+)(?=\s*,|\s*$)/g);
        if (values && values.length >= 2) {
            const apiUrl = values[0].replace(/^"|"$/g, '').replace(/""/g, '"');
            const apiToken = values[1].replace(/^"|"$/g, '').replace(/""/g, '"');
            return { apiUrl, apiToken };
        }
    } catch (err) {
        console.error('Error reading settings for external API:', err);
    }
    return { apiUrl: '', apiToken: '' };
}
router.get('/', async (req, res) => {
    const itemNo = req.query.itemNo;
    if (!itemNo) {
        return res.status(400).json({ error: 'Item No is required' });
    }
    let baseItemNo = itemNo;
    const mcIndex = baseItemNo.toUpperCase().indexOf('-MC');
    if (mcIndex !== -1) {
        baseItemNo = baseItemNo.substring(0, mcIndex);
    }
    const searchTerms = Array.from(new Set([
        baseItemNo,
        `${baseItemNo}-MC`,
        `${baseItemNo}-MC-1`,
        `${baseItemNo}-MC-2`,
        `${baseItemNo}-MC-3`,
        `${baseItemNo}-MC-4`,
        `${baseItemNo}-MC-5`
    ]));
    const settings = getSettings();
    const token = settings.apiToken;
    let baseApiUrl = settings.apiUrl;

    try {
        const fetchPromises = searchTerms.map(async (term) => {
            let apiUrl = `http://wbp5.bp.minebea.local/pbass_api/ITEM/A35BP/T27HBI/P/${term}/ALL`;
            if (baseApiUrl) {
                // If baseApiUrl is like .../ALL/ALL/ALL, we can infer how to replace it
                apiUrl = baseApiUrl.replace(/\/ALL\/ALL\/ALL\/?$/i, `/${term}/ALL`);
            }
            try {
                const response = await fetch(apiUrl, {
                    headers: {
                        'Authorization': `Bearer ${token}`,
                        'Content-Type': 'application/json',
                    },
                });
                if (!response.ok) {
                    console.warn(`API request for ${term} failed with status: ${response.status}`);
                    return [];
                }
                const data = await response.json();
                let dataArray = [];
                if (data.Data && Array.isArray(data.Data)) {
                    dataArray = data.Data;
                }
                else if (Array.isArray(data)) {
                    dataArray = data;
                }
                else if (data && Object.keys(data).length > 0) {
                    dataArray = [data];
                }
                return dataArray;
            }
            catch (err) {
                console.error(`Error fetching for ${term}:`, err);
                return [];
            }
        });
        const results = await Promise.all(fetchPromises);
        const combinedData = results.flat();
        return res.json(combinedData);
    }
    catch (error) {
        console.error('Error in multi-search:', error);
        return res.status(500).json({ error: 'Failed to fetch data from external API' });
    }
});
exports.default = router;
