const SESSION_LABEL = 'Current session';
const WEEK_LABEL = 'Current week (all models)';

// Example line: "Current session: 8% used · resets Dec 20, 12pm (Europe/Copenhagen)"
function parseLimit(text, label) {
    for (const line of text.split('\n')) {
        if (!line.startsWith(label + ':')) {
            continue;
        }

        const percentMatch = line.match(/(\d+)% used/);
        if (!percentMatch) {
            return null;
        }

        const resetMatch = line.match(/resets (.+?)(?: \(|$)/);
        return {
            percentUsed: Number(percentMatch[1]),
            resets: resetMatch ? resetMatch[1].trim() : ''
        };
    }

    return null;
}

// Returns null when the text has no plan limits, for example with an API key
function parseUsage(text) {
    const session = parseLimit(text, SESSION_LABEL);
    const week = parseLimit(text, WEEK_LABEL);

    if (!session || !week) {
        return null;
    }

    return { session, week };
}

module.exports = { parseUsage };
