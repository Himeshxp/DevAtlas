// Deterministic pixel panorama. Paint at low resolution for stepped silhouettes.
export function paint(canvas){
 const w=canvas.width=960,h=canvas.height=210,c=canvas.getContext('2d')
 let seed=93
 const rnd=()=> (seed=seed*16807%2147483647)/2147483647
 const rect=(x,y,a,b,color)=>{c.fillStyle=color;c.fillRect(Math.floor(x),Math.floor(y),Math.ceil(a),Math.ceil(b))}
 function gradient(y,end,colors){
  const g=c.createLinearGradient(0,y,0,end)
  colors.forEach((color,i)=>g.addColorStop(i/(colors.length-1),color))
  rect(0,y,w,end-y,g)
 }
 gradient(0,151,['#191837','#393477','#8655af','#ec7f9a','#ffbd84'])
 const sun=699
 const halo=c.createRadialGradient(sun,107,10,sun,107,179)
 halo.addColorStop(0,'#ffb35ebb');halo.addColorStop(1,'#ff807000')
 rect(0,0,w,h,halo)
 for(let i=0;i<330;i++){
  const x=rnd()*w,y=rnd()*98
  rect(x,y,1,1,'#ffedf8'+(40+Math.floor(rnd()*190)).toString(16))
  if(i%24===0){rect(x-1,y,3,1,'#fff9');rect(x,y-2,1,5,'#fff9')}
 }
 for(let i=0;i<36;i++){
  const x=rnd()*w,y=50+rnd()*75
  for(let j=0;j<6;j++)rect(x+rnd()*45,y+rnd()*6,5+rnd()*35,1,'#ffb5b122')
 }
 for(let y=-29;y<=29;y++){
  let a=Math.round(Math.sqrt(858-y*y))
  if(y<9||y%6)rect(sun-a,105+y,2*a,1,y<0?'#fff5c6':'#ffdf9a')
 }
 function pine(x,y,size,color){
  rect(x,y-size,1,size,color)
  for(let j=1;j<size*.88;j++){
   const a=Math.floor((j%Math.ceil(size*.19)*.19+j*.12)*(.65+rnd()*.5))
   rect(x-a,y-size+j,a*2+1,1,color)
  }
 }
 function ridge(points,bottom,color,trees=0){
  let n=1,noise=0
  for(let x=0;x<w;x++){
   if(x>points[n][0])n++
   const [l,a]=points[n-1],[r,b]=points[n]
   noise=noise*.88+rnd()*2-1
   const y=Math.floor(a+(x-l)/(r-l)*(b-a)+noise)
   if(y>=bottom)continue
   rect(x,y,1,bottom-y,color)
   if(trees&&rnd()<.42)pine(x,y+2,trees*(.25+rnd()),color)
  }
 }
 ridge([[0,63],[480,86],[557,63],[600,104],[644,86],[701,128],[775,78],[798,95],[850,57],[960,100]],155,'#89529a')
 ridge([[0,70],[510,116],[562,87],[603,121],[629,112],[688,141],[737,113],[763,120],[837,84],[960,70]],155,'#573e85')
 ridge([[0,80],[488,78],[568,125],[600,127],[671,149],[720,152],[791,124],[960,94]],156,'#362967',6)
 gradient(153,210,['#a164a0','#523c82','#211d49'])
 for(let i=0;i<950;i++){
  let y=rnd()*58,x=rnd()*w
  rect(x,153+y,rnd()*13,1,Math.abs(x-sun)<rnd()*(26+y*.8)?'#ffb786aa':rnd()<.5?'#ff9cad44':'#130f4944')
 }
 ridge([[0,40],[450,98],[520,115],[584,149],[630,161],[673,172],[750,172],[834,126],[960,82]],169,'#211c46',10)
 // Fire lookout
 const x=808,y=83,ink='#141334'
 for(let j=0;j<56;j++){
  let a=8+Math.floor(j/12)
  for(const sign of [-1,1]){
   rect(x+sign*a,y+j,3,1,ink)
   rect(x+sign*((j%21)/21*2-1)*a,y+j,2,1,ink)
  }
 }
 rect(x-19,y-2,40,4,ink);rect(x-13,y-17,28,16,ink)
 for(let j=0;j<5;j++)rect(x-10+j*5,y-14,4,8,j<3?'#ffd38b':'#eb837e')
 for(let j=0;j<10;j++)rect(x-2*j,y-26+j,4*j+2,1,ink)
 rect(x,y-37,1,15,ink);rect(x+1,y-37,6,3,'#ffa579')
 rect(x-19,y-7,40,1,ink)
 for(let j=0;j<9;j++)rect(x-19+5*j,y-7,1,6,ink)
 ridge([[0,100],[465,126],[546,157],[595,174],[656,221],[730,212],[793,142],[831,130],[896,119],[960,76]],211,'#111128',18)
 for(const [a,b,s] of [[514,177,84],[541,182,57],[581,186,36],[859,161,77],[884,150,95],[922,158,136],[944,151,111],[770,190,39],[835,169,55]])pine(a,b,s,'#0d0e22')
 for(let j=0;j<5;j++){
  let a=606+rnd()*60,b=49+rnd()*26
  rect(a,b,2,1,ink);rect(a+2,b+1,2,1,ink);rect(a+4,b,2,1,ink)
 }
}
