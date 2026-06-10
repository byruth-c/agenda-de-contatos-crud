# 📒 Agenda de Contatos

**Disciplina:** Desenvolvimento Web  
**Tema:** Agenda de Contatos Pessoais

---

## Descrição do Sistema

Aplicação web para gerenciamento de contatos pessoais. Permite cadastrar, visualizar, editar, excluir e buscar contatos de forma simples e responsiva. Os dados são persistidos em arquivo JSON no servidor via PHP.

---

## Funcionalidades Implementadas

- ✅ **Listar contatos** — exibição em cards com avatar gerado pelas iniciais
- ✅ **Cadastrar novo contato** — formulário com nome, telefone, e-mail, endereço e observações
- ✅ **Editar contato** — modal reutilizável pré-preenchido com os dados existentes
- ✅ **Excluir contato** — com modal de confirmação para evitar exclusões acidentais
- ✅ **Busca em tempo real** — filtra por nome, telefone ou e-mail sem requisição ao servidor
- ✅ **Validação client-side** — mensagens de erro inline por campo antes do envio
- ✅ **Validação server-side** — PHP valida novamente todos os dados recebidos
- ✅ **Máscara de telefone** — formatação automática `(xx) xxxxx-xxxx` enquanto digita
- ✅ **Feedback visual** — notificações de sucesso/erro após cada operação
- ✅ **Layout responsivo** — funciona em desktop e mobile sem frameworks CSS
- ✅ **Comunicação assíncrona** — Fetch API, sem recarregamento de página

---

## Estrutura de Arquivos

```
agenda_contatos/
├── index.html          # Interface principal
├── css/
│   └── styles.css      # Estilos próprios (sem Bootstrap/Tailwind)
├── js/
│   └── main.js         # Lógica client-side (Vanilla JS)
├── php/
│   └── api.php         # API server-side (criar/listar/editar/excluir)
├── data/
│   └── dados.json      # Persistência dos contatos
└── README.md
```

---

## Como Executar (Laragon ou XAMPP)

### Com Laragon

1. Instale o Laragon em [https://laragon.org/download](https://laragon.org/download)
2. Inicie o Laragon e clique em **Start All**
3. Copie a pasta `agenda_contatos/` para `C:\laragon\www\`
4. Acesse no navegador: `http://agenda_contatos.test` ou `http://localhost/agenda_contatos`

### Com XAMPP

1. Instale o XAMPP em [https://www.apachefriends.org](https://www.apachefriends.org)
2. Inicie o **Apache** pelo painel do XAMPP
3. Copie a pasta `agenda_contatos/` para `C:\xampp\htdocs\`
4. Acesse no navegador: `http://localhost/agenda_contatos`

### Permissões (Linux/Mac)

Caso o PHP não consiga gravar no arquivo JSON, dê permissão de escrita à pasta `data/`:

```bash
chmod 775 data/
chmod 664 data/dados.json
```

---

## Tecnologias Utilizadas

| Camada | Tecnologia |
|--------|-----------|
| Marcação | HTML5 semântico |
| Estilos | CSS3 puro (variáveis CSS, Grid, Flexbox) |
| Client-side | JavaScript ES6+ (Vanilla JS, Fetch API) |
| Server-side | PHP 8+ |
| Persistência | Arquivo JSON |
