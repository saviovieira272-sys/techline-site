// D Closet: tudo o que muda na loja fica aqui.
const LOJA={nome:'D Closet',whats:'',/* número com 55 e DDD, só dígitos. Vazio = modelo: o WhatsApp abre para escolher o contato */
 cartao:{compras:5,premio:'10% de desconto na próxima compra'}};
const CORES={framboesa:['Framboesa','#A80F42'],preto:['Preto','#1A161C'],champanhe:['Champanhe','#E2C9A8'],rosa:['Rosa','#E0708F'],vinho:['Vinho','#6E1230'],rose:['Rosê','#DE9AA0'],offwhite:['Off-white','#EFE6DA'],areia:['Areia','#C9AC8E'],dourado:['Dourado','#E9C27A'],prateado:['Prateado','#D3D2D4'],sortidas:['Sortidas','linear-gradient(120deg,#A80F42 33%,#1A161C 33% 66%,#EFE3D6 66%)']};
const PMG=['P','M','G','GG'],N=['36','38','40','42','44'];
// id, nome, seção, tipo, preço, cores, tamanhos, descrição
const PECAS=[
['conjunto','Conjunto de renda','intima','Conjuntos',89.9,['framboesa','preto','offwhite'],PMG,'Sutiã com bojo e alça regulável, calcinha em renda floral e um coraçãozinho no centro.'],
['vestido_midi','Vestido midi de cetim','roupas','Vestidos',189.9,['framboesa','preto','champanhe'],PMG,'Alça fina, decote em V e caimento solto até a barra.'],
['colar','Colar coração cravejado','joias','Colares',79.9,['dourado','prateado'],null,'Corrente de elos com pingente de coração vazado, todo cravejado.'],
['robe','Robe de cetim','intima','Robes e camisolas',149.9,['rose','champanhe'],PMG,'Manga ampla, gola escura contrastante e faixa para amarrar na cintura.'],
['blusa_cetim','Blusa de alcinha','roupas','Blusas',89.9,['champanhe','framboesa'],PMG,'Cetim leve com alça regulável. Vai do jeans à calça de alfaiataria.'],
['camisola','Camisola com renda','intima','Robes e camisolas',119.9,['vinho','preto','rose'],PMG,'Cetim com renda no busto e na barra.'],
['argolas','Argolas lisas','joias','Brincos',49.9,['dourado','prateado'],null,'Par de argolas médias, mais grossas embaixo.'],
['vestido_curto','Vestido curto','roupas','Vestidos',149.9,['preto','rosa'],PMG,'Alça mais larga, cintura marcada e saia levemente aberta.'],
['kit','Kit com 3 calcinhas de renda','intima','Calcinhas',59.9,['sortidas'],PMG,'Três cores no mesmo kit: framboesa, preta e off-white.'],
['saia','Saia midi de cetim','roupas','Saias e calças',129.9,['champanhe','preto','vinho'],N,'Cintura alta e barra ampla, com movimento ao andar.'],
['pulseira','Pulseira de elos com coração','joias','Pulseiras',69.9,['dourado','prateado'],null,'Elos largos e pingente de coração.'],
['regata','Regata canelada','roupas','Blusas',49.9,['offwhite','preto'],PMG,'Malha canelada com alça larga. Boa para usar sozinha ou por baixo.'],
['short_doll','Short doll de cetim','intima','Pijamas',99.9,['preto','framboesa'],PMG,'Blusa de alcinha e short, com renda nas barras.'],
['calca','Calça pantalona','roupas','Saias e calças',139.9,['areia','preto'],N,'Cintura alta e perna ampla até o pé.'],
['anel','Anel coração','joias','Anéis',39.9,['dourado','prateado'],['14','16','18','20'],'Aro liso com coração vazado no topo.'],
['camisa','Blusa de manga longa','roupas','Blusas',119.9,['offwhite','framboesa'],PMG,'Decote em V e manga reta, em tecido encorpado.'],
['pontos','Brincos ponto de luz','joias','Brincos',44.9,['dourado','prateado'],null,'Par com pedra redonda presa por seis garras.'],
['perolas','Colar de pérolas','joias','Colares',89.9,['dourado'],null,'Pérolas alternadas com esferas douradas.']
].map(([id,nome,sec,tipo,preco,cores,tam,desc])=>({id,nome,sec,tipo,preco,cores,tam,desc}));
const SEC={intima:'Moda íntima',roupas:'Roupas',joias:'Joias'};
