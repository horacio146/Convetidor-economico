
import React from 'react';
import { CurrencyUnit } from '../types';

interface CurrencyInputProps {
  label: string;
  unit: CurrencyUnit;
  value: string;
  onChange: (value: string) => void;
  icon: string;
}

const CurrencyInput: React.FC<CurrencyInputProps> = ({ label, unit, value, onChange, icon }) => {
  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    // Permite números, puntos (miles) y comas (decimales)
    const val = e.target.value.replace(/[^0-9,.]/g, '');
    onChange(val);
  };

  return (
    <div className="flex flex-col mb-2">
      <label className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-2 flex items-center gap-2">
        <i className={`${icon} text-blue-600`}></i> {label}
      </label>
      <div className="relative group">
        <input
          type="text"
          inputMode="decimal"
          value={value}
          onChange={handleChange}
          placeholder="0,00"
          className="w-full px-4 py-3.5 bg-slate-50 border border-slate-200 rounded-xl shadow-inner focus:ring-2 focus:ring-blue-500 focus:bg-white focus:border-transparent outline-none transition-all text-xl font-bold text-slate-800 placeholder:text-slate-300"
        />
        <div className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 font-black text-xs tracking-tighter bg-slate-200/50 px-2 py-1 rounded">
          {unit}
        </div>
      </div>
    </div>
  );
};

export default CurrencyInput;
