// src/App.js

import React, { useState, useEffect } from 'react';
import { add, isToday, parseISO } from 'date-fns'; // Biblioteca para manipular datas
import ClientForm from './ClientForm';
import DueClientsList from './DueClientsList';
import './App.css';

function App() {
  // Estado para guardar TODOS os clientes
  const [allClients, setAllClients] = useState([]);
  
  // Estado para guardar apenas os clientes com cobrança HOJE
  const [dueClients, setDueClients] = useState([]);

  // 1. CARREGAR DADOS DO LOCALSTORAGE QUANDO O APP ABRE
  useEffect(() => {
    const clientesSalvos = localStorage.getItem('cobrancas_clientes');
    if (clientesSalvos) {
      setAllClients(JSON.parse(clientesSalvos));
    }
  }, []); // O array vazio [] faz isso rodar só uma vez, no início

  // 2. SALVAR DADOS NO LOCALSTORAGE SEMPRE QUE A LISTA MUDAR
  useEffect(() => {
    localStorage.setItem('cobrancas_clientes', JSON.stringify(allClients));
    
    // Filtra os clientes com vencimento hoje sempre que a lista principal for alterada
    const clientsDueToday = allClients.filter(client => {
      // Se já pagou tudo, não está mais pendente
      if (client.parcelas_pagas >= client.total_parcelas) {
        return false;
      }
      
      const startDate = parseISO(client.dataInicio);
      let nextDueDate;

      // Calcula a próxima data de vencimento
      if (client.frequencia === 'mensal') {
        nextDueDate = add(startDate, { months: client.parcelas_pagas });
      } else if (client.frequencia === 'semanal') {
        nextDueDate = add(startDate, { weeks: client.parcelas_pagas });
      } else { // 'unica'
        nextDueDate = startDate;
      }

      // Verifica se a data de vencimento é hoje
      return isToday(nextDueDate);
    });

    setDueClients(clientsDueToday);

  }, [allClients]); // Roda sempre que 'allClients' for atualizado

  // 3. FUNÇÃO PARA ADICIONAR UM NOVO CLIENTE
  const handleAddClient = (clientData) => {
    const newClient = {
      ...clientData,
      // O backend criava o 'id' e 'parcelas_pagas', agora fazemos aqui
      id: Date.now(), // Cria um ID único baseado no tempo atual
      nome_cliente: clientData.nome, // Garante a consistência do nome
      parcelas_pagas: 0,
    };
    
    // Adiciona o novo cliente à lista existente
    setAllClients(prevClients => [...prevClients, newClient]);
  };

  // 4. FUNÇÃO PARA MARCAR UMA PARCELA COMO PAGA
  const handleMarkAsPaid = (clientId) => {
    const updatedClients = allClients.map(client => {
      if (client.id === clientId) {
        // Cria um novo objeto para o cliente com a parcela paga incrementada
        return { ...client, parcelas_pagas: client.parcelas_pagas + 1 };
      }
      return client;
    });

    setAllClients(updatedClients);
  };

  return (
    <main className="container">
      <header>
        <h1>Gestor de Cobranças</h1>
      </header>
      
      <DueClientsList clients={dueClients} onMarkAsPaid={handleMarkAsPaid} />
      
      <ClientForm onAddClient={handleAddClient} />

      {/* Opcional: Uma lista com TODOS os clientes cadastrados */}
      <article className="card">
        <h3>Todos os Clientes Cadastrados</h3>
        <ul>
          {allClients.map(c => (
            <li key={c.id}>{c.nome_cliente} - {c.descricao} (Pagas: {c.parcelas_pagas}/{c.total_parcelas})</li>
          ))}
        </ul>
      </article>
    </main>
  );
}

export default App;
