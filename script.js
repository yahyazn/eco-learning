const pages = [...document.querySelectorAll('.page')];
const nav = document.getElementById('mainNav');
const navButtons = [...document.querySelectorAll('.nav-link')];
let points = Number(localStorage.getItem('ecoPoints') || 0);
const XP_PER_LEVEL = 30;
const badges = [
  {id:'explorer', icon:'🌿', name:'Penjelajah', desc:'Membuka materi ekosistem'},
  {id:'scientist', icon:'🔬', name:'Ilmuwan', desc:'Menjalankan simulasi'},
  {id:'hero', icon:'🛡️', name:'Pahlawan Misi', desc:'Menyelesaikan 5 misi'},
  {id:'star', icon:'🏆', name:'Bintang Kuis', desc:'Skor 5/5 di kuis'}
];
let unlockedBadges = [];
try { unlockedBadges = JSON.parse(localStorage.getItem('ecoBadges') || '[]'); } catch (e) { unlockedBadges = []; }
if (!Array.isArray(unlockedBadges)) unlockedBadges = [];

function levelInfo(p) {
  const level = Math.floor(p / XP_PER_LEVEL) + 1;
  const into = p % XP_PER_LEVEL;
  return {level, into, pct: (into / XP_PER_LEVEL) * 100};
}
function refreshHud() {
  const info = levelInfo(points);
  const levelEl = document.getElementById('hudLevel');
  if (levelEl) levelEl.textContent = 'Level ' + info.level;
  const xpEl = document.getElementById('hudXp');
  if (xpEl) xpEl.textContent = points;
  const fillEl = document.getElementById('hudFill');
  if (fillEl) fillEl.style.width = info.pct + '%';
  const homeScore = document.getElementById('homeScore');
  if (homeScore) homeScore.textContent = points;
}
function renderBadges() {
  const shelf = document.getElementById('badgeShelf');
  if (!shelf) return;
  shelf.innerHTML = badges.map(b => {
    const on = unlockedBadges.includes(b.id);
    return `<div class="badge ${on ? 'badge--on' : 'badge--off'}">
      <span class="badge-icon">${on ? b.icon : '🔒'}</span>
      <b>${b.name}</b>
      <small>${on ? b.desc : 'Belum terbuka'}</small>
    </div>`;
  }).join('');
  const pill = document.getElementById('badgeCountPill');
  if (pill) {
    const owned = badges.filter(b => unlockedBadges.includes(b.id)).length;
    pill.textContent = owned + ' / ' + badges.length;
  }
}
function unlockBadge(id) {
  if (unlockedBadges.includes(id)) return;
  unlockedBadges.push(id);
  localStorage.setItem('ecoBadges', JSON.stringify(unlockedBadges));
  renderBadges();
}
function celebrate(count) {
  const layer = document.getElementById('confettiLayer');
  if (!layer) return;
  if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const colors = ['#2fb35a', '#ffcf3f', '#ff7a6b', '#4aa7c9', '#9b7bff', '#ff9ec4'];
  for (let i = 0; i < (count || 80); i++) {
    const piece = document.createElement('span');
    piece.className = 'confetti';
    piece.style.left = Math.random() * 100 + 'vw';
    piece.style.background = colors[Math.floor(Math.random() * colors.length)];
    piece.style.animationDelay = (Math.random() * 0.4) + 's';
    piece.style.animationDuration = (1.6 + Math.random() * 1.4) + 's';
    if (Math.random() > 0.5) piece.style.borderRadius = '50%';
    layer.appendChild(piece);
    setTimeout(() => piece.remove(), 3600);
  }
}
function updatePoints(amount) {
  points += amount;
  localStorage.setItem('ecoPoints', String(points));
  refreshHud();
}
refreshHud();
renderBadges();

function showPage(name) {
  pages.forEach(page => page.classList.toggle('active', page.id === name));
  navButtons.forEach(button => button.classList.toggle('active', button.dataset.page === name));
  nav.classList.remove('open');
  window.scrollTo({top: 0, behavior: 'smooth'});
  if (name === 'learn') unlockBadge('explorer');
}
document.querySelectorAll('[data-page], [data-go]').forEach(button => {
  button.addEventListener('click', () => showPage(button.dataset.page || button.dataset.go));
});
document.getElementById('menuToggle').addEventListener('click', () => nav.classList.toggle('open'));

const componentDetails = {
  biotic: ['🌱 Komponen biotik', 'Biotik adalah semua makhluk hidup dalam ekosistem, misalnya manusia, hewan, tumbuhan, dan jamur. Mereka dapat tumbuh, bernapas, dan membutuhkan makanan.'],
  abiotic: ['☀️ Komponen abiotik', 'Abiotik adalah benda tak hidup yang mendukung kehidupan, misalnya air, tanah, udara, batu, dan cahaya matahari.']
};
document.querySelectorAll('[data-info]').forEach(card => card.addEventListener('click', () => {
  const detail = componentDetails[card.dataset.info];
  document.getElementById('componentInfo').innerHTML = `<b>${detail[0]}</b><p>${detail[1]}</p>`;
  updatePoints(1);
}));

