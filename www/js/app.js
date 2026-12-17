let chart=null, currentChartType='stacked', calculationData=null;

function formatCurrency(n){return n===0?'Rp 0':'Rp '+Math.round(n).toLocaleString('id-ID')}
function setVal(id,v){const el=document.getElementById(id);if(document.activeElement!==el)el.value=v}
function syncSlider(sliderId,value){document.getElementById(sliderId).value=value;updateCalculation()}

function switchTab(tab){
  document.querySelectorAll('.screen').forEach(s=>s.classList.remove('active'));
  document.getElementById('screen-'+tab).classList.add('active');
  document.querySelectorAll('.nav-item').forEach(n=>n.classList.toggle('active',n.dataset.tab===tab));
  document.getElementById('appContent').scrollTop=0;
  if(tab==='chart')updateChart();
}

function applyPreset(name){
  const p={santai:{rate:5,years:20,infl:3},optimis:{rate:8,years:15,infl:3},agresif:{rate:12,years:10,infl:3}}[name];
  document.getElementById('interestRate').value=p.rate;
  document.getElementById('years').value=p.years;
  document.getElementById('inflation').value=p.infl;
  document.querySelectorAll('.preset-chip').forEach(c=>c.classList.toggle('on',c.dataset.preset===name));
  updateCalculation();
}
document.querySelectorAll('.preset-chip').forEach(c=>c.onclick=()=>applyPreset(c.dataset.preset));

function resetAll(){
  document.getElementById('initialDeposit').value=0;
  document.getElementById('monthlyDeposit').value=1000000;
  document.getElementById('interestRate').value=7;
  document.getElementById('years').value=10;
  document.getElementById('inflation').value=3;
  document.getElementById('frequency').value=12;
  document.querySelectorAll('.preset-chip').forEach(c=>c.classList.remove('on'));
  updateCalculation();toast('✅ Parameter direset');
}

function updateCalculation(){
  const initial=+document.getElementById('initialDeposit').value||0;
  const monthly=+document.getElementById('monthlyDeposit').value||0;
  const rate=+document.getElementById('interestRate').value||0;
  const years=+document.getElementById('years').value||1;
  const inflation=+document.getElementById('inflation').value||0;
  const frequency=+document.getElementById('frequency').value||12;

  document.getElementById('initialDisplay').textContent=formatCurrency(initial);
  document.getElementById('monthlyDisplay').textContent=formatCurrency(monthly);
  document.getElementById('rateDisplay').textContent=rate+'%';
  document.getElementById('yearsDisplay').textContent=years+' Tahun';
  document.getElementById('inflationDisplay').textContent=inflation+'%';
  setVal('initialDepositInput',initial);setVal('monthlyDepositInput',monthly);
  setVal('interestRateInput',rate);setVal('yearsInput',years);setVal('inflationInput',inflation);

  const mr=rate/100/12, mi=inflation/100/12, tm=years*12;
  let balance=initial, totalDeposited=initial, totalInterest=0;
  const yearlyData=[],labels=['Awal'],deposits=[initial],interests=[0];
  for(let m=1;m<=tm;m++){
    balance+=monthly;totalDeposited+=monthly;
    const i=balance*mr;balance+=i;totalInterest+=i;
    if(m%12===0){const y=m/12;
      yearlyData.push({year:y,deposit:monthly*12,interest:i*12,balance});
      labels.push('Th '+y);deposits.push(totalDeposited);interests.push(totalInterest);
    }
  }
  const finalBalance=balance, realValue=balance/Math.pow(1+mi,tm), loss=balance-realValue;
  calculationData={initial,monthly,rate,years,inflation,frequency,totalDeposited,totalInterest,finalBalance,realValue,inflationLoss:loss,yearlyData,labels,deposits,interests};

  document.getElementById('totalDeposit').textContent=formatCurrency(totalDeposited);
  document.getElementById('totalInterest').textContent=formatCurrency(totalInterest);
  document.getElementById('finalBalance').textContent=formatCurrency(finalBalance);
  document.getElementById('realValue').textContent=formatCurrency(realValue);
  document.getElementById('inflationImpact').textContent=`Tergerus inflasi: ${formatCurrency(loss)} (${(loss/finalBalance*100).toFixed(1)}%)`;

  updateTable();updateInsights();
  if(document.getElementById('screen-chart').classList.contains('active'))updateChart();
}

