// src/App.js

import React, { useState, useEffect } from 'react';
import { add, isToday, isPast } from 'date-fns';
import ClientForm from './ClientForm';
import DueClientsList from './DueClientsList';
import './App.css';

// --- FUNÇÃO HELPER PARA CALCULAR A DATA DE FORMA SEGURA ---
const calculateNextDueDate = (client) => {
  const [year, month, day] = client.dataInicio.split('-').map(Number);
  const startDate = new Date(year, month - 1, day);

  let nextDueDate;
  if (client.frequencia === 'mensal') {
    nextDueDate = add(startDate, { months: client.parcelas_pagas });
  } else if (client.frequencia === 'semanal') {
    nextDueDate = add(startDate, { weeks: client.parcelas_pagas });
  } else {
    nextDueDate = startDate;
  }
  return nextDueDate;
};

function App() {
  const [allClients, setAllClients] = useState([]);
  const [dueClients, setDueClients] = useState([]);
  const [isFormVisible, setIsFormVisible] = useState(false);

  // Carrega dados do localStorage
  useEffect(() => {
    try {
      const clientesSalvos = localStorage.getItem('cobrancas_clientes');
      if (clientesSalvos) {
        setAllClients(JSON.parse(clientesSalvos));
      }
    } catch (error) {
      console.error("Erro ao carregar dados do localStorage:", error);
      setAllClients([]);
    }
  }, []);

  // Atualiza localStorage e filtra vencimentos
  useEffect(() => {
    localStorage.setItem('cobrancas_clientes', JSON.stringify(allClients));

    const clientsForList = allClients
      .filter(client => {
        if (!client.dataInicio || client.parcelas_pagas >= client.total_parcelas) {
          return false;
        }

        const nextDueDate = calculateNextDueDate(client);
        return isToday(nextDueDate) || isPast(nextDueDate);
      })
      .map(client => {
        const nextDueDate = calculateNextDueDate(client);
        const overdue = !isToday(nextDueDate) && isPast(nextDueDate);
        return { ...client, isOverdue: overdue };
      });

    setDueClients(clientsForList);
  }, [allClients]);

  // Adicionar cliente
  const handleAddClient = (clientData) => {
    const newClient = {
      ...clientData,
      id: Date.now(),
      nome_cliente: clientData.nome,
      parcelas_pagas: 0, // 🔑 ESSA LINHA GARANTE QUE ELE ENTRE NA LISTA
    };

    setAllClients(prevClients => [...prevClients, newClient]);
    setIsFormVisible(false);
  };

  // Marcar parcela como paga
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

      {/* Lógica para mostrar o formulário ou o botão de adicionar */}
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

      {/* Lista com todos os clientes cadastrados */}
      <article className="card">
        <h3>Todos os Clientes Cadastrados</h3>
        <ul>
          {allClients.length > 0 ? (
            allClients.map(c => (
              <li key={c.id}>
                {c.nome_cliente} - {c.descricao} (Pagas: {c.parcelas_pagas}/{c.total_parcelas})
              </li>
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
