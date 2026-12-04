// Rolagem suave do menu e destaque do item ativo.
// Baseado no jquery-click-scroll (syamsul'isul' Arifin), reescrito para
// usar um unico ouvinte de rolagem, com leitura limitada a um quadro.

var sectionArray = [1, 2, 3, 4, 5];

(function () {
    var itens = $('.navbar-nav .nav-item .nav-link');
    var agendado = false;

    function atualizar() {
        agendado = false;
        var rolagem = $(document).scrollTop() + 1;
        var ativo = -1;
        $.each(sectionArray, function (index, value) {
            var alvo = $('#section_' + value);
            if (alvo.length && rolagem >= alvo.offset().top - 90) {
                ativo = index;
            }
        });
        if (ativo < 0) return;
        itens.removeClass('active');
        itens.addClass('inactive');
        itens.eq(ativo).addClass('active').removeClass('inactive');
    }

    $(document).on('scroll', function () {
        if (agendado) return;
        agendado = true;
        window.requestAnimationFrame(atualizar);
    });

    $.each(sectionArray, function (index, value) {
        $('.click-scroll').eq(index).on('click', function (e) {
            e.preventDefault();
            $('html, body').animate({
                scrollTop: $('#section_' + value).offset().top - 90
            }, 300);
        });
    });

    $(document).ready(function () {
        itens.addClass('inactive');
        itens.eq(0).addClass('active');
        itens.eq(0).removeClass('inactive');
    });
})();
