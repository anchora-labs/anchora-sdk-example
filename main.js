import { AnchoraClient } from '@anchora/sdk';

const anchora = new AnchoraClient({
  apiKey: 'dcp_live_xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx',  // your real key
  projectId: 'proj_xxxxxxxxxxxxxxxxxxxxxxxx',           // your project id
});

const batches = await anchora.getBatches({
  status: 'ANCHORED',
  startDate: '2025-12-01T00:00:00Z',
  limit: 20,
  offset: 0,
  sortBy: 'createdAt',
  sortOrder: 'desc',
});

console.log('Total batches:', batches.pagination.total);
console.log('Summary:', batches.summary);

batches.data.forEach(batch => {
  console.log(`Batch ${batch.batchId}: ${batch.projectRecordCount} records`);
  console.log('Sample records:', batch.sampleRecords.slice(0, 3));
});
