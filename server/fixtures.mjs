// Simulated tools. The names mirror Swiggy's published MCP tools
// (https://mcp.swiggy.com/builders/docs/reference/food/), but every result is fixed
// sample data and nothing here contacts Swiggy.
export const simulatedTools = Object.freeze([
  { name: 'search_restaurants', domain: 'food', summary: '2 sample outlets near the hostel: Block Pizza & Wraps, All-Night Canteen (ANC)' },
  { name: 'get_restaurant_menu', domain: 'food', summary: 'Block Pizza & Wraps sample menu: Classic Cheese Margherita Pizza ₹129, Tandoori Paneer Tikka Roll ₹129' },
  { name: 'update_food_cart', domain: 'food', summary: 'Sample cart: 1 × Classic Cheese Margherita Pizza, ₹129' },
  { name: 'track_food_order', domain: 'food', summary: 'Sample order: being prepared, handover at the hostel gate' },
  { name: 'search_products', domain: 'instamart', summary: 'Sample Instamart products for campus delivery' },
  { name: 'search_restaurants_dineout', domain: 'dineout', summary: 'Sample cafes with study tables' },
]);

export function runSimulatedTool(name) {
  const tool = simulatedTools.find(entry => entry.name === name);
  if (!tool) throw new Error('Unsupported simulated tool');
  return { simulated: true, tool: tool.name, domain: tool.domain, summary: tool.summary };
}
