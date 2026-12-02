'use strict';
/* Sumário de Portarias — adaptado para a interface unificada NewEra. */
(function () {
  const $ = (id) => document.getElementById(id);

  let dataList = [];
  let editIndex = -1;
  let descricoesHistorico = [];

  const gifs = [
    'assets/gif5.gif', 'assets/gif6.gif', 'assets/gif7.gif', 'assets/gif8.gif',
    'assets/gif1.gif', 'assets/gif2.gif', 'assets/gif3.gif', 'assets/gif4.gif'
  ];
  const mensagens = [
    '🌟 O sucesso não é o final, é apenas o começo da sua jornada de luz! ✨',
    '🌷 Acredite no seu potencial! Você é do tamanho dos seus sonhos mais bonitos! 💖',
    '🚀 O limite não é o céu, é a sua imaginação! Hoje você brilhou! 🌈',
    '💎 Dificuldades preparam pessoas comuns para destinos extraordinários! Continue assim! 🌻',
    '⭐ Plante determinação hoje e colha vitórias amanhã! Você é um vencedor! 🎉'
  ];
  const MESES = {
    '01': 'JANEIRO', '02': 'FEVEREIRO', '03': 'MARÇO', '04': 'ABRIL', '05': 'MAIO', '06': 'JUNHO',
    '07': 'JULHO', '08': 'AGOSTO', '09': 'SETEMBRO', '10': 'OUTUBRO', '11': 'NOVEMBRO', '12': 'DEZEMBRO'
  };

  // Código dos setores (evita barras e hífens sobrando quando só um setor é informado)
  function formatarSetores(principal, secundario) {
    const p = (principal || '').trim().toUpperCase();
    const s = (secundario || '').trim().toUpperCase();
    if (p && s) return `-${p}/${s}`;
    if (p) return `-${p}`;
    if (s) return `-${s}`;
    return '';
  }

  /* ---------- Armazenamento (mesmas chaves da versão anterior) ---------- */
  function saveData() {
    try {
      localStorage.setItem('sumarioData', JSON.stringify(dataList));
      localStorage.setItem('sumarioHistoricoDescricoes', JSON.stringify(descricoesHistorico));
    } catch (e) { /* armazenamento indisponível */ }
  }

  function loadData() {
    try { dataList = JSON.parse(localStorage.getItem('sumarioData')) || []; } catch (e) { dataList = []; }
    try { descricoesHistorico = JSON.parse(localStorage.getItem('sumarioHistoricoDescricoes')) || []; } catch (e) { descricoesHistorico = []; }
    if (!Array.isArray(dataList)) dataList = [];
    if (!Array.isArray(descricoesHistorico)) descricoesHistorico = [];
  }

  function updateDatalist() {
    const dl = $('sumDescricoes');
    dl.innerHTML = '';
    descricoesHistorico.forEach((d) => {
      const o = document.createElement('option');
      o.value = d;
      dl.appendChild(o);
    });
  }

  /* ---------- Modo de edição (com aviso visível) ---------- */
  function setEditMode(on) {
    $('sumEditBanner').classList.toggle('hidden', !on);
    $('sumBtnCancel').classList.toggle('hidden', !on);
    $('sumBtnAdd').innerHTML = on
      ? '<i class="fa-solid fa-floppy-disk"></i> Salvar alterações'
      : '<i class="fa-solid fa-plus"></i> Adicionar';
    $('sumFormTitle').innerHTML = on
      ? '<i class="fa-solid fa-pen" style="color:var(--brand)"></i> Editar portaria'
      : '<i class="fa-solid fa-pen-to-square" style="color:var(--brand)"></i> Nova portaria';
  }

  function clearFields(keepYearAndMonth = true) {
    $('sumNumero').value = '';
    $('sumSetorPrincipal').value = '';
    $('sumSetorSecundario').value = '';
    $('sumDescricao').value = '';
    if (!keepYearAndMonth) $('sumAno').value = String(new Date().getFullYear());
  }

  /* ---------- Ações ---------- */
  function addData(ev) {
    if (ev) ev.preventDefault();
    const numero = $('sumNumero').value.trim();
    const ano = $('sumAno').value.trim();
    const setorPrincipal = $('sumSetorPrincipal').value.trim();
    const setorSecundario = $('sumSetorSecundario').value.trim();
    const nomeDescricao = $('sumDescricao').value.trim();
    const mes = $('sumMes').value;

    if (!numero || !ano || !nomeDescricao) {
      window.NE.toast('Preencha número, ano e descrição antes de adicionar.', 'error');
      (!numero ? $('sumNumero') : !ano ? $('sumAno') : $('sumDescricao')).focus();
      return;
    }

    if (!descricoesHistorico.includes(nomeDescricao)) {
      descricoesHistorico.push(nomeDescricao);
      updateDatalist();
    }

    const item = { numero, ano, setorPrincipal, setorSecundario, nomeDescricao, mes };
    if (editIndex > -1) {
      dataList[editIndex] = item;
      editIndex = -1;
      setEditMode(false);
      window.NE.toast('Alterações salvas.');
    } else {
      dataList.push(item);
      window.NE.toast('Portaria adicionada à lista.');
    }

    saveData();
    renderPreview();
    clearFields();
    $('sumNumero').focus();
  }

  function editData(index) {
    const item = dataList[index];
    $('sumNumero').value = item.numero;
    $('sumAno').value = item.ano;
    $('sumSetorPrincipal').value = item.setorPrincipal || '';
    $('sumSetorSecundario').value = item.setorSecundario || '';
    $('sumDescricao').value = item.nomeDescricao;
    $('sumMes').value = item.mes;
    editIndex = index;
    setEditMode(true);
    $('sumForm').scrollIntoView({ behavior: 'smooth', block: 'start' });
    $('sumNumero').focus();
  }

  function cancelEdit() {
    editIndex = -1;
    setEditMode(false);
    clearFields();
  }

  function removeData(index) {
    if (!confirm('Deseja realmente remover este item?')) return;
    dataList.splice(index, 1);
    if (editIndex === index) cancelEdit();
    else if (editIndex > index) editIndex--;
    saveData();
    renderPreview();
  }

  function removeAllData() {
    if (dataList.length === 0) {
      window.NE.toast('Não há itens para remover.', 'info');
      return;
    }
    if (!confirm('Deseja realmente remover TODOS os itens?')) return;
    dataList = [];
    cancelEdit();
    saveData();
    renderPreview();
  }

  /* ---------- Lista (textos inseridos com textContent: seguro) ---------- */
  function renderPreview() {
    const box = $('sumContent');
    box.innerHTML = '';
    $('sumCount').textContent = `${dataList.length} ${dataList.length === 1 ? 'portaria' : 'portarias'}`;

    if (dataList.length === 0) {
      box.innerHTML = '<div class="empty-state"><i class="fa-regular fa-folder-open"></i><b>Nenhuma portaria ainda</b><span>Preencha o formulário e clique em "Adicionar".</span></div>';
      return;
    }

    dataList.forEach((item, index) => {
      const setores = formatarSetores(item.setorPrincipal, item.setorSecundario).replace('-', '') || 'N/A';

      const row = document.createElement('div');
      row.className = 'sum-item';

      const txt = document.createElement('div');
      txt.className = 'txt';
      const code = document.createElement('span');
      code.className = 'code';
      code.textContent = `${item.numero}/${item.ano}`;
      txt.append(code, ` – ${setores} – ${item.nomeDescricao}`);

      const acts = document.createElement('div');
      acts.className = 'acts';

      const bEdit = document.createElement('button');
      bEdit.type = 'button';
      bEdit.className = 'btn btn-soft btn-sm';
      bEdit.innerHTML = '<i class="fa-solid fa-pen"></i> Editar';
      bEdit.addEventListener('click', () => editData(index));

      const bDel = document.createElement('button');
      bDel.type = 'button';
      bDel.className = 'btn btn-danger btn-sm';
      bDel.innerHTML = '<i class="fa-solid fa-trash-can"></i> Remover';
      bDel.addEventListener('click', () => removeData(index));

      acts.append(bEdit, bDel);
      row.append(txt, acts);
      box.appendChild(row);
    });
  }

  /* ---------- Janela de sucesso ---------- */
  function showSuccessModal() {
    const gif = $('modalGif');
    gif.style.display = 'none';
    gif.onload = () => { gif.style.display = 'block'; };
    gif.onerror = () => { gif.style.display = 'none'; };
    gif.src = gifs[Math.floor(Math.random() * gifs.length)];
    $('modalText').textContent = mensagens[Math.floor(Math.random() * mensagens.length)];
    $('successModal').classList.add('show');
    $('modalClose').focus();
  }
  function closeSuccessModal() { $('successModal').classList.remove('show'); }

  /* ---------- PDF ---------- */
  function generatePDF() {
    if (dataList.length === 0) {
      window.NE.toast('Adicione pelo menos uma portaria antes de gerar o PDF.', 'error');
      return;
    }
    const jsPDFLib = window.jspdf ? window.jspdf.jsPDF : window.jsPDF;
    if (!jsPDFLib) {
      window.NE.toast('A biblioteca jsPDF não carregou. Verifique a internet e recarregue a página.', 'error');
      return;
    }

    try {
      const doc = new jsPDFLib();
      const mesNome = MESES[dataList[0].mes] || 'MÊS';
      let y = 25;

      doc.setFont('times', 'bold');
      doc.setFontSize(26);
      doc.text(mesNome, 20, y);

      y += 10;
      doc.setFont('times', 'normal');
      doc.setFontSize(16);
      doc.text('Portarias', 20, y);

      y += 18;
      doc.setFontSize(11);

      dataList.forEach((item) => {
        const cod = `${String(item.numero).padStart(2, '0')}/${item.ano}${formatarSetores(item.setorPrincipal, item.setorSecundario)}`;
        doc.text(cod, 20, y);
        const desc = doc.splitTextToSize(item.nomeDescricao, 115);
        doc.text(desc, 78, y);
        y += Math.max(desc.length * 5, 6.5);
        if (y > 270) { doc.addPage(); y = 20; }
      });

      y += 12;
      doc.setFontSize(11.5);
      doc.text(`${dataList.length} portarias`, 20, y);

      doc.save('sumario_scan.pdf');
      showSuccessModal();
    } catch (error) {
      console.error('Erro ao gerar o PDF:', error);
      window.NE.toast('Não foi possível gerar o PDF. Tente novamente.', 'error');
    }
  }

  /* ---------- Início ---------- */
  function init() {
    loadData();
    $('sumAno').value = String(new Date().getFullYear());
    $('sumMes').value = String(new Date().getMonth() + 1).padStart(2, '0');
    updateDatalist();
    renderPreview();

    $('sumForm').addEventListener('submit', addData);
    $('sumBtnCancel').addEventListener('click', cancelEdit);
    $('sumBtnClear').addEventListener('click', removeAllData);
    $('sumBtnPDF').addEventListener('click', generatePDF);
    $('modalClose').addEventListener('click', closeSuccessModal);
    $('successModal').addEventListener('click', (e) => { if (e.target.id === 'successModal') closeSuccessModal(); });
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape') closeSuccessModal(); });
  }

  init();
})();
