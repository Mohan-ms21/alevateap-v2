import OnboardingChatbot from '../OnboardingChatbot';
import { useState } from 'react';

export default function OnboardingChatbotExample() {
  const [isMinimized, setIsMinimized] = useState(false);

  return (
    <div className="h-screen w-full bg-background p-8">
      <p className="text-muted-foreground">The chatbot appears in the bottom-right corner</p>
      <OnboardingChatbot 
        isOpen={true}
        isMinimized={isMinimized}
        onToggleMinimize={() => setIsMinimized(!isMinimized)}
        onClose={() => console.log('Chatbot closed')}
      />
    </div>
  );
}
