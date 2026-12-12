const CONTADOR_KEY = "un-dia-a-la-vez-inicio";
const BITACORA_KEY = "un-dia-a-la-vez-bitacora";
const MS_POR_DIA = 86400000;

function fechaLocalISO(fecha = new Date()) {
  const year = fecha.getFullYear();
  const month = String(fecha.getMonth() + 1).padStart(2, "0");
  const day = String(fecha.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function parsearISOValido(valor) {
  if (typeof valor !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(valor)) {
    return null;
  }
  const [year, month, day] = valor.split("-").map(Number);
  const fecha = new Date(year, month - 1, day);
  if (
    fecha.getFullYear() !== year ||
    fecha.getMonth() !== month - 1 ||
    fecha.getDate() !== day
  ) {
    return null;
  }
  return { year, month, day, date: fecha };
}

function calcularDias(fechaInicioISO) {
  const inicio = parsearISOValido(fechaInicioISO);
  if (!inicio) return 0;

  const hoy = new Date();
  const utcInicio = Date.UTC(inicio.year, inicio.month - 1, inicio.day);
  const utcHoy = Date.UTC(hoy.getFullYear(), hoy.getMonth(), hoy.getDate());
  return Math.max(0, Math.floor((utcHoy - utcInicio) / MS_POR_DIA));
}

function obtenerFechaInicioSegura() {
  const guardada = localStorage.getItem(CONTADOR_KEY);
  const hoyISO = fechaLocalISO();
  const parsed = parsearISOValido(guardada);

  if (parsed && guardada <= hoyISO) {
    return guardada;
  }

  localStorage.setItem(CONTADOR_KEY, hoyISO);
  return hoyISO;
}

function actualizarContador() {
  const contador = document.querySelector("#dias-cuenta");
  const fechaTexto = document.querySelector("#fecha-inicio");
  const fechaInput = document.querySelector("#fecha-inicio-input");
  if (!contador || !fechaTexto || !fechaInput) return;

  const hoyISO = fechaLocalISO();
  const fechaInicio = obtenerFechaInicioSegura();

  fechaInput.value = fechaInicio;
  fechaInput.max = hoyISO;
  contador.textContent = String(calcularDias(fechaInicio));

  const parsed = parsearISOValido(fechaInicio);
  if (parsed) {
    fechaTexto.textContent = `Inicio: ${parsed.date.toLocaleDateString("es-MX", {
      day: "numeric",
      month: "long",
      year: "numeric"
    })}`;
  }
}

function guardarFecha(fechaInicio) {
  const parsed = parsearISOValido(fechaInicio);
  if (!parsed) return;
  if (fechaInicio > fechaLocalISO()) return;

  localStorage.setItem(CONTADOR_KEY, fechaInicio);
  actualizarContador();
}

function crearIdEntrada() {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return crypto.randomUUID();
  }
  return `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
}

function leerBitacora() {
  try {
    const raw = JSON.parse(localStorage.getItem(BITACORA_KEY));
    if (!Array.isArray(raw)) return [];
    return raw
      .filter(
        (item) =>
          item &&
          typeof item.texto === "string" &&
          typeof item.fecha === "string" &&
          typeof item.fechaISO === "string"
      )
      .map((item, idx) => ({
        id: typeof item.id === "string" && item.id ? item.id : `legado-${idx}-${item.fechaISO}`,
        fechaISO: item.fechaISO,
        fecha: item.fecha,
        texto: item.texto
      }));
  } catch {
    return [];
  }
}

function guardarBitacora(entradas) {
  localStorage.setItem(BITACORA_KEY, JSON.stringify(entradas.slice(0, 30)));
}

function borrarEntrada(idEntrada) {
  const entradas = leerBitacora().filter((entrada) => entrada.id !== idEntrada);
  guardarBitacora(entradas);
  renderBitacora();
}

function renderBitacora() {
  const lista = document.querySelector("#bitacora-lista");
  if (!lista) return;

  const entradas = leerBitacora();
  lista.textContent = "";

  if (entradas.length === 0) {
    const vacio = document.createElement("p");
    vacio.className = "empty-state";
    vacio.textContent = "Aún no hay entradas. Puedes empezar con una frase breve.";
    lista.appendChild(vacio);
    return;
  }

  const fragmento = document.createDocumentFragment();

  entradas.forEach((entrada) => {
    const article = document.createElement("article");
    article.className = "journal-entry";

    const time = document.createElement("time");
    time.dateTime = entrada.fechaISO;
    time.textContent = entrada.fecha;

    const p = document.createElement("p");
    p.textContent = entrada.texto;

    const btnBorrar = document.createElement("button");
    btnBorrar.type = "button";
    btnBorrar.className = "button button-delete";
    btnBorrar.textContent = "Borrar entrada";
    btnBorrar.setAttribute("aria-label", `Borrar entrada del ${entrada.fecha}`);
    btnBorrar.addEventListener("click", () => {
      if (window.confirm("¿Eliminar esta entrada de tu bitácora?")) {
        borrarEntrada(entrada.id);
      }
    });

    article.append(time, p, btnBorrar);
    fragmento.appendChild(article);
  });

  lista.appendChild(fragmento);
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
    const confirmar = window.confirm("¿Reiniciar el contador a la fecha de hoy?");
    if (!confirmar) return;
    guardarFecha(fechaLocalISO());
  });

  const formBitacora = document.querySelector("#bitacora-form");
  formBitacora?.addEventListener("submit", (evento) => {
    evento.preventDefault();
    const textarea = document.querySelector("#bitacora-texto");
    if (!textarea) return;

    const texto = textarea.value.trim();
    if (!texto) return;

    const ahora = new Date();
    const entradas = leerBitacora();
    entradas.unshift({
      id: crearIdEntrada(),
      fechaISO: ahora.toISOString(),
      fecha: ahora.toLocaleString("es-MX", {
        dateStyle: "medium",
        timeStyle: "short"
      }),
      texto
    });

    guardarBitacora(entradas);
    textarea.value = "";
    renderBitacora();
  });

  const navToggle = document.querySelector(".nav-toggle");
  const navLinks = document.querySelector("#nav-links");

  function cerrarMenu() {
    navToggle?.setAttribute("aria-expanded", "false");
    navLinks?.classList.remove("is-open");
  }

  navToggle?.addEventListener("click", () => {
    const abierto = navToggle.getAttribute("aria-expanded") === "true";
    navToggle.setAttribute("aria-expanded", String(!abierto));
    navLinks?.classList.toggle("is-open", !abierto);
  });

  navLinks?.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", cerrarMenu);
  });

  document.addEventListener("keydown", (evento) => {
    if (evento.key === "Escape") cerrarMenu();
  });

  document.addEventListener("click", (evento) => {
    if (
      navLinks?.classList.contains("is-open") &&
      !navLinks.contains(evento.target) &&
      !navToggle?.contains(evento.target)
    ) {
      cerrarMenu();
    }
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
