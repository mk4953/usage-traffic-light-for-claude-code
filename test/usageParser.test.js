const assert = require('node:assert');
const test = require('node:test');
const { parseUsage } = require('../src/usageParser');

test('reads percent and reset time for both limits', () => {
    const text = 'You are currently using your subscription\n\n'
        + 'Current session: 8% used · resets Dec 20, 12pm (Europe/Copenhagen)\n'
        + 'Current week (all models): 100% used · resets Dec 24, 5:30pm (Europe/Copenhagen)\n';

    assert.deepStrictEqual(parseUsage(text), {
        session: { percentUsed: 8, resets: 'Dec 20, 12pm' },
        week: { percentUsed: 100, resets: 'Dec 24, 5:30pm' }
    });
});

test('accepts a limit without a reset time', () => {
    const usage = parseUsage('Current session: 0% used\nCurrent week (all models): 3% used');

    assert.strictEqual(usage.session.percentUsed, 0);
    assert.strictEqual(usage.session.resets, '');
});

test('returns null when there are no plan limits', () => {
    assert.strictEqual(parseUsage('You are using an API key'), null);
});
