const API_URL = "http://localhost:5000/api/retos"; 

// Obtener elementos DOM
const challengeList = document.getElementById("challenge-list");
const filterCategory = document.getElementById("filter-category");
const filterDifficulty = document.getElementById("filter-difficulty");
const applyFiltersBtn = document.getElementById("apply-filters");
const clearFiltersBtn = document.getElementById("clear-filters");

// Función para capitalizar texto
function capitalize(str) {
  if (!str) return '';
  return str.charAt(0).toUpperCase() + str.slice(1);
}

// Función para mostrar retos
async function fetchChallenges(category = "", difficulty = "") {
  let url = API_URL;
  const params = [];
  if (category) params.push(`categoria=${encodeURIComponent(category)}`);
  if (difficulty) params.push(`dificultad=${encodeURIComponent(difficulty)}`);
  if (params.length) url += "?" + params.join("&");

  const res = await fetch(url);
  if (!res.ok) {
    challengeList.innerHTML = "<p>Error al cargar los retos.</p>";
    return;
  }
  const retos = await res.json();
  challengeList.innerHTML = "";

  if (!retos.length) {
    challengeList.innerHTML = "<p>No hay retos que mostrar.</p>";
    return;
  }

  retos.forEach(reto => {
    const div = document.createElement("div");
    div.className = "challenge-item";

    div.innerHTML = `
      <h3 class="challenge-title">Título: ${capitalize(reto.titulo)}</h3>
      <p><strong>Descripción:</strong> ${capitalize(reto.descripcion)}</p>
      <p><strong>Categoría:</strong> ${capitalize(reto.categoria)}</p>
      <p><strong>Dificultad:</strong> ${capitalize(reto.dificultad)}</p>
      <div class="challenge-footer">
        <p><strong>Estado:</strong> <span class="estado-badge estado-${reto.estado.replace(/\s/g, '-')}">${capitalize(reto.estado)}</span></p>
        <select onchange="updateStatus(${reto.id}, this.value)">
          <option value="">Cambiar estado</option>
          <option value="pendiente">Pendiente</option>
          <option value="en proceso">En proceso</option>
          <option value="completado">Completado</option>
        </select>
        <button onclick="deleteChallenge(${reto.id})" style="background:#dc3545;">Eliminar</button>
      </div>
    `;

    challengeList.appendChild(div);
  });
}

// Actualizar estado del reto
async function updateStatus(id, status) {
  if (!status) return; // No hacer nada si no seleccionaron estado

  try {
    const res = await fetch(`${API_URL}/${id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ estado: status })
    });
    if (!res.ok) throw new Error("Error actualizando estado");
    fetchChallenges(filterCategory.value, filterDifficulty.value);
  } catch (err) {
    alert(err.message);
  }
}

// Eliminar reto
async function deleteChallenge(id) {
  if (!confirm("¿Eliminar este reto?")) return;
  try {
    const res = await fetch(`${API_URL}/${id}`, { method: "DELETE" });
    if (!res.ok) throw new Error("Error eliminando reto");
    fetchChallenges(filterCategory.value, filterDifficulty.value);
  } catch (err) {
    alert(err.message);
  }
}

// Aplicar filtros
applyFiltersBtn.addEventListener("click", () => {
  fetchChallenges(filterCategory.value, filterDifficulty.value);
});

// Limpiar filtros
clearFiltersBtn.addEventListener("click", () => {
  filterCategory.value = "";
  filterDifficulty.value = "";
  fetchChallenges();
});

// Cargar retos al inicio
fetchChallenges();
