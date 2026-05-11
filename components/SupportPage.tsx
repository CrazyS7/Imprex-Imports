import React from 'react';

const SupportPage: React.FC = () => {
  return (
    <main className="flex-grow container mx-auto px-4 py-12 max-w-4xl animate-fade-in-up">
      <div className="bg-white p-8 md:p-12 rounded-sm border border-gray-100 shadow-sm">
        <h1 className="text-3xl md:text-4xl font-black uppercase tracking-tighter mb-8">Suporte</h1>
        <div className="space-y-6 text-gray-600 leading-relaxed font-medium">
          <p>
            Estamos aqui para ajudar. Se você tiver alguma dúvida sobre pedidos, entregas ou devoluções,
            nossa equipe de suporte está pronta para atendê-lo.
          </p>
          <div className="mt-8">
            <h2 className="text-xl font-black uppercase text-black mb-4">Dúvidas Frequentes (FAQ)</h2>
            <ul className="list-disc pl-6 space-y-4">
              <li><strong>Como rastrear meu pedido?</strong> O código de rastreio será enviado para o seu e-mail após a confirmação do pagamento.</li>
              <li><strong>Qual o prazo de entrega?</strong> O prazo varia de acordo com a sua região, geralmente de 5 a 15 dias úteis.</li>
              <li><strong>Posso devolver um produto?</strong> Sim, você tem até 7 dias após o recebimento para solicitar a devolução.</li>
            </ul>
          </div>
        </div>
      </div>
    </main>
  );
};

export default SupportPage;
