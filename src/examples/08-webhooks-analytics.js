/**
 * 08 — Webhooks + analytics + rate limits + health
 *
 * Operational endpoints — useful for dashboards and ops monitoring.
 *
 *   - getWebhooks({...})    → webhook delivery log + retry count + status
 *   - getAnalytics({...})   → request counts, errors, latency per endpoint
 *   - getAnalyticsSummary() → tighter rollup
 *   - getRateLimitStatus()  → current rate limit usage for your API key
 *   - getHealth()           → server liveness + dependencies (Mongo, Redis, worker)
 *
 * Run: node src/examples/08-webhooks-analytics.js
 */

import { client, pp } from '../client.js';

console.log('━━━ 08. Webhooks + analytics + health ━━━\n');

// 1. Health check
console.log('— getHealth —');
try {
  const health = await client.getHealth();
  pp({
    status:   health.status,
    mongodb:  health.checks?.mongodb?.status,
    redis:    health.checks?.redis?.status,
    worker:   health.checks?.worker?.status,
  });
} catch (e) {
  console.log('  (getHealth:', e.message + ')');
}

// 2. Rate limit
console.log('\n— getRateLimitStatus —');
try {
  const rl = await client.getRateLimitStatus();
  pp({
    limit:     rl.limit,
    used:      rl.used,
    remaining: rl.remaining,
    resetIn:   rl.resetIn,
  });
} catch (e) {
  console.log('  (getRateLimitStatus:', e.message + ')');
}

// 3. Webhooks log
console.log('\n— getWebhooks (last 5) —');
try {
  const webhooks = await client.getWebhooks({ limit: 5 });
  const items = webhooks.data || webhooks.webhooks || [];
  console.log(`  ${items.length} webhook record(s)`);
  items.slice(0, 5).forEach((w, i) => {
    console.log(`    ${i + 1}. status=${w.webhookStatus}  retries=${w.webhookRetries}  url=${(w.webhookUrl || 'n/a').slice(0, 40)}`);
  });
} catch (e) {
  console.log('  (getWebhooks:', e.message + ')');
}

// 4. Analytics summary
console.log('\n— getAnalyticsSummary —');
try {
  const summary = await client.getAnalyticsSummary();
  pp(summary);
} catch (e) {
  console.log('  (getAnalyticsSummary:', e.message + ')');
}

console.log('\n━━━ done ━━━');
