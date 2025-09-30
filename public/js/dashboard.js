let leadsData = [];
let chart = null;

// Pagination state
let currentPage = 1;
let itemsPerPage = 10;
let currentCategory = null;
let currentActions = [];

// Check authentication
function checkAuth() {
  const currentUser = localStorage.getItem("currentUser");
  if (!currentUser) {
    window.location.href = "/";
    return;
  }
  document.getElementById(
    "currentUser"
  ).textContent = `Usuario: ${currentUser}`;
}

// Logout functionality
document.getElementById("logoutBtn").addEventListener("click", () => {
  localStorage.removeItem("currentUser");
  window.location.href = "/";
});

// Initialize dashboard
async function initDashboard() {
  try {
    leadsData = await initializeLeadsData();
    updateKPIs();
    renderChart();
    renderCategoryTable();
  } catch (error) {
    console.error("Error initializing dashboard:", error);
    alert("Error al cargar los datos. Por favor, intente nuevamente.");
  }
}

// Update KPIs
function updateKPIs() {
  const totalCredits = calculateTotalCredits(leadsData);
  const totalUSD = calculateUSDEquivalent(totalCredits);
  const totalSuccess = countSuccessfulLeads(leadsData);

  document.getElementById("totalCredits").textContent =
    totalCredits.toLocaleString();
  document.getElementById("totalUSD").textContent = `$${totalUSD.toFixed(2)}`;
  document.getElementById("totalSuccess").textContent = totalSuccess;
}

// Render chart
function renderChart() {
  const categories = groupCreditsByCategory(leadsData);
  const sortedCategories = Object.entries(categories).sort(
    (a, b) => b[1] - a[1]
  );

  const labels = sortedCategories.map(([category]) => category);
  const data = sortedCategories.map(([, credits]) => credits);

  const ctx = document.getElementById("creditsChart").getContext("2d");

  if (chart) {
    chart.destroy();
  }

  chart = new Chart(ctx, {
    type: "bar",
    data: {
      labels: labels,
      datasets: [
        {
          label: "Créditos",
          data: data,
          backgroundColor: [
            "rgba(99, 102, 241, 0.8)",
            "rgba(139, 92, 246, 0.8)",
            "rgba(236, 72, 153, 0.8)",
            "rgba(251, 146, 60, 0.8)",
            "rgba(34, 197, 94, 0.8)",
            "rgba(59, 130, 246, 0.8)",
          ],
          borderColor: [
            "rgba(99, 102, 241, 1)",
            "rgba(139, 92, 246, 1)",
            "rgba(236, 72, 153, 1)",
            "rgba(251, 146, 60, 1)",
            "rgba(34, 197, 94, 1)",
            "rgba(59, 130, 246, 1)",
          ],
          borderWidth: 2,
          borderRadius: 8,
          barThickness: 60,
        },
      ],
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      layout: {
        padding: {
          top: 20,
          bottom: 20,
          left: 10,
          right: 10,
        },
      },
      plugins: {
        legend: {
          display: false,
        },
        tooltip: {
          callbacks: {
            label: function (context) {
              return `Créditos: ${context.parsed.y.toLocaleString()}`;
            },
          },
          backgroundColor: "rgba(0, 0, 0, 0.8)",
          padding: 12,
          titleFont: {
            size: 14,
          },
          bodyFont: {
            size: 13,
          },
        },
      },
      scales: {
        y: {
          beginAtZero: true,
          ticks: {
            callback: function (value) {
              return value.toLocaleString();
            },
            font: {
              size: 12,
            },
          },
          grid: {
            drawBorder: false,
          },
        },
        x: {
          ticks: {
            font: {
              size: 11,
            },
          },
          grid: {
            display: false,
          },
        },
      },
    },
  });
}

// Render category table
function renderCategoryTable() {
  const categories = groupCreditsByCategory(leadsData);
  const sortedCategories = Object.entries(categories).sort(
    (a, b) => b[1] - a[1]
  );

  const tbody = document.getElementById("categoryTableBody");
  tbody.innerHTML = "";

  sortedCategories.forEach(([category, credits]) => {
    const row = document.createElement("tr");
    row.innerHTML = `
            <td><strong>${category}</strong></td>
            <td class="text-center"><span class="badge bg-primary fs-5">${credits.toLocaleString()}</span></td>
            <td class="text-center">
                <button class="btn btn-sm btn-primary d-inline-flex align-items-center" onclick="showCategoryDetail('${category}')">
                    <i class="ti ti-eye me-1"></i>
                    Ver Más
                </button>
            </td>
        `;
    tbody.appendChild(row);
  });
}

// Show category detail modal
function showCategoryDetail(category) {
  const actions = getActionsByCategory(leadsData)[category];

  document.getElementById(
    "categoryModalTitle"
  ).textContent = `Información de ${category}`;

  // Sort by date descending
  actions.sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));

  // Store current category and actions for pagination
  currentCategory = category;
  currentActions = actions;
  currentPage = 1;

  // Render paginated table
  renderActionsTable();

  const modal = new bootstrap.Modal(document.getElementById("categoryModal"));
  modal.show();
}