const plantRange = document.getElementById('plantRange');
const waterRange = document.getElementById('waterRange');
function updateRangeLabels() {
  document.getElementById('plantValue').textContent = ['','Sedikit','Cukup','Banyak'][plantRange.value];
  document.getElementById('waterValue').textContent = ['','Kurang','Cukup','Melimpah'][waterRange.value];
}
const ecoScene = document.getElementById('ecoScene');
function renderScene(plants, water) {
  if (!ecoScene) return;
  ecoScene.dataset.plants = String(plants);
  ecoScene.dataset.water = String(water);
  ecoScene.dataset.weak = (plants === 1 || water === 1) ? 'true' : 'false';
  ecoScene.dataset.mood = water === 1 ? 'dry' : (plants === 3 && water === 3 ? 'lush' : 'ok');
}
function handleSimInput() {
  updateRangeLabels();
  renderScene(Number(plantRange.value), Number(waterRange.value));
}
plantRange.addEventListener('input', handleSimInput);
waterRange.addEventListener('input', handleSimInput);
updateRangeLabels();
renderScene(Number(plantRange.value), Number(waterRange.value));

document.getElementById('observeBtn').addEventListener('click', () => {
  const plants = Number(plantRange.value), water = Number(waterRange.value);
  renderScene(plants, water);
  let message = '';
  if (plants === 1 && water <= 2) message = 'Tumbuhan sedikit dan air terbatas. Hewan pemakan tumbuhan dapat kesulitan mendapatkan makanan dan air.';
  else if (plants === 1) message = 'Air melimpah, tetapi tumbuhan sedikit. Hewan tetap membutuhkan tumbuhan sebagai sumber makanan dan tempat berlindung.';
  else if (water === 1) message = 'Tumbuhan cukup banyak, tetapi air kurang. Tumbuhan membutuhkan air untuk tumbuh.';
  else if (plants === 3 && water === 3) message = 'Tumbuhan banyak dan air melimpah. Banyak makhluk hidup dapat memperoleh kebutuhan, selama kondisi lain juga mendukung.';
  else message = 'Kondisi cukup mendukung. Tumbuhan dan air membantu makhluk hidup bertahan di ekosistem.';
  document.getElementById('simulationResult').textContent = message;
  document.getElementById('sceneCaption').textContent = message;
  updatePoints(2);
  unlockBadge('scientist');
});

const missions = [
  {q:'Kamu melihat sampah plastik di taman. Apa yang sebaiknya kamu lakukan?',a:['Membiarkannya berserakan','Membuangnya ke tempat sampah','Membuangnya ke sungai'],c:1,why:'Benar! Sampah harus dibuang pada tempatnya agar tidak mencemari lingkungan.'},
  {q:'Apa tindakan yang membantu menjaga daerah resapan air?',a:['Menutup tanah dengan semen semua','Menebang pohon','Menanam dan merawat tumbuhan'],c:2,why:'Tepat! Akar tumbuhan membantu air meresap ke dalam tanah.'},
  {q:'Bagaimana cara mengurangi sampah plastik?',a:['Menggunakan botol minum isi ulang','Memakai plastik sekali pakai terus-menerus','Membuang plastik ke selokan'],c:0,why:'Hebat! Barang pakai ulang dapat membantu mengurangi sampah plastik.'},
  {q:'Bagaimana cara menghemat air saat menyiram tanaman?',a:['Menampung air hujan untuk menyiram','Membiarkan keran terbuka','Menyiram berlebihan setiap saat'],c:0,why:'Benar! Menampung air hujan menghemat air bersih.'},
  {q:'Kegiatan apa yang membuat lingkungan sekolah lebih hijau?',a:['Menebang pohon di halaman','Menanam dan merawat tanaman','Membuang sampah di halaman'],c:1,why:'Tepat! Menanam dan merawat tanaman membuat lingkungan lebih hijau dan sehat.'}
];
let missionIndex = 0;
let missionCorrect = 0;
const missionCard = document.getElementById('missionCard');
const missionDone = document.getElementById('missionDone');
function renderMission() {
  const m = missions[missionIndex];
  document.getElementById('missionCount').textContent = `MISI ${missionIndex+1} DARI ${missions.length}`;
  document.getElementById('missionQuestion').textContent = m.q;
  document.getElementById('missionAnswers').innerHTML = m.a.map((a,i)=>`<button class="answer-option" data-index="${i}">${a}</button>`).join('');
  document.getElementById('missionFeedback').textContent = 'Pilih jawaban yang menurutmu paling tepat.';
  document.getElementById('nextMission').classList.add('hidden');
  document.querySelectorAll('#missionAnswers button').forEach(btn=>btn.addEventListener('click',()=>{
    document.querySelectorAll('#missionAnswers button').forEach(b=>b.disabled=true);
    const correct=Number(btn.dataset.index)===m.c;
    btn.classList.add(correct?'correct':'wrong');
    if(correct){missionCorrect++;updatePoints(5);document.getElementById('missionFeedback').textContent=m.why;}
    else {document.querySelector(`#missionAnswers [data-index="${m.c}"]`).classList.add('correct');document.getElementById('missionFeedback').textContent='Belum tepat. Jawaban yang benar ditandai hijau. Yuk, pelajari alasannya!';}
    const next=document.getElementById('nextMission');
    next.textContent=missionIndex===missions.length-1?'Lihat hasil →':'Misi berikutnya →';
    next.classList.remove('hidden');
  }));
}
function finishMissions() {
  document.getElementById('missionSummary').textContent = `Kamu menjawab ${missionCorrect} dari ${missions.length} misi dengan benar. Terus jaga lingkungan, ya!`;
  missionCard.classList.add('hidden');
  missionDone.classList.remove('hidden');
  unlockBadge('hero');
  celebrate(90);
}
document.getElementById('nextMission').addEventListener('click',()=>{
  if(missionIndex<missions.length-1){missionIndex++;renderMission();}
  else{finishMissions();}
});
document.getElementById('restartMission').addEventListener('click',()=>{
  missionIndex=0;missionCorrect=0;
  missionDone.classList.add('hidden');
  missionCard.classList.remove('hidden');
  renderMission();
});
renderMission();

