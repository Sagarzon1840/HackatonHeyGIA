// Tour Guide using Driver.js
const driver = window.driver.js.driver;

// Initialize tour
function initializeTour() {
  const driverObj = driver({
    showProgress: true,
    showButtons: ["next", "previous", "close"],
    progressText: "Paso {{current}} de {{total}}",
    nextBtnText: "Siguiente →",
    prevBtnText: "← Anterior",
    doneBtnText: "¡Entendido!",
    closeBtnText: "×",
    steps: [
      {
        element: "#kpi-section",
        popover: {
          title: "📊 Indicadores Clave (KPIs)",
          description:
            "Aquí puedes ver el resumen de todos los créditos usados, su equivalente en dólares y el total de clientes exitosos.",
          side: "bottom",
          align: "start",
        },
      },
      {
        element: "#chart-section",
        popover: {
          title: "📈 Gráfico de Categorías",
          description:
            "Este gráfico muestra las categorías principales ordenadas por consumo de créditos. Las barras más altas representan mayor uso.",
          side: "right",
          align: "start",
        },
      },
      {
        element: "#table-section",
        popover: {
          title: "📋 Tabla Resumen",
          description:
            'Resumen de todas las categorías con sus créditos totales. Haz clic en "Ver Más" para ver detalles de cada categoría.',
          side: "left",
          align: "start",
        },
      },
      {
        element: ".btn-primary.btn-sm",
        popover: {
          title: "👁️ Botón Ver Más",
          description:
            "Al hacer clic aquí, verás un modal con todas las acciones de esa categoría, paginadas y ordenadas por fecha.",
          side: "top",
          align: "center",
        },
      },
      {
        element: "#startTourBtn",
        popover: {
          title: "❓ Tour Guiado",
          description:
            "¿Necesitas ayuda? Haz clic en este botón en cualquier momento para volver a ver este tour.",
          side: "bottom",
          align: "end",
        },
      },
    ],
    onDestroyStarted: () => {
      driverObj.destroy();
    },
  });

  return driverObj;
}

// Check if user has seen the tour
function checkFirstVisit() {
  const hasSeenTour = localStorage.getItem("hasSeenTour");

  if (!hasSeenTour) {
    // Wait a bit for the dashboard to load
    setTimeout(() => {
      const tour = initializeTour();
      tour.drive();
      localStorage.setItem("hasSeenTour", "true");
    }, 1000);
  }
}

// Start tour button handler
document.addEventListener("DOMContentLoaded", () => {
  const startTourBtn = document.getElementById("startTourBtn");

  if (startTourBtn) {
    startTourBtn.addEventListener("click", () => {
      const tour = initializeTour();
      tour.drive();
    });
  }

  // Check if it's first visit
  checkFirstVisit();
});
