<?php
/*
 * api.php — Agenda de Contatos
 * Operações: listar, criar, editar, excluir
 * Persistência: data/dados.json
 */

header('Content-Type: application/json; charset=utf-8');

// Previne cache no browser
header('Cache-Control: no-store, no-cache, must-revalidate');

define('ARQUIVO_DADOS', __DIR__ . '/../data/dados.json');

// ── Utilitários ──────────────────────────────────────────

function responder(array $payload): void {
    echo json_encode($payload, JSON_UNESCAPED_UNICODE);
    exit;
}

function erro(string $mensagem, int $http = 400): void {
    http_response_code($http);
    responder(['sucesso' => false, 'mensagem' => $mensagem]);
}

function lerContatos(): array {
    if (!file_exists(ARQUIVO_DADOS)) {
        return [];
    }
    $json = file_get_contents(ARQUIVO_DADOS);
    $data = json_decode($json, true);
    return is_array($data) ? $data : [];
}

function salvarContatos(array $contatos): void {
    $dir = dirname(ARQUIVO_DADOS);
    if (!is_dir($dir)) {
        mkdir($dir, 0755, true);
    }
    file_put_contents(ARQUIVO_DADOS, json_encode($contatos, JSON_PRETTY_PRINT | JSON_UNESCAPED_UNICODE));
}

function sanitizar(string $str): string {
    return htmlspecialchars(trim($str), ENT_QUOTES, 'UTF-8');
}

function gerarId(): string {
    return uniqid('c_', true);
}

// ── Validação server-side ────────────────────────────────

function validarContato(array $c): ?string {
    $nome = trim($c['nome'] ?? '');
    if ($nome === '') return 'O nome é obrigatório.';
    if (mb_strlen($nome) < 2) return 'O nome deve ter ao menos 2 caracteres.';
    if (mb_strlen($nome) > 100) return 'O nome deve ter no máximo 100 caracteres.';

    $telLimpo = preg_replace('/\D/', '', $c['telefone'] ?? '');
    if ($telLimpo === '') return 'O telefone é obrigatório.';
    if (strlen($telLimpo) < 10 || strlen($telLimpo) > 11) return 'Telefone inválido (10 ou 11 dígitos).';

    $email = trim($c['email'] ?? '');
    if ($email !== '' && !filter_var($email, FILTER_VALIDATE_EMAIL)) {
        return 'E-mail inválido.';
    }

    return null; // sem erro
}

// ── Roteamento ───────────────────────────────────────────

$metodo = $_SERVER['REQUEST_METHOD'];

// GET → listar
if ($metodo === 'GET') {
    $acao = $_GET['acao'] ?? '';
    if ($acao !== 'listar') erro('Ação inválida.');

    $contatos = lerContatos();
    responder(['sucesso' => true, 'contatos' => array_values($contatos)]);
}

// POST → criar | editar | excluir
if ($metodo === 'POST') {
    $body = file_get_contents('php://input');
    $dados = json_decode($body, true);

    if (!$dados || !isset($dados['acao'])) {
        erro('Requisição inválida.');
    }

    $acao = $dados['acao'];
    $contatos = lerContatos();

    // ── CRIAR ────────────────────────────────────────────
    if ($acao === 'criar') {
        $c = $dados['contato'] ?? [];
        $erroMsg = validarContato($c);
        if ($erroMsg) erro($erroMsg);

        $novo = [
            'id'       => gerarId(),
            'nome'     => sanitizar($c['nome']),
            'telefone' => sanitizar($c['telefone']),
            'email'    => sanitizar($c['email'] ?? ''),
            'endereco' => sanitizar($c['endereco'] ?? ''),
            'obs'      => sanitizar($c['obs'] ?? ''),
        ];

        $contatos[] = $novo;
        salvarContatos($contatos);
        responder(['sucesso' => true, 'contato' => $novo]);
    }

    // ── EDITAR ───────────────────────────────────────────
    if ($acao === 'editar') {
        $c = $dados['contato'] ?? [];
        $id = trim($c['id'] ?? '');

        if (!$id) erro('ID não informado.');

        $erroMsg = validarContato($c);
        if ($erroMsg) erro($erroMsg);

        $encontrado = false;
        $atualizado = null;

        foreach ($contatos as &$item) {
            if ($item['id'] === $id) {
                $item['nome']     = sanitizar($c['nome']);
                $item['telefone'] = sanitizar($c['telefone']);
                $item['email']    = sanitizar($c['email'] ?? '');
                $item['endereco'] = sanitizar($c['endereco'] ?? '');
                $item['obs']      = sanitizar($c['obs'] ?? '');
                $atualizado = $item;
                $encontrado = true;
                break;
            }
        }
        unset($item);

        if (!$encontrado) erro('Contato não encontrado.', 404);

        salvarContatos($contatos);
        responder(['sucesso' => true, 'contato' => $atualizado]);
    }

    // ── EXCLUIR ──────────────────────────────────────────
    if ($acao === 'excluir') {
        $id = trim($dados['id'] ?? '');
        if (!$id) erro('ID não informado.');

        $antes = count($contatos);
        $contatos = array_values(array_filter($contatos, fn($c) => $c['id'] !== $id));

        if (count($contatos) === $antes) erro('Contato não encontrado.', 404);

        salvarContatos($contatos);
        responder(['sucesso' => true]);
    }

    erro('Ação desconhecida.');
}

erro('Método não permitido.', 405);
