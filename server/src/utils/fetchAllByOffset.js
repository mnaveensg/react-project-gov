const DEFAULT_BATCH_SIZE = 100;

// Reads a whole table in OFFSET/FETCH batches instead of one unbounded SELECT, so a big
// table can't tie up a single request for too long or blow past the SQL request timeout.
// `fetchPage(offset, limit)` must return the rows for that one batch.
async function fetchAllByOffset(fetchPage, batchSize = DEFAULT_BATCH_SIZE) {
  const rows = [];
  let offset = 0;

  while (true) {
    const page = await fetchPage(offset, batchSize);
    rows.push(...page);
    if (page.length < batchSize) break;
    offset += batchSize;
  }

  return rows;
}

module.exports = { DEFAULT_BATCH_SIZE, fetchAllByOffset };
