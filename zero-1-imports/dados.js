/* Zero 1 Imports: troque aqui peças, preços, cores e tamanhos. Fotos em i/<id>-<cor>.webp */
const LOJA={nome:'Zero 1 Imports',whats:'5521969561329',fone:'(21) 96956-1329',insta:'zero.1importsbel',bairro:'Heliópolis, Belford Roxo, RJ',
 horas:{0:[9,15],1:[9,18],2:[9,18],3:[9,18],4:[9,18],5:[9,18],6:[9,18]}};
const CORES={preto:['Preto','#1b1a1a'],branco:['Branco','#f3f1ec'],offwhite:['Off-white','#e6dfd0'],cinza:['Cinza','#9b9c9c'],salvia:['Sálvia','#8f9790'],azul:['Azul','#1c62dd'],marinho:['Marinho','#1c2f5e'],areia:['Areia','#cdb88f'],caqui:['Caqui','#a9803f'],oliva:['Oliva','#5f6b3a'],amarelo:['Amarelo e verde','#f3c316'],rubro:['Vermelho e preto','#a8141c'],jeans:['Azul jeans','#3e5f8c'],jeanspreto:['Preto estonado','#3a3a3e'],listrado:['Listrado','#b9bfc6'],unico:['Único','#c98a2e']};
const SEC={camisetas:'Camisetas',times:'Times',casacos:'Casacos',jeans:'Jeans',sarja:'Sarja',shorts:'Shorts',acessorios:'Acessórios'};
const T=['P','M','G','GG'],N=['38','40','42','44','46'];
const PECAS=[
{id:'over',nome:'Camiseta Oversized 01',sec:'camisetas',preco:99.9,cores:['preto','offwhite'],tam:T,desc:'Modelagem larga, ombro caído e o 01 com a coroa estampado nas costas.'},
{id:'puffer',nome:'Jaqueta Puffer',sec:'casacos',preco:299.9,cores:['preto','marinho'],tam:T,desc:'Acolchoada, gola alta e zíper inteiro com puxador dourado. Leve para carregar e quente para vestir.'},
{id:'basica',nome:'Camiseta Básica',sec:'camisetas',preco:69.9,cores:['branco','preto','salvia','azul'],tam:T,desc:'Gola redonda canelada e corte reto. A que combina com tudo.'},
{id:'time',nome:'Camisa de Time Torcida',sec:'times',preco:129.9,cores:['amarelo','rubro'],tam:T,desc:'Tecido leve que seca rápido. Para o jogo, para o churrasco e para a rua.'},
{id:'sarja',nome:'Bermuda Cargo de Sarja',sec:'sarja',preco:139.9,cores:['caqui','oliva'],tam:N,desc:'Sarja encorpada, bolsos laterais com lapela e passante para cinto.'},
{id:'bone',nome:'Boné 01 Bordado',sec:'acessorios',preco:79.9,cores:['preto','branco'],desc:'Aba curva, costura aparente e o 01 bordado em relevo na frente.'},
{id:'polo',nome:'Polo Piquet',sec:'camisetas',preco:119.9,cores:['preto','branco','marinho'],tam:T,desc:'Malha piquet, gola firme e três botões. Arruma o visual sem esforço.'},
{id:'calcajeans',nome:'Calça Jeans Reta',sec:'jeans',preco:179.9,cores:['jeans','jeanspreto'],tam:N,desc:'Lavagem com leve desgaste na coxa e corte reto até a barra.'},
{id:'moletom',nome:'Moletom Careca',sec:'casacos',preco:159.9,cores:['cinza','preto'],tam:T,desc:'Sem capuz, punho e barra canelados. Cai bem por cima da básica.'},
{id:'bermuda',nome:'Bermuda de Moletom',sec:'shorts',preco:89.9,cores:['preto','cinza'],tam:T,desc:'Cós de elástico com cordão e ponteira dourada. Conforto de casa, cara de rua.'},
{id:'chinelo',nome:'Chinelo Slide',sec:'acessorios',preco:89.9,cores:['areia','branco'],tam:['37/38','39/40','41/42','43/44'],desc:'Peça única, macia e fácil de lavar.'},
{id:'estampa',nome:'Camiseta Coroa no Peito',sec:'camisetas',preco:79.9,cores:['offwhite','preto'],tam:T,desc:'A marca da loja pequena no peito. Discreta e fácil de combinar.'},
{id:'short',nome:'Short Listrado',sec:'shorts',preco:99.9,cores:['listrado','preto'],tam:T,desc:'Tecido fresco, comprimento acima do joelho e cordão no cós.'},
{id:'camisa',nome:'Camisa de Linho',sec:'camisetas',preco:149.9,cores:['areia','branco'],tam:T,desc:'Manga curta, bolso no peito e botões claros. Aberta ou fechada, funciona.'},
{id:'jogger',nome:'Calça Jogger Cargo',sec:'sarja',preco:169.9,cores:['preto','oliva'],tam:T,desc:'Bolso cargo na perna, elástico no cós e punho no tornozelo.'},
{id:'perfume',nome:'Perfume Importado 100 ml',sec:'acessorios',preco:189.9,cores:['unico'],desc:'Fragrância masculina amadeirada. Pergunte no WhatsApp quais estão na vitrine hoje.'},
{id:'jeans',nome:'Bermuda Jeans',sec:'jeans',preco:119.9,cores:['jeans','jeanspreto'],tam:N,desc:'Cinco bolsos, lavagem média e barra com costura reforçada.'},
{id:'regata',nome:'Regata',sec:'camisetas',preco:49.9,cores:['branco','preto'],tam:T,desc:'Para o treino e para o calor de Belford Roxo.'}];
/* kit da foto: peça, cor e posição do ponto na imagem (em %) */
const KIT=[['basica','branco',27,46],['bermuda','cinza',50,62],['bone','preto',66,9],['chinelo','areia',86,27],['perfume','unico',88,62]];
/* mudanças feitas no painel de demonstração (ficam só neste aparelho) */
try{const m=JSON.parse(localStorage.getItem('zero1.painel')||'{}');(m.novas||[]).forEach(p=>{PECAS.unshift(p)});for(const p of PECAS)Object.assign(p,(m.mud||{})[p.id])}catch(e){}
