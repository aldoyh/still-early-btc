export interface PriceData {
  btcUsd: number
  usdArs: number
  arsUsd: number
}

export interface InfluencerPrediction {
  id: string
  name: string
  prediction: number
  timeframe: string
  confidence: "High" | "Medium" | "Low" | "Meme"
}

export interface DefiProtocol {
  id: string
  name: string
  apr: number
  link: string
}

export interface SalaryData {
  salary: number
  type: "USD" | "ARS"
  percentage: number
}
