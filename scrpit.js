// Basic interactions: open letter, show message, play game, QR generation

document.addEventListener('DOMContentLoaded', () => {
  const envelope = document.getElementById('envelope');
  const message = document.getElementById('message');
  const game = document.getElementById('game');
  const qrSection = document.getElementById('qrSection');

  const playBtn = document.getElementById('playBtn');
  const backBtn = document.getElementById('backBtn');
  const showQrBtn = document.getElementById('showQr');
  const closeQrBtn = document.getElementById('closeQr');
  const downloadQrBtn = document.getElementById('downloadQr');

  envelope.addEventListener('click', openLetter);
  envelope.addEventListener('keydown', (e)=>{ if(e.key==='Enter' || e.key===' ') openLetter(); });

  playBtn.addEventListener('click', ()=> { message.classList.add('hidden'); game.classList.remove('hidden'); startGame(); });
  backBtn.addEventListener('click', ()=> { game.classList.add('hidden'); message.classList.remove('hidden'); stopGame(); });

  showQrBtn.addEventListener('click', ()=> {
    // generate QR for current page (works after deployment)
    message.classList.add('hidden');
    qrSection.classList.remove('hidden');
    generateQr(window.location.href);
  });

  closeQrBtn.addEventListener('click', ()=> { qrSection.classList.add('hidden'); message.classList.remove('hidden'); });

  downloadQrBtn.addEventListener('click', downloadQrImage);

  function openLetter(){
    envelope.classList.add('open');
    // brief delay, then show message
    setTimeout(() => {
      envelope.style.display = 'none';
      message.classList.remove('hidden');
    }, 650);
  }

  // ------ Game (simple click hearts)
  let gameInterval, currentHeart = null, score = 0;
  const canvas = document.getElementById('heartGame');
  const ctx = canvas.getContext('2d');
  const scoreText = document.getElementById('scoreText');

  function drawHeartEmoji(x,y){
    ctx.font = "36px serif";
    ctx.fillText("💖", x, y);
  }

  function spawn(){
    ctx.clearRect(0,0,canvas.width,canvas.height);
    const x = 30 + Math.random() * (canvas.width - 60);
    const y = 50 + Math.random() * (canvas.height - 90);
    currentHeart = {x,y};
    drawHeartEmoji(x,y);
  }

  function startGame(){
    score = 0;
    scoreText.textContent = "Score: 0";
    spawn();
    gameInterval = setInterval(spawn, 900);
  }
  function stopGame(){
    clearInterval(gameInterval);
    ctx.clearRect(0,0,canvas.width,canvas.height);
    currentHeart = null;
  }

  canvas.addEventListener('click', (e)=>{
    if(!currentHeart) return;
    const rect = canvas.getBoundingClientRect();
    const mx = e.clientX - rect.left;
    const my = e.clientY - rect.top;
    // simple bounding box around emoji
    if(mx > currentHeart.x - 20 && mx < currentHeart.x + 40 && my > currentHeart.y - 32 && my < currentHeart.y + 10){
      score++;
      scoreText.textContent = `Score: ${score}`;
      // small visual click reaction
      ctx.clearRect(0,0,canvas.width,canvas.height);
      ctx.font = "28px serif";
      ctx.fillText("✨ Nice! ✨", currentHeart.x - 30, currentHeart.y);
      currentHeart = null;
      if(score >= 5){
        setTimeout(()=> alert("Yay! You caught enough hearts 💕\nI love you!"), 60);
        stopGame();
        game.classList.add('hidden');
        message.classList.remove('hidden');
      }
    }
  });

  // ------ QR generation using qrcode.min.js
  let qrInstance = null;
  function generateQr(text){
    const container = document.getElementById('qrcode');
    container.innerHTML = ""; // clear previous
    // Create QR (size 192)
    qrInstance = new QRCode(container, { text, width: 192, height: 192, correctLevel: QRCode.CorrectLevel.H });
  }

  function downloadQrImage(){
    // qrcode lib creates a <canvas> or <img> inside container. convert to dataURL then download
    const container = document.getElementById('qrcode');
    const img = container.querySelector('img');
    const canvasEl = container.querySelector('canvas');
    let dataURL = null;
    if(img){ // older versions sometimes create img
      // draw image to temporary canvas
      const tmp = document.createElement('canvas');
      tmp.width = img.naturalWidth;
      tmp.height = img.naturalHeight;
      const tmpCtx = tmp.getContext('2d');
      tmpCtx.drawImage(img,0,0);
      dataURL = tmp.toDataURL('image/png');
    } else if(canvasEl){
      dataURL = canvasEl.toDataURL('image/png');
    }

    if(!dataURL){
      alert('Could not find QR image to download.');
      return;
    }

    const a = document.createElement('a');
    a.href = dataURL;
    a.download = 'apology-page-QR.png';
    document.body.appendChild(a);
    a.click();
    a.remove();
  }
});
