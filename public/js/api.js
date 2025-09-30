// API Configuration
const API_URL = "https://hackatonheygia.proxy.beeceptor.com/api/leads";
const STORAGE_KEY = "leadsData";
const STORAGE_TIMESTAMP_KEY = "leadsDataTimestamp";

// Fetch leads from API
async function fetchLeadsFromAPI() {
  try {
    const response = await fetch(API_URL);
    if (!response.ok) {
      throw new Error("Error al obtener datos de la API");
    }
    const data = await response.json();
    return data;
  } catch (error) {
    console.error("Error fetching leads:", error);
    throw error;
  }
}

// Save leads to localStorage
function saveLeadsToStorage(leads) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(leads));
  localStorage.setItem(STORAGE_TIMESTAMP_KEY, Date.now().toString());
}

// Get leads from localStorage
function getLeadsFromStorage() {
  const data = localStorage.getItem(STORAGE_KEY);
  return data ? JSON.parse(data) : null;
}

// Initialize leads data (fetch from API if not in storage)
async function initializeLeadsData() {
  let leads = getLeadsFromStorage();

  if (!leads) {
    console.log("Fetching leads from API...");
    leads = await fetchLeadsFromAPI();
    saveLeadsToStorage(leads);
    console.log("Leads saved to localStorage");
  } else {
    console.log("Leads loaded from localStorage");
  }

  return leads;
}

// Calculate total credits from timeline
function calculateLeadCredits(lead) {
  return lead.timeline.reduce((sum, event) => sum + event.creditos, 0);
}

// Calculate total credits across all leads
function calculateTotalCredits(leads) {
  return leads.reduce((sum, lead) => sum + calculateLeadCredits(lead), 0);
}

// Calculate USD equivalent (10 créditos = USD 0.07)
function calculateUSDEquivalent(credits) {
  return (credits / 10) * 0.07;
}

// Count successful leads
function countSuccessfulLeads(leads) {
  return leads.filter((lead) => lead.estado_final.exito === 1).length;
}

// Group credits by category
function groupCreditsByCategory(leads) {
  const categories = {};

  leads.forEach((lead) => {
    lead.timeline.forEach((event) => {
      const category = event.categoria;
      if (!categories[category]) {
        categories[category] = 0;
      }
      categories[category] += event.creditos;
    });
  });

  return categories;
}

// Get all actions grouped by category
function getActionsByCategory(leads) {
  const categories = {};

  leads.forEach((lead) => {
    lead.timeline.forEach((event) => {
      const category = event.categoria;
      if (!categories[category]) {
        categories[category] = [];
      }
      categories[category].push({
        leadId: lead.lead_id,
        timestamp: event.ts,
        evento: event.evento,
        detalle: event.detalle,
        creditos: event.creditos,
        tokens: event.tokens,
      });
    });
  });

  return categories;
}

// Find lead by ID
function findLeadById(leads, leadId) {
  return leads.find((lead) => lead.lead_id === leadId);
}

// Format date
function formatDate(dateString) {
  const date = new Date(dateString);
  return date.toLocaleString("es-ES", {
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
  });
}

// Format lead ID to show only number
function formatLeadId(leadId) {
  // Extract number from "lead_1000" -> "1000"
  return leadId.replace(/lead_/gi, "");
}

// Format event name to Title Case
function formatEventName(eventName) {
  // Convert snake_case to Title Case
  return eventName
    .split("_")
    .map((word) => {
      // Special case for "IA"
      if (word.toLowerCase() === "ia") {
        return "IA";
      }
      return word.charAt(0).toUpperCase() + word.slice(1);
    })
    .join(" ");
}
