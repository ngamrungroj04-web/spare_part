"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const fs_1 = __importDefault(require("fs"));
const path_1 = __importDefault(require("path"));
const router = (0, express_1.Router)();

router.get('/load-csv', (req, res) => {
    try {
        const filePath = path_1.default.join(__dirname, '../../settings.csv');
        if (!fs_1.default.existsSync(filePath)) {
            return res.json({ apiUrl: '', apiToken: '' });
        }

        const fileContent = fs_1.default.readFileSync(filePath, 'utf8');
        const lines = fileContent.trim().split('\n');

        if (lines.length <= 1) {
            return res.json({ apiUrl: '', apiToken: '' });
        }

        // Get the last line 
        const lastLine = lines[lines.length - 1];

        // Regex to parse comma separated values handling quotes
        // It captures the content inside quotes
        const values = lastLine.match(/(".*?"|[^",\s]+)(?=\s*,|\s*$)/g);

        if (values && values.length >= 2) {
            // Remove the surrounding quotes and escape sequences
            const apiUrl = values[0].replace(/^"|"$/g, '').replace(/""/g, '"');
            const apiToken = values[1].replace(/^"|"$/g, '').replace(/""/g, '"');

            return res.json({ apiUrl, apiToken });
        }

        return res.json({ apiUrl: '', apiToken: '' });
    } catch (error) {
        console.error('Error reading from CSV:', error);
        return res.status(500).json({ error: 'Failed to read settings from CSV file' });
    }
});
router.post('/save-csv', (req, res) => {
    try {
        const { apiUrl, apiToken } = req.body;
        // Define path for the CSV file (using root of server directory)
        const filePath = path_1.default.join(__dirname, '../../settings.csv');
        // Create CSV line
        // Escape quotes if any exist in the values to keep valid CSV format
        const safeUrl = apiUrl ? apiUrl.replace(/"/g, '""') : '';
        const safeToken = apiToken ? apiToken.replace(/"/g, '""') : '';
        const timestamp = new Date().toISOString();
        const csvLine = `"${safeUrl}","${safeToken}","${timestamp}"\n`;
        // Overwrite the file with headers and the new settings
        const header = '"API_URL","API_TOKEN","UPDATED_AT"\n';
        fs_1.default.writeFileSync(filePath, header + csvLine);
        return res.json({ success: true, message: 'Settings saved to CSV successfully' });
    }
    catch (error) {
        console.error('Error writing to CSV:', error);
        return res.status(500).json({ error: 'Failed to save settings to CSV file' });
    }
});
exports.default = router;
