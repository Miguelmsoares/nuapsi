/* =========================================================
   NUAPSI — script.js
   JavaScript puro, sem bibliotecas. Cada bloco cuida de uma coisa.
   ========================================================= */

// Quem marcou "reduzir movimento" no celular/computador não recebe animações.
const reduzMovimento = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ---------- 1. Cabeçalho muda de cor ao rolar + barra de progresso ---------- */
const header = document.querySelector('.site-header');
const progresso = document.querySelector('.scroll-progress');

// Páginas sem vídeo escuro no topo usam <header data-solid>: o cabeçalho fica sempre claro.
const headerSempreClaro = header.hasAttribute('data-solid');

function aoRolarHeader() {
  header.classList.toggle('is-scrolled', headerSempreClaro || window.scrollY > 40);
  const total = document.documentElement.scrollHeight - window.innerHeight;
  progresso.style.setProperty('--progress', total > 0 ? window.scrollY / total : 0);
}

/* ---------- 2. Menu do celular ---------- */
const botaoMenu = document.querySelector('.nav-toggle');
const menu = document.getElementById('menu');

function fecharMenu() {
  botaoMenu.setAttribute('aria-expanded', 'false');
  botaoMenu.setAttribute('aria-label', 'Abrir menu');
  menu.classList.remove('is-open');
  document.body.classList.remove('menu-open');
}

botaoMenu.addEventListener('click', () => {
  const aberto = botaoMenu.getAttribute('aria-expanded') === 'true';
  if (aberto) return fecharMenu();
  botaoMenu.setAttribute('aria-expanded', 'true');
  botaoMenu.setAttribute('aria-label', 'Fechar menu');
  menu.classList.add('is-open');
  document.body.classList.add('menu-open');
});
menu.querySelectorAll('a').forEach((link) => link.addEventListener('click', fecharMenu));
document.addEventListener('keydown', (e) => { if (e.key === 'Escape') fecharMenu(); });

/* ---------- 3. Elementos aparecem ao entrar na tela (scroll reveal) ---------- */
const revelaveis = document.querySelectorAll('[data-reveal]');

if (!reduzMovimento && 'IntersectionObserver' in window) {
  document.documentElement.classList.add('can-animate');

  const observadorReveal = new IntersectionObserver((entradas) => {
    entradas.forEach((entrada) => {
      if (entrada.isIntersecting) {
        entrada.target.classList.add('is-visible');
        observadorReveal.unobserve(entrada.target); // anima só uma vez
      }
    });
  }, { threshold: 0.15, rootMargin: '0px 0px -8% 0px' });

  revelaveis.forEach((el) => observadorReveal.observe(el));
} else {
  revelaveis.forEach((el) => el.classList.add('is-visible'));
}

/* ---------- 4. Parallax suave + vídeo do pilates que cresce ---------- */
const parallaxEls = document.querySelectorAll('[data-parallax]');
const imersivo = document.querySelector('[data-immersive]');
const limitar = (valor, min, max) => Math.min(Math.max(valor, min), max);

function aoRolarEfeitos() {
  const alturaTela = window.innerHeight;

  // Parallax: cada elemento se move numa velocidade diferente (data-parallax="0.08")
  // No celular (1 coluna) o parallax fica desligado para não sobrepor as legendas
  const comParallax = window.innerWidth > 720;
  parallaxEls.forEach((el) => {
    if (!comParallax) return el.style.setProperty('--py', '0px');
    const caixa = el.getBoundingClientRect();
    const distanciaDoCentro = caixa.top + caixa.height / 2 - alturaTela / 2;
    const velocidade = parseFloat(el.dataset.parallax);
    el.style.setProperty('--py', `${(distanciaDoCentro * velocidade).toFixed(1)}px`);
  });

  // Pilates: --p vai de 0 (vídeo pequeno) a 1 (tela cheia); --t controla o texto
  if (imersivo) {
    const topo = imersivo.getBoundingClientRect().top;
    const p = limitar((alturaTela - topo) / (alturaTela * 1.4), 0, 1);
    imersivo.style.setProperty('--p', p.toFixed(3));
    imersivo.style.setProperty('--t', limitar((p - 0.3) / 0.35, 0, 1).toFixed(3));
  }
}

