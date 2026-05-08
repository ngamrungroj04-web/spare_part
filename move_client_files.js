const fs = require('fs');
const path = require('path');

const clientDir = path.join(__dirname, 'client');
if (!fs.existsSync(clientDir)) {
    fs.mkdirSync(clientDir);
}

const itemsToMove = [
    'src',
    'public',
    'index.html',
    'package.json',
    'tsconfig.json',
    'vite.config.ts',
    'eslint.config.mjs'
];

itemsToMove.forEach(itemName => {
    const oldPath = path.join(__dirname, itemName);
    const newPath = path.join(clientDir, itemName);

    if (fs.existsSync(oldPath)) {
        try {
            fs.renameSync(oldPath, newPath);
            console.log(`Moved ${itemName} to client/`);
        } catch (err) {
            console.error(`Failed to move ${itemName}:`, err);
        }
    }
});
