const configuracao = {
  whatsappNumero: "",
  mensagemContato: "Olá! Gostaria de saber mais sobre a CarSerra."
};

// Estrutura estática preparada para futura API, banco de dados e painel /admin.
const veiculos = [
  {id:"car-001",tipo:"carro",marca:"Hyundai",modelo:"HB20",versao:"Comfort Plus",ano:2022,quilometragem:"48.000 km",cambio:"Manual",combustivel:"Flex",preco:68990,cidade:"Serra Gaúcha",descricao:"Veículo de demonstração.",imagens:[],whatsapp:"",status:"publicado",destaque:true},
  {id:"car-002",tipo:"carro",marca:"Toyota",modelo:"Corolla",versao:"XEi 2.0",ano:2020,quilometragem:"76.000 km",cambio:"Automático",combustivel:"Flex",preco:109900,cidade:"Serra Gaúcha",descricao:"Veículo de demonstração.",imagens:[],whatsapp:"",status:"publicado",destaque:true},
  {id:"car-003",tipo:"carro",marca:"Volkswagen",modelo:"T-Cross",versao:"200 TSI",ano:2021,quilometragem:"61.000 km",cambio:"Automático",combustivel:"Flex",preco:96900,cidade:"Serra Gaúcha",descricao:"Veículo de demonstração.",imagens:[],whatsapp:"",status:"publicado",destaque:true},
  {id:"car-004",tipo:"carro",marca:"Chevrolet",modelo:"Onix",versao:"LT 1.0",ano:2023,quilometragem:"39.000 km",cambio:"Manual",combustivel:"Flex",preco:74990,cidade:"Serra Gaúcha",descricao:"Veículo de demonstração.",imagens:[],whatsapp:"",status:"publicado",destaque:true},
  {id:"car-005",tipo:"carro",marca:"Fiat",modelo:"Strada",versao:"Freedom",ano:2022,quilometragem:"55.000 km",cambio:"Manual",combustivel:"Flex",preco:82900,cidade:"Serra Gaúcha",descricao:"Veículo de demonstração.",imagens:[],whatsapp:"",status:"publicado",destaque:true},
  {id:"car-006",tipo:"carro",marca:"Honda",modelo:"Civic",versao:"EXL 2.0",ano:2019,quilometragem:"82.000 km",cambio:"Automático",combustivel:"Flex",preco:105900,cidade:"Serra Gaúcha",descricao:"Veículo de demonstração.",imagens:[],whatsapp:"",status:"publicado",destaque:true},
  {id:"mot-001",tipo:"moto",marca:"Honda",modelo:"CG 160",versao:"Titan",ano:2023,quilometragem:"12.000 km",cambio:"Manual",combustivel:"Gasolina",preco:16490,cidade:"Serra Gaúcha",descricao:"Veículo de demonstração.",imagens:[],whatsapp:"",status:"publicado",destaque:true},
  {id:"mot-002",tipo:"moto",marca:"Yamaha",modelo:"Fazer",versao:"FZ25",ano:2022,quilometragem:"21.000 km",cambio:"Manual",combustivel:"Gasolina",preco:21990,cidade:"Serra Gaúcha",descricao:"Veículo de demonstração.",imagens:[],whatsapp:"",status:"publicado",destaque:true}
];

const estado = {tipoPagina:"todos",tipoCatalogo:"todos",ultimoFoco:null};
const moeda = valor => valor.toLocaleString("pt-BR",{style:"currency",currency:"BRL"});
const nomeTipo = tipo => tipo === "moto" ? "Moto" : "Carro";

function urlWhatsapp(veiculo){
  const numero = veiculo.whatsapp || configuracao.whatsappNumero;
  if(!numero) return "#contato";
  const mensagem = `Olá! Tenho interesse no ${veiculo.marca} ${veiculo.modelo} anunciado na CarSerra.`;
  return `https://wa.me/${numero}?text=${encodeURIComponent(mensagem)}`;
}

function veiculosPublicados(tipo="todos"){
  return veiculos.filter(veiculo => veiculo.status === "publicado" && (tipo === "todos" || veiculo.tipo === tipo));
}

