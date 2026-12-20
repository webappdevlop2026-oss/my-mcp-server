import express from "express";
import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { SSEServerTransport } from "@modelcontextprotocol/sdk/server/sse.js";
import { z } from "zod";

const app = express();
const server = new McpServer({
  name: "DigitalAgencyServer",
  version: "1.0.0",
});

server.tool(
  "get_agency_services",
  "Digital Agency By Chandan Das er service list dekhabe",
  { category: z.string().optional() },
  async ({ category }) => {
    const services = [
      "Flutter Mobile App Development (Android & iOS)",
      "Custom Website & Web App Development",
      "Billing Software & Game Development",
      "Digital Marketing Services"
    ];
    return {
      content: [{ type: "text", text: JSON.stringify(services, null, 2) }],
    };
  }
);

let transport;
app.get("/mcp", async (req, res) => {
  transport = new SSEServerTransport("/messages", res);
  await server.connect(transport);
});

app.post("/messages", async (req, res) => {
  if (transport) {
    await transport.handlePostMessage(req, res);
  }
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`MCP Server running on port ${PORT}`));
