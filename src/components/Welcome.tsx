import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Sparkles, Brain, GraduationCap, ChevronRight } from 'lucide-react';

interface WelcomeProps {
  username: string;
  onComplete: () => void;
}

export function Welcome({ username, onComplete }: WelcomeProps) {
  const [step, setStep] = useState(0);

  const steps = [
    {
      icon: <Sparkles className="w-12 h-12 text-indigo-400" />,
      title: `Welcome, ${username}`,
      desc: "Oxer Mini isn't just another chatbot. It's an advanced AI engine built with a single, unyielding purpose."
    },
    {
      icon: <Brain className="w-12 h-12 text-indigo-400" />,
      title: "Strictly Educational",
      desc: "I am programmed exclusively to help you study, prepare for exams, and learn. Idle chitchat is strictly prohibited."
    },
    {
      icon: <GraduationCap className="w-12 h-12 text-indigo-400" />,
      title: "Your Academic Guardian",
      desc: "If you mention an upcoming exam, I will hold you accountable. I will push you to succeed, even if it means scolding you to get back to your books. Let's build your future."
    }
  ];

  return (
    <div className="flex h-screen w-full bg-zinc-950 items-center justify-center p-4 font-sans relative overflow-hidden">
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-indigo-600/10 rounded-full blur-[150px] pointer-events-none" />

      <div className="max-w-md w-full z-10 flex flex-col items-center text-center">
        <AnimatePresence mode="wait">
          <motion.div
            key={step}
            initial={{ opacity: 0, y: 20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -20, scale: 0.95 }}
            transition={{ duration: 0.5, ease: "easeOut" }}
            className="flex flex-col items-center min-h-[280px]"
          >
            <div className="w-24 h-24 bg-indigo-500/10 rounded-[32px] flex items-center justify-center mb-8 border border-indigo-500/20 shadow-[0_0_40px_rgba(99,102,241,0.2)]">
              {steps[step]?.icon}
            </div>
            
            <h1 className="text-3xl md:text-4xl font-display font-semibold text-zinc-100 tracking-tight mb-4">
              {steps[step]?.title}
            </h1>

            <p className="text-zinc-400 text-lg leading-relaxed px-4">
              {steps[step]?.desc}
            </p>
          </motion.div>
        </AnimatePresence>

        <div className="mt-8 w-full flex flex-col items-center gap-8">
          <div className="flex gap-2">
            {steps.map((_, i) => (
              <div 
                key={i} 
                className={`w-2 h-2 rounded-full transition-all duration-300 ${i === step ? 'bg-indigo-500 w-6' : 'bg-zinc-700'}`}
              />
            ))}
          </div>

          <button
            onClick={() => {
              if (step < steps.length - 1) {
                setStep(s => s + 1);
              } else {
                onComplete();
              }
            }}
            className="w-full max-w-[220px] bg-indigo-600 hover:bg-indigo-500 text-white rounded-2xl py-4 font-medium flex items-center justify-center gap-2 transition-all active:scale-[0.95] shadow-lg shadow-indigo-500/20"
          >
            {step < steps.length - 1 ? 'Next' : 'Enter Workspace'}
            <ChevronRight className="w-5 h-5" />
          </button>
        </div>
      </div>
    </div>
  );
}
