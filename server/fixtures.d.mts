export interface SimulatedTool {
  name: string;
  domain: string;
  summary: string;
}
export const simulatedTools: readonly SimulatedTool[];
export function runSimulatedTool(name: string): { simulated: true; tool: string; domain: string; summary: string };
