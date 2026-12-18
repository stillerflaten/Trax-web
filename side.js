/* Trax – felles skript for alle sider. Siden virker uten det; skriptet legger bare til:
   1) Gamle adresser: lenker til /#support, /#personvern osv. (App Store bruker /#support) sendes til de nye sidene.
   2) «Last ned» i menyen går rett til App Store på iPhone og Google Play på Android.
   3) Faner i «Slik fungerer det» på store skjermer (på mobil står alle stegene under hverandre).
   4) Myk inngang for delene under skjermkanten. Med «Reduser bevegelse» står alt stille.
   5) Språkvelger og mobilmeny lukkes ved klikk utenfor eller Escape.
   6) Juletema (snø og julehilsen) fra 18. desember 2026 til og med 1. januar 2027, etter datoen i nettleseren.
      Etter det ser siden ut som vanlig, uten ny publisering. */
(function(){
  var root=document.documentElement;
  root.classList.add('js');

  // 1) Gamle ankre på forsiden. data-gamle på <body> er en liste «anker=adresse» skilt med mellomrom.
  var gamle=document.body.getAttribute('data-gamle');
  if(gamle&&location.hash){
    var h=location.hash.slice(1);
    gamle.split(' ').forEach(function(p){var kv=p.split('=');if(kv[0]===h)location.replace(kv[1])});
  }

  // 2) Plattform for «Last ned»
  var ua=navigator.userAgent||'', ios=/iPhone|iPad|iPod/.test(ua)||(/Macintosh/.test(ua)&&navigator.maxTouchPoints>1), android=/Android/.test(ua);
  if(ios||android){
    var url=ios?'https://apps.apple.com/app/id6758005408':'https://play.google.com/store/apps/details?id=tillerflatendigital.trax.android';
    document.querySelectorAll('a[data-last-ned]').forEach(function(a){a.href=url});
  }

  // 3) Faner
  var faner=document.querySelectorAll('.faner [role=tab]'), paneler=document.querySelectorAll('.steg>li');
  function velg(i,fokus){
    faner.forEach(function(f,j){var p=j===i;f.setAttribute('aria-selected',p);f.tabIndex=p?0:-1;if(p&&fokus)f.focus()});
    paneler.forEach(function(p,j){p.hidden=j!==i});
  }
  if(faner.length===paneler.length&&faner.length){
    faner.forEach(function(f,i){
      f.addEventListener('click',function(){velg(i)});
      f.addEventListener('keydown',function(e){
        var n=faner.length,k=e.key;
        if(k==='ArrowRight'||k==='ArrowLeft'){e.preventDefault();velg((i+(k==='ArrowRight'?1:n-1))%n,true)}
      });
    });
    velg(+(document.querySelector('.faner').getAttribute('data-start')||0));
  }

  // 4) Myk inngang
  var still=window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches;
  if(!still&&'IntersectionObserver' in window){
    var vh=window.innerHeight,io=new IntersectionObserver(function(es){
      es.forEach(function(e){if(e.isIntersecting){e.target.classList.add('vis');io.unobserve(e.target)}});
    },{rootMargin:'0px 0px -6% 0px'});
    document.querySelectorAll('[data-inn]>*').forEach(function(el,i){
      if(el.getBoundingClientRect().top<vh)return;
      el.classList.add('inn');el.style.transitionDelay=(i%4*70)+'ms';io.observe(el);
    });
  }

  // 5) Lukk menyer
  var det=document.querySelectorAll('details.sprak,details.meny');
  document.addEventListener('click',function(e){det.forEach(function(d){if(d.open&&!d.contains(e.target))d.open=false})});
  document.addEventListener('keydown',function(e){if(e.key==='Escape')det.forEach(function(d){if(d.open){d.open=false;d.querySelector('summary').focus()}})});

  // 6) Juletema. Forhåndsvisning: ?jul=1 (på), ?jul=0 (av) eller ?jul=2026-12-31 (later som det er den datoen).
  //    Valget huskes til fanen lukkes, så du kan bla rundt på siden; ?jul= uten verdi glemmer det.
  var JUL_FRA='2026-12-18', JUL_TIL='2027-01-01', NYTTAAR_FRA='2026-12-31';
  var valg=null;
  try{
    var q=new URLSearchParams(location.search);
    if(q.has('jul')){valg=q.get('jul');valg?sessionStorage.setItem('trax-jul',valg):sessionStorage.removeItem('trax-jul')}
    else valg=sessionStorage.getItem('trax-jul');
  }catch(e){}
  var d=new Date(),idag=d.getFullYear()+'-'+('0'+(d.getMonth()+1)).slice(-2)+'-'+('0'+d.getDate()).slice(-2);
  if(valg&&/^\d{4}-\d{2}-\d{2}$/.test(valg))idag=valg;
  var jul=valg==='1'||(valg!=='0'&&idag>=JUL_FRA&&idag<=JUL_TIL);
  if(jul){
    root.classList.add('jul');
    var hilsen=document.querySelector('.julehilsen');
    if(hilsen){
      if(idag>=NYTTAAR_FRA&&hilsen.dataset.nyttaar)hilsen.querySelector('span').textContent=hilsen.dataset.nyttaar;
      hilsen.hidden=false;
    }
    // Snøen faller bare øverst på siden og i det grønne kortet. Med «Reduser bevegelse» blir det ingen snø.
    if(!still){
      var sno=function(forelder,antall,klasse){
        var lag=document.createElement('div');lag.className='sno '+(klasse||'');lag.setAttribute('aria-hidden','true');
        for(var i=0;i<antall;i++){
          var f=document.createElement('i'),r=Math.random,st=2+r()*4;
          f.style.cssText='left:'+(r()*100).toFixed(1)+'%;width:'+st.toFixed(1)+'px;height:'+st.toFixed(1)+'px;opacity:'+(.45+r()*.5).toFixed(2)
            +';--drift:'+((r()-.5)*60).toFixed(0)+'px;animation-duration:'+(9+r()*9).toFixed(1)+'s;animation-delay:-'+(r()*18).toFixed(1)+'s';
          lag.appendChild(f);
        }
        forelder.insertBefore(lag,forelder.firstChild);
      };
      var smal=window.innerWidth<700;
      sno(document.body,smal?22:40,'topp-sno');
      var kort=document.querySelector('.priskort');
      if(kort)sno(kort,smal?20:36);
    }
  }
})();
