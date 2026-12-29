# hzl-instagram

Servidor só de leitura entre a API oficial do Instagram e o Sistema HZL. Testes: `node servidor/testar.js`.

Na Vercel, em Settings, Environment Variables (Production, tipo Sensitive):
- `INSTAGRAM_CHAVE`: a chave gerada no site da Meta.
- `HZL_SENHA`: uma senha com 24 letras ou mais. A mesma vai no conector do Claude, no cabeçalho `x-hzl-senha`.
- `CRON_SECRET`: já criado. Só a Vercel usa, para renovar a chave toda segunda.

Endereço do conector: `/api/mcp`. Nenhum segredo entra neste repositório.
