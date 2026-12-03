// Portfólio Kaila Fonseca: efeitos interativos
(function () {
  "use strict";

  var reduzMovimento = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // Efeito 1: elementos sobem e aparecem conforme a página rola.
  // Quando saem pela parte de baixo da tela, voltam a se esconder,
  // para animar de novo na próxima rolagem para baixo.
  function iniciarRevelar() {
    if (reduzMovimento || !("IntersectionObserver" in window)) return;

    var seletores = [
      ".hero-subtitulo",
      ".hero-acao",
      ".hero-contato",
      ".hero-foto-area",
      "main .section-title-wrap",
      ".about-thumb p",
      ".foto-moldura",
      ".featured .profile-thumb",
      ".experiences .col-lg-6",
      ".clients h3",
      ".clients-name",
      ".services .row .col-lg-6",
      ".courses .profile-title",
      ".cursos-lista li",
      ".filtros",
      ".producao",
      ".contact .contact-info",
      ".site-footer .copyright-text-wrap",
      ".creditos-modelo"
    ];
    var imagens = ".foto-moldura, .hero-foto-area";
    var elementos = document.querySelectorAll(seletores.join(", "));

    document.documentElement.classList.add("js-revelar");

    var observador = new IntersectionObserver(function (entradas) {
      var ordem = 0;
      entradas.forEach(function (entrada) {
        var el = entrada.target;
        if (entrada.isIntersecting) {
          el.style.transitionDelay = Math.min(ordem, 5) * 110 + "ms";
          ordem++;
          el.classList.add("is-visivel");
        } else if (entrada.boundingClientRect.top > 0) {
          el.style.transitionDelay = "0ms";
          el.classList.remove("is-visivel");
        }
      });
    }, { threshold: 0.12, rootMargin: "0px 0px -60px 0px" });

    elementos.forEach(function (el) {
      el.classList.add("revelar");
      if (el.matches(imagens)) el.classList.add("revelar-imagem");
      observador.observe(el);
    });
  }

  // Efeito 2: frase do topo digitando
  function iniciarDigitacao() {
    var titulo = document.querySelector(".hero-title");
    if (!titulo || reduzMovimento) return;

    var partes = [];
    titulo.childNodes.forEach(function (no) {
      if (no.nodeType === 3) {
        partes.push({ texto: no.textContent, classe: "" });
      } else if (no.nodeType === 1) {
        partes.push({ texto: no.textContent, classe: no.className || "" });
      }
    });

    var total = partes.reduce(function (soma, p) { return soma + p.texto.length; }, 0);
    if (!total) return;

    titulo.setAttribute("aria-label", titulo.textContent.trim());
    titulo.style.minHeight = titulo.offsetHeight + "px";

    function montar(quantidade) {
      titulo.textContent = "";
      var restante = quantidade;
      partes.forEach(function (p) {
        if (restante <= 0) return;
        var trecho = p.texto.slice(0, restante);
        restante -= trecho.length;
        if (p.classe) {
          var span = document.createElement("span");
          span.className = p.classe;
          span.textContent = trecho;
          titulo.appendChild(span);
        } else {
          titulo.appendChild(document.createTextNode(trecho));
        }
      });
      if (quantidade < total) {
        var cursor = document.createElement("span");
        cursor.className = "cursor-digitando";
        cursor.setAttribute("aria-hidden", "true");
        titulo.appendChild(cursor);
      }
    }

    var atual = 0;
    montar(0);
    setTimeout(function () {
      var intervalo = setInterval(function () {
        atual++;
        montar(atual);
        if (atual >= total) clearInterval(intervalo);
      }, 45);
    }, 900);
  }

  // Foto redonda do topo: troca entre as duas fotos ao clicar ou tocar
  function iniciarFoto() {
    var foto = document.getElementById("hero-foto");
    if (!foto) return;

    var raiz = document.documentElement;
    var temporizador = null;

    foto.addEventListener("click", function () {
      var virada = foto.classList.toggle("is-virada");
      foto.setAttribute("aria-pressed", virada ? "true" : "false");

      // A segunda foto muda o site de vinho para verde, e volta ao clicar de novo
      clearTimeout(temporizador);
      raiz.classList.add("tema-transicao");
      raiz.classList.toggle("tema-verde", virada);
      temporizador = setTimeout(function () {
        raiz.classList.remove("tema-transicao");
      }, 900);
    });
  }

  // Filtros de produções
  function iniciarFiltros() {
    var botoes = document.querySelectorAll(".filtro-btn");
    var producoes = document.querySelectorAll(".producao");
    if (!botoes.length) return;

    botoes.forEach(function (botao) {
      botao.addEventListener("click", function () {
        var filtro = botao.getAttribute("data-filtro");

        botoes.forEach(function (b) {
          var ativo = b === botao;
          b.classList.toggle("is-ativo", ativo);
          b.setAttribute("aria-pressed", ativo ? "true" : "false");
        });

        producoes.forEach(function (item) {
          var mostra = filtro === "todos" || item.getAttribute("data-categoria") === filtro;
          item.classList.toggle("is-oculta", !mostra);
          item.classList.remove("is-entrando");
          if (mostra && !reduzMovimento) {
            void item.offsetWidth;
            item.classList.add("is-entrando");
          }
          if (mostra) item.classList.add("is-visivel");
        });
      });
    });
  }

  document.addEventListener("DOMContentLoaded", function () {
    iniciarRevelar();
    iniciarDigitacao();
    iniciarFoto();
    iniciarFiltros();
  });
})();