function updateTable(){
  if(!calculationData)return;
  document.getElementById('tableBody').innerHTML=calculationData.yearlyData.map(r=>`
    <tr><td class="font-bold">Th ${r.year}</td>
    <td class="text-right">${formatCurrency(r.deposit)}</td>
    <td class="text-right text-green">${formatCurrency(r.interest)}</td>
    <td class="text-right font-bold">${formatCurrency(r.balance)}</td></tr>`).join('');
}

function updateChart(){
  if(!calculationData)return;
  const ctx=document.getElementById('growthChart').getContext('2d');
  if(chart)chart.destroy();
  chart=new Chart(ctx,{
    type:currentChartType==='stacked'?'bar':'line',
    data:{labels:calculationData.labels,datasets:[
      {label:'Setoran',data:calculationData.deposits,backgroundColor:'rgba(139,92,246,.6)',borderColor:'#8b5cf6',borderWidth:2,borderRadius:6,tension:.4},
      {label:'Bunga',data:calculationData.interests,backgroundColor:'rgba(236,72,153,.6)',borderColor:'#ec4899',borderWidth:2,borderRadius:6,tension:.4}]},
    options:{responsive:true,maintainAspectRatio:false,
      plugins:{legend:{labels:{usePointStyle:true,font:{size:10},color:'rgba(255,255,255,.7)'}},
        tooltip:{backgroundColor:'rgba(15,15,30,.95)',borderColor:'rgba(139,92,246,.3)',borderWidth:1,padding:12,cornerRadius:12,
          callbacks:{label:c=>c.dataset.label+': '+formatCurrency(c.parsed.y)}}},
      scales:{x:{stacked:currentChartType==='stacked',ticks:{font:{size:9},color:'rgba(255,255,255,.5)'},grid:{color:'rgba(255,255,255,.05)'}},
        y:{stacked:currentChartType==='stacked',ticks:{font:{size:9},color:'rgba(255,255,255,.5)',callback:v=>v>=1e9?(v/1e9).toFixed(1)+'M':v>=1e6?(v/1e6).toFixed(0)+'jt':v},grid:{color:'rgba(255,255,255,.05)'}}}}
  });
}
function toggleChartType(t){
  currentChartType=t;
  document.getElementById('btnStacked').className='toggle-btn'+(t==='stacked'?' active':'');
  document.getElementById('btnLine').className='toggle-btn'+(t==='line'?' active':'');
  updateChart();
}

function updateInsights(){
  if(!calculationData)return;
  const{finalBalance,totalInterest,inflationLoss,rate,inflation}=calculationData;
  const ratio=(totalInterest/finalBalance*100).toFixed(1), dbl=(72/rate).toFixed(1), real=rate-inflation;
  document.getElementById('insights').innerHTML=[
    {i:'🎯',t:'Komposisi',x:`${ratio}% saldo adalah bunga kompon`,c:'linear-gradient(135deg,rgba(59,130,246,.4),rgba(6,182,212,.3))'},
    {i:'⏱️',t:'Aturan 72',x:`Uang doubling tiap ${dbl} tahun`,c:'linear-gradient(135deg,rgba(139,92,246,.4),rgba(236,72,153,.3))'},
    {i:'🌡️',t:'Inflasi',x:`Tergerus ${formatCurrency(inflationLoss)}`,c:'linear-gradient(135deg,rgba(249,115,22,.4),rgba(239,68,68,.3))'},
    {i:'📊',t:'Return Riil',x:`${real.toFixed(1)}% setelah inflasi`,c:real>0?'linear-gradient(135deg,rgba(16,185,129,.4),rgba(5,150,105,.3))':'linear-gradient(135deg,rgba(239,68,68,.4),rgba(220,38,38,.3))'}
  ].map(o=>`<div class="insight-card" style="background:${o.c}"><div class="insight-icon">${o.i}</div><div class="insight-title">${o.t}</div><div class="insight-text">${o.x}</div></div>`).join('');
}

function calculateGoal(){
  const goal=+document.getElementById('goalAmount').value;
  if(!goal||goal<=0){toast('⚠️ Masukkan target yang valid!');return}
  const rate=+document.getElementById('interestRate').value/100;
  const years=+document.getElementById('years').value;
  const initial=+document.getElementById('initialDeposit').value||0;
  const months=years*12, mr=rate/12;
  const rem=goal-initial*Math.pow(1+mr,months);
  const need=rem*mr/(Math.pow(1+mr,months)-1);
  document.getElementById('goalResult').style.display='block';
  document.getElementById('goalMonthly').textContent=formatCurrency(need);
  document.getElementById('goalNote').textContent=`per bulan selama ${years} tahun untuk capai ${formatCurrency(goal)}`;
  toast('🎯 Target dihitung!');
}