let agendado = false;
function aoRolar() {
  aoRolarHeader();
  // requestAnimationFrame: calcula no máximo 1 vez por quadro, para não pesar
  if (!reduzMovimento && !agendado) {
    agendado = true;
    requestAnimationFrame(() => { aoRolarEfeitos(); agendado = false; });
  }
}
window.addEventListener('scroll', aoRolar, { passive: true });
window.addEventListener('resize', aoRolar);
aoRolar();

/* ---------- 5. Fisioterapia: destaca a etapa que está no meio da tela ---------- */
const etapas = document.querySelectorAll('.step');
const legenda = document.querySelector('.story-caption');

if ('IntersectionObserver' in window) {
  const observadorEtapas = new IntersectionObserver((entradas) => {
    entradas.forEach((entrada) => {
      if (!entrada.isIntersecting) return;
      etapas.forEach((etapa) => etapa.classList.remove('is-active'));
      entrada.target.classList.add('is-active');
      legenda.textContent = entrada.target.dataset.step;
    });
  }, { rootMargin: '-45% 0px -45% 0px' });
  etapas.forEach((etapa) => observadorEtapas.observe(etapa));
} else {
  etapas.forEach((etapa) => etapa.classList.add('is-active'));
}

/* ---------- 6. Vídeos: tocam só quando aparecem na tela ----------
   Os vídeos de baixo só começam a baixar quando aparecem (preload="none"), para a página abrir rápido.
   Se o celular bloquear o vídeo automático (ex.: modo economia de bateria), aparece um botão ▶. */
document.querySelectorAll('.media video').forEach((video) => {
  const moldura = video.closest('.media');
  const fonte = video.querySelector('source');
  const ehHero = moldura.classList.contains('hero-media');

  // Só esconde o vídeo quando o arquivo realmente falha ao carregar
  const semVideo = () => moldura.classList.add('no-video');
  if (fonte) fonte.addEventListener('error', semVideo);
  video.addEventListener('error', semVideo);

  // Celulares só deixam o vídeo tocar sozinho se ele estiver mudo
  video.muted = true;

  // Botão ▶ de reserva (o vídeo do topo é só fundo, não precisa de botão)
  let botaoPlay = null;
  if (!ehHero) {
    botaoPlay = document.createElement('button');
    botaoPlay.type = 'button';
    botaoPlay.className = 'video-play';
    botaoPlay.setAttribute('aria-label', 'Reproduzir vídeo');
    botaoPlay.hidden = true;
    moldura.appendChild(botaoPlay);
  }
  const mostrarBotao = (mostrar) => { if (botaoPlay) botaoPlay.hidden = !mostrar; };

  const tocar = () => {
    const tentativa = video.play();
    if (tentativa) tentativa.then(() => mostrarBotao(false)).catch(() => mostrarBotao(true));
  };

  // Quem toca no botão escolheu ver o vídeo: funciona mesmo com bloqueio automático
  if (botaoPlay) botaoPlay.addEventListener('click', tocar);
  // Se o navegador começar o vídeo sozinho depois (ex.: iPhone espera o vídeo ficar visível), some o botão
  video.addEventListener('playing', () => mostrarBotao(false));

  if (reduzMovimento) {
    video.removeAttribute('autoplay');
    video.pause();
    mostrarBotao(true);
    return;
  }

  const observadorVideo = new IntersectionObserver(([entrada]) => {
    if (entrada.isIntersecting) tocar();
    else video.pause();
  }, { threshold: 0.2 });
  observadorVideo.observe(video);
});

/* ---------- 7. Psicologia: texto do círculo de respiração ---------- */
const palavraRespiracao = document.querySelector('.breath-word');
if (palavraRespiracao && !reduzMovimento) {
  let inspirando = true;
  setInterval(() => {
    inspirando = !inspirando;
    palavraRespiracao.textContent = inspirando ? 'Inspire' : 'Expire';
  }, 4000); // 4s inspirando + 4s expirando = 8s, igual à animação do CSS
} else if (palavraRespiracao) {
  palavraRespiracao.textContent = 'Respire';
}

