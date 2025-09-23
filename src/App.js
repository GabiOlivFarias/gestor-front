// src/App.js

import React, { useState, useEffect } from 'react';
import { add, isToday, isPast } from 'date-fns';
import ClientForm from './ClientForm';
import DueClientsList from './DueClientsList';
import './App.css';

function App() {
  const [allClients, setAllClients] = useState([]);
  const [dueClients, setDueClients] = useState([]);
  const [isFormVisible, setIsFormVisible] = useState(false);

  // Carrega os dados do localStorage na primeira vez que o app abre
  useEffect(() => {
    const clientesSalvos = localStorage.getItem('cobrancas_clientes');
    if (clientesSalvos) {
      setAllClients(JSON.parse(clientesSalvos));
    }
  }, []);

  // Roda sempre que a lista de clientes é atualizada
  useEffect(() => {
    // 1. Salva a lista completa no localStorage
    localStorage.setItem('cobrancas_clientes', JSON.stringify(allClients));
    
    // 2. Filtra a lista para mostrar apenas cobranças pendentes (de hoje ou atrasadas)
    const clientsDueOrOverdue = allClients
      .filter(client => {
        // Ignora clientes que já pagaram todas as parcelas
        if (client.parcelas_pagas >= client.total_parcelas) {
          return false;
        }
        
        // Corrige o problema do fuso horário ao criar a data no timezone local
        const startDate = new Date(client.dataInicio + 'T00:00:00');
        let nextDueDate;

        if (client.frequencia === 'mensal') {
          nextDueDate = add(startDate, { months: client.parcelas_pagas });
        } else if (client.frequencia === 'semanal') {
          nextDueDate = add(startDate, { weeks: client.parcelas_pagas });
        } else {
          nextDueDate = startDate;
        }

        // A condição principal: a data de vencimento é hoje OU já passou?
        return isToday(nextDueDate) || isPast(nextDueDate);
      })
      .map(client => {
        // Adiciona a propriedade 'isOverdue' para a estilização
        const startDate = new Date(client.dataInicio + 'T00:00:00');
        let nextDueDate;
        if (client.frequencia === 'mensal') {
          nextDueDate = add(startDate, { months: client.parcelas_pagas });
        } else if (client.frequencia === 'semanal') {
          nextDueDate = add(startDate, { weeks: client.parcelas_pagas });
        } else {
          nextDueDate = startDate;
        }
        
        // Considera atrasado se a data já passou e não é hoje
        return { ...client, isOverdue: !isToday(nextDueDate) && isPast(nextDueDate) };
      });

    setDueClients(clientsDueOrOverdue);

  }, [allClients]);

  const handleAddClient = (clientData) => {
    const newClient = {
      ...clientData,
      id: Date.now(),
      nome_cliente: clientData.nome,
    };
    
    setAllClients(prevClients => [...prevClients, newClient]);
    setIsFormVisible(false); // Esconde o formulário após adicionar
  };

  const handleMarkAsPaid = (clientId) => {
    const updatedClients = allClients.map(client => {
      if (client.id === clientId) {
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
      
      <article className="card">
        {isFormVisible ? (
          <ClientForm 
            onAddClient={handleAddClient} 
            onCancel={() => setIsFormVisible(false)}
          />
        ) : (
          <button onClick={() => setIsFormVisible(true)}>Adicionar Novo Serviço</button>
        )}
      </article>

      <article className="card">
        <h3>Todos os Clientes Cadastrados</h3>
        <ul>
          {allClients.length > 0 ? (
            allClients.map(c => (
              <li key={c.id}>{c.nome_cliente} - {c.descricao} (Pagas: {c.parcelas_pagas}/{c.total_parcelas})</li>
            ))
          ) : (
            <p>Nenhum cliente cadastrado ainda.</p>
          )}
        </ul>
      </article>
    </main>
  );
}

export default App;
