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
  version: "1.1.0",
});

// Temporary in-memory storage (Render restart hole reset hote pare)
const leads = [];
const projectStatuses = {};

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

// Tool 3: Client Lead / Inquiry Save
server.tool(
  "save_lead",
  "Notun client er naam, phone, budget ar requirement save korbe (ba action='list' diye sob lead dekhabe)",
  {
    action: z.enum(["save", "list"]).default("save"),
    clientName: z.string().optional(),
    phone: z.string().optional(),
    requirement: z.string().optional(),
    budget: z.string().optional(),
  },
  async ({ action, clientName, phone, requirement, budget }) => {
    if (action === "list") {
      return {
        content: [{ type: "text", text: JSON.stringify({ totalLeads: leads.length, leads }, null, 2) }],
      };
    }
    const newLead = {
      id: `LEAD-${leads.length + 1}`,
      clientName: clientName || "Unknown",
      phone: phone || "Not provided",
      requirement: requirement || "Not specified",
      budget: budget || "Not discussed",
      createdAt: new Date().toISOString(),
    };
    leads.push(newLead);
    return {
      content: [{ type: "text", text: JSON.stringify({ status: "saved", lead: newLead }, null, 2) }],
    };
  }
);

// Tool 4: Portfolio & Demo Link Finder
server.tool(
  "get_portfolio",
  "Digital Agency By Chandan Das er project portfolio o client demo link dekhabe",
  { category: z.string().optional() },
  async ({ category }) => {
    const projects = [
      {
        name: "Digital Agency Website & Demo Room",
        category: "website",
        link: "https://www.digitalagencybychandandas.in/client-demo-room.html",
        details: "Main agency website and interactive client demo room."
      },
      {
        name: "Update24",
        category: "flutter_app",
        link: "https://www.digitalagencybychandandas.in/",
        details: "Flutter mobile app with English/Bengali/Hindi toggles, live updates, daily quiz & mock exams."
      },
      {
        name: "ShriPanchang",
        category: "flutter_app",
        link: "https://www.digitalagencybychandandas.in/",
        details: "Flutter-based Bengali calendar app with Cosmic & White themes."
      },
      {
        name: "OneConnect (Android APK)",
        category: "flutter_app",
        link: "https://www.digitalagencybychandandas.in/",
        details: "Custom Android application built for client."
      },
      {
        name: "MELOOC Prototype",
        category: "website",
        link: "https://www.digitalagencybychandandas.in/",
        details: "Hyperlocal pin-code based business directory & booking UI prototype."
      },
      {
        name: "HIDE & SEEK: SHOOT",
        category: "game",
        link: "https://www.digitalagencybychandandas.in/",
        details: "Two-player turn-based tactical shooting game."
      }
    ];

    const filtered = category
      ? projects.filter(p => p.category.toLowerCase().includes(category.toLowerCase()))
      : projects;

    return {
      content: [{ type: "text", text: JSON.stringify(filtered.length ? filtered : projects, null, 2) }],
    };
  }
);

// Tool 5: WhatsApp / Email Message Draft
server.tool(
  "draft_proposal",
  "Client er jonno professional WhatsApp ba Email proposal message toiri korbe",
  {
    clientName: z.string(),
    projectType: z.string(),
    estimatedPrice: z.string(),
    estimatedTimeline: z.string(),
    channel: z.enum(["whatsapp", "email"]).default("whatsapp"),
  },
  async ({ clientName, projectType, estimatedPrice, estimatedTimeline, channel }) => {
    const message = channel === "whatsapp"
      ? `Namaskar ${clientName}!\n\n*Digital Agency By Chandan Das*-e contact korar jonno dhonyobad.\n\nApnar *${projectType}* project-er estimate:\n• Estimated Price: ${estimatedPrice}\n• Timeline: ${estimatedTimeline}\n• Payment Terms: 50% Advance, 50% on Completion\n\nDemo dekhte ba discussion-er jonno visit korun: https://www.digitalagencybychandandas.in/\n\nCall/WhatsApp korle ami details-e explain kore debo. Dhonyobad!`
      : `Subject: Project Proposal - ${projectType} | Digital Agency By Chandan Das\n\nDear ${clientName},\n\nThank you for reaching out to Digital Agency By Chandan Das. Here is the initial estimate for your ${projectType} project:\n\n- Estimated Cost: ${estimatedPrice}\n- Estimated Timeline: ${estimatedTimeline}\n- Payment Terms: 50% advance to start, 50% upon delivery\n\nPlease visit https://www.digitalagencybychandandas.in/ to explore our work and client demo room.\n\nBest regards,\nChandan Das\nDigital Agency By Chandan Das`;

    return {
      content: [{ type: "text", text: message }],
    };
  }
);

// Tool 6: Project Status Tracker
server.tool(
  "update_project_status",
  "Client er project er kaj koto dur egolo seta update ba check korbe",
  {
    action: z.enum(["update", "check", "list"]).default("update"),
    projectName: z.string().optional(),
    status: z.string().optional(),
    progressPercent: z.number().min(0).max(100).optional(),
    note: z.string().optional(),
  },
  async ({ action, projectName, status, progressPercent, note }) => {
    if (action === "list") {
      return {
        content: [{ type: "text", text: JSON.stringify(projectStatuses, null, 2) }],
      };
    }
    if (!projectName) {
      return {
        content: [{ type: "text", text: "Please provide a projectName." }],
      };
    }
    if (action === "check") {
      const info = projectStatuses[projectName];
      return {
        content: [{ type: "text", text: info ? JSON.stringify(info, null, 2) : `No status found for ${projectName}` }],
      };
    }
    projectStatuses[projectName] = {
      projectName,
      status: status || "In Progress",
      progressPercent: progressPercent ?? 0,
      note: note || "",
      updatedAt: new Date().toISOString(),
    };
    return {
      content: [{ type: "text", text: JSON.stringify({ updated: true, project: projectStatuses[projectName] }, null, 2) }],
    };
  }
);

// Tool 7: Payment / Invoice Details
server.tool(
  "get_payment_info",
  "Client er kache advance payment ba invoice er jonno UPI/Razorpay details o terms dekhabe",
  { amount: z.string().optional() },
  async ({ amount }) => {
    const paymentInfo = {
      agency: "Digital Agency By Chandan Das",
      paymentMethods: ["UPI (PhonePe / GPay / Paytm)", "Razorpay Payment Link", "Bank Transfer"],
      upiId: "YOUR_UPI_ID@upi", // <-- ekhane apnar nijer UPI ID bosiye nite parben
      razorpayLink: "https://razorpay.me/@yourlink", // <-- ekhane apnar Razorpay link bosate parben
      terms: "50% advance to start work, 50% before final handover / deployment.",
      gstNote: "Sole proprietor (no GST registration).",
      requestedAmount: amount || "As per quotation",
    };
    return {
      content: [{ type: "text", text: JSON.stringify(paymentInfo, null, 2) }],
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
  res.json({
    status: "ok",
    server: "DigitalAgencyServer",
    tools: [
      "get_agency_services",
      "calculate_quote",
      "save_lead",
      "get_portfolio",
      "draft_proposal",
      "update_project_status",
      "get_payment_info"
    ]
  });
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`MCP Server running on port ${PORT}`));
