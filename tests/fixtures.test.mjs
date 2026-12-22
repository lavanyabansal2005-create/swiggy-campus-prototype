import { expect, test } from 'vitest';
import { runSimulatedTool, simulatedTools } from '../server/fixtures.mjs';

test('every simulated tool returns the same sample data, marked as simulated', () => {
  for (const { name } of simulatedTools) {
    expect(runSimulatedTool(name)).toEqual(runSimulatedTool(name));
    expect(runSimulatedTool(name)).toMatchObject({ simulated: true, tool: name });
  }
});

test('unknown tools fail explicitly', () => {
  expect(() => runSimulatedTool('unknown')).toThrow('Unsupported simulated tool');
});
