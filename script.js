const CONTADOR_KEY = "un-dia-a-la-vez-inicio";
const BITACORA_KEY = "un-dia-a-la-vez-bitacora";

function fechaLocalISO(fecha = new Date()) {
  const year = fecha.getFullYear();
  const month = String(fecha.getMonth() + 1).padStart(2, "0");
  const day = String(fecha.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function fechaDesdeISO(valor) {
  const [year, month, day] = valor.split("-").map(Number);
  return new Date(year, month - 1, day);
}

function calcularDias(fechaInicio) {
  const inicio = fechaDesdeISO(fechaInicio);
  const hoy = new Date();
  const inicioNormalizado = new Date(inicio.getFullYear(), inicio.getMonth(), inicio.getDate());
  const hoyNormalizado = new Date(hoy.getFullYear(), hoy.getMonth(), hoy.getDate());
  const diferencia = hoyNormalizado - inicioNormalizado;
  return Math.max(0, Math.floor(diferencia / 86400000));
}

function actualizarContador() {
  const contador = document.querySelector("#dias-cuenta");
  const fechaTexto = document.querySelector("#fecha-inicio");
  const fechaInput = document.querySelector("#fecha-inicio-input");
  if (!contador || !fechaTexto || !fechaInput) return;

  let fechaInicio = localStorage.getItem(CONTADOR_KEY);
  if (!fechaInicio) {
    fechaInicio = fechaLocalISO();
    localStorage.setItem(CONTADOR_KEY, fechaInicio);
  }

  fechaInput.value = fechaInicio;
  fechaInput.max = fechaLocalISO();
  contador.textContent = String(calcularDias(fechaInicio));
  const fecha = fechaDesdeISO(fechaInicio);
  fechaTexto.textContent = `Inicio: ${fecha.toLocaleDateString("es-MX", todayLocaleOptions())}`;
}

function todayLocaleOptions() {
  return { day: "numeric", month: "long", year: "numeric" };
}

function guardarFecha(fechaInicio) {
  if (!fechaInicio) return;
  const hoy = fechaLocalISO();
  if (fechaInicio > hoy) return;
  localStorage.setItem(CONTADOR_KEY, fechaInicio);
  actualizarContador();
}

function leerBitacora() {
  try {
    return JSON.parse(localStorage.getItem(BITACORA_KEY)) || [];
  } catch {
    return [];
  }
}

function renderBitacora() {
  const lista = document.querySelector("#bitacora-lista");
  if (!lista) return;

  const entradas = leerBitacora();
  if (entradas.length === 0) {
    lista.innerHTML = '<p class="empty-state">Aún no hay entradas. Puedes empezar con una frase breve.</p>';
    return;
  }

  lista.innerHTML = entradas.map((entrada) => `
    <article class="journal-entry">
      <time datetime="${entrada.fechaISO}">${entrada.fecha}</time>
      <p>${entrada.texto}</p>
    </article>
  `).join("");
}

function escapeHTML(texto) {
  const elemento = document.createElement("div");
  elemento.textContent = texto;
  return elemento.innerHTML;
}

document.addEventListener("DOMContentLoaded", () => {
  actualizarContador();
  renderBitacora();

  const formContador = document.querySelector("#contador-form");
  formContador?.addEventListener("submit", (evento) => {
    evento.preventDefault();
    const input = document.querySelector("#fecha-inicio-input");
    guardarFecha(input?.value);
  });

  document.querySelector("#reiniciar-contador")?.addEventListener("click", () => {
    guardarFecha(fechaLocalISO());
  });

  const formBitacora = document.querySelector("#bitacora-form");
  formBitacora?.addEventListener("submit", (evento) => {
    evento.preventDefault();
    const textarea = document.querySelector("#bitacora-texto");
    const texto = textarea.value.trim();
    if (!texto) return;

    const ahora = new Date();
    const entradas = leerBitacora();
    entradas.unshift({
      fechaISO: ahora.toISOString(),
      fecha: ahora.toLocaleString("es-MX", {
        dateStyle: "medium",
        timeStyle: "short"
      }),
      texto: escapeHTML(texto)
    });
    localStorage.setItem(BITACORA_KEY, JSON.stringify(entradas.slice(0, 30)));
    textarea.value = "";
    renderBitacora();
  });

  const navToggle = document.querySelector(".nav-toggle");
  const navLinks = document.querySelector("#nav-links");
  navToggle?.addEventListener("click", () => {
    const abierto = navToggle.getAttribute("aria-expanded") === "true";
    navToggle.setAttribute("aria-expanded", String(!abierto));
    navLinks?.classList.toggle("is-open", !abierto);
  });

  navLinks?.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", () => {
      navToggle?.setAttribute("aria-expanded", "false");
      navLinks.classList.remove("is-open");
    });
  });

  const elementos = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window) {
    const observer = new IntersectionObserver((entradas) => {
      entradas.forEach((entrada) => {
        if (entrada.isIntersecting) {
          entrada.target.classList.add("visible");
          observer.unobserve(entrada.target);
        }
      });
    }, { threshold: 0.08 });
    elementos.forEach((elemento) => observer.observe(elemento));
  } else {
    elementos.forEach((elemento) => elemento.classList.add("visible"));
  }
});
