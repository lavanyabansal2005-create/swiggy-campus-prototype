export function withCampusFixtures<T>(
  use: (client: {
    call: (tool: string) => Promise<unknown>;
    listTools: () => Promise<string[]>;
  }) => Promise<T>,
): Promise<T>;