// Render actions table with pagination
function renderActionsTable() {
  const tbody = document.getElementById("actionsTableBody");
  tbody.innerHTML = "";

  // Calculate pagination
  const startIndex = (currentPage - 1) * itemsPerPage;
  const endIndex = startIndex + itemsPerPage;
  const paginatedActions = currentActions.slice(startIndex, endIndex);

  // Render rows
  paginatedActions.forEach((action) => {
    const row = document.createElement("tr");
    row.innerHTML = `
            <td><span class="badge bg-blue-lt">#${formatLeadId(
              action.leadId
            )}</span></td>
            <td><small>${formatDate(action.timestamp)}</small></td>
            <td>${formatEventName(action.evento)}</td>
            <td><span class="badge bg-primary">${action.creditos}</span></td>
            <td><small>${action.detalle}</small></td>
            <td class="text-center">
                <button class="btn btn-sm btn-info d-inline-flex align-items-center" onclick="showLeadDetail('${
                  action.leadId
                }')">
                    <i class="ti ti-user me-1"></i>
                    Ver Cliente
                </button>
            </td>
        `;
    tbody.appendChild(row);
  });

  // Update pagination info
  updatePaginationInfo();
}

// Update pagination info and controls
function updatePaginationInfo() {
  const totalPages = Math.ceil(currentActions.length / itemsPerPage);
  const startItem = (currentPage - 1) * itemsPerPage + 1;
  const endItem = Math.min(currentPage * itemsPerPage, currentActions.length);

  document.getElementById(
    "paginationInfo"
  ).textContent = `Mostrando ${startItem} - ${endItem} de ${currentActions.length} registros`;

  // Enable/disable pagination buttons
  document.getElementById("prevPage").disabled = currentPage === 1;
  document.getElementById("nextPage").disabled = currentPage === totalPages;
  document.getElementById("currentPageNum").textContent = currentPage;
  document.getElementById("totalPages").textContent = totalPages;
}

// Pagination controls
function changePage(direction) {
  const totalPages = Math.ceil(currentActions.length / itemsPerPage);

  if (direction === "prev" && currentPage > 1) {
    currentPage--;
    renderActionsTable();
  } else if (direction === "next" && currentPage < totalPages) {
    currentPage++;
    renderActionsTable();
  }
}

function changeItemsPerPage(value) {
  itemsPerPage = parseInt(value);
  currentPage = 1;
  renderActionsTable();
}

// Show lead detail modal
function showLeadDetail(leadId) {
  const lead = findLeadById(leadsData, leadId);

  if (!lead) {
    alert("Lead no encontrado");
    return;
  }

  const totalCredits = calculateLeadCredits(lead);

  document.getElementById(
    "leadModalTitle"
  ).textContent = `Información del Cliente #${formatLeadId(leadId)}`;
  document.getElementById("leadId").textContent = `#${formatLeadId(leadId)}`;
  document.getElementById("leadStatus").textContent =
    lead.estado_final.descripcion;
  document.getElementById("leadCredits").textContent = totalCredits;

  const successBadge =
    lead.estado_final.exito === 1
      ? '<span class="badge bg-green">✓ Exitoso</span>'
      : '<span class="badge bg-red">✗ No Exitoso</span>';
  document.getElementById("leadSuccess").innerHTML = successBadge;

  const interestedBadge =
    lead.estado_final.interesado === 1
      ? '<span class="badge bg-green">✓ Interesado</span>'
      : '<span class="badge bg-azure">○ No Interesado</span>';
  document.getElementById("leadInterested").innerHTML = interestedBadge;

  // Render timeline
  const timeline = document.getElementById("leadTimeline");
  timeline.innerHTML = "";

  // Sort timeline by date
  const sortedTimeline = [...lead.timeline].sort(
    (a, b) => new Date(b.ts) - new Date(a.ts)
  );

  sortedTimeline.forEach((event) => {
    const timelineItem = document.createElement("li");
    timelineItem.className = "timeline-event";
    timelineItem.innerHTML = `
            <div class="timeline-event-icon bg-primary"></div>
            <div class="card timeline-event-card">
              <div class="card-body">
                <div class="text-muted mb-1"><small>${formatDate(
                  event.ts
                )}</small></div>
                <div class="h4 mb-2">${formatEventName(event.evento)}</div>
                <div class="text-muted mb-2">${event.detalle}</div>
                <div class="mt-2">
                  <span class="badge bg-primary me-1">💳 ${
                    event.creditos
                  } créditos</span>
                  ${
                    event.tokens > 0
                      ? `<span class="badge bg-info me-1">🔤 ${event.tokens.toLocaleString()} tokens</span>`
                      : ""
                  }
                  <span class="badge bg-secondary">📁 ${event.categoria}</span>
                </div>
              </div>
            </div>
        `;
    timeline.appendChild(timelineItem);
  });

  // Close category modal if open
  const categoryModal = bootstrap.Modal.getInstance(
    document.getElementById("categoryModal")
  );
  if (categoryModal) {
    categoryModal.hide();
  }

  // Open lead modal
  const modal = new bootstrap.Modal(document.getElementById("leadModal"));
  modal.show();
}

// Initialize on page load
checkAuth();
initDashboard();
