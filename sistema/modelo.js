// O que é igual para todo cliente: fases da marca, documentos do Cérebro e telas das próximas entregas.
// Nada daqui é de uma pessoa específica. Os dados de cada cliente ficam só no banco da página.
const FASES = [
  { n: 1, nome: 'Diagnóstico', sub: 'Quem você é, quem compra, onde há espaço', etapas: [
    { id: 'e11', cod: '1.1', nome: 'Você', ajuda: 'Suas forças e a fraqueza reescrita como qualidade.', confere: ['Tem um fato que prova cada força?', 'A fraqueza virou algo útil para quem compra?'],
      exemplo: ['Método', '“Não larga o problema” pode virar “obcecado”.'], campos: [['forcas', 'Forças, com um fato para cada uma', 3], ['fraqueza', 'Fraqueza reescrita', 2], ['historia', 'História que só você pode contar', 3]] },
    { id: 'e12', cod: '1.2', nome: 'Quem compra', ajuda: 'Use as palavras exatas da pessoa, não as suas.', confere: ['São palavras que a pessoa disse de verdade?', 'Está claro quem decide a compra?'],
      exemplo: ['Método', 'Anote a frase como foi dita no direct ou na conversa.'], campos: [['publico', 'Quem é e quem decide', 2], ['dores', 'O que dói', 3], ['palavras', 'Palavras exatas que usa', 3]] },
    { id: 'e13', cod: '1.3', nome: 'Mercado', ajuda: 'O que todos falam e o que ninguém fala.', confere: ['Você olhou pelo menos 5 contas?', 'O espaço livre combina com você?'],
      exemplo: ['Método', '5 contas: 2 do seu tamanho, 2 maiores e 1 de outro nicho.'], campos: [['falam', 'O que todos falam', 3], ['calam', 'O que ninguém fala', 3]] },
    { id: 'e14', cod: '1.4', nome: 'Mundo', ajuda: 'A tensão da época que dá força à sua mensagem.', confere: ['A pessoa sente isso hoje?'],
      exemplo: ['Método', 'Uma mudança que já está acontecendo com o seu público.'], campos: [['tensao', 'A tensão da época', 3]] }] },
  { n: 2, nome: 'Estratégia', sub: 'Duas palavras, atributos, promessa, inimigo e símbolo', etapas: [
    { id: 'e21', cod: '2.1', nome: 'Duas palavras', ajuda: 'Uma identidade que ninguém mais usa.', confere: ['As duas palavras puxam para lados diferentes?', 'Dá para provar as duas?'],
      exemplo: ['Tay Dantas', 'Polímata Especialista.'], campos: [['palavras', 'Marca de duas palavras', 1], ['porque', 'Por que essas duas', 2]] },
    { id: 'e22', cod: '2.2', nome: 'Atributos', ajuda: 'Até três. Cada linha de conteúdo vai provar um deles.', confere: ['São no máximo três?', 'Cada um tem um jeito de provar em vídeo?'],
      exemplo: ['Método', 'Autoridade: mostrar em que etapa a conversa parou, com a prova.'], campos: [['a1', 'Atributo 1 e como provar', 2], ['a2', 'Atributo 2 e como provar', 2], ['a3', 'Atributo 3 e como provar', 2]] },
    { id: 'e23', cod: '2.3', nome: 'Prometa', ajuda: 'Uma frase que diz o que você constrói, e para quem.', confere: ['Vale para todos os produtos?', 'Outra marca poderia dizer igual?', 'Dá para provar em todo conteúdo?'],
      exemplo: ['Molde', 'Eu construo (resultado) para (público).'], campos: [['construo', 'Eu construo', 2], ['para', 'Para', 1]] },
    { id: 'e24', cod: '2.4', nome: 'Inimigo e símbolo', ajuda: 'O que você combate, sem atacar pessoas, e um objeto que lembra você.', confere: ['O inimigo é uma ideia, não uma pessoa?', 'O símbolo aparece fácil na câmera?'],
      exemplo: ['Método', 'Um caderno sempre na mão pode ser o símbolo.'], campos: [['inimigo', 'Inimigo', 2], ['simbolo', 'Símbolo', 2]] }] },
  { n: 3, nome: 'Identidade', sub: 'Roupa, cenário, voz e cores', etapas: [
    { id: 'e31', cod: '3.1', nome: 'Personalidade', ajuda: 'Os arquétipos e as pessoas que inspiram o jeito, sem copiar.', confere: ['Parece você em um dia normal?'],
      exemplo: ['Método', 'De cada referência, leve um comportamento, não a imitação.'], campos: [['assinatura', 'Assinatura', 1], ['referencias', 'Referências e o que levar de cada uma', 4]] },
    { id: 'e32', cod: '3.2', nome: 'Roupa', imagens: 1, ajuda: 'Um uniforme de um ou dois looks.', confere: ['Dá para repetir toda semana?', 'Tem logotipo aparecendo? Tire.'],
      exemplo: ['Método', 'Repetir a roupa ajuda a pessoa a reconhecer você antes de ler o nome.'], campos: [['principal', 'Look principal', 2], ['outros', 'Outros looks e quando usar', 4]] },
    { id: 'e33', cod: '3.3', nome: 'Cenário, luz e câmera', imagens: 1, ajuda: 'Sempre o mesmo lugar, a mesma luz e o mesmo enquadramento.', confere: ['O fundo está parado e limpo?', 'A luz vem sempre do mesmo lado?'],
      exemplo: ['Método', 'Cada perfil forte tem um cenário que é só dele.'], campos: [['cenario', 'Cenário', 3], ['luz', 'Luz', 1], ['camera', 'Câmera', 2], ['cortes', 'Cortes', 2]] },
    { id: 'e34', cod: '3.4', nome: 'Voz', ajuda: 'O guia que a I.A. lê antes de escrever qualquer coisa.', confere: ['Tem pelo menos 10 falas reais?', 'Lendo em voz alta, parece você?'],
      exemplo: ['Método', 'Cole falas suas do jeito que saíram, com as pausas.'], campos: [['tom', 'Tom e ritmo', 2], ['bordao', 'Frase que é sua marca', 1], ['usa', '5 palavras que sempre usa', 2], ['nunca', 'O que jamais diria', 2], ['falas', 'Falas reais, uma por linha', 6], ['pronuncia', 'Termos difíceis e como se fala', 2]] },
    { id: 'e35', cod: '3.5', nome: 'Cores e letra', ajuda: 'Quatro cores e uma letra para títulos.', confere: ['As cores aparecem também na roupa e no cenário?'],
      exemplo: ['Molde', 'Uma cor por linha: Marinho #1c3557'], campos: [['cores', 'Cores, uma por linha, com o código', 4], ['letra', 'Letra dos títulos', 1]] }] },
  { n: 4, nome: 'Distribuição', sub: 'Canais, ritmo e linhas de conteúdo', etapas: [
    { id: 'e41', cod: '4.1', nome: 'Canais e ritmo', ajuda: 'Só o volume que cabe nas horas que existem.', confere: ['Cabe nas horas da semana?', 'Tem um dia fixo para gravar?'],
      exemplo: ['Método', 'Um bloco de até 3 horas por semana para gravar tudo.'], campos: [['canais', 'Onde publicar', 1], ['volume', 'Quanto por semana', 2], ['horas', 'Horas por semana e dia de gravar', 2]] }] },
  { n: 5, nome: 'Governança', sub: 'Meta, funil e rotina', etapas: [
    { id: 'e51', cod: '5.1', nome: 'Meta e funil', ajuda: 'Um número, um prazo e o caminho até o contrato.', confere: ['A meta tem número e data?', 'Cada etapa do caminho pode ser contada?'],
      exemplo: ['Método', 'Reel, comentário, direct, conversa de 15 minutos, contrato.'], campos: [['meta', 'Meta com número e prazo', 2], ['funil', 'Caminho até o contrato', 3]] },
    { id: 'e52', cod: '5.2', nome: 'Rotina', ajuda: 'Leitura toda sexta e decisão depois de quatro repetições.', confere: ['Está marcado na agenda?'],
      exemplo: ['Método', 'Melhor post, pior post e uma mudança. 30 minutos.'], campos: [['leitura', 'Quando e como ler os números', 2], ['decisao', 'Como decidir o que fica', 2]] }] }
];
const ETAPAS = FASES.flatMap(f => f.etapas.map(e => Object.assign({ fase: f }, e)));

