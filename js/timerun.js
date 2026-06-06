/* ============================================================
   TIMERUN — controller. Vanilla. Uses GSAP/ScrollTrigger if
   present. Theme toggle (Amarelo/Preto), rotating word, marquee,
   counters, FAQ, drawer, scroll reveals. Honors reduced-motion.
   ============================================================ */
(function(){
  "use strict";
  var body=document.body;
  var reduced=matchMedia("(prefers-reduced-motion: reduce)").matches;
  var LS="timerun.theme";

  /* ---- theme: amarelo (default) / preto ---- */
  function setTheme(t){
    if(t==="preto"){ body.classList.add("preto"); } else { body.classList.remove("preto"); t="amarelo"; }
    document.querySelectorAll("[data-theme-btn]").forEach(function(b){ b.classList.toggle("on", b.getAttribute("data-theme-btn")===t); });
    try{ localStorage.setItem(LS,t); }catch(e){}
  }
  var saved="amarelo"; try{ saved=localStorage.getItem(LS)||"amarelo"; }catch(e){}
  setTheme(saved);
  document.querySelectorAll("[data-theme-btn]").forEach(function(b){
    b.addEventListener("click", function(){ setTheme(b.getAttribute("data-theme-btn")); });
  });

  /* ---- drawer ---- */
  var drawer=document.getElementById("drawer");
  var burger=document.getElementById("navBurger");
  if(burger&&drawer){
    burger.addEventListener("click",function(){ drawer.classList.add("open"); });
    drawer.querySelectorAll("a,.drawer-x").forEach(function(el){ el.addEventListener("click",function(){ drawer.classList.remove("open"); }); });
  }

  /* ---- rotating hero word ---- */
  var rot=document.querySelector("[data-rot]");
  if(rot){
    var words=(rot.getAttribute("data-rot")||"").split("|").filter(Boolean);
    var i=0, el=rot.querySelector(".rot")||rot;
    if(words.length>1 && !reduced){
      setInterval(function(){
        el.style.transition="opacity .2s ease"; el.style.opacity="0";
        setTimeout(function(){
          i=(i+1)%words.length; el.textContent=words[i]; el.style.opacity="1";
        },220);
      },2400);
    }
  }

  /* ---- marquee: duplicate + JS-driven with scroll-velocity boost ---- */
  (function(){
    var tracks=[].slice.call(document.querySelectorAll(".marquee-track"));
    tracks.forEach(function(tr){ if(tr.children.length){ tr.innerHTML=tr.innerHTML+tr.innerHTML; } });
    if(!tracks.length||reduced) return;
    var isMobile=matchMedia("(max-width:600px)").matches;
    var base=isMobile?170:100;            // px/s base speed (mobile faster)
    var boost=0, last=performance.now();
    var lastY=window.scrollY||window.pageYOffset, pos=tracks.map(function(){return 0;});
    tracks.forEach(function(tr){ tr.style.animation="none"; tr.style.willChange="transform"; });
    addEventListener("scroll",function(){
      var y=window.scrollY||window.pageYOffset, dy=y-lastY; lastY=y;
      if(dy>0) boost=Math.min(boost+dy*(isMobile?3.4:2.2), isMobile?2400:1500);
    },{passive:true});
    function frame(now){
      var dt=Math.min(0.05,(now-last)/1000); last=now;
      var speed=base+boost; boost*=0.90;
      tracks.forEach(function(tr,i){
        var half=(tr.scrollWidth/2)||1;
        pos[i]-=speed*dt;
        if(pos[i]<=-half) pos[i]+=half;
        tr.style.transform="translateX("+pos[i].toFixed(2)+"px)";
      });
      requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);
  })();

  /* ---- testimonials carousel nav ---- */
  document.querySelectorAll(".tnav").forEach(function(b){
    b.addEventListener("click",function(){
      var t=document.getElementById("tests"); if(!t)return;
      var card=t.querySelector(".test");
      var w=card?card.getBoundingClientRect().width+22:300;
      t.scrollBy({left:w*parseInt(b.getAttribute("data-tdir"),10),behavior:"smooth"});
    });
  });

  /* ---- gallery lightbox + carousel ---- */
  (function(){
    var gal=document.getElementById("gal"), lb=document.getElementById("lb");
    if(!gal||!lb) return;
    var pageItems=[].slice.call(gal.querySelectorAll(".gal-item"));
    var modalItems=[].slice.call(document.querySelectorAll("#galModal .gal-item"));
    var allItems=pageItems.concat(modalItems);
    var items=allItems;
    window.__lbAll=allItems;
    var stage=document.getElementById("lbStage"), count=document.getElementById("lbCount"), film=document.getElementById("lbFilm");
    var cur=0;
    function srcOf(item){
      var slot=item.querySelector("image-slot"); if(!slot||!slot.shadowRoot) return "";
      var im=slot.shadowRoot.querySelector('img[part="image"]');
      return (im && im.getAttribute("src") && getComputedStyle(im).display!=="none") ? im.src : "";
    }
    var MAX_UP=2.2; // never upscale a photo beyond this factor (keeps it sharp)
    function sizeMedia(img){
      if(!img||!img.naturalWidth) return;
      var pad=parseFloat(getComputedStyle(stage).paddingLeft)||0;
      var padT=parseFloat(getComputedStyle(stage).paddingTop)||0;
      var padB=parseFloat(getComputedStyle(stage).paddingBottom)||0;
      var W=stage.clientWidth-pad*2, H=stage.clientHeight-padT-padB;
      if(W<=0||H<=0) return;
      var scale=Math.min(W/img.naturalWidth, H/img.naturalHeight, MAX_UP);
      img.style.width=Math.round(img.naturalWidth*scale)+"px";
      img.style.height=Math.round(img.naturalHeight*scale)+"px";
    }
    function preload(i){ var s=srcOf(items[(i+items.length)%items.length]); if(s){ var im=new Image(); im.src=s; } }
    function buildFilm(){
      if(!film) return;
      film.innerHTML="";
      items.forEach(function(it,i){
        var s=srcOf(it);
        var b=document.createElement("button");
        b.className="lb-thumb"; b.setAttribute("data-ti",i);
        b.innerHTML = s ? '<img src="'+s+'" alt="">' : '<span class="lb-thumb-empty"></span>';
        film.appendChild(b);
      });
    }
    function syncFilm(){
      if(!film) return;
      [].forEach.call(film.children,function(c,i){ c.classList.toggle("on",i===cur); });
      var active=film.children[cur];
      if(active) active.scrollIntoView({inline:"center",block:"nearest",behavior:"smooth"});
    }
    function show(i,dir){
      cur=(i+items.length)%items.length;
      var s=srcOf(items[cur]);
      var node;
      if(s){
        node=document.createElement("img");
        node.className="lb-media"; node.alt="";
        stage.classList.add("loading");
        node.onload=function(){ stage.classList.remove("loading"); sizeMedia(node); };
        node.src=s;
      } else {
        node=document.createElement("div");
        node.className="lb-media lb-empty"; node.textContent="Mídia ainda não adicionada";
        stage.classList.remove("loading");
      }
      if(dir){ node.style.animation="none"; node.classList.add(dir>0?"in-right":"in-left"); }
      stage.innerHTML=""; stage.appendChild(node);
      count.textContent=(cur+1)+" / "+items.length;
      syncFilm();
      preload(cur+1); preload(cur-1);
    }
    function go(d){ show(cur+d,d); }
    function openList(list,i){ items=list; buildFilm(); show(i,0); lb.classList.add("on"); lb.setAttribute("aria-hidden","false"); body.style.overflow="hidden"; }
    function open(i){ openList(allItems,i); }
    window.__lbOpen=openList;
    function close(){ lb.classList.remove("on"); lb.setAttribute("aria-hidden","true"); var gm=document.getElementById("galModal"); body.style.overflow=(gm&&gm.classList.contains("on"))?"hidden":""; }
    pageItems.forEach(function(it,i){
      var z=it.querySelector(".gal-zoom");
      if(z) z.addEventListener("click",function(e){ e.stopPropagation(); open(i); });
    });
    lb.querySelectorAll(".lb-nav").forEach(function(b){
      b.addEventListener("click",function(){ go(parseInt(b.getAttribute("data-ldir"),10)); });
    });
    if(film) film.addEventListener("click",function(e){ var t=e.target.closest(".lb-thumb"); if(t) show(parseInt(t.getAttribute("data-ti"),10), 0); });
    document.getElementById("lbX").addEventListener("click",close);
    lb.addEventListener("click",function(e){ if(e.target===lb||e.target===stage) close(); });
    document.addEventListener("keydown",function(e){
      if(!lb.classList.contains("on")) return;
      if(e.key==="Escape") close();
      else if(e.key==="ArrowLeft") go(-1);
      else if(e.key==="ArrowRight") go(1);
    });
    // swipe
    var x0=null;
    stage.addEventListener("touchstart",function(e){ x0=e.touches[0].clientX; },{passive:true});
    stage.addEventListener("touchend",function(e){
      if(x0===null) return; var dx=e.changedTouches[0].clientX-x0;
      if(Math.abs(dx)>45) go(dx<0?1:-1); x0=null;
    },{passive:true});
    addEventListener("resize",function(){ if(lb.classList.contains("on")) sizeMedia(stage.querySelector("img.lb-media")); });
  })();

  /* ---- full gallery modal ---- */
  (function(){
    var gm=document.getElementById("galModal"); if(!gm) return;
    var mItems=[].slice.call(gm.querySelectorAll(".gal-item"));
    function openGM(){ gm.classList.add("on"); body.style.overflow="hidden"; }
    function closeGM(){ gm.classList.remove("on"); if(!document.getElementById("lb").classList.contains("on")) body.style.overflow=""; }
    document.querySelectorAll("[data-galmodal]").forEach(function(b){ b.addEventListener("click",function(e){ e.preventDefault(); openGM(); }); });
    mItems.forEach(function(it){ var z=it.querySelector(".gal-zoom"); if(z) z.addEventListener("click",function(e){ e.stopPropagation(); var all=window.__lbAll||mItems; var idx=all.indexOf(it); if(window.__lbOpen) window.__lbOpen(all, idx<0?0:idx); }); });
    var x=gm.querySelector(".gm-x"); if(x) x.addEventListener("click",closeGM);
    gm.addEventListener("click",function(e){ if(e.target===gm) closeGM(); });
    document.addEventListener("keydown",function(e){ if(e.key==="Escape" && gm.classList.contains("on") && !document.getElementById("lb").classList.contains("on")) closeGM(); });
  })();
  function fmt(n,dec){ if(dec){ return n.toFixed(dec).replace(".",","); } return Math.round(n).toLocaleString("pt-BR"); }
  function runCount(el){
    var target=parseFloat(el.getAttribute("data-count")); var dec=parseInt(el.getAttribute("data-dec")||"0",10);
    var suf=el.getAttribute("data-suffix")||""; var pre=el.getAttribute("data-prefix")||"";
    var t0=null, dur=1300;
    function step(ts){ if(!t0)t0=ts; var p=Math.min(1,(ts-t0)/dur); var e=1-Math.pow(1-p,3);
      el.textContent=pre+fmt(target*e,dec)+suf; if(p<1)requestAnimationFrame(step); }
    requestAnimationFrame(step);
  }

  /* ---- FAQ ---- */
  document.querySelectorAll(".faq-q").forEach(function(q){
    q.addEventListener("click",function(){
      var item=q.closest(".faq-item"); var a=item.querySelector(".faq-a"); var open=item.classList.contains("open");
      if(open){ a.style.maxHeight="0"; item.classList.remove("open"); }
      else{ a.style.maxHeight=a.firstElementChild.scrollHeight+40+"px"; item.classList.add("open"); }
    });
  });

  /* ---- reveals + parallax (GSAP) ---- */
  var hasGSAP=window.gsap&&window.ScrollTrigger;
  if(hasGSAP && !reduced){
    body.classList.add("gsap-ready");
    gsap.registerPlugin(ScrollTrigger);
    requestAnimationFrame(function(){
      gsap.utils.toArray(".rev").forEach(function(el){
        var d=parseFloat(el.getAttribute("data-d")||"0")*0.08;
        gsap.fromTo(el,{y:38,opacity:0},{y:0,opacity:1,duration:.7,delay:d,ease:"power3.out",
          scrollTrigger:{trigger:el,start:"top 88%"}});
      });
      // counters fire on enter
      gsap.utils.toArray("[data-count]").forEach(function(el){
        ScrollTrigger.create({trigger:el,start:"top 90%",once:true,onEnter:function(){runCount(el);}});
      });
      // parallax photos
      gsap.utils.toArray("[data-parallax]").forEach(function(ph){
        gsap.to(ph,{backgroundPositionY:"30%",ease:"none",scrollTrigger:{trigger:ph.parentElement||ph,start:"top bottom",end:"bottom top",scrub:true}});
      });
      ScrollTrigger.refresh();
    });
  } else {
    document.querySelectorAll("[data-count]").forEach(runCount);
  }
})();
