
import React, { useState, useEffect, useCallback } from 'react';
import { fetchEconomicIndicators } from './services/geminiService';
import { ExchangeRates, ConversionState, CurrencyUnit } from './types';
import CurrencyInput from './components/CurrencyInput';

const App: React.FC = () => {
  const [rates, setRates] = useState<ExchangeRates | null>(null);
  const [loading, setLoading] = useState(true);
  const [values, setValues] = useState<ConversionState>({
    CLP: '',
    USD: '',
    UF: '',
    UTM: '',
  });

  const loadRates = useCallback(async () => {
    setLoading(true);
    const fetchedRates = await fetchEconomicIndicators();
    setRates(fetchedRates);
    setLoading(false);
  }, []);

  useEffect(() => {
    loadRates();
  }, [loadRates]);

  /**
   * Formatea un número al estilo chileno: 1.234.567,89
   */
  const formatNumber = (num: number, decimals: number = 2): string => {
    if (isNaN(num) || !isFinite(num)) return '';
    
    // El locale 'de-DE' (Alemán) usa exactamente el mismo formato que Chile: 1.000,00
    // Es más consistente en navegadores que 'es-CL' para este propósito específico.
    return new Intl.NumberFormat('de-DE', {
      minimumFractionDigits: 0,
      maximumFractionDigits: decimals,
    }).format(num);
  };

  /**
   * Convierte un string con formato chileno (1.000,50) a un número de JS (1000.50)
   */
  const parseInput = (val: string): number => {
    // Eliminamos puntos de miles y cambiamos la coma decimal por punto
    const normalized = val.replace(/\./g, '').replace(',', '.');
    return parseFloat(normalized);
  };

  const handleUpdate = (unit: CurrencyUnit, val: string) => {
    if (!rates) return;

    // Si el usuario borra todo, limpiamos los campos
    if (val === '') {
      setValues({ CLP: '', USD: '', UF: '', UTM: '' });
      return;
    }

    const numValue = parseInput(val);
    
    if (isNaN(numValue)) {
      // Si no es un número válido pero tiene contenido (ej: solo una coma), 
      // mantenemos el valor actual en el campo que se está editando
      setValues(prev => ({ ...prev, [unit]: val }));
      return;
    }

    let clpBase = 0;
    if (unit === 'CLP') clpBase = numValue;
    else if (unit === 'USD') clpBase = numValue / rates.clp_to_usd;
    else if (unit === 'UF') clpBase = numValue / rates.clp_to_uf;
    else if (unit === 'UTM') clpBase = numValue / rates.clp_to_utm;

    setValues({
      CLP: unit === 'CLP' ? val : formatNumber(clpBase, 0),
      USD: unit === 'USD' ? val : formatNumber(clpBase * rates.clp_to_usd, 2),
      UF: unit === 'UF' ? val : formatNumber(clpBase * rates.clp_to_uf, 2),
      UTM: unit === 'UTM' ? val : formatNumber(clpBase * rates.clp_to_utm, 2),
    });
  };

  return (
    <div className="min-h-screen relative flex flex-col items-center justify-center p-4 font-sans selection:bg-blue-100">
      {/* Fondo con imagen bancaria profesional */}
      <div 
        className="fixed inset-0 z-0 bg-cover bg-center"
        style={{ backgroundImage: `url('https://images.unsplash.com/photo-1554469384-e58fac16e23a?ixlib=rb-4.0.3&auto=format&fit=crop&w=1920&q=80')` }}
      >
        <div className="absolute inset-0 bg-gradient-to-br from-blue-900/95 to-slate-900/90 backdrop-blur-[3px]"></div>
      </div>

      <main className="relative z-10 w-full max-w-2xl bg-white/95 backdrop-blur-md rounded-2xl shadow-2xl overflow-hidden border border-white/20">
        <div className="bg-blue-800 p-6 text-white text-center border-b border-blue-700">
          <h1 className="text-3xl font-bold tracking-tight mb-2">Convertidor Económico</h1>
          <p className="text-blue-100 opacity-90 text-sm">Indicadores oficiales actualizados para Chile</p>
          {rates && (
            <div className="mt-4 inline-flex items-center gap-2 bg-blue-700/50 px-4 py-1.5 rounded-full text-xs font-semibold">
              <span className="w-2.5 h-2.5 bg-green-400 rounded-full animate-pulse"></span>
              Última actualización: {rates.lastUpdated}
            </div>
          )}
        </div>

        <div className="p-8">
          {loading ? (
            <div className="flex flex-col items-center justify-center py-16 space-y-4">
              <div className="w-12 h-12 border-4 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
              <p className="text-slate-600 font-medium animate-pulse">Consultando indicadores del Banco Central...</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-6">
              <CurrencyInput
                label="Peso Chileno"
                unit="CLP"
                value={values.CLP}
                icon="fa-solid fa-coins"
                onChange={(v) => handleUpdate('CLP', v)}
              />
              <CurrencyInput
                label="Dólar Americano"
                unit="USD"
                value={values.USD}
                icon="fa-solid fa-dollar-sign"
                onChange={(v) => handleUpdate('USD', v)}
              />
              <CurrencyInput
                label="Unidad de Fomento"
                unit="UF"
                value={values.UF}
                icon="fa-solid fa-building-columns"
                onChange={(v) => handleUpdate('UF', v)}
              />
              <CurrencyInput
                label="Unidad Tributaria"
                unit="UTM"
                value={values.UTM}
                icon="fa-solid fa-file-invoice-dollar"
                onChange={(v) => handleUpdate('UTM', v)}
              />
            </div>
          )}

          {rates && !loading && (
            <div className="mt-10 p-5 bg-blue-50/50 rounded-xl border border-blue-100/50">
              <h3 className="text-[11px] font-bold text-blue-800/60 uppercase tracking-widest mb-4 flex items-center gap-2">
                <i className="fa-solid fa-chart-line"></i> Valores de Referencia Hoy
              </h3>
              <div className="grid grid-cols-3 gap-4 text-center">
                <div className="group transition-transform hover:scale-105">
                  <p className="text-[10px] text-slate-500 uppercase mb-1">USD (Dólar)</p>
                  <p className="font-bold text-blue-900 text-lg">${formatNumber(1 / rates.clp_to_usd, 2)}</p>
                </div>
                <div className="group transition-transform hover:scale-105 border-x border-blue-200/50">
                  <p className="text-[10px] text-slate-500 uppercase mb-1">UF</p>
                  <p className="font-bold text-blue-900 text-lg">${formatNumber(1 / rates.clp_to_uf, 2)}</p>
                </div>
                <div className="group transition-transform hover:scale-105">
                  <p className="text-[10px] text-slate-500 uppercase mb-1">UTM</p>
                  <p className="font-bold text-blue-900 text-lg">${formatNumber(1 / rates.clp_to_utm, 2)}</p>
                </div>
              </div>
            </div>
          )}

          <div className="mt-8 flex justify-center">
            <button
              onClick={loadRates}
              className="flex items-center gap-2 px-8 py-2.5 bg-slate-900 text-white rounded-xl hover:bg-slate-800 transition-all active:scale-95 shadow-xl shadow-slate-200 text-sm font-bold"
            >
              <i className="fa-solid fa-arrows-rotate"></i> Actualizar Tasas
            </button>
          </div>
        </div>

        {rates && rates.sources.length > 0 && (
          <div className="bg-slate-50/80 px-8 py-4 border-t border-slate-100 flex items-center justify-between">
            <div className="flex gap-4">
              {rates.sources.slice(0, 2).map((source, idx) => (
                <a 
                  key={idx} 
                  href={source.uri} 
                  target="_blank" 
                  rel="noopener noreferrer"
                  className="text-[10px] text-blue-600 hover:text-blue-800 font-medium flex items-center gap-1.5"
                >
                  <i className="fa-solid fa-building text-[9px]"></i> {source.title.split('-')[0].trim()}
                </a>
              ))}
            </div>
            <span className="text-[10px] text-slate-400 italic">Información para fines contables y financieros</span>
          </div>
        )}
      </main>

      <footer className="relative z-10 mt-8 text-white/40 text-[11px] text-center font-medium tracking-wide uppercase">
        <p>Sistema de Conversión Multi-Unidad Chile &bull; v2.0</p>
      </footer>
    </div>
  );
};

export default App;
