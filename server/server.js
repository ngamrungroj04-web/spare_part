"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const cors_1 = __importDefault(require("cors"));
const path_1 = __importDefault(require("path"));
const localStock_1 = __importDefault(require("./routes/localStock"));
const externalStock_1 = __importDefault(require("./routes/externalStock"));
const issueItem_1 = __importDefault(require("./routes/issueItem"));
const settings_1 = __importDefault(require("./routes/settings"));
const app = (0, express_1.default)();
const PORT = process.env.PORT || 3001;
app.use((0, cors_1.default)());
app.use(express_1.default.json());
// Main API routes
app.use('/api/local-stock', localStock_1.default);
app.use('/api/external-stock', externalStock_1.default);
app.use('/api/issue-item', issueItem_1.default);
app.use('/api/settings', settings_1.default);
// Serve static client files (React built with Vite)
const clientBuildPath = path_1.default.join(__dirname, '../client/dist');
app.use(express_1.default.static(clientBuildPath));
// Health check endpoint
app.get('/api/health', (req, res) => {
    res.json({ status: 'Server is running', service: 'Spare Part Backend' });
});
// Catchall handler: for any request that doesn't match API, send React's index.html
app.get('*', (req, res) => {
    if (req.path.startsWith('/api/')) {
        return res.status(404).json({ error: 'API route not found' });
    }
    res.sendFile(path_1.default.join(clientBuildPath, 'index.html'));
});
app.listen(PORT, () => {
    console.log(`Server is running on http://localhost:${PORT}`);
});
