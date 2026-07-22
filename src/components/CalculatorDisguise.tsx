import React, { useState } from 'react';
import { Eye } from 'lucide-react';

interface CalculatorDisguiseProps {
  onUnlock: () => void;
}

export const CalculatorDisguise: React.FC<CalculatorDisguiseProps> = ({ onUnlock }) => {
  const [display, setDisplay] = useState<string>('0');
  const [expression, setExpression] = useState<string>('');
  const [pinSequence, setPinSequence] = useState<string>('');

  const handleNumClick = (num: string) => {
    setDisplay(prev => (prev === '0' ? num : prev + num));
    setExpression(prev => prev + num);
    
    // Check for secret unlock PIN (e.g. "1234" or "9999")
    const newSeq = (pinSequence + num).slice(-4);
    setPinSequence(newSeq);
    if (newSeq === '1234' || newSeq === '9999') {
      onUnlock();
    }
  };

  const handleOpClick = (op: string) => {
    setExpression(prev => prev + ' ' + op + ' ');
    setDisplay('0');
  };

  const handleClear = () => {
    setDisplay('0');
    setExpression('');
    setPinSequence('');
  };

  const handleEquals = () => {
    try {
      // Evaluate basic arithmetic
      const sanitized = expression.replace(/×/g, '*').replace(/÷/g, '/');
      // Simple safe eval
      const res = Function(`'use strict'; return (${sanitized})`)();
      setDisplay(String(res));
      setExpression('');
    } catch {
      setDisplay('Error');
    }
  };

  // Long press = button to reveal secret exit
  let pressTimer: any = null;
  const handleEqualsStart = () => {
    pressTimer = setTimeout(() => {
      onUnlock();
    }, 1500);
  };

  const handleEqualsEnd = () => {
    if (pressTimer) clearTimeout(pressTimer);
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-950 flex flex-col items-center justify-center p-4">
      <div className="w-full max-w-sm bg-slate-900 border border-slate-800 rounded-3xl p-5 shadow-2xl space-y-4">
        {/* Disguise Bar */}
        <div className="flex items-center justify-between text-slate-400 text-xs px-2">
          <span className="font-mono text-[11px] text-slate-500">Standard Scientific Calculator v2.4</span>
          <button 
            onClick={onUnlock} 
            className="p-1 text-slate-600 hover:text-slate-400"
            title="Secret exit"
          >
            <Eye className="w-4 h-4 opacity-40" />
          </button>
        </div>

        {/* Display Screen */}
        <div className="bg-slate-950 border border-slate-800 rounded-2xl p-4 text-right space-y-1">
          <div className="text-slate-500 text-xs font-mono h-4 overflow-x-auto">
            {expression || ' '}
          </div>
          <div className="text-3xl font-mono font-bold text-white tracking-wider overflow-x-auto">
            {display}
          </div>
        </div>

        {/* Keypad */}
        <div className="grid grid-cols-4 gap-2 text-lg font-mono">
          <button onClick={handleClear} className="p-4 rounded-xl bg-slate-800 text-amber-400 font-bold active:bg-slate-700">C</button>
          <button onClick={() => handleOpClick('÷')} className="p-4 rounded-xl bg-slate-800 text-sky-400 font-bold active:bg-slate-700">÷</button>
          <button onClick={() => handleOpClick('×')} className="p-4 rounded-xl bg-slate-800 text-sky-400 font-bold active:bg-slate-700">×</button>
          <button onClick={() => handleOpClick('-')} className="p-4 rounded-xl bg-slate-800 text-sky-400 font-bold active:bg-slate-700">−</button>

          <button onClick={() => handleNumClick('7')} className="p-4 rounded-xl bg-slate-950 text-white font-bold active:bg-slate-800">7</button>
          <button onClick={() => handleNumClick('8')} className="p-4 rounded-xl bg-slate-950 text-white font-bold active:bg-slate-800">8</button>
          <button onClick={() => handleNumClick('9')} className="p-4 rounded-xl bg-slate-950 text-white font-bold active:bg-slate-800">9</button>
          <button onClick={() => handleOpClick('+')} className="p-4 rounded-xl bg-slate-800 text-sky-400 font-bold active:bg-slate-700">+</button>

          <button onClick={() => handleNumClick('4')} className="p-4 rounded-xl bg-slate-950 text-white font-bold active:bg-slate-800">4</button>
          <button onClick={() => handleNumClick('5')} className="p-4 rounded-xl bg-slate-950 text-white font-bold active:bg-slate-800">5</button>
          <button onClick={() => handleNumClick('6')} className="p-4 rounded-xl bg-slate-950 text-white font-bold active:bg-slate-800">6</button>

          {/* Equals spanning double row */}
          <button
            onClick={handleEquals}
            onMouseDown={handleEqualsStart}
            onMouseUp={handleEqualsEnd}
            onTouchStart={handleEqualsStart}
            onTouchEnd={handleEqualsEnd}
            className="row-span-2 p-4 rounded-xl bg-[#FF9933] text-slate-950 font-black text-2xl flex items-center justify-center active:bg-amber-600 shadow-lg"
          >
            =
          </button>

          <button onClick={() => handleNumClick('1')} className="p-4 rounded-xl bg-slate-950 text-white font-bold active:bg-slate-800">1</button>
          <button onClick={() => handleNumClick('2')} className="p-4 rounded-xl bg-slate-950 text-white font-bold active:bg-slate-800">2</button>
          <button onClick={() => handleNumClick('3')} className="p-4 rounded-xl bg-slate-950 text-white font-bold active:bg-slate-800">3</button>

          <button onClick={() => handleNumClick('0')} className="col-span-2 p-4 rounded-xl bg-slate-950 text-white font-bold active:bg-slate-800">0</button>
          <button onClick={() => handleNumClick('.')} className="p-4 rounded-xl bg-slate-950 text-white font-bold active:bg-slate-800">.</button>
        </div>

        <p className="text-[10px] text-center text-slate-600 pt-1">
          Tip: Type "1234" or long-press "=" for 2s to open ProtectMesh.
        </p>
      </div>
    </div>
  );
};