// Situação de cada documento: modelo (pronto para adaptar), advogado, aprovado, depois.
const DOCS = [
  ['marketing', 'Política de marketing', 'Marketing', 'modelo', 'Temas, Roteiro e Stories', `Posicionamento
- Vem da promessa e das duas palavras, na Parede da marca.

Tom
- O do guia de voz. Uma ideia por frase.

Onde publicamos
- falta confirmar

O que nunca publicamos
- Número sem fonte.
- História inventada ou de outra pessoa como se fosse nossa.
- Dado, foto ou conversa de paciente ou cliente sem autorização por escrito.
- Qualquer item da lista Proibido dizer.

Quem aprova
- Toda peça passa pela aprovação da pessoa antes de sair.`],
  ['comercial', 'Política comercial', 'Comercial', 'modelo', 'Proposta e Atendimento', `Cliente ideal
- falta confirmar

Oferta e preço
- falta confirmar

Etapas da venda
1. Comentou ou chamou no direct
2. Conversa de 15 minutos
3. Diagnóstico
4. Proposta
5. Contrato

Desconto
- Só com a aprovação do dono, e sempre em troca de algo.

O que não prometemos
- Quantidade de vendas, de pacientes ou de seguidores.`],
  ['atendimento', 'Política de atendimento', 'Atendimento', 'modelo', 'Atendimento', `Canais
- falta confirmar

Tempo de resposta
- Dias úteis: até 4 horas. (sugestão, a confirmar)

Reuniões
- Uma por semana no primeiro mês, depois a cada 15 dias. (sugestão, a confirmar)

Relatório
- Uma página por mês: o que saiu, o que funcionou, o que muda.

Quando algo dá errado
- Avisamos primeiro, com o que aconteceu e o próximo passo.`],
  ['proposta', 'Proposta comercial', 'Proposta', 'modelo', 'Proposta', `Para quem
- falta confirmar

O problema, nas palavras do cliente
- falta confirmar

O que entregamos por mês
- Marca: diagnóstico, estratégia e identidade no primeiro mês.
- Conteúdo: calendário, roteiros e peças.
- Análise: leitura semanal e uma página por mês.

O que precisamos do cliente
- Um bloco de gravação por semana.
- Aprovação das peças em até 2 dias úteis.

Investimento e prazo
- falta confirmar`],
  ['contrato', 'Contrato de serviços', 'Contrato', 'advogado', 'Só pessoas', `Rascunho para o advogado. Não assine sem revisão.

O que o contrato precisa dizer
- Quem contrata e quem presta o serviço.
- O que será entregue, mês a mês.
- Valor, forma de pagamento e atraso.
- Prazo, renovação e como encerrar.
- De quem são os conteúdos, durante e depois.
- Que resultado de venda não é garantido.
- Sigilo.`],
  ['clone', 'Termo de clone de I.A.', 'Clone de I.A.', 'advogado', 'Roteiro e Revisor', `Rascunho para o advogado. Não use o clone sem este termo assinado.

1. O que é autorizado
- Rosto, voz e gestos, cada um com o seu sim.

2. Onde pode ser usado
- Conteúdo e anúncios, nos canais listados.

3. O que nunca pode
- Fala que a pessoa não aprovou.
- Diagnóstico, orientação individual ou promessa de resultado.

4. Prazo e saída
- Vale enquanto durar o contrato.
- Pode ser cancelado a qualquer momento.
- No fim, o modelo é apagado das ferramentas.

5. Rótulo
- Todo vídeo com o clone leva o aviso de I.A.`],
  ['dados', 'Tratamento de dados', 'Dados', 'advogado', 'Todos', `Rascunho para o advogado.

Regra da casa
- Nenhum dado de paciente entra neste sistema.

O que o documento precisa dizer
- Quais dados de contato são guardados, e para quê.
- Quem é responsável por eles.
- Por quanto tempo ficam e como são apagados.
- O que fazer se vazar.`],
  ['aprovacao', 'Aprovação por peça', 'Aprovação', 'modelo', 'Revisor', `Antes de aprovar, confira
- Soa como a pessoa?
- Tem frase da lista Proibido dizer?
- Os fatos e números são reais, com fonte?
- Tem um pedido só?
- Se usa o clone, o aviso de I.A. está marcado?

Registro
- Quem aprovou, a data e a versão.`],
  ['onboarding', 'Entrada do cliente', 'Onboarding', 'modelo', 'Marca', `Antes de começar
- Contrato assinado.
- Acessos: perfis e contas de anúncio, sem senha por mensagem.

Semana 1: diagnóstico
- Conversa de 60 minutos sobre a pessoa e quem compra.
- 10 a 20 falas reais para o guia de voz.

Semana 2: estratégia e identidade
- Promessa, duas palavras, roupa, cenário e voz.

Semana 3: planejamento
- Linhas, calendário e os primeiros roteiros.

Semana 4: gravação
- Primeiro bloco gravado e aprovado.`],
  ['proibido', 'Proibido dizer', 'Proibido dizer', 'modelo', 'Todos', `Refaça esta lista para cada nicho.
As frases entre aspas “assim” são barradas na hora de aprovar um roteiro.

Promessas
- “resultado garantido”
- “garantimos”
- “100% de sucesso”
- “cura definitiva”

Frases que soam como robô
- “no mundo de hoje”
- “eleve seu negócio”
- “desbloqueie seu potencial”
- “transforme sua vida”

Assuntos que não entram
- Diagnóstico ou orientação individual.
- Ataque a colega ou concorrente.
- Número sem fonte.`],
  ['relatorio', 'Relatório mensal', 'Relatório', 'depois', 'Números', `Uma página
- Investimento do mês.
- Conversas, diagnósticos e contratos.
- Melhor e pior peça, com o motivo.
- Uma mudança para o próximo mês.`],
  ['distrato', 'Distrato e sigilo', 'Distrato', 'depois', 'Só pessoas', `Rascunho para o advogado.
- Data do fim e o que ainda será entregue.
- Devolução de acessos.
- Exclusão do clone e dos arquivos.
- Sigilo depois do fim.`]
].map(d => ({ id: d[0], titulo: d[1], curto: d[2], situacao: d[3], quem: d[4], texto: d[5] }));

