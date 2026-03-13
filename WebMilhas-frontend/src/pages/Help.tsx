import { useState } from 'react';
import { AppLayout } from '@/components/AppLayout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';
import { MessageCircle, Send, HelpCircle, Mail, Phone } from 'lucide-react';
import { useTranslation } from 'react-i18next';

const faqItems = [
  {
    question: 'Como funciona a compra de milhas?',
    answer: 'Você escolhe o anúncio de milhas desejado, entra em contato com o vendedor através do chat, negocia os termos e finaliza a transação. A WebMilhas facilita a comunicação entre compradores e vendedores.'
  },
  {
    question: 'É seguro comprar milhas aqui?',
    answer: 'Sim! Todos os vendedores passam por verificação e contamos com sistema de avaliações. Recomendamos sempre verificar a reputação do vendedor antes de fechar negócio.'
  },
  {
    question: 'Como vender minhas milhas?',
    answer: 'Basta criar um anúncio informando a quantidade de milhas, programa de fidelidade e preço desejado. Compradores interessados entrarão em contato com você.'
  },
  {
    question: 'Quais programas de fidelidade são aceitos?',
    answer: 'Aceitamos milhas dos principais programas: LATAM Pass, Smiles, TudoAzul, Livelo, Esfera e outros programas nacionais e internacionais.'
  },
  {
    question: 'Como funciona a emissão de passagens?',
    answer: 'Para anúncios de trechos, o vendedor utiliza suas milhas para emitir a passagem em seu nome. Você fornece seus dados e ele realiza a emissão diretamente.'
  },
  {
    question: 'Posso cancelar uma negociação?',
    answer: 'Sim, você pode cancelar uma negociação a qualquer momento antes da conclusão. Após a emissão da passagem ou transferência das milhas, o cancelamento segue as políticas de cada programa.'
  },
  {
    question: 'Como entro em contato com o suporte?',
    answer: 'Você pode usar o chatbot abaixo, enviar um e-mail para suporte@webmilhas.com.br ou ligar para nossa central de atendimento.'
  }
];

interface ChatMessage {
  role: 'user' | 'assistant';
  content: string;
}

