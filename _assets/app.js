const $ = selector => document.querySelector(selector);
const menu = $('#menu'), dialog = $('dialog');
function toggleMenu(open) {
  $('#nav').classList.toggle('open',open);
  menu.setAttribute('aria-expanded',open);
  menu.textContent = open ? '×' : '☰';
}
menu.onclick = () => toggleMenu(!$('#nav').classList.contains('open'));
$('#nav').onclick = () => toggleMenu(false);
document.onkeydown = e => { if(e.key==='Escape') toggleMenu(false); };
document.querySelectorAll('.demo').forEach(button => button.onclick = () => {
  toggleMenu(false);
  dialog.showModal();
});
$('#close').onclick = () => dialog.close();
$('form').onsubmit = e => {
  e.preventDefault();
  const body = [...e.target.querySelectorAll('input')].map(i=>i.parentElement.textContent+': '+i.value.trim()).join('\n');
  $('[role=status]').textContent = 'Send the draft to finish. If your email app didn’t open, contact hello@taboolaai.com directly.';
  location.href='mailto:hello@taboolaai.com?subject=Demo%20request&body='+encodeURIComponent(body);
};
const cash = n => '$'+Math.round(n).toLocaleString('en-US');
function svg(label,content,height=195) {
  return '<svg viewBox="0 0 500 '+height+'" role="img" aria-label="'+label+'">'+content+'</svg>';
}
function performanceChart(){
  const index = $('#period').selectedIndex;
  const [income,cost,gain,max,dates,values]=[
    [128460,28400,24.8,10,[1,6,12,18,24,30],[20,28,25,38,33,30,44,48,42,46,61,57,51,55,69,66,73,61,58,68,72,86,80,74,81,92]],
    [36480,8100,12.4,10,[24,25,26,27,28,29,30],[39,56,41,48,72,46,63]],
    [395200,94500,31.2,50,['Apr 2','Apr 20','May 8','May 26','Jun 13','Jun 30'],[31,23,42,40,52,45,56,53,62,69,59,61,78,67,82,89]]
  ][index];
  $('.stats').innerHTML=['Revenue','Ad spend','ROAS'].map((label,i)=>'<div>'+label+'<strong>'+[cash(income),cash(cost),(income/cost).toFixed(2)+'x'][i]+'</strong><span>↗ '+[gain, [8.2,5.1,10][index], [15.3,6.9,19.3][index]][i]+'%</span></div>').join('');
  let plot='<defs><linearGradient id="area" x2="0" y2="1"><stop stop-color="#1263ff" stop-opacity=".24"/><stop offset="1" stop-color="#1263ff" stop-opacity="0"/></linearGradient></defs>';
  for(let i=0;i<5;i++){
    const y=12+i*38;
    plot+='<path d="M44 '+y+'H492" stroke="#dee6ec" stroke-dasharray="4 4"/><text y="'+(y+4)+'">$'+(i===4?'0':max*(4-i)/4+'k')+'</text>';
  }
  dates.forEach((date,i)=>plot+='<text x="'+(59+i*410/(dates.length-1))+'" y="190" text-anchor="middle">'+(index===2?'':'Jun ')+date+'</text>');
  ['#075cff','#04b998'].forEach((color,j)=>{
    let d='',last;
    const dx=448/(values.length-1);
    values.forEach((v,i)=>{
      const x=44+i*dx,y=164-1.52*(j?v*.19+4*Math.sin(i*1.6)+2:v);
      d+=i?' C'+(x-dx*.55)+' '+last+' '+(x-dx*.45)+' '+y+' '+x+' '+y:'M44 '+y;
      last=y;
    });
    if(!j) plot+='<path d="'+d+'V164H44Z" fill="url(#area)"/>';
    plot+='<path d="'+d+'" stroke="'+color+'" stroke-width="3" fill="none"/><circle cx="492" cy="'+last+'" r="5" fill="'+color+'" stroke="white" stroke-width="2"/>';
  });
  $('#trend').innerHTML=svg('Revenue and ad spend for '+$('#period').value,plot);
  $('#tip').textContent='Revenue is up '+gain+'% this period.';
}
function switches(id,update){
  const buttons=$(id).querySelectorAll('button');
  buttons.forEach((b,i)=>b.onclick=()=>{
    buttons.forEach(item=>item.setAttribute('aria-pressed',item===b));
    update(i);
  });
  update(0);
}
function channel(index){
  const [cost,counts,ltv,weekly]=[
    [32,[190,220,260],[182,198,211],[18,26,21,31]],
    [45,[150,167,175],[214,227,234],[21,16,23,20]],
    [12,[85,104,121],[142,159,166],[7,10,9,13]]
  ][index];
  const sum=a=>a.reduce((total,x)=>total+x,0);
  const metrics=[(sum(weekly)*1000/cost/sum(counts)).toFixed(2)+'x',cash(cost),cash(sum(ltv.map((v,i)=>v*counts[i]))/sum(counts))];
  $('#metrics').innerHTML=['ROAS','CAC','90-day LTV'].map((label,i)=>'<div>'+label+'<strong>'+metrics[i]+'</strong></div>').join('');
  $('tbody').innerHTML=counts.map((n,i)=>'<tr><td>'+['January','February','March'][i]+'</td><td>'+n+'</td><td>'+cash(ltv[i])+'</td></tr>').join('');
  $('#bars').innerHTML=svg('Weekly revenue in thousands of dollars: '+weekly.join(', '),weekly.map((n,i)=>{
    const x=60+i*125,y=180-n*4.8;
    return '<rect x="'+(x-37)+'" y="'+y+'" width="74" height="'+n*4.8+'" rx="7" fill="'+['#0055ee','#006451','#123961'][index]+'"/><text x="'+x+'" y="'+(y-10)+'" text-anchor="middle">$'+n+'k</text><text x="'+x+'" y="205" text-anchor="middle">Week '+(i+1)+'</text>';
  }).join(''),215);
}
function estimate(){
  const spend=+$('#budget').value,ratio=+$('#roas').value;
  $('#money').textContent=cash(spend);
  $('#ratio').textContent=ratio.toFixed(1)+'x';
  $('#result').innerHTML='<div>Revenue<strong>'+cash(spend*ratio)+'</strong></div><div>Ad ROI<strong>'+Math.round((ratio-1)*100)+'%</strong></div>';
}
if($('#period')){
  $('#period').onchange=performanceChart;
  performanceChart();
  switches('#channels',channel);
  switches('#billing',annual=>document.querySelectorAll('[data-price]').forEach(node=>{
    const price=node.dataset.price*(annual?.8:1);
    node.textContent=cash(price);
    node.nextElementSibling.textContent=annual?cash(price*12)+' billed annually':'Billed monthly';
  }));
  $('#budget').oninput=$('#roas').oninput=estimate;
  estimate();
}
