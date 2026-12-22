import assert from 'node:assert/strict';
import { withCampusFixtures } from '../server/campus-adapter.mjs';
import { simulatedTools } from '../server/fixtures.mjs';

await withCampusFixtures(async adapter => {
  const tools = await adapter.listTools();
  assert.deepEqual([...tools].sort(), simulatedTools.map(tool => tool.name).sort());
  for (const tool of tools) {
    const result = await adapter.call(tool);
    assert.equal(result.tool, tool);
    assert.equal(result.simulated, true);
  }
  await assert.rejects(adapter.call('unknown'));
  console.log(JSON.stringify({ simulatedTools: tools, unknownToolRejected: true }, null, 2));
});
