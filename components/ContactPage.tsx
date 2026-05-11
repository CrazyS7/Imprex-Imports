import React from 'react';

const ContactPage: React.FC = () => {
  return (
    <main className="flex-grow container mx-auto px-4 py-12 max-w-4xl animate-fade-in-up">
      <div className="bg-white p-8 md:p-12 rounded-sm border border-gray-100 shadow-sm">
        <h1 className="text-3xl md:text-4xl font-black uppercase tracking-tighter mb-8">Fale Conosco</h1>
        <div className="space-y-6 text-gray-600 leading-relaxed font-medium">
          <p>
            Queremos ouvir você. Entre em contato conosco através dos nossos canais de atendimento.
          </p>
          <div className="mt-8 space-y-4">
            <div className="p-6 border border-gray-100 rounded-sm">
              <h2 className="text-xl font-black uppercase text-black mb-2">E-mail</h2>
              <p>contato@envazzy.com</p>
            </div>
            <div className="p-6 border border-gray-100 rounded-sm">
              <h2 className="text-xl font-black uppercase text-black mb-2">Telefone</h2>
              <p>+55 (11) 99999-9999</p>
            </div>
            <div className="p-6 border border-gray-100 rounded-sm">
              <h2 className="text-xl font-black uppercase text-black mb-2">Horário de Atendimento</h2>
              <p>Segunda a Sexta, das 9h às 18h</p>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
};

export default ContactPage;
