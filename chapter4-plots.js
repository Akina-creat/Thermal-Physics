(() => {
  const colors = ['#087663','#245fa1','#ac5114'];
  const fixed = x => x.toFixed(2);
  const percent = x => (100*x).toFixed(1)+'%';
  const ratio = x => x < .001 && x > 0 ? x.toExponential(2) : x.toFixed(4);
  const charts = {
    'distributions': {
      label:'x = (ε − μ) / (kBT)', y:'平均占据数', min:.5, max:6, start:1, top:1.6,
      names:['玻色','费米','经典'], ticks:[.5,1,2,3,4,5,6],
      values:x => [1/Math.expm1(x),1/(Math.exp(x)+1),Math.exp(-x)],
      note:x => '玻色占据数比经典值高 '+percent(1/Math.expm1(x))+'，费米占据数比经典值低 '+percent(1/(Math.exp(x)+1))+'。试着把 x 调到 5。'
    },
    'condensate-fraction': {
      label:'相对温度 T / Tc', y:'粒子数占比', min:0,max:1.5,start:.6,top:1,
      names:['基态','激发态'], ticks:[0,.3,.6,.9,1.2,1.5], mark:1, tag:'临界点',
      values:x => {const e=Math.min(1,x**1.5); return [1-e,e]}, format:percent,
      note:x => x>=1?'达到或超过临界温度，基态粒子数占比在热力学极限下为零。':'激发态可容纳的粒子比例为 (T / Tc)³ᐟ²。继续降温，更多粒子进入基态。'
    },
    'exchange-decay': {
      label:'相对间距 r / λ', y:'相对大小', min:0,max:1.5,start:1,top:1,
      names:['热核比','交换项大小'],ticks:[0,.3,.6,.9,1.2,1.5],
      values:x => {const a=Math.exp(-Math.PI*x*x); return [a,a*a]},
      note:x => '交换项大小是热核比的平方。此处只剩零间距时的 '+(100*Math.exp(-2*Math.PI*x*x)).toPrecision(3)+'%。'
    },
    'momentum-shell': {
      label:'u = p / √(2mkBT)', y:'无量纲量', min:0,max:3,start:1,top:1,
      names:['动量概率密度','单态相对权重'],ticks:[0,.5,1,1.5,2,2.5,3],mark:1,tag:'密度峰值',
      values:x => {const a=Math.exp(-x*x);return [4/Math.sqrt(Math.PI)*x*x*a,a]},
      note:x => '概率密度 = 4/√π × '+fixed(x*x)+' × 单态相对权重。这里的 '+fixed(x*x)+' 来自动量球壳的面积因子 u²。'
    }
  };
  const line=(x,y,a,b,stroke='#dce7e6',extra='')=>`<line x1="${x}" y1="${y}" x2="${a}" y2="${b}" stroke="${stroke}" ${extra}/>`;
  const label=(x,y,t,anchor='middle')=>`<text x="${x}" y="${y}" text-anchor="${anchor}">${t}</text>`;
  function mount(key,title,min,max,start,step,render) {
    const img=document.querySelector('img[src$="quantum-'+key+'.png"]');
    if(!img) return;
    const box=document.createElement('div');
    box.className='qplot';
    box.id='plot-'+key;
    box.innerHTML=`<svg viewBox="0 0 360 209" role="img"></svg>
      <div class="qread" aria-live="polite"></div>
      <label>${title} <output></output><input type="range" min="${min}" max="${max}" step="${step}" value="${start}"></label>
      <div class="qhint"></div>`;
    const input=box.querySelector('input'), svg=box.querySelector('svg');
    function update(){
      const x=input.valueAsNumber;
      const [drawing,items,hint]=render(x);
      svg.innerHTML=drawing;
      svg.setAttribute('aria-label',title+' = '+fixed(x)+'，'+items.join('，'));
      box.querySelector('output').value=fixed(x);
      box.querySelector('.qread').innerHTML=items.map((s,i)=>`<span style="color:${colors[i]}">${s}</span>`).join('');
      box.querySelector('.qhint').textContent=hint;
    }
    input.addEventListener('input',update);
    update();
    img.before(box);
    img.hidden=true;
  }
  for(const [key,c] of Object.entries(charts)){
    const X=x=>38+306*(x-c.min)/(c.max-c.min), Y=y=>180-146*y/c.top;
    let base=label(38,17,c.y,'start');
    for(let i=0;i<=4;i++){
      const v=c.top*i/4;
      base+=line(38,Y(v),344,Y(v))+label(31,Y(v)+4,+fixed(v),'end');
    }
    for(const v of c.ticks) base+=label(X(v),200,v);
    if(c.mark) base+=line(X(c.mark),25,X(c.mark),180,'#849995','stroke-dasharray="3 3"')+label(X(c.mark),17,c.tag);
    c.names.forEach((name,i)=>{
      let path='';
      for(let j=0;j<=306;j++){
        const x=c.min+(c.max-c.min)*j/306;
        path+=(j?'L':'M')+(38+j)+' '+fixed(Y(c.values(x)[i]));
      }
      base+=`<path d="${path}" stroke="${colors[i]}" fill="none" stroke-width="2.4" stroke-dasharray="${['none','7 3','2 2'][i]}"/>`;
    });
    mount(key,c.label,c.min,c.max,c.start,.01,x=>{
      const values=c.values(x);
      let drawing=base+line(X(x),30,X(x),180,'#455766');
      values.forEach((v,i)=>drawing+=`<circle cx="${X(x)}" cy="${Y(v)}" r="4" stroke="white" fill="${colors[i]}"/>`);
      return [drawing,c.names.map((n,i)=>['━ ','┅ ','┈ '][i]+n+' '+(c.format||ratio)(values[i])),c.note(x)];
    });
  }
  mount('energy-shell','窗口宽度 Δ（任意能量单位）',.5,7,3,.1,d=>{
    const levels=[.3,.9,1.2,1.7,2.2,2.7,3.4,3.6,4.5,5.1,5.4,6.3,6.7,7.2,8,8.4,8.9,9.5];
    const X=e=>20+32*e, end=Number((2+d).toFixed(1));
    let n=0;
    let plot=`<rect x="84" y="44" width="${32*d}" height="112" fill="#dcf3eb"/>`+
      line(84,39,84,156,colors[0])+line(X(end),39,X(end),156,colors[0])+label(81,30,'E','end')+label(X(end),30,'E + Δ','start');
    for(const e of levels){
      const inside=e>=2 && e<end;
      if(inside)n++;
      plot+=line(X(e),65,X(e),136,inside?colors[0]:'#bac7cd','stroke-width="4"');
    }
    plot+=line(20,156,340,156,'#536673');
    for(let i=0;i<=10;i++)plot+=label(X(i),174,i);
    return [plot+label(180,200,'能量'),['壳内 '+n+' 个态','每态概率 1/'+n+' ≈ '+percent(1/n)],'固定 E = 2，选取左闭右开区间 [2, '+end.toFixed(1)+')。只有边界越过短线时，态数才会改变。'];
  });
})();
