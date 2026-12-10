document.addEventListener("DOMContentLoaded", () => {
  // 1. PESTAÑAS INTERACTIVAS (Efectos a corto vs. largo plazo)
  const tabButtons = document.querySelectorAll(".tab-btn");
  const tabContents = document.querySelectorAll(".tab-content");

  tabButtons.forEach((button) => {
    button.addEventListener("click", () => {
      tabButtons.forEach((btn) => btn.classList.remove("active"));
      tabContents.forEach((content) => content.classList.remove("active"));

      button.classList.add("active");
      const targetId = button.getAttribute("data-target");
      const targetContent = document.getElementById(targetId);
      if (targetContent) {
        targetContent.classList.add("active");
      }
    });
  });

  // 2. MÓDULO INTERACTIVO: MITOS VS. REALIDADES
  const quizData = [
    {
      pregunta: "Mito 1: 'Consumirla solo de vez en cuando no genera dependencia'.",
      esMito: true,
      explicacion:
        "Falso. La metanfetamina libera niveles masivos de dopamina, lo que puede provocar adicción rápida y tolerancia desde los primeros consumos."
    },
    {
      pregunta: "Dato 2: 'El daño cerebral por consumo prolongado afecta la memoria y el control emocional'.",
      esMito: false,
      explicacion:
        "Verdadero. Altera los circuitos de recompensa y la estructura neuronal, afectando la memoria, la atención y la regulación de impulsos."
    },
    {
      pregunta: "Mito 3: 'Solo afecta al sistema nervioso y no daña otros órganos'.",
      esMito: true,
      explicacion:
        "Falso. Provoca hipertensión severa, arritmias, daño renal, pérdida dental grave y debilitamiento del sistema inmunológico."
    }
  ];

  let indiceActual = 0;
  const preguntaEl = document.getElementById("quiz-pregunta");
  const feedbackEl = document.getElementById("quiz-feedback");
  const btnMito = document.getElementById("btn-mito");
  const btnRealidad = document.getElementById("btn-realidad");
  const btnSiguiente = document.getElementById("btn-siguiente");

  function cargarPregunta() {
    if (!preguntaEl) return;
    const item = quizData[indiceActual];
    preguntaEl.textContent = item.pregunta;
    feedbackEl.textContent = "";
    btnSiguiente.style.display = "none";
  }

  function evaluarRespuesta(usuarioDiceEsMito) {
    const item = quizData[indiceActual];
    const acierto = usuarioDiceEsMito === item.esMito;
    feedbackEl.textContent = (acierto ? "¡Correcto! " : "Incorrecto. ") + item.explicacion;
    feedbackEl.style.color = acierto ? "#4ade80" : "#f87171";
    btnSiguiente.style.display = "inline-block";
  }

  if (btnMito && btnRealidad && btnSiguiente) {
    btnMito.addEventListener("click", () => evaluarRespuesta(true));
    btnRealidad.addEventListener("click", () => evaluarRespuesta(false));

    btnSiguiente.addEventListener("click", () => {
      indiceActual = (indiceActual + 1) % quizData.length;
      cargarPregunta();
    });

    cargarPregunta();
  }

  // 3. BOTÓN DE EMERGENCIA / LÍNEA DE AYUDA (CONASAMA / Línea de la Vida)
  const btnAyuda = document.getElementById("btn-ayuda");
  if (btnAyuda) {
    btnAyuda.addEventListener("click", () => {
      alert(
        "Línea de la Vida (México): 800 911 2000\nAtención gratuita, confidencial y disponible las 24 horas."
      );
    });
  }
});
