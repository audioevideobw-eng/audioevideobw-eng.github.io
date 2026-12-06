/* SONS DA CASA EM ARQUIVO (05/12/2026, dono: "as risadas e tudo que tem fala humana estão bugados… crie mais com ElevenLabs e adicione na biblioteca").
   Voz humana sintetizada por conta soa robótica — então risadas, plateia, lugares com gente, whooshes, impactos e trilhas foram CRIADOS no
   ElevenLabs (conta paga da BW: uso comercial liberado, criação nossa, nada copiado de pacote de terceiros; a pasta E:\ADOBE ARQUIVOS do dono
   serviu só de referência de categoria). Ficam no bucket público trends/sons/<id>-v1.mp3 (só leitura aqui; versão nova = nome novo).
   O editor baixa o arquivo na 1ª vez que a pessoa usa e guarda no aparelho (vira mídia do projeto) — sem internet, avisa e não trava.
   Som novo = UMA linha em LISTA: [tipo, nome, duração (s), grupo, id do arquivo]. */
(function () {
  "use strict";
  var BASE = "https://zdtnetplvdonogmdvarx.supabase.co/storage/v1/object/public/trends/sons/";
  var R = "Risadas e plateia", A = "Ambiência de lugares", T = "Transição", I = "Impacto", S = "Subida e tensão", F = "Interface", D = "Diversos", M = "Trilhas";
  var LISTA = [
    ["sfx", "Whoosh cinematográfico", 2, T, "whoosh-cinema"], ["sfx", "Whoosh metálico", 2, T, "whoosh-metalico"], ["sfx", "Whoosh grave", 4, T, "whoosh-grave"],
    ["sfx", "Swipe de slide", 1.48, T, "swipe"], ["sfx", "Transição de cinema", 4, T, "transicao-cinema"],
    ["sfx", "Impacto de cinema", 4, I, "impacto-cinema"], ["sfx", "Bomba grave", 8, I, "bomba-grave"], ["sfx", "Impacto de terror", 5, I, "impacto-terror"],
    ["sfx", "Batida de madeira", 0.48, I, "batida-madeira"], ["sfx", "Soco", 1.48, I, "soco"], ["sfx", "Sub drop suave", 4, I, "sub-drop-suave"],
    ["sfx", "Riser", 4, S, "riser"], ["sfx", "Riser com tambor", 8, S, "riser-tambor"], ["sfx", "Riser com impacto", 5, S, "riser-impacto"], ["sfx", "Carregando energia", 5, S, "carregando-energia"],
    ["sfx", "Clique de app", 0.48, F, "clique-app"], ["sfx", "Pop de vitória", 3, F, "pop-vitoria"], ["sfx", "Glitch digital", 2, F, "glitch-digital"], ["sfx", "Brilho mágico", 4, F, "brilho-magico"],
    ["sfx", "Flash de câmera", 3, D, "flash"], ["sfx", "Flash antigo", 2, D, "flash-antigo"], ["sfx", "Obturador", 1, D, "obturador"], ["sfx", "Máquina de escrever", 8, D, "maquina-escrever"], ["sfx", "Projetor de filme", 10, D, "projetor-filme"],
    ["sfx", "Risada", 3, R, "risada"], ["sfx", "Risada grave", 5, R, "risada-grave"], ["sfx", "Risada aguda", 3, R, "risada-aguda"], ["sfx", "Risadinha", 2, R, "risadinha"],
    ["sfx", "Gargalhada", 8, R, "gargalhada"], ["sfx", "Risada nervosa", 2, R, "risada-nervosa"], ["sfx", "Risada de idoso", 4, R, "risada-idoso"], ["sfx", "Risada de criança", 3, R, "risada-crianca"],
    ["sfx", "Risada de bebê", 3, R, "bebe-rindo"], ["sfx", "Risada maligna", 6, R, "risada-maligna"], ["sfx", "Risada de desenho", 3, R, "risada-desenho"],
    ["sfx", "Plateia rindo", 6, R, "plateia-rindo"], ["sfx", "Plateia rindo e aplaudindo", 10, R, "plateia-rindo-aplaudindo"], ["sfx", "Aplausos", 10, R, "aplausos"], ["sfx", "Aplausos de pé", 12, R, "aplausos-de-pe"],
    ["sfx", "Palmas ritmadas", 8, R, "palmas-ritmadas"], ["sfx", "Plateia: óóóh", 4, R, "plateia-oooh"], ["sfx", "Plateia: aaawn", 4, R, "plateia-aww"], ["sfx", "Plateia: susto", 3, R, "plateia-susto"],
    ["sfx", "Grupo: uau", 3, R, "grupo-uau"], ["sfx", "Vaia", 10, R, "vaia"], ["sfx", "Comemoração", 10, R, "comemoracao"], ["sfx", "Gol!", 10, R, "gol"],
    ["sfx", "Aeroporto", 30, A, "aeroporto"], ["sfx", "Restaurante", 25, A, "restaurante"], ["sfx", "Festa", 30, A, "festa"], ["sfx", "Casamento", 20, A, "casamento"],
    ["sfx", "Show ao vivo", 12, A, "show-ao-vivo"], ["sfx", "Seminário", 25, A, "seminario"], ["sfx", "Escritório", 25, A, "escritorio"], ["sfx", "Sala de aula", 20, A, "sala-de-aula"],
    ["sfx", "Igreja", 25, A, "igreja"], ["sfx", "Academia", 30, A, "academia"], ["sfx", "Estádio", 20, A, "estadio"], ["sfx", "Cidade", 30, A, "cidade"], ["sfx", "Feira", 25, A, "feira"],
    ["sfx", "Parquinho", 15, A, "parquinho"], ["sfx", "Parque de diversões", 25, A, "parque-diversoes"], ["sfx", "Roça", 30, A, "roca"], ["sfx", "Praia", 25, A, "praia"],
    ["trilha", "Corporativa inspiradora", 78.4, M, "trilha-corporativa"], ["trilha", "Country animado", 78.4, M, "trilha-country"], ["trilha", "Rock eletrônico", 78.38, M, "trilha-eletronico-rock"],
    ["trilha", "Vinheta de podcast", 11.48, M, "trilha-vinheta"], ["trilha", "Lo-fi relaxante", 78.4, M, "trilha-lofi"], ["trilha", "Samba", 78.4, M, "trilha-samba"],
    ["trilha", "Épica com violino", 30, M, "trilha-epica"], ["trilha", "Funk groove", 78.4, M, "trilha-funk"], ["trilha", "Pop divertido", 78.4, M, "trilha-pop"],
    ["trilha", "Rock esportivo", 78.4, M, "trilha-rock-esporte"], ["trilha", "Indie rock", 78.4, M, "trilha-indie"], ["trilha", "Casamento romântico", 78.4, M, "trilha-casamento"]
  ];
  var POR = {}; LISTA.forEach(function (x) { POR[x[1]] = BASE + x[4] + "-v1.mp3"; });
  /* baixar = o ÚNICO pedido deste arquivo: o som da biblioteca, só leitura (o editor guarda o arquivo no aparelho e não pede de novo) */
  function baixar(nome) { if (!POR[nome]) return Promise.reject(new Error("som desconhecido")); return fetch(POR[nome]).then(function (r) { if (!r.ok) throw new Error("som " + r.status); return r.blob(); }); }
  window.BWSonsArq = {LISTA: LISTA, url: function (nome) { return POR[nome] || ""; }, baixar: baixar};
})();