export default function Help() {
  const { t } = useTranslation();
  const [showChat, setShowChat] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([
    { role: 'assistant', content: 'Olá! 👋 Sou o assistente virtual da WebMilhas. Como posso ajudar você hoje?' }
  ]);
  const [inputMessage, setInputMessage] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleSendMessage = async () => {
    if (!inputMessage.trim() || isLoading) return;

    const userMessage = inputMessage.trim();
    setInputMessage('');
    setMessages(prev => [...prev, { role: 'user', content: userMessage }]);
    setIsLoading(true);

    // Simulated bot responses based on keywords
    setTimeout(() => {
      let response = 'Desculpe, não entendi sua pergunta. Pode reformular ou consultar nosso FAQ acima?';
      
      const lowerMessage = userMessage.toLowerCase();
      
      if (lowerMessage.includes('milha') && lowerMessage.includes('comprar')) {
        response = 'Para comprar milhas, navegue pelos anúncios disponíveis, escolha o que melhor atende suas necessidades e entre em contato com o vendedor pelo chat. Verifique sempre a reputação do vendedor antes de fechar negócio!';
      } else if (lowerMessage.includes('vender')) {
        response = 'Para vender suas milhas, clique em "Criar Anúncio" no menu, preencha as informações sobre quantidade, programa e preço, e aguarde interessados entrarem em contato!';
      } else if (lowerMessage.includes('segur')) {
        response = 'A WebMilhas prioriza a segurança! Verificamos vendedores, temos sistema de avaliações e chat integrado. Sempre confira a reputação antes de negociar.';
      } else if (lowerMessage.includes('preço') || lowerMessage.includes('valor')) {
        response = 'Os preços são definidos pelos vendedores. Recomendamos comparar diferentes anúncios para encontrar o melhor custo-benefício!';
      } else if (lowerMessage.includes('obrigad') || lowerMessage.includes('valeu')) {
        response = 'Por nada! 😊 Estou aqui para ajudar. Tem mais alguma dúvida?';
      } else if (lowerMessage.includes('oi') || lowerMessage.includes('olá') || lowerMessage.includes('ola')) {
        response = 'Olá! Como posso ajudar você hoje? Pode me perguntar sobre compra/venda de milhas, segurança, ou qualquer outra dúvida!';
      }

      setMessages(prev => [...prev, { role: 'assistant', content: response }]);
      setIsLoading(false);
    }, 1000);
  };

  return (
    <AppLayout title="Central de Ajuda">
      <div className="container max-w-4xl mx-auto px-4 py-6 space-y-6">
        {/* Header */}
        <div className="text-center space-y-2">
          <HelpCircle className="h-12 w-12 mx-auto text-primary" />
          <h1 className="text-2xl font-bold">Como podemos ajudar?</h1>
          <p className="text-muted-foreground">
            Encontre respostas nas perguntas frequentes ou converse com nosso assistente
          </p>
        </div>

        {/* FAQ Section */}
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Perguntas Frequentes</CardTitle>
          </CardHeader>
          <CardContent>
            <Accordion type="single" collapsible className="w-full">
              {faqItems.map((item, index) => (
                <AccordionItem key={index} value={`item-${index}`}>
                  <AccordionTrigger className="text-left">
                    {item.question}
                  </AccordionTrigger>
                  <AccordionContent className="text-muted-foreground">
                    {item.answer}
                  </AccordionContent>
                </AccordionItem>
              ))}
            </Accordion>
          </CardContent>
        </Card>

        {/* Chatbot Section */}
        <Card>
          <CardHeader>
            <CardTitle className="text-lg flex items-center gap-2">
              <MessageCircle className="h-5 w-5" />
              Assistente Virtual
            </CardTitle>
          </CardHeader>
          <CardContent>
            {!showChat ? (
              <div className="text-center space-y-4">
                <p className="text-muted-foreground">
                  Não encontrou o que procurava? Converse com nosso assistente virtual!
                </p>
                <Button onClick={() => setShowChat(true)} className="gap-2">
                  <MessageCircle className="h-4 w-4" />
                  Iniciar Conversa
                </Button>
              </div>
            ) : (
              <div className="space-y-4">
                {/* Chat Messages */}
                <div className="h-64 overflow-y-auto space-y-3 p-3 bg-muted/30 rounded-lg">
                  {messages.map((msg, index) => (
                    <div
                      key={index}
                      className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
                    >
                      <div
                        className={`max-w-[80%] rounded-lg px-3 py-2 ${
                          msg.role === 'user'
                            ? 'bg-primary text-primary-foreground'
                            : 'bg-card border'
                        }`}
                      >
                        {msg.content}
                      </div>
                    </div>
                  ))}
                  {isLoading && (
                    <div className="flex justify-start">
                      <div className="bg-card border rounded-lg px-3 py-2">
                        <span className="animate-pulse">Digitando...</span>
                      </div>
                    </div>
                  )}
                </div>

                {/* Input */}
                <div className="flex gap-2">
                  <Input
                    placeholder="Digite sua mensagem..."
                    value={inputMessage}
                    onChange={(e) => setInputMessage(e.target.value)}
                    onKeyDown={(e) => e.key === 'Enter' && handleSendMessage()}
                    disabled={isLoading}
                  />
                  <Button onClick={handleSendMessage} disabled={isLoading || !inputMessage.trim()}>
                    <Send className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Contact Options */}
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Outras formas de contato</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid gap-4 sm:grid-cols-2">
              <Button variant="outline" className="h-auto py-4 flex flex-col gap-2">
                <Mail className="h-5 w-5" />
                <span className="font-medium">E-mail</span>
                <span className="text-xs text-muted-foreground">suporte@webmilhas.com.br</span>
              </Button>
              <Button variant="outline" className="h-auto py-4 flex flex-col gap-2">
                <Phone className="h-5 w-5" />
                <span className="font-medium">Telefone</span>
                <span className="text-xs text-muted-foreground">(11) 4000-0000</span>
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </AppLayout>
  );
}
