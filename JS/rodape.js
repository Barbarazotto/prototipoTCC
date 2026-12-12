(function(){
 if(document.querySelector('.trip-rodape')) return;
 const footer=document.createElement('footer'); footer.className='trip-rodape';
 footer.innerHTML='<div class="trip-rodape-inner"><strong>✈ TripInsight</strong><span>Descubra. Planeje. Explore. Viva.</span><nav aria-label="Links do rodapé"><a href="sobre.html">Sobre nós</a><a href="destinos.html">Destinos</a><a href="dicas.html">Dicas</a><a href="index.html#contato">Contato</a></nav><small>© 2026 TripInsight. Todos os direitos reservados.</small></div>';
 document.body.append(footer);
})();
