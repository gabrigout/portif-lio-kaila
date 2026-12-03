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
      ".logo-item",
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
  // e muda o site de vinho para verde (e volta ao clicar de novo)
  function iniciarFoto() {
    var foto = document.getElementById("hero-foto");
    if (!foto) return;

    var raiz = document.documentElement;
    var cartao = foto.querySelector(".hero-foto-cartao");
    var temporizador = null;
    var animando = false;
    var transicao = criarTransicao(foto);

    // Troca suave das cores do site
    function trocarTema(verde) {
      clearTimeout(temporizador);
      raiz.classList.add("tema-transicao");
      raiz.classList.toggle("tema-verde", verde);
      temporizador = setTimeout(function () {
        raiz.classList.remove("tema-transicao");
      }, 900);
    }

    foto.addEventListener("click", function () {
      if (animando) return;

      var virada = !foto.classList.contains("is-virada");
      foto.setAttribute("aria-pressed", virada ? "true" : "false");

      // Sem animação: a ficha gira e as cores mudam suavemente
      if (!transicao) {
        foto.classList.toggle("is-virada", virada);
        trocarTema(virada);
        return;
      }

      animando = true;
      transicao.tocar(virada, function aoCobrir() {
        // Com a foto coberta, troca a imagem de uma vez e muda as cores do site
        cartao.style.transition = "none";
        foto.classList.toggle("is-virada", virada);
        void cartao.offsetWidth;
        cartao.style.transition = "";
        trocarTema(virada);
      }, function aoTerminar() {
        animando = false;
      });
    });
  }

  // Animação dentro do círculo da foto: ondas de transmissão saem do centro,
  // a ilustração do jornalismo (microfone) se abre sobre a foto e se dissolve
  // na ilustração de Belém (mercado e garça). Na volta, o caminho é o inverso.
  function criarTransicao(foto) {
    if (reduzMovimento || !Element.prototype.animate) return null;

    var camada = document.createElement("span");
    camada.className = "foto-transicao";
    camada.setAttribute("aria-hidden", "true");
    camada.innerHTML =
      '<span class="foto-transicao-ilustracao foto-transicao-microfone"><img alt="" decoding="async"></span>' +
      '<span class="foto-transicao-ilustracao foto-transicao-torre"><img alt="" decoding="async"></span>' +
      '<span class="foto-transicao-onda"></span>' +
      '<span class="foto-transicao-onda"></span>' +
      '<span class="foto-transicao-onda"></span>';
    foto.appendChild(camada);

    var ondas = camada.querySelectorAll(".foto-transicao-onda");
    var microfone = camada.querySelector(".foto-transicao-microfone");
    var torre = camada.querySelector(".foto-transicao-torre");

    // As ilustrações são baixadas e preparadas logo depois que a página abre
    function carregar() {
      [[microfone, "images/transicao-microfone.webp"], [torre, "images/transicao-torre.webp"]].forEach(function (par) {
        var img = par[0].querySelector("img");
        img.src = par[1];
        if (img.decode) img.decode().catch(function () {});
      });
    }
    if (document.readyState === "complete") carregar();
    else window.addEventListener("load", carregar);

    function tocar(paraVerde, aoCobrir, aoTerminar) {
      var origem = paraVerde ? microfone : torre;
      var destino = paraVerde ? torre : microfone;
      var animacoes = [];

      // A ilustração de chegada fica sempre por cima da de partida
      origem.style.zIndex = "0";
      destino.style.zIndex = "1";

      function animar(el, quadros, opcoes) {
        opcoes.fill = "both";
        var a = el.animate(quadros, opcoes);
        animacoes.push(a);
        return a;
      }

      camada.classList.remove("para-verde", "para-vinho");
      camada.classList.add("is-ativa", paraVerde ? "para-verde" : "para-vinho");

      // Ondas de transmissão saindo do centro da foto
      ondas.forEach(function (onda, i) {
        animar(onda, [
          { opacity: 0.9, transform: "translate(-50%, -50%) scale(.15)" },
          { opacity: 0, transform: "translate(-50%, -50%) scale(1.1)" }
        ], { duration: 600, delay: i * 110, easing: "cubic-bezier(.2, .6, .35, 1)" });
      });

      // Primeira ilustração se abre em círculo a partir do centro, com leve zoom
      var cobrir = animar(origem, [
        { clipPath: "circle(0% at 50% 50%)", opacity: 1 },
        { clipPath: "circle(71% at 50% 50%)", opacity: 1 }
      ], { duration: 350, delay: 50, easing: "cubic-bezier(.55, 0, .45, 1)" });

      animar(origem.querySelector("img"), [
        { transform: "scale(1.15)" },
        { transform: "scale(1)" }
      ], { duration: 950, delay: 50, easing: "cubic-bezier(.2, .7, .3, 1)" });

      // Segunda ilustração se dissolve por cima da primeira, também com leve zoom
      animar(destino, [
        { opacity: 0, filter: "blur(6px)", clipPath: "circle(71% at 50% 50%)", offset: 0 },
        { opacity: 1, filter: "blur(0px)", clipPath: "circle(71% at 50% 50%)", offset: 0.33 },
        { opacity: 1, filter: "blur(0px)", clipPath: "circle(71% at 50% 50%)", offset: 1 }
      ], { duration: 1050, delay: 650, easing: "ease-out" });

      animar(destino.querySelector("img"), [
        { transform: "scale(1.1)" },
        { transform: "scale(1)" }
      ], { duration: 1050, delay: 650, easing: "cubic-bezier(.2, .7, .3, 1)" });

      cobrir.onfinish = aoCobrir;

      // Dissolve suavemente para a nova foto
      var revelar = animar(camada, [
        { opacity: 1 },
        { opacity: 0 }
      ], { duration: 350, delay: 1350, easing: "ease-in-out" });

      revelar.onfinish = function () {
        camada.classList.remove("is-ativa");
        animacoes.forEach(function (a) { a.cancel(); });
        aoTerminar();
      };
    }

    return { tocar: tocar };
  }

  // Baixa em segundo plano a ilustração do tema verde logo depois que a página abre,
  // para que a troca de fundo aconteça sem piscar
  function prepararFundoVerde() {
    var imagem = new Image();
    imagem.src = "images/fundo-verde.jpg";
    var pronto = imagem.decode ? imagem.decode() : new Promise(function (ok) { imagem.onload = ok; });
    pronto.then(function () {
      document.documentElement.classList.add("fundo-verde-pronto");
    }, function () {});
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

  window.addEventListener("load", prepararFundoVerde);
})();
