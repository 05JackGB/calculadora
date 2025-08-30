// Calculadora sin eval(); manejo de estado y operaciones básicas
(function(){
  'use strict';

  const screen = document.getElementById('screen');
  const history = document.getElementById('history');
  const keys = document.getElementById('keys');

  const state = {
    a: null,        // primer operando (number)
    op: null,       // operador actual ('+','-','*','/')
    b: null,        // segundo operando (number)
    typing: 'a',    // 'a' o 'b'
    fresh: true,    // si el display acaba de mostrarse por operación/AC
  };

  function format(n){
    if(!isFinite(n)) return 'Error';
    // Formato legible en es-CR (punto miles, coma decimal)
    const s = n.toLocaleString('es-CR', { maximumFractionDigits: 12 });
    // Quitar ceros finales innecesarios
    return s.replace(/,(\d*?)0+$/, (m, p1) => p1 ? ',' + p1 : '');
  }

  // Parsea el contenido del display al número correcto,
  // eliminando separadores de miles y normalizando coma decimal -> punto.
  function parseDisplayText(text){
    const raw = String(text).trim();
    // quitar espacios no separables
    const noSpace = raw.replace(/\s|\u00A0/g, '');
    // quitar puntos (separador de miles) y convertir coma decimal a punto
    const normalized = noSpace.replace(/\./g, '').replace(/,/g, '.');
    const num = Number(normalized);
    return isNaN(num) ? 0 : num;
  }

  function setDisplay(value){
    const text = (typeof value === 'number') ? format(value) : value;
    screen.textContent = text;
  }

  function clearAll(){
    state.a = null; state.b = null; state.op = null; state.typing = 'a'; state.fresh = true; history.textContent = '';
    setDisplay(0);
  }

  function inputNumber(d){
    if(state.fresh){ setDisplay('0'); state.fresh=false; }
    const curr = screen.textContent;
    if(curr === '0' && d !== '.'){
      setDisplay(d);
    } else if(d === '.' || d === ','){
      // Evitar dos puntos/commas
      if(!curr.includes('.') && !curr.includes(',')) setDisplay(curr + ',');
    } else {
      setDisplay(curr + d);
    }
  }

  function chooseOp(nextOp){
    const current = parseDisplayText(screen.textContent);
    if(state.op && state.typing === 'b'){
      state.b = current;
      compute();
    } else {
      state.a = current;
    }
    state.op = nextOp; state.typing = 'b'; state.fresh = true;
    history.textContent = `${format(state.a)} ${symbol(nextOp)}`;
  }

  function symbol(op){
    return ({'+':'+','-':'−','*':'×','/':'÷'})[op] || op;
  }

  function compute(){
    const a = state.a;
    const b = (state.typing === 'b') ? (state.b ?? parseDisplayText(screen.textContent)) : state.b;
    if(a == null || b == null || !state.op) return;
    let r = 0;
    switch(state.op){
      case '+': r = a + b; break;
      case '-': r = a - b; break;
      case '*': r = a * b; break;
      case '/': r = b === 0 ? NaN : a / b; break;
    }
    setDisplay(r);
    history.textContent = `${format(a)} ${symbol(state.op)} ${format(b)} =`;
    state.a = r; state.b = null; state.typing = 'b'; state.fresh = true; // permitir encadenar
  }

  function equals(){
    if(state.op == null){ return; }
    if(state.b == null){ state.b = parseDisplayText(screen.textContent); }
    compute();
  }

  function backspace(){
    if(state.fresh) return;
    const curr = screen.textContent;
    if(curr.length <= 1 || (curr.length === 2 && curr.startsWith('-'))){ setDisplay(0); return; }
    setDisplay(curr.slice(0,-1));
  }

  function percent(){
    const v = parseDisplayText(screen.textContent);
    if(state.op && state.a != null && state.typing === 'b'){
      // porcentaje relativo al primer operando: a op (a * p/100)
      const p = state.a * (v/100);
      setDisplay(p);
    } else {
      setDisplay(v/100);
    }
  }

  function toggleSign(){
    const curr = screen.textContent;
    if(curr === '0') return;
    if(curr.startsWith('-')) setDisplay(curr.slice(1));
    else setDisplay('-' + curr);
  }

  // Clicks en botones
  keys.addEventListener('click', (e)=>{
    const btn = e.target.closest('button');
    if(!btn) return;
    if(btn.dataset.num){ inputNumber(btn.dataset.num); return; }
    if(btn.dataset.dot !== undefined){ inputNumber('.'); return; }
    if(btn.dataset.op){ chooseOp(btn.dataset.op); return; }
    switch(btn.dataset.fn){
      case 'ac': clearAll(); break;
      case 'del': backspace(); break;
      case 'sign': toggleSign(); break;
      case 'percent': percent(); break;
      case 'eq': equals(); break;
    }
  });

  // Teclado físico
  document.addEventListener('keydown', (e)=>{
    const k = e.key;
    if(/^[0-9]$/.test(k)) return inputNumber(k);
    if(k === '.' || k === ',') return inputNumber('.');
    if(k === '+' || k === '-' || k === '*' || k === '/') return chooseOp(k);
    if(k === 'Enter' || k === '='){ e.preventDefault(); return equals(); }
    if(k === 'Backspace') return backspace();
    if(k === 'Escape') return clearAll();
    if(k === '%') return percent();
  });

  // Init
  clearAll();
})();