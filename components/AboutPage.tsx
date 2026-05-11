import React from 'react';

const AboutPage: React.FC = () => {
  return (
    <main className="flex-grow container mx-auto px-4 py-12 max-w-4xl animate-fade-in-up">
      <div className="bg-white p-8 md:p-12 rounded-sm border border-gray-100 shadow-sm">
        <h1 className="text-3xl md:text-4xl font-black uppercase tracking-tighter mb-8">Sobre Nós</h1>
        <div className="space-y-6 text-gray-600 leading-relaxed font-medium">
          <p>
            Bem-vindo à Envazzy, o seu destino definitivo para produtos exclusivos e de alta qualidade.
            Nossa missão é conectar você às melhores tendências globais com um serviço de excelência.
          </p>
          <p>
            Fundada com a visão de revolucionar o comércio eletrônico, a Envazzy seleciona rigorosamente
            cada item de nosso catálogo para garantir que você receba apenas o melhor.
          </p>
          <p>
            Acreditamos que a tecnologia e o design devem andar de mãos dadas para proporcionar uma
            experiência de compra inesquecível. Obrigado por escolher a Envazzy.
          </p>
        </div>
      </div>
    </main>
  );
};

export default AboutPage;