/* ---------- 8. Carrossel "Nosso espaço" com passagem automática (autoplay) ----------
   setInterval chama uma função a cada X milissegundos. Aqui, a cada 3,5 s,
   rolamos a trilha até a próxima foto. Pausa quando a pessoa interage. */
document.querySelectorAll('[data-carousel]').forEach((carrossel) => {
  const trilha = carrossel.querySelector('[data-track]');
  const fotos = [...trilha.children];
  const botaoPausa = carrossel.querySelector('[data-toggle]');
  const INTERVALO = 3500; // milissegundos entre uma foto e outra

  let timer = null;          // guarda o "número" do setInterval para poder parar depois
  let pausadoPeloUsuario = reduzMovimento; // quem pede menos movimento começa pausado
  let visivel = false;

  // Índice da foto que está mais perto do começo da trilha
  const fotoAtual = () => {
    const inicio = trilha.scrollLeft;
    return fotos.reduce((melhor, foto, i) =>
      Math.abs(foto.offsetLeft - inicio) < Math.abs(fotos[melhor].offsetLeft - inicio) ? i : melhor, 0);
  };

  const irPara = (i) => {
    const fimDaTrilha = trilha.scrollWidth - trilha.clientWidth;
    let destino = i;
    if (i > fotoAtual() && trilha.scrollLeft >= fimDaTrilha - 4) destino = 0; // chegou ao fim: volta ao começo
    if (destino >= fotos.length) destino = 0;
    if (destino < 0) destino = fotos.length - 1;
    trilha.scrollTo({ left: fotos[destino].offsetLeft - fotos[0].offsetLeft });
  };

  const avancar = () => irPara(fotoAtual() + 1);

  const parar = () => { clearInterval(timer); timer = null; };
  const tocar = () => {
    if (timer || pausadoPeloUsuario || !visivel || document.hidden) return;
    timer = setInterval(avancar, INTERVALO);
  };

  const atualizarBotao = () => {
    botaoPausa.setAttribute('aria-pressed', String(pausadoPeloUsuario));
    botaoPausa.setAttribute('aria-label', pausadoPeloUsuario ? 'Retomar passagem automática' : 'Pausar passagem automática');
    botaoPausa.textContent = pausadoPeloUsuario ? '▶' : '❚❚';
  };

  // Botões
  carrossel.querySelector('[data-next]').addEventListener('click', () => { parar(); avancar(); tocar(); });
  carrossel.querySelector('[data-prev]').addEventListener('click', () => { parar(); irPara(fotoAtual() - 1); tocar(); });
  botaoPausa.addEventListener('click', () => {
    pausadoPeloUsuario = !pausadoPeloUsuario;
    atualizarBotao();
    pausadoPeloUsuario ? parar() : tocar();
  });

  // Pausa enquanto o mouse está em cima, o teclado está dentro ou o dedo está arrastando
  carrossel.addEventListener('mouseenter', parar);
  carrossel.addEventListener('mouseleave', tocar);
  carrossel.addEventListener('focusin', parar);
  carrossel.addEventListener('focusout', tocar);
  trilha.addEventListener('touchstart', parar, { passive: true });
  trilha.addEventListener('touchend', () => setTimeout(tocar, 4000), { passive: true });

  // Setas do teclado quando a trilha está em foco
  trilha.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowRight') { e.preventDefault(); avancar(); }
    if (e.key === 'ArrowLeft') { e.preventDefault(); irPara(fotoAtual() - 1); }
  });

  // Só passa sozinho quando o carrossel está na tela (economiza bateria)
  new IntersectionObserver(([entrada]) => {
    visivel = entrada.isIntersecting;
    visivel ? tocar() : parar();
  }, { threshold: 0.4 }).observe(carrossel);

  // Para quando a aba do navegador fica escondida
  document.addEventListener('visibilitychange', () => (document.hidden ? parar() : tocar()));

  atualizarBotao();
});

