const elementos = document.querySelectorAll(".reveal");

if ("IntersectionObserver" in window) {
  const observer = new IntersectionObserver((entradas) => {
    entradas.forEach((entrada) => {
      if (entrada.isIntersecting) {
        entrada.target.classList.add("visible");
        observer.unobserve(entrada.target);
      }
    });
  });

  elementos.forEach((elemento) => observer.observe(elemento));
} else {
  elementos.forEach((elemento) => elemento.classList.add("visible"));
}
