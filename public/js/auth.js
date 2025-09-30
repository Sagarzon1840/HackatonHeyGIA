// Inicializar usuarios en localStorage
function initializeUsers() {
  const users = JSON.parse(localStorage.getItem("users")) || [];
  // Agregar usuario admin por defecto si no existe
  if (!users.find((u) => u.username === "admin")) {
    users.push({ username: "admin", password: "admin" });
    localStorage.setItem("users", JSON.stringify(users));
  }
}

// Cambiar entre tabs de login y registro
document.querySelectorAll(".nav-link[data-tab]").forEach((btn) => {
  btn.addEventListener("click", () => {
    const tab = btn.dataset.tab;

    // Update tabs
    document
      .querySelectorAll(".nav-link[data-tab]")
      .forEach((b) => b.classList.remove("active"));
    btn.classList.add("active");

    // Update forms
    document
      .querySelectorAll(".auth-form")
      .forEach((form) => (form.style.display = "none"));
    document.getElementById(`${tab}Form`).style.display = "block";

    // Clear errors
    document
      .querySelectorAll(".alert-danger")
      .forEach((err) => (err.style.display = "none"));
  });
});

// Login Form
document.getElementById("loginForm").addEventListener("submit", (e) => {
  e.preventDefault();

  const username = document.getElementById("loginUsername").value;
  const password = document.getElementById("loginPassword").value;
  const errorDiv = document.getElementById("loginError");

  const users = JSON.parse(localStorage.getItem("users")) || [];
  const user = users.find(
    (u) => u.username === username && u.password === password
  );

  if (user) {
    localStorage.setItem("currentUser", username);
    window.location.href = "/dashboard";
  } else {
    errorDiv.textContent = "Usuario o contraseña incorrectos";
    errorDiv.style.display = "block";
  }
});

// Register Form
document.getElementById("registerForm").addEventListener("submit", (e) => {
  e.preventDefault();

  const username = document.getElementById("registerUsername").value;
  const password = document.getElementById("registerPassword").value;
  const confirmPassword = document.getElementById(
    "registerConfirmPassword"
  ).value;
  const errorDiv = document.getElementById("registerError");

  // Validaciones
  if (password !== confirmPassword) {
    errorDiv.textContent = "Las contraseñas no coinciden";
    errorDiv.style.display = "block";
    return;
  }

  if (username.length < 3) {
    errorDiv.textContent = "El usuario debe tener al menos 3 caracteres";
    errorDiv.style.display = "block";
    return;
  }

  if (password.length < 4) {
    errorDiv.textContent = "La contraseña debe tener al menos 4 caracteres";
    errorDiv.style.display = "block";
    return;
  }

  const users = JSON.parse(localStorage.getItem("users")) || [];

  if (users.find((u) => u.username === username)) {
    errorDiv.textContent = "El usuario ya existe";
    errorDiv.style.display = "block";
    return;
  }

  // Registrar nuevo usuario
  users.push({ username, password });
  localStorage.setItem("users", JSON.stringify(users));

  // Auto-login
  localStorage.setItem("currentUser", username);
  window.location.href = "/dashboard";
});

// Inicializar usuarios al cargar la página
initializeUsers();