const questions = [
  {q:'Apa yang dimaksud dengan komponen biotik?',a:['Benda tak hidup','Makhluk hidup','Cahaya matahari'],c:1},
  {q:'Manakah contoh komponen abiotik?',a:['Kupu-kupu','Rumput','Air'],c:2},
  {q:'Mengapa tumbuhan penting dalam ekosistem?',a:['Menjadi sumber makanan dan tempat hidup','Membuat semua hewan hilang','Mengurangi kebutuhan air'],c:0},
  {q:'Apa kebiasaan yang membantu mencegah saluran air tersumbat?',a:['Membuang sampah ke selokan','Membuang sampah pada tempatnya','Menutup selokan dengan sampah'],c:1},
  {q:'Apa yang dapat membantu menjaga tanah di lereng?',a:['Menebang semua pohon','Membuang sampah','Menjaga dan merawat tumbuhan'],c:2}
];
let questionIndex=0, quizScore=0, answered=false;
function renderQuestion(){
  const q=questions[questionIndex];answered=false;
  document.getElementById('questionNumber').textContent=`PERTANYAAN ${questionIndex+1} / ${questions.length}`;
  document.getElementById('quizPoints').textContent=quizScore;
  document.getElementById('quizProgress').style.width=`${(questionIndex+1)/questions.length*100}%`;
  document.getElementById('quizQuestion').textContent=q.q;
  document.getElementById('quizFeedback').textContent='Pilih satu jawaban.';
  document.getElementById('nextQuestion').classList.add('hidden');
  document.getElementById('quizAnswers').innerHTML=q.a.map((a,i)=>`<button class="answer-option" data-index="${i}">${a}</button>`).join('');
  document.querySelectorAll('#quizAnswers button').forEach(btn=>btn.addEventListener('click',()=>{
    if(answered)return;answered=true;
    const correct=Number(btn.dataset.index)===q.c;
    if(correct){quizScore++;document.getElementById('quizPoints').textContent=quizScore;document.getElementById('quizFeedback').textContent='Benar! Kerja bagus! 🌟';updatePoints(2);}
    else {document.getElementById('quizFeedback').textContent=`Belum tepat. Jawaban yang benar: ${q.a[q.c]}.`;}
    document.querySelectorAll('#quizAnswers button').forEach(b=>{b.disabled=true;if(Number(b.dataset.index)===q.c)b.classList.add('correct');});
    if(!correct)btn.classList.add('wrong');
    const next=document.getElementById('nextQuestion');next.textContent=questionIndex===questions.length-1?'Lihat hasil →':'Lanjut →';next.classList.remove('hidden');
  }));
}
document.getElementById('nextQuestion').addEventListener('click',()=>{
  if(questionIndex<questions.length-1){questionIndex++;renderQuestion();}
  else{
    document.getElementById('quizPanel').classList.add('hidden');
    document.getElementById('quizResult').classList.remove('hidden');
    document.getElementById('finalScore').textContent=`${quizScore} / ${questions.length}`;
    document.getElementById('finalMessage').textContent=quizScore===5?'Luar biasa! Kamu Penjaga Bumi yang hebat!':quizScore>=3?'Bagus! Terus belajar agar semakin memahami ekosistem.':'Tetap semangat! Coba pelajari materi dan ulangi kuis, ya.';
    if (quizScore === 5) unlockBadge('star');
    celebrate(quizScore === 5 ? 120 : 80);
  }
});
function resetQuiz(){questionIndex=0;quizScore=0;document.getElementById('quizPanel').classList.remove('hidden');document.getElementById('quizResult').classList.add('hidden');renderQuestion();}
document.getElementById('restartQuiz').addEventListener('click',resetQuiz);
renderQuestion();
