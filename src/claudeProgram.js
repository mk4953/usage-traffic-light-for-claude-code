const { execFile } = require('child_process');
const fs = require('fs');
const os = require('os');
const path = require('path');
const vscode = require('vscode');

const TIMEOUT_MILLISECONDS = 60 * 1000;
const PROGRAM_NAME = process.platform === 'win32' ? 'claude.exe' : 'claude';

function findClaude() {
    const configuredPath = vscode.workspace.getConfiguration('claudeUsageStatus').get('claudePath');
    if (configuredPath) {
        return configuredPath;
    }

    const candidates = [path.join(os.homedir(), '.local', 'bin', PROGRAM_NAME)];

    // The official extension ships its own copy of Claude Code
    const officialExtension = vscode.extensions.getExtension('anthropic.claude-code');
    if (officialExtension) {
        candidates.push(path.join(officialExtension.extensionPath, 'resources', 'native-binary', PROGRAM_NAME));
    }

    for (const candidate of candidates) {
        if (fs.existsSync(candidate)) {
            return candidate;
        }
    }

    return PROGRAM_NAME;
}

function runUsageCommand() {
    const programArguments = ['-p', '/usage', '--output-format', 'json', '--no-session-persistence'];
    const options = { cwd: os.tmpdir(), timeout: TIMEOUT_MILLISECONDS, windowsHide: true };

    return new Promise((resolve, reject) => {
        const child = execFile(findClaude(), programArguments, options, (error, output) => {
            if (error) {
                reject(error);
                return;
            }

            try {
                resolve(JSON.parse(output));
            } catch (parseError) {
                reject(parseError);
            }
        });

        child.stdin.end();
    });
}

module.exports = { runUsageCommand };