function fotoPlaceholder(veiculo){
  return `<div class="car-photo ${veiculo.tipo}" role="img" aria-label="Placeholder para foto do ${veiculo.marca} ${veiculo.modelo}"><span class="placeholder-${veiculo.tipo}" aria-hidden="true"></span></div>`;
}

function cardVeiculo(veiculo){
  const destino = urlWhatsapp(veiculo);
  const abrirWhatsapp = destino !== "#contato" ? 'target="_blank" rel="noopener"' : "";
  return `<article class="car-card">${fotoPlaceholder(veiculo)}<div class="car-info"><span class="type-badge">${nomeTipo(veiculo.tipo)}</span><div class="meta">${veiculo.marca}</div><h3>${veiculo.modelo} ${veiculo.versao}</h3><div class="meta">${veiculo.ano} · ${veiculo.quilometragem}</div><div class="vehicle-details"><span>${veiculo.cambio}</span><span>${veiculo.combustivel}</span><span>${veiculo.cidade}</span></div><div class="price">${moeda(veiculo.preco)}</div><a class="btn btn-primary interest-btn" href="${destino}" ${abrirWhatsapp} aria-label="Tenho interesse no ${veiculo.marca} ${veiculo.modelo}">Tenho interesse</a></div></article>`;
}

function renderVeiculos(areaId,resultadoId,lista){
  document.getElementById(areaId).innerHTML = lista.map(cardVeiculo).join("");
  document.getElementById(resultadoId).textContent = lista.length ? `${lista.length} veículo(s) encontrado(s)` : "Nenhum veículo encontrado.";
}

function atualizarAbas(seletor,tipo){
  document.querySelectorAll(seletor).forEach(botao => {const ativo=botao.dataset.pageType===tipo || botao.dataset.catalogType===tipo;botao.classList.toggle("is-active",ativo);botao.setAttribute("aria-selected",ativo);});
}

function filtrarTipo(tipo){estado.tipoPagina=tipo;atualizarAbas("[data-page-type]",tipo);renderVeiculos("carros","resultado",veiculosPublicados(tipo));}
function filtrarCatalogo(tipo){estado.tipoCatalogo=tipo;atualizarAbas("[data-catalog-type]",tipo);renderVeiculos("catalogo-carros","catalogo-resultado",veiculosPublicados(tipo));}

function buscarCarros(){
  const marca=document.getElementById("marca").value;
  const modelo=document.getElementById("modelo").value.trim().toLowerCase();
  const preco=Number(document.getElementById("preco").value)||Infinity;
  const lista=veiculosPublicados(estado.tipoPagina).filter(veiculo => (!marca||veiculo.marca===marca) && (!modelo||`${veiculo.marca} ${veiculo.modelo} ${veiculo.versao}`.toLowerCase().includes(modelo)) && veiculo.preco<=preco);
  renderVeiculos("carros","resultado",lista);
  document.getElementById("estoque").scrollIntoView({behavior:"smooth"});
}

function mostrarTodos(){document.getElementById("marca").value="";document.getElementById("modelo").value="";document.getElementById("preco").value="";filtrarTipo("todos");}
function abrirCatalogo(){estado.ultimoFoco=document.activeElement;const modal=document.getElementById("catalogo-modal");modal.hidden=false;document.body.style.overflow="hidden";filtrarCatalogo("todos");modal.querySelector(".modal-dialog").focus();}
function fecharCatalogo(){const modal=document.getElementById("catalogo-modal");modal.hidden=true;document.body.style.overflow="";if(estado.ultimoFoco)estado.ultimoFoco.focus();}
function configurarContato(){const link=document.getElementById("whatsapp-contato");link.href=configuracao.whatsappNumero?`https://wa.me/${configuracao.whatsappNumero}?text=${encodeURIComponent(configuracao.mensagemContato)}`:`https://wa.me/?text=${encodeURIComponent(configuracao.mensagemContato)}`;}

document.addEventListener("click",evento=>{if(evento.target.matches("[data-close-modal]"))fecharCatalogo();});
document.addEventListener("keydown",evento=>{if(evento.key==="Escape"&&!document.getElementById("catalogo-modal").hidden)fecharCatalogo();});
configurarContato();filtrarTipo("todos");
