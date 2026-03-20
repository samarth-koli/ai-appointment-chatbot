// ================================================================
// NOVA CHATBOT WIDGET — embed on any client website
// Add to client site: <script src="https://YOUR-VERCEL-URL/widget.js"></script>
// ================================================================

(function () {
  const CHATBOT_URL = 'https://YOUR-VERCEL-DEPLOYMENT-URL';

  const btn = document.createElement('div');
  btn.id = 'nova-btn';
  btn.innerHTML = '💬';
  btn.style.cssText = `
    position:fixed;bottom:24px;right:24px;width:56px;height:56px;
    background:linear-gradient(135deg,#4f46e5,#6366f1);
    border-radius:50%;display:flex;align-items:center;justify-content:center;
    font-size:24px;cursor:pointer;z-index:99999;
    box-shadow:0 8px 24px rgba(99,102,241,0.5);
    transition:transform 0.2s;`;
  btn.onmouseenter = () => btn.style.transform = 'scale(1.1)';
  btn.onmouseleave = () => btn.style.transform = 'scale(1)';

  const frame = document.createElement('iframe');
  frame.src = CHATBOT_URL;
  frame.style.cssText = `
    position:fixed;bottom:92px;right:24px;width:380px;height:600px;
    border:none;border-radius:24px;z-index:99998;display:none;
    box-shadow:0 24px 64px rgba(0,0,0,0.5);`;

  let open = false;
  btn.onclick = () => {
    open = !open;
    frame.style.display = open ? 'block' : 'none';
    btn.innerHTML = open ? '✕' : '💬';
  };

  document.body.appendChild(frame);
  document.body.appendChild(btn);
})();