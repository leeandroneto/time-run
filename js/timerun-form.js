/* ============================================================
   TIMERUN — multi-step lead form. Vanilla. One question per
   screen → thank-you with WhatsApp deep link (structured msg).
   ============================================================ */
(function(){
  "use strict";
  var WA="5517996074542"; // TimeRun WhatsApp (destino do lead)
  var LOGO="img/logo-yellow.png";

  var STEPS=[
    {key:"nome",kind:"text",eyebrow:"Passo 1 de 5",q:"Bora <em>começar</em>.",sub:"Como você quer ser chamado?",ph:"Seu nome",ac:"name",im:"text"},
    {key:"objetivo",kind:"choice",eyebrow:"Passo 2 de 5",q:"Qual é o seu <em>objetivo</em>?",sub:"O que te move a correr.",
      opts:["Começar a correr","Voltar a correr","Evoluir e baixar o tempo","Encarar uma prova","Saúde e bem-estar"]},
    {key:"experiencia",kind:"choice",eyebrow:"Passo 3 de 5",q:"Como está sua <em>corrida</em> hoje?",sub:"Sem julgamento — é só pra começar do ponto certo.",dyn:true},
    {key:"local",kind:"choice",eyebrow:"Passo 4 de 5",q:"Onde quer <em>treinar</em>?",sub:"Presencial nas cidades ou online no Brasil todo.",
      opts:["Jales · SP","Fernandópolis · SP","Online — qualquer cidade"]},
    {key:"contato",kind:"contact",eyebrow:"Passo 5 de 5",q:"Por onde a gente <em>fala</em>?",sub:"Pra te enviar os próximos passos."}
  ];
  var EXP={
    "Começar a correr":["Nunca corri","Já tentei sozinho(a)","Corro de vez em quando"],
    "Voltar a correr":["Parei há alguns meses","Parado(a) há mais de um ano","Uma lesão me parou"],
    "Evoluir e baixar o tempo":["Corro de 5 a 10k","Já completei uma meia","Já completei uma maratona"],
    "Encarar uma prova":["Será a minha primeira","Já corri algumas provas","Foco em recorde pessoal"],
    "Saúde e bem-estar":["Sou sedentário(a)","Ativo(a) de vez em quando","Treino com regularidade"]
  };

  var data={}, idx=0, ov, dotsWrap, stepWrap, thanks;

  function el(tag,cls,html){ var e=document.createElement(tag); if(cls)e.className=cls; if(html!=null)e.innerHTML=html; return e; }

  function build(){
    ov=el("div","lead-ov"); ov.setAttribute("role","dialog"); ov.setAttribute("aria-modal","true");
    var card=el("div","lead");
    var top=el("div","lead-top");
    var logo=el("img","lead-logo"); logo.src=LOGO; logo.alt="TimeRun";
    dotsWrap=el("div","lead-dots");
    STEPS.forEach(function(){ dotsWrap.appendChild(el("span","lead-dot")); });
    var x=el("button","lead-x","✕"); x.setAttribute("aria-label","Fechar"); x.onclick=close;
    top.appendChild(logo); top.appendChild(dotsWrap); top.appendChild(x);
    stepWrap=el("div","lead-body");
    thanks=el("div","lead-thanks");
    card.appendChild(top); card.appendChild(stepWrap); card.appendChild(thanks);
    ov.appendChild(card);
    ov.addEventListener("click",function(e){ if(e.target===ov) close(); });
    document.addEventListener("keydown",function(e){ if(e.key==="Escape"&&ov.classList.contains("open")) close(); });
    document.body.appendChild(ov);
  }

  function dots(){ [].forEach.call(dotsWrap.children,function(d,i){ d.classList.toggle("on",i<=idx); }); }

  function render(){
    var s=STEPS[idx]; dots();
    var wrap=el("div","lead-step on");
    wrap.appendChild(el("span","lead-eyebrow",s.eyebrow));
    wrap.appendChild(el("h3","lead-q",s.q));
    if(s.sub) wrap.appendChild(el("p","lead-sub",s.sub));

    var cta;
    if(s.kind==="text"){
      var inp=el("input","lead-input"); inp.type="text"; inp.placeholder=s.ph; inp.autocomplete=s.ac||"off"; inp.value=data[s.key]||"";
      wrap.appendChild(inp);
      inp.addEventListener("input",function(){ data[s.key]=inp.value.trim(); cta.disabled=!data[s.key]; });
      inp.addEventListener("keydown",function(e){ if(e.key==="Enter"&&data[s.key]) next(); });
      setTimeout(function(){ inp.focus(); },60);
    } else if(s.kind==="contact"){
      var f1=el("div","lead-field");
      f1.appendChild(el("label","lead-label","Telefone / WhatsApp"));
      var tel=el("input","lead-input"); tel.type="tel"; tel.placeholder="(00) 00000-0000"; tel.autocomplete="tel"; tel.inputMode="tel"; tel.value=data.telefone||"";
      f1.appendChild(tel);
      var f2=el("div","lead-field");
      f2.appendChild(el("label","lead-label","E-mail (opcional)"));
      var mail=el("input","lead-input"); mail.type="email"; mail.placeholder="voce@email.com"; mail.autocomplete="email"; mail.inputMode="email"; mail.value=data.email||"";
      f2.appendChild(mail);
      wrap.appendChild(f1); wrap.appendChild(f2);
      function chk(){ data.telefone=tel.value.trim(); data.email=mail.value.trim(); cta.disabled=data.telefone.length<8; }
      tel.addEventListener("input",chk); mail.addEventListener("input",chk);
      setTimeout(function(){ tel.focus(); },60);
    } else { // choice
      var opts=s.dyn?(EXP[data.objetivo]||["Iniciante","Intermediário","Avançado"]):s.opts;
      var box=el("div","lead-opts");
      opts.forEach(function(o){
        var b=el("button","lead-opt",o); b.type="button";
        if(data[s.key]===o) b.classList.add("sel");
        b.onclick=function(){ data[s.key]=o; [].forEach.call(box.children,function(c){c.classList.remove("sel");}); b.classList.add("sel"); cta.disabled=false; setTimeout(next,180); };
        box.appendChild(b);
      });
      wrap.appendChild(box);
    }

    var foot=el("div","lead-foot");
    var back=el("button","lead-back","← Voltar"); back.type="button"; if(idx===0) back.hidden=true; back.onclick=prev;
    cta=el("button","lead-cta",(idx===STEPS.length-1?"Concluir":"Continuar")+' <span>→</span>'); cta.type="button"; cta.onclick=next;
    // initial disabled state
    if(s.kind==="text") cta.disabled=!data[s.key];
    else if(s.kind==="contact") cta.disabled=!(data.telefone&&data.telefone.length>=8);
    else cta.disabled=!data[s.key];
    foot.appendChild(back); foot.appendChild(cta);
    wrap.appendChild(foot);

    stepWrap.innerHTML=""; stepWrap.appendChild(wrap);
  }

  function next(){
    var s=STEPS[idx];
    if(s.kind==="text"&&!data[s.key]) return;
    if(s.kind==="contact"&&(!data.telefone||data.telefone.length<8)) return;
    if(s.kind==="choice"&&!data[s.key]) return;
    // if objetivo changed, drop stale experiencia
    if(idx===STEPS.length-1){ finish(); return; }
    idx++; render();
  }
  function prev(){ if(idx>0){ idx--; render(); } }

  function finish(){
    dots(); stepWrap.style.display="none"; thanks.classList.add("on");
    var nome=(data.nome||"").split(" ")[0];
    var rows=[
      ["Nome",data.nome],["Objetivo",data.objetivo],["Experiência",data.experiencia],
      ["Onde treinar",data.local],["Telefone",data.telefone],["E-mail",data.email||"—"]
    ];
    var sum=rows.map(function(r){ return '<div><b>'+r[0]+'</b><span>'+(r[1]||"—")+'</span></div>'; }).join("");
    var msg="Olá, Time Run! Quero treinar com vocês.\n\n"+
      "• Nome: "+(data.nome||"")+"\n"+
      "• Objetivo: "+(data.objetivo||"")+"\n"+
      "• Experiência: "+(data.experiencia||"")+"\n"+
      "• Onde treinar: "+(data.local||"")+"\n"+
      "• Telefone: "+(data.telefone||"")+
      (data.email?("\n• E-mail: "+data.email):"")+"\n\nBora começar! 🏃";
    var link="https://wa.me/"+WA+"?text="+encodeURIComponent(msg);
    thanks.innerHTML='<div class="lead-check">✓</div>'+
      '<h3>Tudo certo'+(nome?(", "+nome):"")+'!</h3>'+
      '<p>Recebemos suas respostas. Agora é só mandar pra gente no WhatsApp — já vai tudo preenchido.</p>'+
      '<div class="lead-summary">'+sum+'</div>'+
      '<a class="lead-wpp" href="'+link+'" target="_blank" rel="noopener">Enviar no WhatsApp <span>→</span></a>';
  }

  function open(){ idx=0; thanks.classList.remove("on"); thanks.innerHTML=""; stepWrap.style.display=""; render(); ov.classList.add("open"); document.body.style.overflow="hidden"; }
  function close(){ ov.classList.remove("open"); document.body.style.overflow=""; }

  build();
  document.querySelectorAll("[data-form]").forEach(function(a){
    a.addEventListener("click",function(e){ e.preventDefault(); open(); });
  });
})();