const SIT_DOC = { modelo: ['modelo, falta adaptar', 'sk'], advogado: ['precisa de advogado', 'wt'], aprovado: ['aprovado', 'ok'], depois: ['depois', ''] };
const CINCO = [['publico', 'Público', 'Quem vai se reconhecer'], ['situacao', 'Situação', 'A cena em que isso acontece'], ['evidencia', 'Evidência', 'O fato, e de onde ele vem'], ['gancho', 'Gancho', 'A primeira frase'], ['chamada', 'Chamada', 'O único pedido no fim']];
const PARTES = [['gancho', 'Gancho'], ['tela', 'Na tela e na mão'], ['conflito', 'Conflito'], ['virada', 'Virada'], ['moral', 'Moral'], ['pedido', 'Pedido']];
const QUADROS = [['atencao', 'Atenção'], ['interesse', 'Interesse'], ['desejo', 'Desejo'], ['acao', 'Ação']];
const SLIDES = [['capa', 'Capa'], ['historia', 'História'], ['identificacao', 'Identificação'], ['pedido', 'Pedido']];
const DIAS = ['domingo', 'segunda', 'terça', 'quarta', 'quinta', 'sexta', 'sábado'];
const MESES = ['janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho', 'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro'];

// Telas das entregas 2 e 3: só o que vão fazer, sem número de exemplo.
const DEPOIS = {
  C1: ['Estúdio', 'Estúdio', 'A fila do roteiro ao aprovado.', ['Peças por etapa: roteiro, gravado, editado, aprovado', 'Envio do vídeo gravado', 'Situação do clone']],
  C2: ['Estúdio', 'Treino do clone', 'Três envios e um teste de reconhecimento.', ['Vídeo de treino, consentimento e áudio', 'Teste com três pessoas', 'O treino é feito na conversa, só com o seu sim para o gasto']],
  C3: ['Estúdio', 'Gravar ou usar o clone', 'Quem aparece em cada peça.', ['Você: história, oferta e objeção', 'Clone: educativo e variações', 'Rótulo de I.A. sempre marcado']],
  C4: ['Estúdio', 'Edição', 'O corte pronto, ao lado do seu melhor vídeo.', ['Versões do vídeo', 'O que foi cortado e por quê', 'A edição é feita na conversa']],
  C5: ['Estúdio', 'Ganchos e capa', 'O mesmo vídeo com começos diferentes.', ['Três ganchos extras', 'Capas no padrão da marca']],
  D1: ['Aprovar', 'Aprovar', 'Nada sai sem o seu sim.', ['A peça como vai aparecer', 'Conferência do revisor', 'Aprovar ou pedir mudança']],
  D2: ['Aprovar', 'Pedir mudança', 'Marque o ponto e diga o que mudar.', ['Comentário no segundo exato', 'Versão nova ao lado da antiga']],
  D3: ['Aprovar', 'Agendar', 'Data, legenda e palavra-chave.', ['Conferência final', 'Quem publica é você']],
  E1: ['Aquisição', 'Agentes', 'Quem está trabalhando em quê.', ['Atividade real de cada agente', 'O que o revisor devolveu']],
  E2: ['Aquisição', 'Anúncios', 'Quanto saiu e o que voltou.', ['Gasto por anúncio, da sua conta', 'Prévia de cada anúncio']],
  E3: ['Aquisição', 'Funil', 'Em que etapa as pessoas param.', ['Do vídeo ao contrato', 'Um número por etapa']],
  E4: ['Aquisição', 'Conversas', 'Quem comentou e o próximo passo.', ['Origem de cada contato', 'Próximo passo de cada um']],
  E5: ['Aquisição', 'Leitura de sexta', 'Melhor, pior e uma mudança.', ['Números do seu Instagram', 'A decisão da semana fica registrada']]
};
const TRILHA = { A: ['Clientes', 'Fases', 'Etapa', 'Parede', 'Cérebro'], B: ['Linhas', 'Temas', 'Calendário', 'Roteiro', 'Stories'], C: ['Fila', 'Clone', 'Gravar', 'Editar', 'Ganchos'], D: ['Conferir', 'Mudar', 'Agendar'], E: ['Agentes', 'Anúncios', 'Funil', 'Conversas', 'Leitura'] };
