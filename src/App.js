// frontend/src/App.js

import React, { useState, useEffect, useCallback } from 'react';
import { add, format, parseISO, isToday } from 'date-fns'; // Biblioteca para manipular datas
import ClientForm from './ClientForm';
import DueClientsList from './DueClientsList';
import './App.css'; // Supondo que você tenha um CSS básico

// A URL da API vem das variáveis de ambiente (configuradas no Render)
const API_URL = process.env.REACT_APP_API_URL;

function App() {
  const [allClients, setAllClients] = useState([]);
  const [dueClients, setDueClients] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  // Função para buscar os dados do backend
  const fetchCobrancas = useCallback(async () => {
    try {
      setError(null);
      setIsLoading(true);
      const response = await fetch(`${API_URL}/cobrancas`);
      if (!response.ok) {
        throw new Error('Não foi possível buscar os dados.');
      }
      const data = await response.json();
      setAllClients(data);
    } catch (err) {
      setError(err.message);
      console.error("Erro ao buscar cobranças:", err);
    } finally {
      setIsLoading(false);
    }
  }, []);

  // useEffect para buscar os dados iniciais
  useEffect(() => {
    fetchCobrancas();
  }, [fetchCobrancas]);

  // useEffect para filtrar os clientes com cobrança para hoje
  useEffect(() => {
    const today = new Date();
    
    const clientsDueToday = allClients.filter(client => {
      // Se todas as parcelas já foram pagas, não está mais pendente
      if (client.parcelas_pagas >= client.total_parcelas) {
        return false;
      }
      
      const startDate = parseISO(client.data_inicio);
      let nextDueDate;

      // Calcula a próxima data de vencimento
      if (client.frequencia === 'mensal') {
        nextDueDate = add(startDate, { months: client.parcelas_pagas });
      } else if (client.frequencia === 'semanal') {
        nextDueDate = add(startDate, { weeks: client.parcelas_pagas });
      } else { // 'unica' ou outros casos
        nextDueDate = startDate;
      }

      // Verifica se a data de vencimento é hoje
      return isToday(nextDueDate);
    });

    setDueClients(clientsDueToday);
  }, [allClients]); // Roda sempre que a lista de clientes for atualizada

  // Função para adicionar um novo cliente
  const handleAddClient = async (clientData) => {
    try {
      const response = await fetch(`${API_URL}/cobrancas`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(clientData),
      });
      if (!response.ok) throw new Error('Falha ao adicionar cliente.');
      
      fetchCobrancas(); // Recarrega a lista após adicionar
    } catch (err) {
      console.error("Erro ao adicionar cliente:", err);
      setError('Não foi possível adicionar o cliente.');
    }
  };

  // Função para marcar uma cobrança como paga
  const handleMarkAsPaid = async (clientId) => {
    try {
      const response = await fetch(`${API_URL}/cobrancas/${clientId}/pagar`, {
        method: 'PUT',
      });
      if (!response.ok) throw new Error('Falha ao marcar como pago.');

      fetchCobrancas(); // Recarrega a lista após o pagamento
    } catch (err) {
      console.error("Erro ao marcar como pago:", err);
      setError('Não foi possível registrar o pagamento.');
    }
  };

  return (
    <main className="container">
      <header>
        <h1>Gestor de Cobranças</h1>
      </header>
      
      {error && <p className="error-message">{error}</p>}

      {isLoading ? (
        <p>Carregando cobranças...</p>
      ) : (
        <DueClientsList clients={dueClients} onMarkAsPaid={handleMarkAsPaid} />
      )}
      
      <ClientForm onAddClient={handleAddClient} />

    </main>
  );
}

export default App;
