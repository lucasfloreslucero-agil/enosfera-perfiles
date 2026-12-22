(function(){
  var $=function(s,c){return (c||document).querySelector(s)}, $$=function(s,c){return [].slice.call((c||document).querySelectorAll(s))};
  var CFG=window.ENOSFERA||{}, Q=new URLSearchParams(location.search);

  // Menú en celular
  var nav=$('#nav'), menu=$('.nav__menu');
  function abrir(si){nav.classList.toggle('abierto',si);menu.setAttribute('aria-expanded',si);menu.setAttribute('aria-label',si?'Cerrar menú':'Abrir menú')}
  menu.addEventListener('click',function(){abrir(!nav.classList.contains('abierto'))});
  $$('#nav-links a').forEach(function(a){a.addEventListener('click',function(){abrir(false)})});
  document.addEventListener('keydown',function(e){if(e.key==='Escape'&&nav.classList.contains('abierto')){abrir(false);menu.focus()}});

  // Anfitriones: ?perfil=productor|vinoteca|sommelier|creador pone su columna primero y lo deja elegido en el formulario
  var PERFIL={productor:'Productor/a o bodega',vinoteca:'Vinoteca o comercio',sommelier:'Sommelier',creador:'Creador/a de contenido'};
  var RECORRIDO={productor:'Productor',vinoteca:'Vinoteca',sommelier:'Sommelier',creador:'Creador de contenido'};
  var perfil=PERFIL.hasOwnProperty(Q.get('perfil'))?Q.get('perfil'):'';
  if(perfil&&$('#quien')){var col=$('[data-perfil="'+perfil+'"]');col.parentNode.prepend(col);$('#f-perfil').value=PERFIL[perfil]}

  // Calculadora de anfitriones
  var calc=$('#calc');
  if(calc){
    var cargo=Number(calc.dataset.cargo)/100, precio=$('#c-precio'), gente=$('#c-gente');
    var pesos=function(n){return '$ '+Math.round(n).toString().replace(/\B(?=(\d{3})+(?!\d))/g,'.')};
    var cuenta=function(){
      var p=Math.min(Number(precio.value.replace(/\D/g,''))||0,9999999), n=Number(gente.value);
      $('#c-n').textContent=n; $('#c-final').textContent=pesos(p*(1+cargo)); $('#c-cargo').textContent=pesos(p*cargo*n); $('#c-total').textContent=pesos(p*n);
      return p;
    };
    precio.addEventListener('input',cuenta); gente.addEventListener('input',cuenta);
    precio.addEventListener('blur',function(){precio.value=pesos(cuenta())});
  }

  // Interés: cada clic se registra en Analytics sin pedir datos (un evento por opción). Los botones de la página
  // dejan la opción elegida en el formulario, y la elección de quien se suma va a la columna Intereses de la planilla.
  var PREF={aprender:'aprender sobre vino',apoyar:'apoyar proyectos'};
  var medir=function(ev){if(!CFG.propuesta&&typeof window.gtag==='function')window.gtag('event',ev)};
  $$('[data-pref]').forEach(function(a){a.addEventListener('click',function(){
    var r=$('#form input[name="pref"][value="'+a.dataset.pref+'"]');if(r)r.checked=true;
    medir('prefiere_'+a.dataset.pref);
  })});
  $$('[data-ev]').forEach(function(a){a.addEventListener('click',function(){medir(a.dataset.ev)})});

  // Formulario
  var form=$('#form');
  if(form){
    var esMiembro=form.dataset.modo==='miembro', enviando=false, btn=$('#f-enviar'), rotulo=btn.textContent;
    var DEMO=Q.get('demo')||(CFG.propuesta?'ok':'');
    var val=function(id){var e=$('#'+id);return e?e.value.trim():''};
    var ORIGEN=(function(){var p=[];['utm_source','utm_medium','utm_campaign'].forEach(function(k){if(Q.get(k))p.push(Q.get(k))});if(p.length)return p.join(' / ');try{var r=document.referrer?new URL(document.referrer).hostname:'';if(r&&r!==location.hostname)return 'referido: '+r}catch(e){}return 'directo'})();
    var error=function(k,msg){
      var w=$('[data-campo="'+k+'"]',form);if(!w)return;
      var e=$('.err',w);if(!e){e=document.createElement('p');e.className='err';e.id='err-'+k;w.appendChild(e)}
      e.textContent=msg||'';e.hidden=!msg;
      var i=$('input,select',w);i.setAttribute('aria-invalid',msg?'true':'false');
      if(msg)i.setAttribute('aria-describedby',e.id);else i.removeAttribute('aria-describedby');
    };
    var estado=function(clase,txt){var e=$('#f-estado');e.className='aviso-f'+(clase?' '+clase:'');e.textContent=txt||''};
    form.addEventListener('submit',function(ev){
      ev.preventDefault(); if(enviando)return;
      var pref=$('input[name="pref"]:checked',form);
      var v={modo:esMiembro?'Miembro':'Proyecto',perfil:esMiembro?'Miembro':val('f-perfil'),nombre:val('f-nombre'),email:val('f-email'),
        whatsapp:val('f-wa'),provincia:val('f-prov'),red:val('f-red'),comunidad:'',
        intereses:pref?['Prefiere '+PREF[pref.value]]:[],proyecto:val('f-hoy'),comercializa:'',
        recorrido:esMiembro?'Público general':(RECORRIDO[perfil]||'Página de anfitriones'),origen:ORIGEN,acepta:$('#f-acepta').checked,
        landing:'enosfera.com.ar',sitio:val('f-sitio')};
      v.tipo=v.perfil;
      var err={};
      if(esMiembro?!/\S\s+\S/.test(v.nombre):!v.nombre)err.nombre='Ingresá tu nombre y apellido.';
      if(esMiembro&&!pref)err.pref='Elegí una de las dos opciones.';
      if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.email))err.email='Revisá el email: parece incompleto.';
      if(!esMiembro){
        if(!v.perfil)err.perfil='Elegí el perfil que mejor te describe.';
        if(v.whatsapp.replace(/\D/g,'').length<8)err.whatsapp='Revisá el número: parece incompleto.';
        if(!v.red)err.red='Ingresá un sitio web o una red social.';
        if(!v.provincia)err.provincia='Elegí tu provincia.';
      }
      if(!v.acepta)err.acepta='Para continuar, tenés que ser mayor de 18 años y aceptar los términos.';
      ['perfil','nombre','email','pref','whatsapp','red','provincia','acepta'].forEach(function(k){error(k,err[k])});
      if(Object.keys(err).length){estado('error','Faltan algunos datos. Revisá los campos marcados.');$('[aria-invalid="true"]',form).focus();return}
      enviando=true;btn.disabled=true;btn.textContent='Enviando…';estado('','');
      var envio=DEMO?new Promise(function(ok,no){setTimeout(DEMO==='error'?no:ok,700)}):
        fetch(CFG.endpoint,{method:'POST',headers:{'Content-Type':'text/plain;charset=utf-8'},body:JSON.stringify(v)})
          .then(function(r){if(!r.ok)throw new Error('HTTP '+r.status);return r.json()})
          .then(function(r){if(!r||r.ok!==true)throw new Error('rechazado')});
      envio.then(function(){
        $('#listo-nombre').textContent=', '+v.nombre.split(/\s+/)[0];
        form.hidden=true;var l=$('#listo');l.hidden=false;l.focus({preventScroll:true});l.scrollIntoView({block:'center'});
        if(!DEMO&&typeof window.gtag==='function')window.gtag('event','generate_lead',{tipo:v.modo,perfil:v.perfil,recorrido:v.recorrido});
      },function(){estado('error','No pudimos enviar tus datos. Lo que completaste sigue acá. Probá de nuevo en un momento.')})
      .then(function(){enviando=false;btn.disabled=false;btn.textContent=rotulo});
    });
  }

  // Aparición al scroll (una sola vez)
  if(!('IntersectionObserver' in window)) return;
  var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add('is-in');io.unobserve(e.target)}})},{threshold:.08,rootMargin:'0px 0px -6% 0px'});
  $$('.reveal').forEach(function(el){io.observe(el)});
})();

// Video: botón grande sobre la portada, y "Mirá cómo funciona" lo lleva a la vista y lo reproduce.
(function () {
  var v = document.getElementById('video-enosfera');
  if (!v) return;
  var b = v.parentNode.querySelector('.vid__play');
  function ver() { var p = v.play(); if (p && p.catch) p.catch(function () {}); }
  b.hidden = false; v.controls = false;
  b.addEventListener('click', function () { ver(); v.focus(); });
  v.addEventListener('play', function () { b.hidden = true; v.controls = true; });
  v.addEventListener('ended', function () { b.hidden = false; v.controls = false; });
  document.querySelectorAll('[data-ver-video]').forEach(function (a) { a.addEventListener('click', ver); });
})();
