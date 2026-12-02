'use strict';
/* Relatório Diário de Atividades — adaptado para a interface unificada NewEra. */
(function () {

const MESES = [
  'Janeiro','Fevereiro','Março','Abril','Maio','Junho',
  'Julho','Agosto','Setembro','Outubro','Novembro','Dezembro'
];
const DIAS_SEMANA = [
  'Domingo','Segunda-feira','Terça-feira','Quarta-feira',
  'Quinta-feira','Sexta-feira','Sábado'
];
const A4 = { width: 210, height: 297, margin: 12 };
const COLORS = { navy: [0, 51, 102], blue: [0, 67, 125], light: [240, 244, 248], gray: [115, 125, 138], line: [190, 198, 208] };

function obterPeriodo() {
  const mes = Number(document.getElementById('relMes').value);
  const ano = Number(document.getElementById('relAno').value);
  if (!Number.isInteger(mes) || mes < 1 || mes > 12 || !Number.isInteger(ano)) {
    throw new Error('Selecione um mês e um ano válidos.');
  }
  return { mes, ano };
}

function popularAnos() {
  const select = document.getElementById('relAno');
  const anoAtual = new Date().getFullYear();
  select.innerHTML = '';
  for (let ano = 2024; ano <= Math.max(2040, anoAtual + 5); ano++) {
    const option = document.createElement('option');
    option.value = String(ano);
    option.textContent = String(ano);
    if (ano === anoAtual) option.selected = true;
    select.appendChild(option);
  }
}

function obterDiasUteis(ano, mes) {
  const dias = [];
  const data = new Date(ano, mes - 1, 1, 12);
  while (data.getMonth() === mes - 1) {
    if (data.getDay() !== 0 && data.getDay() !== 6) dias.push(new Date(data));
    data.setDate(data.getDate() + 1);
  }
  return dias;
}

function formatarData(data) {
  const dia = String(data.getDate()).padStart(2, '0');
  const mes = String(data.getMonth() + 1).padStart(2, '0');
  return `${dia}/${mes}/${data.getFullYear()}`;
}

function dividirEmPares(lista) {
  const pares = [];
  for (let i = 0; i < lista.length; i += 2) pares.push(lista.slice(i, i + 2));
  return pares;
}

function criarPreviewCell(data) {
  const cell = document.createElement('div');
  cell.className = data ? 'preview-cell' : 'preview-cell empty';
  if (!data) return cell;

  const head = document.createElement('div');
  head.className = 'preview-cell-head';
  head.textContent = `${formatarData(data)} - ${DIAS_SEMANA[data.getDay()]}`;
  const lines = document.createElement('div');
  lines.className = 'preview-lines';
  for (let i = 0; i < 15; i++) {
    const line = document.createElement('div');
    line.className = 'preview-line';
    lines.appendChild(line);
  }
  const signature = document.createElement('div');
  signature.className = 'preview-signature';
  signature.textContent = 'Visto / Responsável: __________________________________';
  cell.append(head, lines, signature);
  return cell;
}

function criarPreview(mes, ano, diasUteis) {
  const container = document.getElementById('relPreview');
  container.replaceChildren();

  const cover = document.createElement('article');
  cover.className = 'preview-page';
  cover.innerHTML = `
    <div class="preview-cover">
      <div class="preview-cover-head">
        <div>Departamento de Trânsito do Estado do Pará</div>
        <div>Diretoria Administrativo Financeira</div>
        <div>Coordenadoria de Documentação e Informação</div>
        <div>Gerência da Biblioteca "Irmãos Guimarães"</div>
      </div>
      <div>
        <div class="preview-cover-title">Relatório Diário de Atividades</div>
        <div class="preview-cover-period"><strong>PERÍODO REGISTRADO</strong><br>${MESES[mes - 1].toUpperCase()} DE ${ano}<br><small>Modalidade: Preenchimento Manual</small></div>
      </div>
      <div class="preview-cover-foot"><strong>Belém - PA</strong><br>${ano}</div>
    </div>`;
  container.appendChild(cover);

  const pares = dividirEmPares(diasUteis);
  pares.forEach((par, index) => {
    const page = document.createElement('article');
    page.className = 'preview-page';
    const header = document.createElement('div');
    header.className = 'preview-doc-head';
    header.innerHTML = '<div>DEPARTAMENTO DE TRÂNSITO DO ESTADO DO PARÁ</div><div>Diretoria Administrativo Financeira</div><div>Coordenadoria de Documentação e Informação</div><div>Gerência da Biblioteca "Irmãos Guimarães"</div>';
    const info = document.createElement('div');
    info.className = 'preview-doc-info';
    const label = document.createElement('span');
    label.textContent = 'RELATÓRIO DIÁRIO DE ATIVIDADES';
    const period = document.createElement('span');
    period.textContent = `MÊS/ANO: ${MESES[mes - 1].toUpperCase()} / ${ano}`;
    info.append(label, period);
    const grid = document.createElement('div');
    grid.className = 'preview-grid';
    grid.appendChild(criarPreviewCell(par[0]));
    grid.appendChild(criarPreviewCell(par[1] || null));
    page.append(header, info, grid);
    container.appendChild(page);
  });
  document.getElementById('relPageCount').textContent = `${1 + pares.length} páginas · ${diasUteis.length} dias úteis`;
}

function atualizarInterface() {
  try {
    const { mes, ano } = obterPeriodo();
    const dias = obterDiasUteis(ano, mes);
    criarPreview(mes, ano, dias);
  } catch (error) {
    mostrarErro(error.message);
  }
}

function mostrarErro(mensagem) {
  const status = document.getElementById('relPageCount');
  if (status) status.textContent = mensagem;
  console.error(mensagem);
}

// ---------- Desenho vetorial do PDF (unidade: milímetros) ----------
function configurarTexto(pdf, tamanho, estilo = 'normal', cor = [30, 41, 59]) {
  pdf.setFont('helvetica', estilo);
  pdf.setFontSize(tamanho);
  pdf.setTextColor(...cor);
}

function textoCentralizado(pdf, texto, y, tamanho, estilo = 'normal', cor = [30, 41, 59]) {
  configurarTexto(pdf, tamanho, estilo, cor);
  pdf.text(String(texto), A4.width / 2, y, { align: 'center' });
}

function desenharCapa(pdf, mes, ano) {
  const x = 18, y = 18, w = 174, h = 261;
  pdf.setDrawColor(...COLORS.navy);
  pdf.setLineWidth(0.8);
  pdf.rect(x, y, w, h);
  pdf.setLineWidth(0.25);
  pdf.rect(x + 2, y + 2, w - 4, h - 4);

  textoCentralizado(pdf, 'DEPARTAMENTO DE TRÂNSITO DO ESTADO DO PARÁ', 48, 14, 'bold', COLORS.navy);
  textoCentralizado(pdf, 'Diretoria Administrativo Financeira', 57, 11, 'normal');
  textoCentralizado(pdf, 'Coordenadoria de Documentação e Informação', 64, 11, 'normal');
  textoCentralizado(pdf, 'Gerência da Biblioteca "Irmãos Guimarães"', 71, 11, 'normal');

  pdf.setDrawColor(...COLORS.navy);
  pdf.setLineWidth(0.7);
  pdf.line(35, 119, 175, 119);
  pdf.line(35, 158, 175, 158);
  textoCentralizado(pdf, 'RELATÓRIO DIÁRIO DE ATIVIDADES', 140, 19, 'bold', COLORS.navy);

  pdf.setFillColor(...COLORS.light);
  pdf.setDrawColor(...COLORS.navy);
  pdf.roundedRect(53, 169, 104, 34, 2, 2, 'FD');
  textoCentralizado(pdf, 'PERÍODO REGISTRADO', 181, 10, 'bold', COLORS.navy);
  textoCentralizado(pdf, `${MESES[mes - 1].toUpperCase()} DE ${ano}`, 192, 14, 'bold', COLORS.navy);
  textoCentralizado(pdf, 'Modalidade: Preenchimento Manual', 199, 8, 'normal', COLORS.gray);

  pdf.setDrawColor(190, 198, 208);
  pdf.line(35, 253, 175, 253);
  textoCentralizado(pdf, 'Belém - PA', 263, 11, 'bold');
  textoCentralizado(pdf, String(ano), 271, 10, 'normal');
}

function desenharCabecalho(pdf, mes, ano) {
  textoCentralizado(pdf, 'DEPARTAMENTO DE TRÂNSITO DO ESTADO DO PARÁ', 17, 11, 'bold', COLORS.navy);
  textoCentralizado(pdf, 'Diretoria Administrativo Financeira', 23, 9, 'normal');
  textoCentralizado(pdf, 'Coordenadoria de Documentação e Informação', 28, 9, 'normal');
  textoCentralizado(pdf, 'Gerência da Biblioteca "Irmãos Guimarães"', 33, 9, 'normal');

  pdf.setDrawColor(...COLORS.navy);
  pdf.setLineWidth(0.55);
  pdf.line(A4.margin, 38, A4.width - A4.margin, 38);
  pdf.setFillColor(...COLORS.light);
  pdf.setDrawColor(208, 215, 222);
  pdf.roundedRect(A4.margin, 42, A4.width - 2 * A4.margin, 10, 1.5, 1.5, 'FD');

  configurarTexto(pdf, 8.5, 'bold', COLORS.navy);
  pdf.text('RELATÓRIO DIÁRIO DE ATIVIDADES', A4.margin + 3, 48.4);
  configurarTexto(pdf, 8.5, 'bold', COLORS.navy);
  pdf.text(`MÊS/ANO: ${MESES[mes - 1].toUpperCase()} / ${ano}`, A4.width - A4.margin - 3, 48.4, { align: 'right' });
}

function desenharFicha(pdf, data, y, altura) {
  const x = A4.margin;
  const w = A4.width - 2 * A4.margin;
  const headerH = 9;
  const signatureH = 9;

  pdf.setDrawColor(...COLORS.navy);
  pdf.setLineWidth(0.35);
  pdf.rect(x, y, w, altura);
  pdf.setFillColor(...COLORS.navy);
  pdf.rect(x, y, w, headerH, 'F');

  const dataTexto = `${formatarData(data)} - ${DIAS_SEMANA[data.getDay()]}`;
  configurarTexto(pdf, 10, 'bold', [255, 255, 255]);
  pdf.text(dataTexto, A4.width / 2, y + 6.1, { align: 'center' });

  const linhaInicio = y + headerH + 6;
  const assinaturaY = y + altura - signatureH;
  const quantidadeLinhas = 15;
  const espacamento = (assinaturaY - linhaInicio - 2) / quantidadeLinhas;
  pdf.setDrawColor(...COLORS.line);
  pdf.setLineWidth(0.18);
  pdf.setLineDashPattern([1, 1.1], 0);
  for (let i = 0; i < quantidadeLinhas; i++) {
    const linhaY = linhaInicio + (i + 1) * espacamento;
    pdf.line(x + 4, linhaY, x + w - 4, linhaY);
  }
  pdf.setLineDashPattern([], 0);

  pdf.setDrawColor(215, 220, 226);
  pdf.setLineWidth(0.25);
  pdf.line(x + 3, assinaturaY, x + w - 3, assinaturaY);
  configurarTexto(pdf, 8, 'normal', COLORS.gray);
  pdf.text('Visto / Responsável:', x + 4, assinaturaY + 5.8);
  pdf.setDrawColor(100, 110, 120);
  pdf.line(x + 39, assinaturaY + 6, x + w - 4, assinaturaY + 6);
}

function desenharRodape(pdf, pagina, total) {
  configurarTexto(pdf, 7.5, 'normal', COLORS.gray);
  pdf.text('Biblioteca Irmãos Guimarães · DETRAN/PA', A4.width / 2, 291, { align: 'center' });
  pdf.text(`Página ${pagina} de ${total}`, A4.width - A4.margin, 291, { align: 'right' });
}

function gerarPDF() {
  const botao = document.getElementById('btnRelPDF');
  try {
    if (!window.jspdf || !window.jspdf.jsPDF) {
      throw new Error('A biblioteca jsPDF não foi carregada. Verifique sua conexão com a internet e atualize a página.');
    }
    const { mes, ano } = obterPeriodo();
    const dias = obterDiasUteis(ano, mes);
    const pares = dividirEmPares(dias);
    const totalPaginas = 1 + pares.length;
    const { jsPDF } = window.jspdf;
    const pdf = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4', compress: true });

    // Página 1: capa institucional.
    desenharCapa(pdf, mes, ano);

    // Demais páginas: duas fichas por folha A4.
    pares.forEach((par, index) => {
      pdf.addPage('a4', 'portrait');
      desenharCabecalho(pdf, mes, ano);
      const topo = 57;
      const rodapeLimite = 284;
      const intervalo = 7;
      const alturaFicha = (rodapeLimite - topo - intervalo) / 2;
      desenharFicha(pdf, par[0], topo, alturaFicha);
      if (par[1]) desenharFicha(pdf, par[1], topo + alturaFicha + intervalo, alturaFicha);
      desenharRodape(pdf, index + 2, totalPaginas);
    });

    const nomeMes = MESES[mes - 1].normalize('NFD').replace(/[\u0300-\u036f]/g, '');
    pdf.save(`Relatorio_Diario_${nomeMes}_${ano}.pdf`);
    window.NE.toast('PDF do relatório gerado com sucesso!');
  } catch (error) {
    window.NE.toast(error.message || 'Não foi possível gerar o PDF.', 'error');
    console.error('Erro ao gerar PDF:', error);
  } finally {
    if (botao) {
      botao.disabled = false;
      botao.innerHTML = '<i class="fa-solid fa-file-pdf"></i> Baixar PDF A4';
    }
  }
}

function inicializar() {
  popularAnos();
  const mesSelect = document.getElementById('relMes');
  const anoSelect = document.getElementById('relAno');
  const botaoVisualizar = document.getElementById('btnRelVer');
  const botaoPDF = document.getElementById('btnRelPDF');
  mesSelect.value = String(new Date().getMonth() + 1);
  mesSelect.addEventListener('change', atualizarInterface);
  anoSelect.addEventListener('change', atualizarInterface);
  botaoVisualizar.addEventListener('click', () => {
    atualizarInterface();
    document.getElementById('relPreviewHead').scrollIntoView({ behavior: 'smooth', block: 'start' });
  });
  botaoPDF.addEventListener('click', gerarPDF);
  atualizarInterface();
}

inicializar();

})();
