### OpenAI
O clima e o assistente usam a API da OpenAI. Configure a chave em:
```env
VITE_OPENAI_API_KEY=SEU_TOKEN_AQUI
```

As chaves são lidas do `.env` no front-end. Para produção, recomenda-se mover chamadas para um backend.

## Observações Importantes
- O `.env` está no `.gitignore` para evitar vazamento de chaves
- Após alterar o `.env`, reinicie o `npm run dev`

## Roadmap (sugestões)
- Melhorias na responsividade
- Mais fontes de notícias
- Integração com calendário externo
