# 🍔 Meu Cardápio

Cardápio digital para lanchonetes e restaurantes. O cliente abre um link, vê os itens com foto, descrição e preço, monta o pedido, informa nome, endereço e forma de pagamento, e o pedido chega prontinho e organizado no WhatsApp da loja, já com a taxa de entrega somada.

## 🔗 Demonstração

**[apptestedomatheus.netlify.app](https://apptestedomatheus.netlify.app)**

## ✨ O que o app tem

- Catálogo de produtos com foto, descrição completa, avaliação e tempo de preparo
- Selo de produto popular
- Busca por nome e filtro por categorias
- Janelinha de detalhes ao clicar no produto
- Pedido com quantidades, subtotal, taxa de entrega e total
- Dados do cliente: nome, endereço, forma de pagamento e observação
- Envio do pedido organizado para o WhatsApp da loja
- Modo claro e modo escuro
- Visual com efeito 3D nos cartões
- Pedido e tema salvos no navegador
- Layout responsivo, funciona bem no celular e no computador

## 🛠️ Tecnologias

- [React](https://react.dev)
- [Vite](https://vite.dev)
- [Tailwind CSS](https://tailwindcss.com)
- [Lucide](https://lucide.dev) (ícones)

## ▶️ Como rodar no computador

```bash
npm install
npm run dev
```

Depois abra o endereço que aparecer no terminal, geralmente `http://localhost:5173`.

Para gerar a versão final de publicação:

```bash
npm run build
```

## 📁 Organização do código

- `src/App.jsx` — tela principal e lógica do pedido
- `src/data/pratos.js` — produtos, preços, descrições e categorias
- `src/data/loja.js` — dados da loja: nome, WhatsApp e taxa de entrega
- `src/index.css` — estilos e efeito 3D

Para adaptar para outro negócio, basta trocar os dados em `src/data/loja.js` e `src/data/pratos.js`.

## 👨‍💻 Autor

Feito por **Matheus**, como projeto de estudo e modelo vendável de cardápio digital para negócios locais.