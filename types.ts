
export type CurrencyUnit = 'CLP' | 'USD' | 'UF' | 'UTM';

export interface ExchangeRates {
  clp_to_usd: number;
  clp_to_uf: number;
  clp_to_utm: number;
  lastUpdated: string;
  sources: { title: string; uri: string }[];
}

export interface ConversionState {
  CLP: string;
  USD: string;
  UF: string;
  UTM: string;
}
