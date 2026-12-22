import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import { runSimulatedTool, simulatedTools } from './fixtures.mjs';

const server = new McpServer({ name: 'campus-simulated-tools', version: '0.0.0' });

for (const { name } of simulatedTools) {
  server.registerTool(name, {
    description: `Simulated ${name}. Returns fixed sample data and never contacts Swiggy.`,
    inputSchema: {},
  }, () => ({ content: [{ type: 'text', text: JSON.stringify(runSimulatedTool(name)) }] }));
}

await server.connect(new StdioServerTransport());
