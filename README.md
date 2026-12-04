# Kaila Fonseca | Portfólio de Jornalismo

Portfólio web interativo da jornalista Kaila Fonseca, de Belém do Pará, formada em Jornalismo pela UNAMA em 2025. O site reúne reportagens, textos e produções audiovisuais em uma navegação dinâmica e responsiva, apresentando sua trajetória, habilidades e trabalhos de forma criativa e acessível.

![HTML5](https://img.shields.io/badge/HTML5-E34F26?logo=html5&logoColor=white)
![CSS3](https://img.shields.io/badge/CSS3-1572B6?logo=css3&logoColor=white)
![JavaScript](https://img.shields.io/badge/JavaScript-F7DF1E?logo=javascript&logoColor=black)
![Bootstrap](https://img.shields.io/badge/Bootstrap-5.1.3-7952B3?logo=bootstrap&logoColor=white)

## Destaques

- **Dois temas visuais, vinho e verde.** Ao clicar na foto do topo (ou nas fotos das seções Sobre, Formação e Contato), as cores, os fundos ilustrados e as fotos mudam de forma gradual, sem piscadas.
- **Produções organizadas em abas**, com carrossel de matérias, acervo completo, documentário em vídeo e reels com link direto para o Instagram.
- **Seções:** Início, Sobre, Áreas de atuação, Produções e Contato.
- **Interface responsiva**, testada de 320 px a 1920 px de largura, sem rolagem horizontal.
- **Acessibilidade:** navegação por teclado, textos alternativos nas imagens, rótulos para leitores de tela e respeito à preferência por movimento reduzido.
- **Desempenho:** imagens otimizadas e carregamento tardio das que ficam fora da primeira tela. Em celular com rede 4G e processador limitado, a página carrega em cerca de 2,4 s, com rolagem fluida.

## Tecnologias

HTML5, CSS3 e JavaScript puro para os efeitos próprios, com Bootstrap 5.1.3 e jQuery. Não há etapa de compilação nem dependência para instalar.

## Estrutura do projeto

```text
index.html                página única do portfólio
css/                      estilos (Bootstrap, ícones e estilo do portfólio)
js/portfolio.js           efeitos interativos: tema, transições, carrossel, abas e vídeos
js/click-scroll.js        rolagem suave e destaque do menu
images/                   fotos, capas, fundos ilustrados e detalhes em SVG
fonts/                    fonte dos ícones
```

## Como executar localmente

É um site estático. Basta servir a pasta com qualquer servidor local:

```bash
python3 -m http.server 8000
```

Depois, abra `http://localhost:8000` no navegador.

## Status

Em evolução contínua. Alguns conteúdos ainda aguardam informações da autora e estão marcados no código como `[PENDENTE: ...]`.

## Créditos

Site desenvolvido e personalizado por Gabriel Cordeiro De Oliveira, em HTML, CSS e JavaScript, com Bootstrap v5.1.3 e jQuery.

O ponto de partida foi o modelo **First Portfolio (TemplateMo 578)**, da [TemplateMo](https://templatemo.com). Créditos das imagens do modelo original: [Unsplash](https://unsplash.com) e [FreePik](https://freepik.com).

O modelo pode ser usado em sites, mas o arquivo ZIP do modelo não pode ser redistribuído em outros sites. Para mais informações, [entre em contato com a TemplateMo](https://templatemo.com/contact).

## Direitos

Copyright © 2026 Kaila Fonseca. Todos os direitos reservados. O conteúdo exibido no site (fotos, textos e produções) não pode ser reutilizado sem autorização.
