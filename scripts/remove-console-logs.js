#!/usr/bin/env node

const fs = require('fs');
const path = require('path');

/**
 * Remove Console Logging Script
 * Removes all console.log, console.warn, console.error, console.info, console.debug
 * from the codebase for production builds.
 */

const srcDir = path.join(__dirname, '..', 'src');
let filesProcessed = 0;
let linesRemoved = 0;

function processFile(filePath) {
    const content = fs.readFileSync(filePath, 'utf8');
    const lines = content.split('\n');
    const newLines = [];
    let removed = 0;

    for (let i = 0; i < lines.length; i++) {
        const line = lines[i];
        const trimmed = line.trim();

        // Check if line contains console statement
        if (/console\.(log|warn|error|info|debug)\s*\(/.test(trimmed)) {
            // Skip single-line console statements
            if (trimmed.endsWith(');') || trimmed.endsWith(';')) {
                removed++;
                continue;
            }

            // Handle multi-line console statements
            let j = i + 1;
            while (j < lines.length && !lines[j].includes(');')) {
                j++;
            }
            removed += (j - i + 1);
            i = j; // Skip to end of multi-line statement
            continue;
        }

        newLines.push(line);
    }

    if (removed > 0) {
        fs.writeFileSync(filePath, newLines.join('\n'), 'utf8');
        filesProcessed++;
        linesRemoved += removed;
        console.log(`✓ Processed: ${path.relative(srcDir, filePath)} (${removed} lines removed)`);
    }
}

function walkDirectory(dir) {
    const files = fs.readdirSync(dir);

    for (const file of files) {
        const filePath = path.join(dir, file);
        const stat = fs.statSync(filePath);

        if (stat.isDirectory()) {
            walkDirectory(filePath);
        } else if (file.endsWith('.ts') || file.endsWith('.tsx') || file.endsWith('.js') || file.endsWith('.jsx')) {
            processFile(filePath);
        }
    }
}

console.log('🧹 Removing console statements from codebase...\n');
walkDirectory(srcDir);
console.log(`\n✅ Complete! ${filesProcessed} files processed, ${linesRemoved} console statements removed.`);
