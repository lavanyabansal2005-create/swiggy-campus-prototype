import { fileURLToPath } from 'node:url';
import { Client } from '@modelcontextprotocol/sdk/client/index.js';
import { StdioClientTransport } from '@modelcontextprotocol/sdk/client/stdio.js';

export async function withCampusFixtures(use) {
  const serverPath = fileURLToPath(new URL('./mcp.mjs', import.meta.url));
  const transport = new StdioClientTransport({ command: process.execPath, args: [serverPath] });
  const client = new Client({ name: 'campus-server-adapter', version: '0.0.0' });
  try {
    await client.connect(transport);

    async function call(name, args = {}) {
      const result = await client.callTool({ name, arguments: args });
      const [document] = result.content ?? [];
      if (result.isError || document?.type !== 'text') throw new Error(`Simulated tool call failed: ${name}`);
      return JSON.parse(document.text);
    }

    return await use({
      call,
      listTools: async () => (await client.listTools()).tools.map(tool => tool.name),
    });
  } finally {
    await client.close();
  }
}
