# Swiggy MCP integration boundary

Swiggy publishes four independent Streamable HTTP MCP servers. Initialize each server and use `tools/list` for the current account and scopes before using an approved tool. The table records publicly documented endpoints and exact read-oriented tool names. The endpoints are reference information.

| API | Production | Seeded staging hostname and route | Documented read-oriented examples |
| --- | --- | --- | --- |
| Food | `https://mcp.swiggy.com/food` | `https://mcp-staging.swiggy.com/food` | `search_restaurants`, `search_menu`, `get_restaurant_menu` |
| Instamart | `https://mcp.swiggy.com/im` | `https://mcp-staging.swiggy.com/im` | `search_products` |
| Dineout | `https://mcp.swiggy.com/dineout` | `https://mcp-staging.swiggy.com/dineout` | `search_restaurants_dineout`, `get_restaurant_details`, `get_available_slots` |
| Scenes | `https://mcp.swiggy.com/scenes` | `https://mcp-staging.swiggy.com/scenes` | `search_events` |

The public references also cover Food and Instamart carts, checkout and tracking, Dineout table booking, and Scenes ticket booking. Swiggy documents OAuth 2.1 with PKCE and interactive phone/OTP consent. Developer staging requires Swiggy approval and redirect allowlisting. The staging links apply the documented staging host to the documented server paths. Runtime discovery, authenticated connectivity and the tool list for this account remain unverified.

- [Official docs](https://mcp.swiggy.com/builders/docs/), [developer quickstart](https://mcp.swiggy.com/builders/docs/start/developer/), [access and onboarding](https://mcp.swiggy.com/builders/docs/operate/access/), [protocol](https://mcp.swiggy.com/builders/docs/reference/protocol/), [SDK quickstart](https://mcp.swiggy.com/builders/docs/build/connect-with-mcp-sdk/)
- [Food](https://mcp.swiggy.com/builders/docs/reference/food/), [Instamart](https://mcp.swiggy.com/builders/docs/reference/instamart/), [Dineout](https://mcp.swiggy.com/builders/docs/reference/dineout/), [Scenes](https://mcp.swiggy.com/builders/docs/reference/scenes/)

## Local development

The checked public documentation described a seeded hosted sandbox. No official offline stub was located. The Campus stub is implemented with the official MCP TypeScript SDK and tested over stdio. Its tools use the names of Swiggy's published tools (`search_restaurants`, `get_restaurant_menu`, `update_food_cart`, `track_food_order`, `search_products`, `search_restaurants_dineout`), but each one takes no input and returns fixed sample data marked `simulated: true`. It does not emulate provider schemas, checkout, ordering, consent flows or reservations. The Presenter Panel shows the same sample data from `server/fixtures.mjs` and is labelled as simulated. No Swiggy service endpoint was contacted.

Agent-level config points at `server/mcp.mjs` for use by Codex and Antigravity. The future web runtime entry point is the server-only `server/campus-adapter.mjs` module. It exposes a narrow tool-call interface and closes the transport after use. The browser harness has no transaction path or required network integration. If an authenticated staging adapter is authorized later, keep OAuth and service requests behind a server-owned endpoint and explicitly allowlist read operations. No secrets or production addresses belong in client configuration.