/* ---------- 9. Formulário via Web3Forms ----------
   Envia os dados para api.web3forms.com, que repassa ao e-mail ligado à access_key do HTML.
   Funciona em qualquer hospedagem. Não funciona abrindo o arquivo direto (file://). */
const formulario = document.querySelector('.form');

if (formulario) {
  const statusForm = formulario.querySelector('.form-status');
  const campoWhatsapp = formulario.elements.namedItem('whatsapp');
  const botaoEnviar = formulario.querySelector('button[type="submit"]');

  function mostrarStatus(texto, tipo) {
    statusForm.textContent = texto;
    statusForm.className = `form-status is-${tipo}`;
  }

  formulario.addEventListener('submit', async (evento) => {
    evento.preventDefault();

    let valido = true;
    formulario.querySelectorAll('[required]').forEach((campo) => {
      const vazio = campo.type === 'checkbox' ? !campo.checked : !campo.value.trim();
      campo.setAttribute('aria-invalid', vazio ? 'true' : 'false');
      if (vazio) valido = false;
    });

    const telefone = campoWhatsapp.value.replace(/\D/g, '');
    if (telefone && telefone.length < 10) {
      campoWhatsapp.setAttribute('aria-invalid', 'true');
      valido = false;
    }

    if (!valido) {
      mostrarStatus('Confira os campos destacados: nome, WhatsApp com DDD, interesse e o aceite.', 'error');
      formulario.querySelector('[aria-invalid="true"]').focus();
      return;
    }

    // Armadilha para robôs: pessoas não veem esta caixa, então nunca a marcam
    const honeypot = formulario.elements.namedItem('botcheck');
    if (honeypot && honeypot.checked) return;

    botaoEnviar.disabled = true;
    botaoEnviar.textContent = 'Enviando...';

    try {
      const resposta = await fetch(formulario.action, {
        method: 'POST',
        headers: { Accept: 'application/json' },
        body: new FormData(formulario),
      });
      const retorno = await resposta.json().catch(() => ({}));

      if (!resposta.ok || !retorno.success) {
        throw new Error(retorno.message || `HTTP ${resposta.status}`);
      }

      formulario.reset();
      mostrarStatus('Mensagem enviada. A equipe da NUAPSI vai te chamar em breve.', 'ok');
    } catch (erro) {
      console.error('Falha no envio pelo Web3Forms:', erro);
      mostrarStatus('Não conseguimos enviar agora. Tente de novo ou chame a gente no WhatsApp.', 'error');
    } finally {
      botaoEnviar.disabled = false;
      botaoEnviar.textContent = 'Enviar mensagem';
    }
  });
}
/* ---------- 10. Convênios: busca pelo nome ----------
   A caixa de busca começa escondida (hidden) e só aparece se o JavaScript estiver funcionando.
   A busca ignora acentos e maiúsculas, e também procura nos apelidos do atributo data-busca. */
const caixaBusca = document.querySelector('[data-plans-search]');

if (caixaBusca) {
  const campoBusca = caixaBusca.querySelector('input');
  const convenios = [...document.querySelectorAll('.plans .plan')];
  const avisoVazio = document.querySelector('.plans-empty');
  const linkMais = document.querySelector('.plans-more');
  const semAcento = (texto) => texto.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();

  caixaBusca.hidden = false;

  campoBusca.addEventListener('input', () => {
    const termo = semAcento(campoBusca.value.trim());
    let encontrados = 0;

    convenios.forEach((item) => {
      const texto = semAcento(`${item.textContent} ${item.dataset.busca || ''}`);
      const aparece = !termo || texto.includes(termo);
      item.hidden = !aparece;
      if (aparece) encontrados++;
    });

    avisoVazio.hidden = encontrados > 0;
    linkMais.hidden = encontrados === 0;
  });
}

/* ---------- 11. Ano automático no rodapé ---------- */
document.querySelectorAll('[data-year]').forEach((el) => { el.textContent = new Date().getFullYear(); });
