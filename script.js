(function(){
  var env=document.getElementById('env'),seal=document.getElementById('seal'),hint=document.getElementById('hint'),
      es=document.getElementById('envScene'),cs=document.getElementById('cardScene'),busy=false;

  function petals(){
    if(matchMedia('(prefers-reduced-motion:reduce)').matches)return;
    for(var i=0;i<22;i++){
      var p=document.createElement('div');
      p.className='petal'+(i%3===0?' c':'');
      p.style.left=Math.random()*100+'vw';
      p.style.setProperty('--dx',(Math.random()*160-80)+'px');
      p.style.animationDuration=(5+Math.random()*5)+'s';
      p.style.animationDelay=(Math.random()*2.5)+'s';
      document.body.appendChild(p);
      setTimeout(function(el){el.remove()},11000,p);
    }
  }
  function open(){
    if(busy)return; busy=true;
    env.classList.add('open'); hint.classList.add('gone');
    setTimeout(function(){es.classList.add('leave')},2500);
    setTimeout(function(){cs.classList.add('on');cs.scrollTop=0;petals();busy=false},2650);
  }
  seal.addEventListener('click',open);

  document.getElementById('replay').addEventListener('click',function(){
    cs.classList.remove('on');
    setTimeout(function(){es.classList.remove('leave');env.classList.remove('open');hint.classList.remove('gone')},600);
  });

  /* ---------- page 3: scratch-off foil ---------- */
  var cv=document.getElementById('sc'),box=document.getElementById('scratchBox'),skip=document.getElementById('skip'),
      drawing=false,fin=false,lx=0,ly=0,lastChk=0,lastW=0;

  function paint(){
    var w=cv.offsetWidth,h=cv.offsetHeight,d=window.devicePixelRatio||1,i,j,k,r,cx,x;
    if(!w||!h)return; lastW=w;
    cv.width=w*d;cv.height=h*d;
    x=cv.getContext('2d');x.setTransform(d,0,0,d,0,0);x.globalCompositeOperation='source-over';
    var g=x.createLinearGradient(0,0,w,h);g.addColorStop(0,'#7d1022');g.addColorStop(.45,'#a52a40');g.addColorStop(1,'#6a0d1b');
    x.fillStyle=g;x.fillRect(0,0,w,h);
    x.strokeStyle='rgba(216,176,104,.3)';x.lineWidth=1;
    for(i=0;i<w+40;i+=44){for(j=0,r=0;j<h+40;j+=44,r++){cx=i+(r%2?22:0);
      for(k=0;k<6;k++){x.save();x.translate(cx,j);x.rotate(k*Math.PI/3);x.beginPath();x.ellipse(0,-7,3,6,0,0,6.3);x.stroke();x.restore();}}}
    for(i=0;i<1100;i++){x.fillStyle=Math.random()<.5?'rgba(255,230,170,.18)':'rgba(0,0,0,.14)';x.fillRect(Math.random()*w,Math.random()*h,1.4,1.4);}
    x.strokeStyle='rgba(232,196,120,.85)';x.lineWidth=1.5;x.strokeRect(8,8,w-16,h-16);
    x.textAlign='center';x.fillStyle='#ecc97f';x.shadowColor='rgba(0,0,0,.5)';x.shadowBlur=3;
    x.font='46px "Pinyon Script",cursive';x.fillText('Scratch here',w/2,h/2+4);
    x.font='600 11px Cinzel,serif';try{x.letterSpacing='2px'}catch(e){}
    x.fillText('TO REVEAL THE DATE & VENUE',w/2,h/2+34);
    try{x.letterSpacing='0px'}catch(e){}
    x.shadowBlur=0;
  }
  function pos(e){var r=cv.getBoundingClientRect();return [(e.clientX-r.left)/r.width*cv.offsetWidth,(e.clientY-r.top)/r.height*cv.offsetHeight];}
  function stroke(a,b,c,d){var x=cv.getContext('2d');x.globalCompositeOperation='destination-out';x.lineCap='round';x.lineJoin='round';x.lineWidth=40;x.beginPath();x.moveTo(a,b);x.lineTo(c,d);x.stroke();}
  function check(){
    var data,n=0,c=0,i;
    try{data=cv.getContext('2d').getImageData(0,0,cv.width,cv.height).data}catch(e){return}
    for(i=3;i<data.length;i+=388){n++;if(data[i]<40)c++;}
    if(n&&c/n>.45)finish();
  }
  function finish(){
    if(fin)return; fin=true;
    cv.classList.add('done');box.classList.add('done');skip.classList.add('gone');petals();
  }
  cv.addEventListener('pointerdown',function(e){
    if(fin)return; drawing=true;
    try{cv.setPointerCapture(e.pointerId)}catch(_){}
    var p=pos(e);lx=p[0];ly=p[1];stroke(lx,ly,lx,ly);e.preventDefault();
  });
  cv.addEventListener('pointermove',function(e){
    if(!drawing||fin)return;
    var p=pos(e);stroke(lx,ly,p[0],p[1]);lx=p[0];ly=p[1];
    if(Date.now()-lastChk>500){lastChk=Date.now();check();}
  });
  function end(){if(!drawing)return;drawing=false;check();}
  cv.addEventListener('pointerup',end);cv.addEventListener('pointercancel',end);
  skip.addEventListener('click',finish);
  document.getElementById('cue').addEventListener('click',function(){
    document.getElementById('page3').scrollIntoView({behavior:'smooth',block:'center'});
  });
  document.getElementById('replay').addEventListener('click',function(){
    setTimeout(function(){
      fin=false;cv.classList.remove('done');box.classList.remove('done');skip.classList.remove('gone');paint();cs.scrollTop=0;
    },700);
  });
  window.addEventListener('resize',function(){if(!fin&&cv.offsetWidth!==lastW)paint();});
  paint();
  if(document.fonts&&document.fonts.load){
    Promise.all([document.fonts.load('46px "Pinyon Script"'),document.fonts.load('600 11px Cinzel')]).then(function(){if(!fin&&!drawing)paint()},function(){});
  }
})();