function exportPDF(){
  if(!calculationData)return;
  const{jsPDF}=window.jspdf,pdf=new jsPDF('p','mm','a4');
  const{finalBalance,totalDeposited,totalInterest,realValue,years,rate,monthly,initial}=calculationData;
  pdf.setFillColor(139,92,246);pdf.rect(0,0,210,40,'F');
  pdf.setTextColor(255,255,255);pdf.setFontSize(24);pdf.text('INvest',105,22,{align:'center'});
  pdf.setFontSize(10);pdf.text('Laporan Simulasi Investasi',105,32,{align:'center'});
  pdf.setTextColor(0,0,0);pdf.setFontSize(10);let y=50;
  pdf.text(`Setoran Awal: ${formatCurrency(initial)}`,20,y);y+=7;
  pdf.text(`Setoran Bulanan: ${formatCurrency(monthly)}`,20,y);y+=7;
  pdf.text(`Bunga: ${rate}% | Jangka: ${years} Tahun`,20,y);y+=15;
  pdf.setFillColor(243,244,246);pdf.roundedRect(15,y-5,180,30,3,3,'F');
  pdf.setFontSize(12);pdf.text('HASIL SIMULASI',105,y+5,{align:'center'});
  pdf.setFontSize(10);
  pdf.text(`Total Setoran: ${formatCurrency(totalDeposited)}`,25,y+15);
  pdf.text(`Total Bunga: ${formatCurrency(totalInterest)}`,115,y+15);
  pdf.text(`Saldo Akhir: ${formatCurrency(finalBalance)}`,25,y+23);
  pdf.text(`Nilai Riil: ${formatCurrency(realValue)}`,115,y+23);y+=40;
  pdf.setFontSize(12);pdf.text('TABEL PROYEKSI',20,y);y+=8;
  pdf.setFillColor(139,92,246);pdf.setTextColor(255,255,255);pdf.rect(15,y-4,180,7,'F');
  pdf.setFontSize(9);pdf.text('Tahun',20,y);pdf.text('Setoran',60,y,{align:'right'});pdf.text('Bunga',100,y,{align:'right'});pdf.text('Saldo',140,y,{align:'right'});y+=7;
  pdf.setTextColor(0,0,0);
  calculationData.yearlyData.forEach((r,idx)=>{
    if(y>280){pdf.addPage();y=20}
    if(idx%2===0){pdf.setFillColor(245,245,245);pdf.rect(15,y-4,180,6,'F')}
    pdf.setFontSize(8);pdf.text(`Th ${r.year}`,20,y);pdf.text(formatCurrency(r.deposit),60,y,{align:'right'});
    pdf.text(formatCurrency(r.interest),100,y,{align:'right'});pdf.text(formatCurrency(r.balance),140,y,{align:'right'});y+=6;
  });
  savePDF(pdf,`INvest-${Date.now()}.pdf`);
}

function openInfo(){document.getElementById('infoModal').classList.add('show')}
function closeInfo(){document.getElementById('infoModal').classList.remove('show')}
function toast(msg){
  const t=document.getElementById('toast');t.textContent=msg;t.classList.add('show');
  clearTimeout(t._h);t._h=setTimeout(()=>t.classList.remove('show'),2200);
}

updateCalculation();

function savePDF(pdf,name){
  const isApp=!!(window.cordova&&window.plugins&&window.plugins.socialsharing&&window.resolveLocalFileSystemURL);
  if(!isApp){pdf.save(name);toast('📄 PDF berhasil diunduh!');return}
  const blob=pdf.output('blob');
  window.resolveLocalFileSystemURL(cordova.file.cacheDirectory,dir=>{
    dir.getFile(name,{create:true},fe=>{
      fe.createWriter(w=>{
        w.onwriteend=()=>window.plugins.socialsharing.shareWithOptions({files:[fe.nativeURL],subject:name},()=>toast('📄 PDF siap dibagikan'),()=>toast('⚠️ Gagal membuka menu Share'));
        w.onerror=()=>toast('⚠️ Gagal menyimpan PDF');
        w.write(blob);
      });
    },()=>toast('⚠️ Gagal membuat file'));
  },()=>toast('⚠️ Folder tidak bisa diakses'));
}
