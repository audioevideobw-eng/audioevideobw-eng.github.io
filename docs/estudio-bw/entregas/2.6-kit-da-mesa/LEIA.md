# 2.6 Medir a mesa no PC do dono (LÍDER, 25/12/2026)
Copiar medir-mesa.ps1, MEDIR-MESA.bat e pacote-bw.txt para bw-medicao\kit. **Só roda depois que o líder puser em pacote-bw.txt o SHA-256 do pacote conferido e o dono disser "sim".**
Seis rodadas de 6 minutos em 60 quadros, gravando e transmitindo para o próprio PC (cerca de 55 minutos): B = base sem a mesa, P = mesa parada, T = mesa cortando e trocando de formato a cada 10 s. Oito cenas com vídeos no lugar de câmeras.
**Limites, escolhidos antes de medir:** menos de 0,1% de quadros perdidos em toda rodada; mesa com até 8 pontos a mais de processador e 20 de placa 3D que a base; gravações abrindo sem erro.
Os nomes dos quatro botões de formato e as linhas "[BW mesa] formato" e "[BW mesa] no ar" do registro não podem mudar sem avisar o líder: o teste usa os dois.
**Conferido aqui, sem Windows:** sintaxe, montagem das cenas e o conferidor (aprova e reprova). **Não provado:** o teste rodando no PC.

**Lição da 1ª medição (25/12):** a pergunta do Firewall do Windows, na primeira abertura, impediu os cliques automáticos: 0 trocas de formato em T1 e em quase toda a T2; depois do Cancelar, o clique seguinte funcionou. Responder a janela (Cancelar) antes de medir. `REPETIR-TROCAS.bat` refaz só T1 e T2 (16 minutos) e monta o relatório com as outras rodadas já feitas.
