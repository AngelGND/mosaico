const SITES = [
  { name: 'Adidas',      url: 'https://www.adidas.cl/',      color: '#ffffff' },
  { name: 'Puma',        url: 'https://cl.puma.com/',        color: '#e4032e' },
  { name: 'Reebok',      url: 'https://www.reebok.cl/',      color: '#cc0000' },
  { name: 'The Line',    url: 'https://www.theline.cl/',     color: '#e8a800' },
  { name: 'Falabella',   url: 'https://www.falabella.com/falabella-cl/page/zapatos', color: '#009a44' },
  { name: 'New Balance', url: 'https://newbalance.cl/',      color: '#cf102d' },
  { name: 'Bold',        url: 'https://www.bold.cl/',        color: '#f5a623' },
];

const siteList = document.getElementById('siteList');
SITES.forEach(s => {
  const row = document.createElement('div');
  row.className = 'site-row';
  const short = s.url.replace('https://','').replace(/\/$/, '').split('/')[0];
  row.innerHTML = `
    <div class="site-dot" style="background:${s.color}"></div>
    <span class="site-name">${s.name}</span>
    <span class="site-url">${short}</span>
  `;
  siteList.appendChild(row);
});

document.getElementById('btnMosaic').addEventListener('click', async () => {
  const status = document.getElementById('status');
  status.textContent = 'Calculando…';
  status.className = '';

  try {
    const displays = await chrome.system.display.getInfo();
    const { width: screenW, height: screenH, left: offsetX, top: offsetY } = displays[0].workArea;

    const cols  = SITES.length; // siempre 7
    // Repartir píxeles sobrantes en las primeras columnas para cubrir exactamente
    const baseW = Math.floor(screenW / cols);
    const extra = screenW - baseW * cols; // 0–6 px sobrantes

    for (let i = 0; i < SITES.length; i++) {
      // Las primeras `extra` columnas reciben 1px extra
      const winW = baseW + (i < extra ? 1 : 0);
      const left = offsetX + i * baseW + Math.min(i, extra);
      await chrome.windows.create({
        url:    SITES[i].url,
        type:   'popup',
        width:  winW,
        height: screenH,
        left:   left,
        top:    offsetY,
      });
    }

    status.textContent = `✓ ${baseW}–${baseW + (extra ? 1 : 0)}px × ${screenH}px`;
    status.className = 'ok';
  } catch (e) {
    status.textContent = 'Error: ' + e.message;
    status.className = 'err';
  }
});

document.getElementById('btnTabs').addEventListener('click', async () => {
  const status = document.getElementById('status');
  status.textContent = 'Abriendo pestañas…';
  status.className = '';
  try {
    const win = await chrome.windows.getCurrent();
    for (const site of SITES) {
      await chrome.tabs.create({ url: site.url, windowId: win.id });
    }
    status.textContent = '✓ Pestañas abiertas';
    status.className = 'ok';
  } catch (e) {
    status.textContent = 'Error: ' + e.message;
    status.className = 'err';
  }
});
