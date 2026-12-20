import express from "express";
import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StreamableHTTPServerTransport } from "@modelcontextprotocol/sdk/server/streamableHttp.js";
import { z } from "zod";

const app = express();
app.use(express.json());

// CORS headers for Gemini Developer Mode
app.use((req, res, next) => {
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "GET, POST, DELETE, OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type, mcp-session-id");
  if (req.method === "OPTIONS") return res.sendStatus(200);
  next();
});

const server = new McpServer({
  name: "DigitalAgencyServer",
  version: "1.0.0",
});

// Tool 1: Agency Services List
server.tool(
  "get_agency_services",
  "Digital Agency By Chandan Das er service list dekhabe",
  { category: z.string().optional() },
  async () => {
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

// Tool 2: Instant Project Quote Generator
server.tool(
  "calculate_quote",
  "Client er project requirement onujayi khoroch o somoyer estimate (quotation) toiri korbe",
  {
    projectType: z.enum(["website", "flutter_app", "billing_software", "game"]),
    complexity: z.enum(["basic", "standard", "advanced"]).default("standard"),
    clientName: z.string().optional(),
  },
  async ({ projectType, complexity, clientName }) => {
    const rates = {
      website: {
        basic: { price: "₹8,000 - ₹15,000", time: "7-10 days" },
        standard: { price: "₹18,000 - ₹30,000", time: "15-20 days" },
        advanced: { price: "₹35,000 - ₹60,000+", time: "30-45 days" },
      },
      flutter_app: {
        basic: { price: "₹25,000 - ₹40,000", time: "20-25 days" },
        standard: { price: "₹45,000 - ₹75,000", time: "30-45 days" },
        advanced: { price: "₹80,000 - ₹1,50,000+", time: "60+ days" },
      },
      billing_software: {
        basic: { price: "₹12,000 - ₹20,000", time: "10-15 days" },
        standard: { price: "₹25,000 - ₹40,000", time: "20-30 days" },
        advanced: { price: "₹45,000+", time: "35-45 days" },
      },
      game: {
        basic: { price: "₹20,000 - ₹35,000", time: "20-30 days" },
        standard: { price: "₹40,000 - ₹80,000", time: "40-60 days" },
        advanced: { price: "₹1,00,000+", time: "75+ days" },
      },
    };

    const estimate = rates[projectType][complexity];
    const result = {
      agency: "Digital Agency By Chandan Das",
      client: clientName || "Valued Client",
      projectType,
      complexity,
      estimatedPrice: estimate.price,
      estimatedTimeline: estimate.time,
      note: "Final price depends on exact features and revisions.",
    };

    return {
      content: [{ type: "text", text: JSON.stringify(result, null, 2) }],
    };
  }
);

// Streamable HTTP endpoint (Gemini er jonno)
app.post("/mcp", async (req, res) => {
  try {
    const transport = new StreamableHTTPServerTransport({
      sessionIdGenerator: undefined,
    });
    res.on("close", () => transport.close());
    await server.connect(transport);
    await transport.handleRequest(req, res, req.body);
  } catch (err) {
    console.error("MCP Error:", err);
    if (!res.headersSent) res.status(500).json({ error: "Internal Server Error" });
  }
});

app.get("/mcp", (req, res) => {
  res.json({ status: "ok", server: "DigitalAgencyServer", tools: ["get_agency_services", "calculate_quote"] });
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`MCP Server running on port ${PORT}`));
