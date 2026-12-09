/* =========================================================
   NUAPSI — fisioterapia.js
   Efeitos só da página /fisioterapia-aguas-claras/. Roda depois do script.js
   (que já cuida de menu, cabeçalho, vídeos, carrossel, pilates e "aparecer ao rolar").
   Fica dentro de uma função para não conflitar com as variáveis do script.js.
   ========================================================= */
(() => {
  const menosMovimento = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const mouseFino = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  const limitar = (v, min, max) => Math.min(Math.max(v, min), max);

  /* ---------- 1. Janela "Em qual unidade você prefere ser atendido?" ----------
     Todo link com data-picker abre a janela. Se o navegador não tiver <dialog>,
     o link continua indo para a seção #unidades. */
  const janela = document.getElementById('escolher-unidade');
  if (janela && typeof janela.showModal === 'function') {
    document.querySelectorAll('[data-picker]').forEach((gatilho) => {
      gatilho.addEventListener('click', (e) => {
        e.preventDefault();
        janela.showModal();
      });
    });
    // Clicar fora da caixa fecha
    janela.addEventListener('click', (e) => { if (e.target === janela) janela.close(); });
    // Depois de escolher a unidade (abre o WhatsApp em outra aba), fecha a janela
    janela.querySelectorAll('.fx-picker-list a').forEach((a) => a.addEventListener('click', () => janela.close()));
  }

  /* ---------- 2. Figura do corpo: acende os pontos do sinal em destaque ---------- */
  const secaoSinais = document.querySelector('[data-sintomas]');
  if (secaoSinais) {
    const itens = [...secaoSinais.querySelectorAll('.fx-sinais li')];
    const pontos = [...secaoSinais.querySelectorAll('.fx-hot')];
    let atual = 0;
    let timer = null;
    let visivel = false;

    const acender = (i) => {
      atual = i;
      itens.forEach((item, n) => item.classList.toggle('is-on', n === i));
      const zonas = (itens[i].dataset.zonas || '').split(' ');
      pontos.forEach((p) => p.classList.toggle('on', zonas.includes(p.dataset.zona)));
    };
    const parar = () => { clearInterval(timer); timer = null; };
    const tocar = () => {
      if (timer || menosMovimento || !visivel) return;
      timer = setInterval(() => acender((atual + 1) % itens.length), 2600);
    };

    itens.forEach((item, i) => {
      item.addEventListener('pointerenter', () => { parar(); acender(i); });
      item.addEventListener('pointerleave', tocar);
    });

    new IntersectionObserver(([entrada]) => {
      visivel = entrada.isIntersecting;
      visivel ? tocar() : parar();
    }, { threshold: 0.3 }).observe(secaoSinais);

    acender(0);
  }

  /* ---------- 3. "Como funciona": os cartões andam na horizontal enquanto a página desce ----------
     Só no computador (> 960px) e sem "reduzir movimento". No celular fica uma lista normal. */
  const jornada = document.querySelector('[data-hscroll]');
  const trilha = jornada && jornada.querySelector('.fx-track');
  const paineis = trilha ? [...trilha.children] : [];
  let distancia = 0;

  function medirJornada() {
    if (!jornada) return;
    const fixar = !menosMovimento && window.innerWidth > 960;
    jornada.classList.toggle('is-pinned', fixar);
    if (!fixar) {
      jornada.style.height = '';
      jornada.style.removeProperty('--jx');
      paineis.forEach((p) => p.classList.add('is-active'));
      return;
    }
    distancia = Math.max(0, trilha.scrollWidth - window.innerWidth);
    jornada.style.height = `${distancia + window.innerHeight}px`;
  }

  function rolarJornada() {
    if (!jornada || !jornada.classList.contains('is-pinned')) return;
    const caixa = jornada.getBoundingClientRect();
    const total = jornada.offsetHeight - window.innerHeight;
    const p = total > 0 ? limitar(-caixa.top / total, 0, 1) : 0;
    jornada.style.setProperty('--jx', `${(-distancia * p).toFixed(1)}px`);
    jornada.style.setProperty('--jp', Math.max(p, 0.04).toFixed(3));
    const ativo = Math.round(p * (paineis.length - 1));
    paineis.forEach((painel, i) => painel.classList.toggle('is-active', i === ativo));
  }

  /* ---------- 4. Efeitos ligados à rolagem ---------- */
  const hero = document.querySelector('[data-hero]');
  const figura = document.querySelector('.fx-figure');
  const kinetic = document.querySelector('[data-kinetic]');

  function aoRolar() {
    const h = window.innerHeight;

    // Topo: --hp vai de 0 (início) a 1 (topo saiu da tela)
    if (hero) {
      const caixa = hero.getBoundingClientRect();
      hero.style.setProperty('--hp', limitar(-caixa.top / caixa.height, 0, 1).toFixed(3));
    }

    // Figura do corpo: as linhas se desenham entre a entrada e o meio da tela
    if (figura) {
      const caixa = figura.getBoundingClientRect();
      const sp = limitar((h - caixa.top) / (h * 0.75), 0, 1);
      figura.style.setProperty('--sp', sp.toFixed(3));
    }

    // Convênios: a faixa de texto gigante anda para o lado
    if (kinetic) {
      const caixa = kinetic.getBoundingClientRect();
      const kx = limitar((h - caixa.top) / (h + caixa.height), 0, 1);
      kinetic.style.setProperty('--kx', kx.toFixed(3));
    }

    rolarJornada();
  }

  if (!menosMovimento) {
    let agendado = false;
    const pedir = () => {
      if (agendado) return;
      agendado = true;
      requestAnimationFrame(() => { aoRolar(); agendado = false; });
    };
    window.addEventListener('scroll', pedir, { passive: true });
    window.addEventListener('resize', () => { medirJornada(); pedir(); });
    window.addEventListener('load', () => { medirJornada(); pedir(); }); // fontes e imagens mudam as medidas
    medirJornada();
    aoRolar();
  } else {
    medirJornada();
  }

  /* ---------- 5. Mouse: camadas do topo e botões "magnéticos" (só no computador) ---------- */
  if (mouseFino && !menosMovimento) {
    if (hero) {
      hero.addEventListener('pointermove', (e) => {
        const caixa = hero.getBoundingClientRect();
        hero.style.setProperty('--mx', (((e.clientX - caixa.left) / caixa.width) * 2 - 1).toFixed(3));
        hero.style.setProperty('--my', (((e.clientY - caixa.top) / caixa.height) * 2 - 1).toFixed(3));
      });
      hero.addEventListener('pointerleave', () => {
        hero.style.setProperty('--mx', 0);
        hero.style.setProperty('--my', 0);
      });
    }

    document.querySelectorAll('.fx-magnet').forEach((botao) => {
      botao.addEventListener('pointermove', (e) => {
        const caixa = botao.getBoundingClientRect();
        const x = e.clientX - caixa.left - caixa.width / 2;
        const y = e.clientY - caixa.top - caixa.height / 2;
        botao.style.setProperty('--bx', `${(x * 0.18).toFixed(1)}px`);
        botao.style.setProperty('--by', `${(y * 0.3).toFixed(1)}px`);
      });
      botao.addEventListener('pointerleave', () => {
        botao.style.setProperty('--bx', '0px');
        botao.style.setProperty('--by', '0px');
      });
    });
  }
})();
