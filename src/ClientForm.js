// src/ClientForm.js
import React, { useState } from 'react';

function ClientForm({ onAddClient, onCancel }) {
  const [nome, setNome] = useState('');
  const [telefone, setTelefone] = useState('');
  const [descricao, setDescricao] = useState('');
  const [dataInicio, setDataInicio] = useState('');
  const [valor, setValor] = useState('');
  const [totalParcelas, setTotalParcelas] = useState('');
  const [frequencia, setFrequencia] = useState('mensal');
  const [parcelasPagas, setParcelasPagas] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    onAddClient({ 
      nome, 
      telefone, 
      descricao, 
      dataInicio, 
      valor: parseFloat(valor), 
      totalParcelas: parseInt(totalParcelas) || 1, 
      frequencia,
      // --- CORREÇÃO PRINCIPAL: Garante que o valor seja 0 se o campo estiver vazio ---
      parcelas_pagas: parseInt(parcelasPagas) || 0 
    });
    
    // Limpa todos os campos para texto vazio para os placeholders aparecerem
    setNome('');
    setTelefone('');
    setDescricao('');
    setDataInicio('');
    setValor('');
    setTotalParcelas('');
    setFrequencia('mensal');
    setParcelasPagas('');
  };

  return (
    <>
      <h3>Adicionar Novo Serviço</h3>
      <form onSubmit={handleSubmit}>
        <div className="grid">
          <input type="text" value={nome} placeholder="Nome do Cliente" required onChange={(e) => setNome(e.target.value)} />
          <input type="text" value={telefone} placeholder="Telefone" onChange={(e) => setTelefone(e.target.value)} />
        </div>
        <input type="text" value={descricao} placeholder="Descrição do Serviço" id='descricao' required onChange={(e) => setDescricao(e.target.value)} />
        <div className="grid">
            <input type={dataInicio ? "date" : "text"} value={dataInicio} placeholder="Data do Vencimento" required
                  onFocus={(e) => e.target.type = "date"}
                  onBlur={(e) => {
                    if (!e.target.value) e.target.type = "text";
                  }}
                  onChange={(e) => setDataInicio(e.target.value)}
                />
          <input type="number" value={valor} step="0.01" placeholder="Valor da Parcela" required onChange={(e) => setValor(e.target.value)} />
        </div>
        <div className="grid">
          {/* Adicionado o 'required' no campo de parcelas pagas para evitar erros, mas o || 0 já resolve */}
          <input type="number" placeholder="Parcelas Pagas (Inicial)" value={parcelasPagas} onChange={(e) => setParcelasPagas(e.target.value)} />
          <input type="number" placeholder="Total de Parcelas" value={totalParcelas} required onChange={(e) => setTotalParcelas(e.target.value)} />
        </div>
        <select value={frequencia} required onChange={(e) => setFrequencia(e.target.value)}>
          <option value="mensal">Mensal</option>
          <option value="semanal">Semanal</option>
          <option value="unica">Pagamento Único</option>
        </select>
        
        <div className="grid">
            <button type="button" className="secondary outline" onClick={onCancel}>Cancelar</button>
            <button type="submit">Adicionar</button>
        </div>
      </form>
    </>
  );
}

export default ClientForm;
