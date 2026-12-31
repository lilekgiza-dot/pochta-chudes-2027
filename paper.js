'use strict';

// The page and PNG use the same photographic ornaments. Data URLs keep Canvas untainted under file://.
const LetterPaper = (() => {
 const load=src=>{const image=new Image();image.src=src||'';return {image,ready:image.decode()}};
 const corner=load(window.LETTER_ART?.corner),scene=load(window.LETTER_ART?.scene);
 const ready=Promise.all([corner.ready,scene.ready]);ready.catch(()=>{});
 function assertReady(){if(!corner.image.complete||!corner.image.naturalWidth||!scene.image.complete||!scene.image.naturalWidth)throw new Error('Letter artwork is not ready')}
 function decoration(){return `<div class="letter-decoration" aria-hidden="true">${['top-left','top-right','bottom-left','bottom-right'].map(c=>`<span class="paper-corner ${c}"><img src="assets/letter-corner.png" alt="" draggable="false"></span>`).join('')}</div>`}
 function paintCorner(ctx,x,y,size,flipX=false,flipY=false){
  ctx.save();ctx.translate(x+(flipX?size:0),y+(flipY?size:0));ctx.scale(flipX?-1:1,flipY?-1:1);ctx.drawImage(corner.image,0,0,size,size);ctx.restore();
 }
 function paintBackdrop(ctx,width,height){
  assertReady();ctx.save();const photo=scene.image,scale=Math.max(width/photo.naturalWidth,height/photo.naturalHeight);const w=photo.naturalWidth*scale,h=photo.naturalHeight*scale;
  ctx.filter='blur(4px)';ctx.drawImage(photo,(width-w)*.55-8,(height-h)/2-8,w+16,h+16);ctx.filter='none';
  const shade=ctx.createLinearGradient(0,0,0,height);shade.addColorStop(0,'#051a2740');shade.addColorStop(.5,'#051a2710');shade.addColorStop(1,'#04172266');ctx.fillStyle=shade;ctx.fillRect(0,0,width,height);
  let seed=2027;for(let i=0;i<150;i++){seed=(seed*16807)%2147483647;const x=seed%width;seed=(seed*16807)%2147483647;const y=seed%height;ctx.fillStyle=`rgba(245,253,255,${.25+(i%5)*.1})`;ctx.beginPath();ctx.arc(x,y,.7+i%3,0,Math.PI*2);ctx.fill()}ctx.restore();
 }
 function paint(ctx,x,y,width,height){
  assertReady();ctx.save();ctx.fillStyle='#fffaf0';ctx.shadowColor='#efc97d70';ctx.shadowBlur=42;ctx.fillRect(x,y,width,height);ctx.shadowColor='#03141c88';ctx.shadowBlur=36;ctx.shadowOffsetY=20;ctx.fillRect(x,y,width,height);ctx.restore();ctx.save();const grad=ctx.createLinearGradient(x,y,x+width,y+height);grad.addColorStop(0,'#fffdf7');grad.addColorStop(.45,'#fff9ee');grad.addColorStop(1,'#fffdf5');ctx.fillStyle=grad;ctx.fillRect(x,y,width,height);
  let seed=27122027;const random=()=>{seed=(seed*16807)%2147483647;return seed/2147483647};ctx.fillStyle='#a08b67';ctx.globalAlpha=.025;
  for(let i=0;i<Math.ceil(width*height/140);i++)ctx.fillRect(x+random()*width,y+random()*height,.5+random(),.5+random());
  ctx.globalAlpha=1;ctx.strokeStyle='#b5a57955';ctx.lineWidth=1;ctx.strokeRect(x+17,y+17,width-34,height-34);
  const size=Math.min(210,width*.2),inset=3;
  paintCorner(ctx,x+inset,y+inset,size);paintCorner(ctx,x+width-size-inset,y+inset,size,true);paintCorner(ctx,x+inset,y+height-size-inset,size,false,true);paintCorner(ctx,x+width-size-inset,y+height-size-inset,size,true,true);ctx.restore();
 }
 return {decoration,paint,paintBackdrop,ready};
})();
