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
      ".site-footer .copyright-text-wrap"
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

    // Cada foto trocável das seções ganha a mesma animação da foto do topo, dentro da própria moldura
    var transicoesFotos = [];
    document.querySelectorAll(".foto-trocavel").forEach(function (moldura) {
      var t = criarTransicao(moldura, true);
      if (t) transicoesFotos.push({ moldura: moldura, transicao: t });
    });

    function alternar(transicaoAtiva) {
      if (animando) return;

      var virada = !foto.classList.contains("is-virada");
      foto.setAttribute("aria-pressed", virada ? "true" : "false");

      // Sem animação: a ficha gira e as cores mudam suavemente
      if (!transicaoAtiva) {
        foto.classList.toggle("is-virada", virada);
        trocarTema(virada);
        return;
      }

      animando = true;
      transicaoAtiva.tocar(virada, function aoCobrir() {
        // Com a foto coberta, troca a imagem de uma vez e muda as cores do site
        cartao.style.transition = "none";
        foto.classList.toggle("is-virada", virada);
        void cartao.offsetWidth;
        cartao.style.transition = "";
        trocarTema(virada);
      }, function aoTerminar() {
        animando = false;
      });
    }

    foto.addEventListener("click", function () {
      alternar(transicao);
    });

    foto.addEventListener("trocar-tema", function (evento) {
      var origem = evento.detail && evento.detail.origem;
      var achada = transicoesFotos.filter(function (i) { return i.moldura === origem; })[0];
      alternar(achada ? achada.transicao : null);
    });
  }

  // Fotos das seções Sobre e Formação: clicar (ou Enter e Espaço) faz o mesmo que a foto do topo,
  // trocando o tema vinho e verde. As fotos de cada tema se alternam junto com as cores.
  function iniciarFotosTrocaveis() {
    var gatilho = document.getElementById("hero-foto");
    var fotos = document.querySelectorAll(".foto-trocavel");
    if (!gatilho || !fotos.length) return;

    var raiz = document.documentElement;

    function sincronizar() {
      var verde = raiz.classList.contains("tema-verde");
      fotos.forEach(function (f) {
        f.setAttribute("aria-pressed", verde ? "true" : "false");
      });
    }

    fotos.forEach(function (f) {
      f.setAttribute("role", "button");
      f.setAttribute("tabindex", "0");
      f.setAttribute("aria-label", "Trocar foto e cores do site");

      // A foto clicada toca a mesma animação da foto do topo, dentro da própria moldura
      function pedirTroca() {
        gatilho.dispatchEvent(new CustomEvent("trocar-tema", { detail: { origem: f } }));
      }

      f.addEventListener("click", pedirTroca);

      f.addEventListener("keydown", function (evento) {
        if (evento.key === "Enter" || evento.key === " ") {
          evento.preventDefault();
          pedirTroca();
        }
      });
    });

    new MutationObserver(sincronizar).observe(raiz, { attributes: true, attributeFilter: ["class"] });
    sincronizar();
  }

  // Animação dentro do círculo da foto: ondas de transmissão saem do centro,
  // a ilustração do jornalismo (microfone) se abre sobre a foto e se dissolve
  // na ilustração de Belém (mercado e garça). Na volta, o caminho é o inverso.
  function criarTransicao(foto, retangular) {
    if (reduzMovimento || !Element.prototype.animate) return null;

    var camada = document.createElement("span");
    camada.className = "foto-transicao" + (retangular ? " foto-transicao-retangular" : "");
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

  // Carrossel de textos: arrasta com o mouse ou o dedo, setas, barra de progresso
  // e destaque do cartão do centro
  function iniciarCarrossel() {
    var faixa = document.querySelector(".carrossel-faixa");
    if (!faixa) return;

    var slides = Array.prototype.slice.call(faixa.querySelectorAll(".carrossel-slide"));
    var anterior = document.querySelector(".carrossel-anterior");
    var proximo = document.querySelector(".carrossel-proximo");
    var barra = document.querySelector(".carrossel-progresso-barra");
    var quadro = null;
    var atual = document.querySelector(".carrossel-atual");
    var totalCards = document.querySelector(".carrossel-total");
    var totalMaterias = document.querySelector(".carrossel-materias");

    slides.forEach(function (slide, i) { slide.style.setProperty("--i", i); });
    if (totalCards) totalCards.textContent = slides.length;
    if (totalMaterias) totalMaterias.textContent = slides.length + document.querySelectorAll(".acervo-item").length;

    function atualizar() {
      quadro = null;
      var largura = faixa.clientWidth;
      if (!largura) return;

      var meio = faixa.scrollLeft + largura / 2;
      var maisPerto = null;
      var menorDistancia = Infinity;

      slides.forEach(function (slide) {
        var distancia = Math.abs(slide.offsetLeft + slide.offsetWidth / 2 - meio);
        if (distancia < menorDistancia) { menorDistancia = distancia; maisPerto = slide; }
        if (!reduzMovimento) {
          var fator = Math.min(1, distancia / (largura * 0.65));
          slide.style.setProperty("--esc", (1 - 0.08 * fator).toFixed(3));
          slide.style.setProperty("--op", (1 - 0.5 * fator).toFixed(3));
        }
      });

      slides.forEach(function (slide) { slide.classList.toggle("is-centro", slide === maisPerto); });
      if (atual && maisPerto) atual.textContent = slides.indexOf(maisPerto) + 1;

      var maximo = faixa.scrollWidth - largura;
      var progresso = maximo > 0 ? faixa.scrollLeft / maximo : 1;
      if (barra) barra.style.setProperty("--prog", (0.08 + 0.92 * progresso).toFixed(3));
      if (anterior) anterior.disabled = faixa.scrollLeft <= 4;
      if (proximo) proximo.disabled = faixa.scrollLeft >= maximo - 4;
    }

    function agendar() {
      if (!quadro) quadro = requestAnimationFrame(atualizar);
    }

    function passo() {
      var primeiro = slides[0];
      return primeiro ? primeiro.offsetWidth + 22 : 300;
    }

    function rolar(direcao) {
      faixa.scrollBy({ left: direcao * passo(), behavior: reduzMovimento ? "auto" : "smooth" });
    }

    if (anterior) anterior.addEventListener("click", function () { rolar(-1); });
    if (proximo) proximo.addEventListener("click", function () { rolar(1); });
    faixa.addEventListener("scroll", agendar, { passive: true });
    window.addEventListener("resize", agendar);

    // Arrastar com o mouse (no toque, a rolagem já é nativa)
    var arrastando = false;
    var inicioX = 0;
    var inicioRolagem = 0;
    var moveu = false;

    faixa.addEventListener("pointerdown", function (e) {
      if (e.pointerType !== "mouse" || e.button !== 0) return;
      arrastando = true;
      moveu = false;
      inicioX = e.clientX;
      inicioRolagem = faixa.scrollLeft;
    });

    window.addEventListener("pointermove", function (e) {
      if (!arrastando) return;
      var delta = e.clientX - inicioX;
      if (!moveu && Math.abs(delta) > 4) {
        moveu = true;
        faixa.classList.add("is-arrastando");
      }
      if (moveu) faixa.scrollLeft = inicioRolagem - delta;
    });

    function soltar() {
      if (!arrastando) return;
      arrastando = false;
      if (!moveu) return;
      var meio = faixa.scrollLeft + faixa.clientWidth / 2;
      var alvo = slides.reduce(function (melhor, slide) {
        var d = Math.abs(slide.offsetLeft + slide.offsetWidth / 2 - meio);
        return !melhor || d < melhor.d ? { slide: slide, d: d } : melhor;
      }, null);
      faixa.classList.remove("is-arrastando");
      if (alvo) {
        faixa.scrollTo({
          left: alvo.slide.offsetLeft + alvo.slide.offsetWidth / 2 - faixa.clientWidth / 2,
          behavior: reduzMovimento ? "auto" : "smooth"
        });
      }
    }
    window.addEventListener("pointerup", soltar);
    window.addEventListener("pointercancel", soltar);

    // Ao voltar para a aba de textos, recalcula as posições
    document.querySelectorAll(".filtro-btn").forEach(function (botao) {
      botao.addEventListener("click", function () { requestAnimationFrame(agendar); });
    });

    atualizar();
  }

  // Acervo com todas as matérias: abre e fecha, filtro por ano e busca por título
  function iniciarAcervo() {
    var botao = document.querySelector(".acervo-botao");
    var painel = document.getElementById("acervo");
    if (!botao || !painel) return;

    var campo = painel.querySelector(".acervo-campo");
    var botoesAno = painel.querySelectorAll(".acervo-ano");
    var itens = Array.prototype.slice.call(painel.querySelectorAll(".acervo-item"));
    var resultado = painel.querySelector(".acervo-resultado");
    var vazio = painel.querySelector(".acervo-vazio");
    var ano = "todos";

    function normalizar(texto) {
      return texto.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
    }

    itens.forEach(function (item) {
      item.setAttribute("data-busca", normalizar(item.querySelector(".projects-title").textContent));
    });

    function aplicar() {
      var termo = normalizar(campo.value.trim());
      var visiveis = 0;

      itens.forEach(function (item) {
        var mostra = (ano === "todos" || item.getAttribute("data-ano") === ano) &&
          item.getAttribute("data-busca").indexOf(termo) !== -1;
        item.hidden = !mostra;
        if (mostra) visiveis++;
      });

      vazio.hidden = visiveis > 0;
      resultado.textContent = "Mostrando " + visiveis + " de " + itens.length + " matérias do acervo";
    }

    botao.addEventListener("click", function () {
      var abrir = painel.hidden;
      painel.hidden = !abrir;
      botao.setAttribute("aria-expanded", abrir ? "true" : "false");
      botao.textContent = abrir ? "Fechar acervo" : "Ver todas as matérias";
      if (abrir) aplicar();
    });

    botoesAno.forEach(function (b) {
      b.addEventListener("click", function () {
        ano = b.getAttribute("data-ano");
        botoesAno.forEach(function (outro) {
          var ativo = outro === b;
          outro.classList.toggle("is-ativo", ativo);
          outro.setAttribute("aria-pressed", ativo ? "true" : "false");
        });
        aplicar();
      });
    });

    campo.addEventListener("input", aplicar);
    aplicar();
  }

  // Vídeos da aba Reportagem: o player do YouTube só carrega após o clique
  // e é removido (volta a miniatura) ao trocar de aba
  function iniciarVideos() {
    var quadros = document.querySelectorAll(".video-quadro");
    if (!quadros.length) return;

    var guardados = [];

    quadros.forEach(function (quadro) {
      var botao = quadro.querySelector(".video-play");
      if (!botao) return;
      var registro = { quadro: quadro, botao: botao };
      guardados.push(registro);

      botao.addEventListener("click", function () {
        var iframe = document.createElement("iframe");
        iframe.src = botao.getAttribute("data-video-src") || ("https://www.youtube-nocookie.com/embed/" + botao.getAttribute("data-video-id") + "?autoplay=1&rel=0");
        iframe.title = botao.getAttribute("data-video-titulo") || "Vídeo";
        iframe.allow = "autoplay; encrypted-media; picture-in-picture; fullscreen";
        iframe.setAttribute("allowfullscreen", "");
        iframe.setAttribute("referrerpolicy", "strict-origin-when-cross-origin");
        quadro.replaceChild(iframe, botao);
        registro.iframe = iframe;
        iframe.focus();
      });
    });

    function parar() {
      guardados.forEach(function (registro) {
        if (!registro.iframe) return;
        registro.quadro.replaceChild(registro.botao, registro.iframe);
        registro.iframe = null;
      });
    }

    document.querySelectorAll(".filtro-btn").forEach(function (botao) {
      botao.addEventListener("click", parar);
    });
  }

  // Reels do Instagram: faixa horizontal com setas.
  // O botão de reproduzir e o link abrem o reel no Instagram.
  function iniciarReels() {
    var cartoes = document.querySelectorAll(".reel-cartao");
    var faixa = document.querySelector(".reels-faixa");
    if (!cartoes.length || !faixa) return;

    var anterior = document.querySelector(".reels-anterior");
    var proximo = document.querySelector(".reels-proximo");

    function atualizarSetas() {
      var maximo = faixa.scrollWidth - faixa.clientWidth;
      if (anterior) anterior.disabled = faixa.scrollLeft <= 4;
      if (proximo) proximo.disabled = maximo <= 4 || faixa.scrollLeft >= maximo - 4;
    }

    function rolar(direcao) {
      faixa.scrollBy({ left: direcao * (cartoes[0].offsetWidth + 20), behavior: reduzMovimento ? "auto" : "smooth" });
    }

    if (anterior) anterior.addEventListener("click", function () { rolar(-1); });
    if (proximo) proximo.addEventListener("click", function () { rolar(1); });
    faixa.addEventListener("scroll", atualizarSetas, { passive: true });
    window.addEventListener("resize", atualizarSetas);

    // Ao voltar para a aba Audiovisual, recalcula as setas
    document.querySelectorAll(".filtro-btn").forEach(function (b) {
      b.addEventListener("click", function () { requestAnimationFrame(atualizarSetas); });
    });

    atualizarSetas();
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
    iniciarFotosTrocaveis();
    iniciarFiltros();
    iniciarCarrossel();
    iniciarAcervo();
    iniciarVideos();
    iniciarReels();
  });

  window.addEventListener("load", prepararFundoVerde);
})();
