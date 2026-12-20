const vscode = require('vscode');
const { runUsageCommand } = require('./claudeProgram');
const { parseUsage } = require('./usageParser');

const REFRESH_MILLISECONDS = 5 * 60 * 1000;
const WARNING_PERCENT = 75;
const MAX_PERCENT = 100;

let statusBarItem;
let refreshTimer;
let isRefreshing = false;

function activate(context) {
    statusBarItem = vscode.window.createStatusBarItem('claudeUsageStatus', vscode.StatusBarAlignment.Right, 100);
    statusBarItem.name = 'Claude Usage';
    statusBarItem.command = 'claudeUsageStatus.refresh';
    statusBarItem.text = '$(sync~spin) Claude';
    statusBarItem.show();

    refreshTimer = setInterval(refresh, REFRESH_MILLISECONDS);

    context.subscriptions.push(
        statusBarItem,
        vscode.commands.registerCommand('claudeUsageStatus.refresh', refresh),
        { dispose: stopRefreshing }
    );

    refresh();
    return { statusBarItem };
}

function stopRefreshing() {
    clearInterval(refreshTimer);
}

async function refresh() {
    if (isRefreshing) {
        return;
    }

    isRefreshing = true;
    try {
        const response = await runUsageCommand();

        // "/usage" is free. If this version sent it to the model instead, never ask again on a timer.
        if (response.num_turns > 0) {
            stopRefreshing();
            showProblem('This version of Claude Code cannot report usage. Please update it.');
            return;
        }

        const usage = parseUsage(String(response.result));
        if (usage) {
            showUsage(usage);
        } else {
            showProblem('Claude Code did not report any plan limits. They are only available with a Claude subscription.');
        }
    } catch (error) {
        if (error.code === 'ENOENT') {
            showProblem('Claude Code was not found. Install it, or set claudeUsageStatus.claudePath.');
        } else {
            showProblem('Could not read usage from Claude Code. Check that you are signed in.');
        }
    } finally {
        isRefreshing = false;
    }
}

function showUsage(usage) {
    const highestPercent = Math.max(usage.session.percentUsed, usage.week.percentUsed);

    statusBarItem.text = `$(pulse) Claude 5h ${usage.session.percentUsed}% · week ${usage.week.percentUsed}%`;
    statusBarItem.backgroundColor = getBackgroundColor(highestPercent);
    statusBarItem.color = getTextColor(highestPercent);
    statusBarItem.tooltip = [
        getStatusText(highestPercent),
        '',
        describeLimit('5 hours', usage.session),
        describeLimit('Week', usage.week),
        '',
        `Updated ${new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}. Click to refresh.`
    ].join('\n');
}

function showProblem(message) {
    statusBarItem.text = '$(warning) Claude';
    statusBarItem.backgroundColor = undefined;
    statusBarItem.color = undefined;
    statusBarItem.tooltip = message + '\n\nClick to try again.';
}

function describeLimit(label, limit) {
    const description = `${label}: ${limit.percentUsed}% of max`;
    return limit.resets ? `${description}, resets ${limit.resets}` : description;
}

function getStatusText(percentUsed) {
    if (percentUsed >= MAX_PERCENT) {
        return 'Limit reached';
    }

    if (percentUsed >= WARNING_PERCENT) {
        return 'Close to the limit';
    }

    return 'Plenty left';
}

function getBackgroundColor(percentUsed) {
    if (percentUsed >= MAX_PERCENT) {
        return new vscode.ThemeColor('statusBarItem.errorBackground');
    }

    if (percentUsed >= WARNING_PERCENT) {
        return new vscode.ThemeColor('statusBarItem.warningBackground');
    }

    return undefined;
}

// VS Code only allows yellow and red backgrounds, so green has to be the text color
function getTextColor(percentUsed) {
    if (percentUsed >= WARNING_PERCENT) {
        return undefined;
    }

    return new vscode.ThemeColor('charts.green');
}

module.exports = { activate };
