// --- Données locales ---
let students = [];
let teachers = [
  { name: 'Mme Alice Kabila', classe: '6ème A', phone: '+243811111111' },
  { name: 'M. Bernard Tshombe', classe: '5ème B', phone: '+243812222222' },
  { name: 'Mme Claire Mbayo', classe: '4ème C', phone: '+243813333333' }
];

let fees = [
  { id: 'humanites1-2', title: '7ème & 2ème Humanités', amount: 370 },
  { id: 'humanites3', title: '3ème Humanités', amount: 420 },
  { id: 'humanites4-6', title: '4ème Humanités', amount: 480 },
  { id: 'uniforme', title: 'Uniforme', amount: 30 },
  { id: 'kit', title: 'Kit scolaire', amount: 15 },
  { id: 'cantine', title: 'Cantine', amount: 20 },
  { id: 'transport', title: 'Transport', amount: 25 }
];

// --- Navigation ---
document.querySelectorAll('.card[data-target]').forEach(c => 
  c.addEventListener('click', () => openSection(c.dataset.target))
);

function openSection(id) {
  document.querySelectorAll('.section').forEach(s => s.classList.add('hidden'));
  const el = document.getElementById(id);
  if (el) el.classList.remove('hidden');
  window.scrollTo({ top: 0, behavior: 'smooth' });
  renderAll();
}

function back() {
  document.querySelectorAll('.section').forEach(s => s.classList.add('hidden'));
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

// --- Inscription ---
document.getElementById('regForm').addEventListener('submit', e => {
  e.preventDefault();
  const data = Object.fromEntries(new FormData(e.target).entries());
  data.id = 'SMG-' + Date.now().toString().slice(-6);
  data.status = 'En ordre'; // Par défaut
  students.push(data);
  document.getElementById('regStatus').textContent = 'Élève enregistré ID: ' + data.id;
  e.target.reset();
  renderStudents();
  renderStudentList(); // Mise à jour liste élèves
  setTimeout(() => document.getElementById('regStatus').textContent = '', 5000);
});

// --- Affichage élèves ---
function renderStudents() {
  const panel = document.getElementById('studentsPanel');
  panel.innerHTML = '';
  students.forEach(s => {
    const d = document.createElement('div');
    d.className = 'card';
    d.innerHTML = `<strong>${s.nom} ${s.postnom || ''} ${s.prenoms || ''} — ID: ${s.id}</strong>
                   <div class="small">Classe: ${s.classe || ''}</div>
                   <div class="small">Parent: ${s.parent_nom || ''} (${s.parent_tel || ''})</div>`;
    panel.appendChild(d);
  });
}

// --- Liste des élèves en ordre ---
function renderStudentList() {
  const listPanel = document.getElementById('studentListPanel');
  if(!listPanel) return;
  listPanel.innerHTML = '';
  students.filter(s => s.status === 'En ordre').forEach(s => {
    const d = document.createElement('div');
    d.className = 'card';
    d.textContent = `${s.nom} ${s.postnom || ''} ${s.prenoms || ''} — Classe: ${s.classe}`;
    listPanel.appendChild(d);
  });
}

// --- Titulaires ---
function renderTeachers() {
  const g = document.getElementById('teacherGrid');
  g.innerHTML = '';
  teachers.forEach(t => {
    const d = document.createElement('div');
    d.className = 'teacher card';
    d.innerHTML = `<strong>${t.name}</strong><div class="small">${t.classe}</div><div class="small">${t.phone}</div>`;
    g.appendChild(d);
  });
}

// --- Frais ---
function renderFees() {
  const el = document.getElementById('feesList');
  el.innerHTML = '';
  fees.forEach(f => {
    const c = document.createElement('div');
    c.className = 'card';
    c.innerHTML = `<h3>${f.title}</h3><div class="small">Montant: $${f.amount}</div>`;
    el.appendChild(c);
  });
}

// --- IA Flottante ---
const iaBubble = document.getElementById('iaBubble');
const chatBox = document.getElementById('chatBox');
const chatBody = document.getElementById('chatBody');
const chatInput = document.getElementById('chatInput');
document.getElementById('chatSend').addEventListener('click', sendChat);
chatInput.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); sendChat(); } });

function appendMsg(text, who='ai') {
  const d = document.createElement('div');
  d.className = 'msg ' + (who === 'ai' ? 'ai' : 'user');
  d.textContent = text;
  chatBody.appendChild(d);
  chatBody.scrollTop = chatBody.scrollHeight;
}

function speak(text) {
  if ('speechSynthesis' in window) {
    let voices = window.speechSynthesis.getVoices();
    let voice = voices.find(v => v.lang === 'fr-FR' && v.name.toLowerCase().includes('female')) || voices[0];
    let u = new SpeechSynthesisUtterance(text);
    u.voice = voice;
    window.speechSynthesis.speak(u);
  }
}

function sendChat() {
  const q = chatInput.value.trim();
  if (!q) return;
  appendMsg(q, 'user');
  chatInput.value = '';
  setTimeout(() => processQuery(q), 200);
}

function processQuery(q) {
  q = q.toLowerCase();
  if (q.includes('frais') || q.includes('coût')) {
    let r = 'Voici les frais:\n';
    fees.forEach(f => r += `• ${f.title}: $${f.amount}\n`);
    appendMsg(r); speak(r); return;
  }
  if (q.includes('inscrire') || q.includes('comment')) {
    let r = 'Pour inscrire votre enfant: allez sur Inscription et remplissez le formulaire, puis cliquez Enregistrer.';
    appendMsg(r); speak(r); return;
  }
  if (q.includes('titulaire') || q.includes('enseignant')) {
    let r = 'Liste des titulaires:\n';
    teachers.forEach(t => r += `• ${t.name} — ${t.classe} — ${t.phone}\n`);
    appendMsg(r); speak(r); return;
  }
  appendMsg("Désolé, je n'ai pas compris. Vous pouvez demander: frais, inscription, titulaire."); 
  speak("Désolé, je n'ai pas compris. Vous pouvez demander: frais, inscription, titulaire.");
}

// --- Bulle IA cliquable ---
iaBubble.addEventListener('click', () => {
  chatBox.style.display = chatBox.style.display === 'flex' ? 'none' : 'flex';
  if (chatBox.style.display === 'flex') {
    appendMsg("Bonjour ! Je suis l'IA Collège, que puis-je faire pour vous ?");
    speak("Bonjour ! Je suis l'intelligence artificielle du Collège Sainte-Marie-Goretti, que puis-je faire pour vous ?");
  }
});

// --- Reconnaissance vocale ---
if ('webkitSpeechRecognition' in window) {
  let recognition = new webkitSpeechRecognition();
  recognition.lang = 'fr-FR'; 
  recognition.continuous = false; 
  recognition.interimResults = false;
  recognition.onresult = e => { chatInput.value = e.results[0][0].transcript; sendChat(); }
  recognition.onerror = e => console.log(e);
  iaBubble.addEventListener('dblclick', () => { recognition.start(); });
}

// --- Render initial ---
function renderAll() {
  renderTeachers();
  renderFees();
  renderStudents();
  renderStudentList();
}

window.onload = function() {
  renderAll();
}
