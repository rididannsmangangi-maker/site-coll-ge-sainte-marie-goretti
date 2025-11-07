// --- Simuler la base de données locale ---
let students = JSON.parse(localStorage.getItem('csm_students') || '[]');

// --- Affichage uniquement des élèves "En ordre" ---
function renderStudentList() {
  const listPanel = document.getElementById('studentListPanel');
  listPanel.innerHTML = '';
  students.filter(s => s.status === 'En ordre').forEach(s => {
    const d = document.createElement('div');
    d.className = 'card';
    d.textContent = `${s.nom} ${s.postnom || ''} ${s.prenoms || ''} — Classe: ${s.classe}`;
    listPanel.appendChild(d);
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
  if (q.includes('liste') || q.includes('élève')) {
    let r = 'Voici la liste des élèves en ordre:\n';
    students.filter(s => s.status === 'En ordre').forEach(s => {
      r += `• ${s.nom} ${s.postnom || ''} ${s.prenoms || ''} — ${s.classe}\n`;
    });
    appendMsg(r); speak(r); return;
  }
  appendMsg("Désolé, je n'ai pas compris. Vous pouvez demander: liste des élèves."); 
  speak("Désolé, je n'ai pas compris. Vous pouvez demander: liste des élèves.");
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

// --- Initialisation ---
window.onload = function() {
  renderStudentList();
}
