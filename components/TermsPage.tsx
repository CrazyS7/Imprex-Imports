import React from 'react';

const TermsPage: React.FC = () => {
  return (
    <main className="flex-grow container mx-auto px-4 py-12 max-w-4xl animate-fade-in-up">
      <div className="bg-white p-8 md:p-12 rounded-sm border border-gray-100 shadow-sm">
        <h1 className="text-3xl md:text-4xl font-black uppercase tracking-tighter mb-8">Termos de Uso</h1>
        <div className="space-y-6 text-gray-600 leading-relaxed font-medium">
          <p>
            Ao acessar e utilizar a plataforma Envazzy, você concorda com os seguintes termos e condições.
            Recomendamos a leitura atenta antes de realizar qualquer transação.
          </p>
          <h2 className="text-xl font-black uppercase text-black mt-8 mb-4">1. Aceitação dos Termos</h2>
          <p>
            A utilização dos serviços oferecidos pela Envazzy implica na aceitação integral destes Termos de Uso.
            Caso não concorde, solicitamos que não utilize nossa plataforma.
          </p>
          <h2 className="text-xl font-black uppercase text-black mt-8 mb-4">2. Privacidade e Segurança</h2>
          <p>
            Seus dados pessoais são tratados com o mais alto nível de segurança e confidencialidade.
            Não compartilhamos informações com terceiros sem consentimento prévio.
          </p>
          <h2 className="text-xl font-black uppercase text-black mt-8 mb-4">3. Compras e Pagamentos</h2>
          <p>
            Todas as transações são processadas em ambiente seguro. A Envazzy reserva-se o direito de cancelar
            pedidos em caso de suspeita de fraude ou inconsistência de dados.
          </p>
        </div>
      </div>
    </main>
  );
};

export default TermsPage;
