"use client"

import { useState, useEffect, createContext, useContext } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Slider } from "@/components/ui/slider"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import {
  RefreshCw,
  TrendingUp,
  TrendingDown,
  ExternalLink,
  Plus,
  Edit,
  Trash2,
  Globe,
  AlertTriangle,
  Wallet,
  Key,
  Building,
  Zap,
  Brain,
  Hash,
  FileText,
  Calculator,
} from "lucide-react"
import Image from "next/image"
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion"
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts"

interface InfluencerPrediction {
  id: string
  name: string
  prediction: number
  confidence: "High" | "Medium" | "Low"
  timeframe: string
  source?: string
}

interface PriceData {
  btcUsd: number
  usdArs: number
  arsUsd: number
  btcChange24h?: number
}

interface ChartDataPoint {
  date: string
  price: number
  timestamp: number
}

interface WalletData {
  id: string
  name: string
  description: string
  category: "CEX" | "DEX" | "Hardware"
  icon: string
  url: string // Added URL field for wallet links
}

interface ProjectionData {
  name: string
  prediction: number
  totalValue: number
}

const translations = {
  en: {
    title: "STILL EARLY BTC",
    whyStillEarly: "Why Still Early BTC?",
    whyStillEarlySubtitle: "Understanding Argentina's demographic challenge and Bitcoin's opportunity",
    pensionSystemTitle: "Why you can't depend on traditional retirement",
    pensionSystemText1:
      "The current pension system depends on contributions from working-age people to support retirees.",
    pensionSystemText2:
      "In Argentina, there are fewer and fewer young people per elderly adult, making this scheme unsustainable.",
    pensionSystemText3:
      "Today the dependency ratio is 50.7%: each working-age person supports more than half a dependent.",
    pensionSystemText4: "It is estimated that by 2050, 1 in 5 Argentines will be over 65 years old.",
    pensionSystemText5:
      "Furthermore, the funds are managed by the State: there is no guarantee that future governments, regardless of their political orientation, will manage them responsibly.",
    pensionSystemText6:
      "Bitcoin positions itself as a decentralized alternative to secure your future and that of future generations.",
    populationPyramidTitle: "Argentina Population Pyramid 2025",
    populationPyramidSubtitle: "46,988,958 inhabitants",
    priceTracking: "Price Tracking",
    influencerPredictions: "Influencer Predictions",
    investmentCalculator: "Investment Calculator",
    profitProjections: "Profit Projections",
    riskDisclaimer: "Risk Disclaimer & Education",
    recommendedWallets: "Recommended Wallets",
    cexWallets: "CEX (Custodial)",
    dexWallets: "DEX (Non-Custodial)",
    hardwareWallets: "Hardware (Physical Self-Custody)",
    addPrediction: "Add Prediction",
    viewSource: "View Source",
    refresh: "Refresh",
    apply: "Apply",
    cancel: "Cancel",
    edit: "Edit",
    delete: "Delete",
    selectCurrency: "Select Currency",
    monthlyIncome: "Monthly Income",
    investmentPercentage: "Investment Percentage",
    monthlyInvestment: "Monthly Investment",
    yearlyInvestment: "Yearly Investment",
    btcEquivalent: "BTC Equivalent",
    riskTitle: "Important: Investment Risks & Market Psychology",
    defiRisks: "Risks of DeFi",
    wbtcRisks: "Risks of WBTC",
    custodyRisks: "Self-Custody Risks",
    marketPsychology: "Market Psychology",
    legalDisclaimer: "Legal Disclaimer",
    visitWallet: "Visit Wallet",
    currentBitcoinPrice: "Current Bitcoin price",
    usdToArs: "US Dollar to Argentine Peso",
    blueDollarRate: "Blue dollar rate",
    bitcoinInArs: "Bitcoin in Argentine Pesos",
    basedOnMonthlyInvestment: "Based on your monthly investment of",
    bitcoinPriceChart: "Bitcoin Price Chart",
    last5Years: "Last 5 years",
    basedOnInvestment: "",
    months: "months",
    equivalent: "Equivalent",
    monthlyBtcAccumulation: "Monthly BTC Accumulation",
    projectionDescription: "Future value of your investment based on influencer predictions",
  },
  es: {
    title: "STILL EARLY BTC",
    whyStillEarly: "¿Por qué Still Early BTC?",
    whyStillEarlySubtitle: "Entendiendo el desafío demográfico de Argentina y la oportunidad de Bitcoin",
    pensionSystemTitle: "Por qué no podés depender de una jubilación tradicional",
    pensionSystemText1:
      "El sistema de pensiones actual depende del aporte de las personas en edad laboral para sostener a los jubilados.",
    pensionSystemText2:
      "En Argentina, hay cada vez menos jóvenes por adulto mayor, lo que hace insostenible este esquema.",
    pensionSystemText3:
      "Hoy la relación de dependencia es de 50,7%: cada persona en edad laboral sostiene a más de medio dependiente.",
    pensionSystemText4: "Se estima que hacia 2050, 1 de cada 5 argentinos tendrá más de 65 años.",
    pensionSystemText5:
      "Además, los fondos son administrados por el Estado: no hay garantía de que futuros gobiernos, independientemente de su signo político, los gestionen con responsabilidad.",
    pensionSystemText6:
      "Bitcoin se posiciona como una alternativa descentralizada para que asegures tu futuro y el de las próximas generaciones.",
    populationPyramidTitle: "Pirámide Poblacional Argentina 2025",
    populationPyramidSubtitle: "46,988,958 habitantes",
    priceTracking: "Seguimiento de Precios",
    influencerPredictions: "Predicciones de Influencers",
    investmentCalculator: "Calculadora de Inversión",
    profitProjections: "Proyecciones de Ganancias",
    riskDisclaimer: "Descargo de Riesgos y Educación",
    recommendedWallets: "Wallets Recomendadas",
    cexWallets: "CEX (Custodial)",
    dexWallets: "DEX (No Custodial)",
    hardwareWallets: "Hardware (Autocustodia Física)",
    addPrediction: "Agregar Predicción",
    viewSource: "Ver Fuente",
    refresh: "Actualizar",
    apply: "Aplicar",
    cancel: "Cancelar",
    edit: "Editar",
    delete: "Eliminar",
    selectCurrency: "Seleccionar Moneda",
    monthlyIncome: "Ingresos Mensuales",
    investmentPercentage: "Porcentaje de Inversión",
    monthlyInvestment: "Inversión Mensual",
    yearlyInvestment: "Inversión Anual",
    btcEquivalent: "Equivalente en BTC",
    riskTitle: "Importante: Riesgos de Inversión y Psicología del Mercado",
    defiRisks: "Riesgos de DeFi",
    wbtcRisks: "Riesgos de WBTC",
    custodyRisks: "Riesgos de Autocustodia",
    marketPsychology: "Psicología del Mercado",
    legalDisclaimer: "Descargo Legal",
    visitWallet: "Visitar Wallet",
    currentBitcoinPrice: "Precio actual de Bitcoin",
    usdToArs: "Dólar estadounidense a peso argentino",
    blueDollarRate: "Cotización dólar blue",
    bitcoinInArs: "Bitcoin en pesos argentinos",
    basedOnMonthlyInvestment: "Basado en tu inversión mensual de",
    bitcoinPriceChart: "Gráfico de Precio de Bitcoin",
    last5Years: "Últimos 5 años",
    basedOnInvestment: "",
    months: "meses",
    equivalent: "Equivalente",
    monthlyBtcAccumulation: "Acumulación mensual de BTC",
    projectionDescription: "Valor futuro de tu inversión basado en predicciones de influencers",
  },
}

const LanguageContext = createContext<{ language: "en" | "es"; setLanguage: (lang: "en" | "es") => void }>({
  language: "es",
  setLanguage: () => {},
})

const useLanguage = () => useContext(LanguageContext)

const populationData = [
  { ageGroup: "0-4", men: 1.297, women: 1.236 },
  { ageGroup: "5-9", men: 1.729, women: 1.643 },
  { ageGroup: "10-14", men: 1.918, women: 1.813 },
  { ageGroup: "15-19", men: 1.847, women: 1.747 },
  { ageGroup: "20-24", men: 1.77, women: 1.692 },
  { ageGroup: "25-29", men: 1.773, women: 1.706 },
  { ageGroup: "30-34", men: 1.778, women: 1.719 },
  { ageGroup: "35-39", men: 1.674, women: 1.625 },
  { ageGroup: "40-44", men: 1.602, women: 1.572 },
  { ageGroup: "45-49", men: 1.536, women: 1.511 },
  { ageGroup: "50-54", men: 1.3, women: 1.314 },
  { ageGroup: "55-59", men: 1.089, women: 1.13 },
  { ageGroup: "60-64", men: 0.988, women: 1.05 },
  { ageGroup: "65-69", men: 0.846, women: 0.949 },
  { ageGroup: "70-74", men: 0.67, women: 0.823 },
  { ageGroup: "75-79", men: 0.475, women: 0.659 },
  { ageGroup: "80-84", men: 0.278, women: 0.459 },
  { ageGroup: "85-89", men: 0.132, women: 0.27 },
  { ageGroup: "90-94", men: 0.047, women: 0.125 },
  { ageGroup: "95-99", men: 0.011, women: 0.039 },
  { ageGroup: "100+", men: 0.002, women: 0.007 },
]

const PopulationPyramid = () => {
  const { language } = useLanguage()
  const t = translations[language]

  const maxValue = Math.max(...populationData.map((d) => Math.max(d.men, d.women)))
  const totalPopulation = populationData.reduce((sum, data) => sum + data.men + data.women, 0)

  return (
    <div className="w-full">
      <div className="flex items-center justify-center mb-4">
        <div className="flex-1 text-center">
          <span className="text-sm font-medium text-muted-foreground">{language === "es" ? "Hombres" : "Men"}</span>
        </div>
        <div className="w-12"></div>
        <div className="flex-1 text-center">
          <span className="text-sm font-medium text-muted-foreground">{language === "es" ? "Mujeres" : "Women"}</span>
        </div>
      </div>

      <div className="space-y-1">
        {populationData
          .slice()
          .reverse()
          .map((data, index) => (
            <div key={data.ageGroup} className="flex items-center justify-center text-xs">
              {/* Men (left side) */}
              <div className="flex-1 flex justify-end pr-2">
                <div
                  className="bg-primary h-4 animate-grow-from-center hover:bg-primary/80 transition-colors cursor-pointer relative group"
                  style={{
                    width: `${(data.men / maxValue) * 100}%`,
                    animationDelay: `${index * 50}ms`,
                  }}
                  title={`${data.ageGroup} ${language === "es" ? "Hombres" : "Men"}: ${((data.men / totalPopulation) * 100).toFixed(1)}%`}
                >
                  <div className="absolute bottom-full left-1/2 transform -translate-x-1/2 mb-2 px-2 py-1 bg-black text-white text-xs rounded opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap z-10">
                    {data.ageGroup} {language === "es" ? "Hombres" : "Men"}:{" "}
                    {((data.men / totalPopulation) * 100).toFixed(1)}%
                  </div>
                </div>
              </div>

              {/* Age group label */}
              <div className="w-12 text-center text-xs text-muted-foreground font-mono">{data.ageGroup}</div>

              {/* Women (right side) */}
              <div className="flex-1 flex justify-start pl-2">
                <div
                  className="bg-primary h-4 animate-grow-from-center hover:bg-primary/80 transition-colors cursor-pointer relative group"
                  style={{
                    width: `${(data.women / maxValue) * 100}%`,
                    animationDelay: `${index * 50}ms`,
                  }}
                  title={`${data.ageGroup} ${language === "es" ? "Mujeres" : "Women"}: ${((data.women / totalPopulation) * 100).toFixed(1)}%`}
                >
                  <div className="absolute bottom-full left-1/2 transform -translate-x-1/2 mb-2 px-2 py-1 bg-black text-white text-xs rounded opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap z-10">
                    {data.ageGroup} {language === "es" ? "Mujeres" : "Women"}:{" "}
                    {((data.women / totalPopulation) * 100).toFixed(1)}%
                  </div>
                </div>
              </div>
            </div>
          ))}
      </div>
      <p className="text-xs text-muted-foreground mt-4 text-center">
        {language === "es" ? "Fuente: " : "Source: "}
        <a
          href="https://population-pyramid.net/de/pp/argentinien"
          target="_blank"
          rel="noopener noreferrer"
          className="text-primary hover:underline"
        >
          {language === "es" ? "Naciones Unidas" : "United Nations"}
        </a>
      </p>
    </div>
  )
}

export default function BitcoinDashboard() {
  const [language, setLanguage] = useState<"en" | "es">("es")
  const t = translations[language]

  const [prices, setPrices] = useState<PriceData>({
    btcUsd: 0,
    usdArs: 0,
    btcChange24h: 0,
  })
  const [loading, setLoading] = useState(true)
  const [salaryType, setSalaryType] = useState<"USD" | "ARS">("USD")
  const [salaryAmount, setSalaryAmount] = useState(1000)
  const [investmentPercentage, setInvestmentPercentage] = useState(5)
  const [lastUpdated, setLastUpdated] = useState<Date | null>(null)
  const [error, setError] = useState<string | null>(null)
  const initialPredictions: InfluencerPrediction[] = [
    {
      id: "1",
      name: "Michael Saylor",
      prediction: 5000000,
      timeframe: "2035",
      confidence: "High" as const,
      source:
        "https://m.economictimes.com/news/international/us/bitcoin-price-to-reach-5-million-michael-saylor-says-it-will-soon-become-unaffordable-cites-three-major-reasons/articleshow/118277332.cms",
    },
    {
      id: "2",
      name: "Robert Kiyosaki",
      prediction: 1000000,
      timeframe: "2030",
      confidence: "High" as const,
      source:
        "https://www.financemagnates.com/trending/kiyosaki-predicts-bitcoin-at-1-million-by-2030-as-economic-crisis-looms-how-high-can-btc-price-go/",
    },
    {
      id: "3",
      name: "ARK Invest (Cathie Wood)",
      prediction: 1500000,
      timeframe: "2035",
      confidence: "High" as const,
      source: "https://cointelegraph.com/news/bitcoin-odds-1-5-m-increase-institutionalization-cathie-wood",
    },
  ]
  const [predictions, setPredictions] = useState<InfluencerPrediction[]>(initialPredictions)
  const [editingPrediction, setEditingPrediction] = useState<InfluencerPrediction | null>(null)
  const [isAddingPrediction, setIsAddingPrediction] = useState(false)
  const [newPrediction, setNewPrediction] = useState({
    name: "",
    prediction: 0,
    timeframe: "",
    confidence: "Medium" as const,
    source: "",
  })
  const [newProtocol, setNewProtocol] = useState({ name: "", apr: 0, website: "" })
  const [editingProtocol, setEditingProtocol] = useState<any>(null)
  const [isAddingProtocol, setIsAddingProtocol] = useState(false)

  const [chartPeriod] = useState<string>("1825") // 5 years fixed
  const chartPeriods = [
    { value: "30", label: "30D", days: 30 },
    { value: "365", label: "1Y", days: 365 },
    { value: "1095", label: "3Y", days: 1095 },
    { value: "1825", label: "5Y", days: 1825 },
  ]

  const [wallets] = useState<WalletData[]>([
    // CEX Wallets
    {
      id: "1",
      name: "Eluter",
      description: "Exclusiva para empresas, permite custodiar BTC y cuentas en múltiples monedas.",
      category: "CEX",
      icon: "/eluter.png", // Using real logo instead of emoji
      url: "https://eluter.com",
    },
    {
      id: "2",
      name: "Coinbase",
      description: "Exchange regulado en EE. UU. que ofrece custodia simple de BTC.",
      category: "CEX",
      icon: "/coinbase.png", // Using real logo instead of emoji
      url: "https://www.coinbase.com",
    },
    {
      id: "3",
      name: "Binance",
      description: "Custodia de BTC integrada al exchange más grande del mundo.",
      category: "CEX",
      icon: "/binance.png", // Using real logo instead of emoji
      url: "https://www.binance.com",
    },
    // DEX Wallets
    {
      id: "4",
      name: "Muun",
      description: "Wallet móvil enfocada en Bitcoin y Lightning con gran usabilidad.",
      category: "DEX",
      icon: "/muun.png", // Using real logo instead of emoji
      url: "https://muun.com",
    },
    {
      id: "5",
      name: "Electrum",
      description: "Ligera y confiable, da control total al usuario sobre sus claves privadas.",
      category: "DEX",
      icon: "/electrum.png", // Using real logo instead of emoji
      url: "https://electrum.org",
    },
    {
      id: "6",
      name: "BlueWallet",
      description: "Sencilla y potente para BTC y Lightning, ideal en móviles.",
      category: "DEX",
      icon: "/bluewallet.png", // Using real logo instead of emoji
      url: "https://bluewallet.io",
    },
    // Hardware Wallets - Removed Coldcard as requested
    {
      id: "7",
      name: "Trezor",
      description: "Hardware wallet pionera en seguridad para BTC y cripto.",
      category: "Hardware",
      icon: "/trezor.png", // Using real logo instead of emoji
      url: "https://trezor.io",
    },
    {
      id: "8",
      name: "Ledger",
      description: "Dispositivo físico para resguardar BTC con compatibilidad multi-cripto.",
      category: "Hardware",
      icon: "/ledger.png", // Using real logo instead of emoji
      url: "https://www.ledger.com",
    },
  ])

  const [chartData, setChartData] = useState<Array<{ date: string; price: number }>>([])
  const [chartLoading, setChartLoading] = useState(true)

  useEffect(() => {
    const savedPredictions = localStorage.getItem("btc-predictions")
    const savedProtocols = localStorage.getItem("salary-data")

    // Check if we have old predictions format and reset if needed
    if (savedPredictions) {
      const parsed = JSON.parse(savedPredictions)
      // If we find old predictions (PlanB, etc.), clear them and use new ones
      const hasOldPredictions = parsed.some(
        (p: any) => p.name === "PlanB" || p.name === "Cathie Wood" || p.name === "Elon Musk",
      )
      if (!hasOldPredictions) {
        setPredictions(parsed)
      }
      // If has old predictions, keep the new default ultra-bullish ones
    }
  }, [])

  useEffect(() => {
    const savedPredictions = localStorage.getItem("influencerPredictions")
    if (savedPredictions) {
      const parsed = JSON.parse(savedPredictions)
      // Check if saved predictions have sources - if not, use new default predictions
      const hasSourcesInSaved = parsed.some((p: InfluencerPrediction) => p.source)
      if (!hasSourcesInSaved) {
        setPredictions(initialPredictions)
        localStorage.setItem("influencerPredictions", JSON.stringify(initialPredictions))
      } else {
        setPredictions(parsed)
      }
    }

    const savedSalary = localStorage.getItem("salary-data")
    if (savedSalary) {
      const data = JSON.parse(savedSalary)
      setSalaryAmount(data.salary)
      setSalaryType(data.type)
      setInvestmentPercentage(data.percentage)
    }
  }, [])

  const fetchChartData = async () => {
    try {
      setChartLoading(true)
      console.log("[v0] Fetching Bitcoin chart data...")

      const response = await fetch(
        "https://api.coingecko.com/api/v3/coins/bitcoin/market_chart?vs_currency=usd&days=180",
      )

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`)
      }

      const data = await response.json()
      console.log("[v0] Chart data received:", data.prices?.length, "points")

      if (data.prices && Array.isArray(data.prices)) {
        const formattedData = data.prices.map(([timestamp, price]: [number, number]) => ({
          date: new Date(timestamp).toLocaleDateString("en-US", {
            month: "short",
            year: "numeric",
          }),
          price: Math.round(price),
        }))

        // Sample every 7th point to reduce chart density
        const sampledData = formattedData.filter((_, index) => index % 7 === 0)
        setChartData(sampledData)
      }
    } catch (error) {
      console.error("[v0] Error fetching chart data:", error)
      // Generate fallback data for 180 days
      const fallbackData = []
      const endDate = new Date()
      const startPrice = 45000
      const endPrice = prices.btcUsd || 111734

      for (let i = 0; i < 26; i++) {
        // ~26 weeks for 180 days
        const date = new Date(endDate.getTime() - (180 - i * 7) * 24 * 60 * 60 * 1000)
        const progress = i / 25
        const price = Math.round(
          startPrice +
            (endPrice - startPrice) * progress +
            Math.sin(progress * Math.PI * 4) * 8000 +
            Math.random() * 4000 -
            2000,
        )

        fallbackData.push({
          date: date.toLocaleDateString("en-US", { month: "short", year: "numeric" }),
          price: Math.max(price, 20000),
        })
      }
      setChartData(fallbackData)
    } finally {
      setChartLoading(false)
    }
  }

  const fetchPrices = async () => {
    setLoading(true)
    setError(null)
    try {
      const [btcResponse, arsResponse] = await Promise.all([
        fetch("https://api.coingecko.com/api/v3/simple/price?ids=bitcoin&vs_currencies=usd&include_24hr_change=true"),
        fetch("https://dolarapi.com/v1/dolares/blue").catch(() =>
          fetch("https://api.exchangerate.host/latest?base=USD&symbols=ARS"),
        ),
      ])

      const btcData = await btcResponse.json()
      let arsData

      try {
        arsData = await arsResponse.json()
      } catch {
        arsData = { venta: 1200 }
      }

      const btcPrice = btcData.bitcoin?.usd || 0
      const btcChange = btcData.bitcoin?.usd_24h_change || 0
      const arsRate = arsData.venta || arsData.rates?.ARS || 1200

      setPrices({
        btcUsd: btcPrice,
        usdArs: arsRate,
        arsUsd: 1 / arsRate,
        btcChange24h: btcChange,
      })
      setLastUpdated(new Date())
    } catch (error) {
      console.error("Error fetching prices:", error)
      setError("Failed to fetch prices")
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchPrices()
    fetchChartData() // Adding chart data fetch
    const interval = setInterval(() => {
      fetchPrices()
      fetchChartData() // Refresh chart data every 2 minutes
    }, 120000)
    return () => clearInterval(interval)
  }, [])

  useEffect(() => {
    localStorage.setItem("btc-predictions", JSON.stringify(predictions))
  }, [predictions])

  useEffect(() => {
    localStorage.setItem(
      "salary-data",
      JSON.stringify({
        salary: salaryAmount,
        type: salaryType,
        percentage: investmentPercentage,
      }),
    )
  }, [salaryAmount, salaryType, investmentPercentage])

  const projectionData = predictions.map((prediction) => {
    const monthlyInvestment = (salaryAmount * investmentPercentage) / 100
    const currentYear = new Date().getFullYear()
    const targetYear = Number.parseInt(prediction.timeframe) || currentYear + 1
    const yearsToTarget = Math.max(1, targetYear - currentYear)
    const monthsToTarget = yearsToTarget * 12

    let totalInvested = monthlyInvestment * monthsToTarget
    if (salaryType === "ARS") {
      totalInvested = totalInvested * prices.usdArs
    }

    const currentPrice = salaryType === "USD" ? prices.btcUsd : prices.btcUsd * prices.usdArs
    const btcAccumulated = totalInvested / currentPrice
    const futureValue = btcAccumulated * prediction.prediction

    return {
      name: prediction.name,
      prediction: prediction.prediction,
      totalValue: futureValue,
    }
  })

  const handleRefresh = async () => {
    setLoading(true)
    const event = new Event("refresh")
    window.dispatchEvent(event)
  }

  const handleAddPrediction = () => {
    if (newPrediction.name && newPrediction.prediction && newPrediction.timeframe) {
      const prediction: InfluencerPrediction = {
        id: Date.now().toString(),
        name: newPrediction.name,
        prediction: newPrediction.prediction,
        timeframe: newPrediction.timeframe,
        confidence: newPrediction.confidence,
        source: newPrediction.source || undefined,
      }
      setPredictions([...predictions, prediction])
      setNewPrediction({ name: "", prediction: 0, timeframe: "", confidence: "Medium", source: "" })
      setIsAddingPrediction(false)
    }
  }

  const handleEditPrediction = (prediction: InfluencerPrediction) => {
    setEditingPrediction(prediction)
  }

  const handleUpdatePrediction = () => {
    if (editingPrediction) {
      setPredictions(predictions.map((p) => (p.id === editingPrediction.id ? editingPrediction : p)))
      setEditingPrediction(null)
    }
  }

  const handleDeletePrediction = (id: string) => {
    setPredictions(predictions.filter((p) => p.id !== id))
  }

  const resetPredictionForm = () => {
    setNewPrediction({ name: "", prediction: 0, timeframe: "", confidence: "Medium", source: "" })
    setIsAddingPrediction(false)
  }

  return (
    <LanguageContext.Provider value={{ language, setLanguage }}>
      <div className="min-h-screen bg-background text-foreground p-4 space-y-6 animate-fade-in">
        <header className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Image
              src="/btclogo.png"
              alt="Bitcoin Logo"
              width={40}
              height={40}
              className="rounded-full animate-spin-slow shadow-lg shadow-primary/50"
            />
            <div>
              <h1 className="text-3xl font-bold text-primary">{t.title}</h1>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => setLanguage(language === "en" ? "es" : "en")}
              className="flex items-center gap-2 bg-transparent hover:bg-primary/20 hover:text-primary hover:border-primary"
            >
              <Globe className="h-4 w-4" />
              {language === "en" ? "ES" : "EN"}
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={() => {
                fetchPrices()
              }}
              disabled={loading}
              className="flex items-center gap-2 bg-transparent hover:bg-primary/20 hover:text-primary hover:border-primary"
            >
              <RefreshCw className={`h-4 w-4 ${loading ? "animate-spin" : ""}`} />
              {t.refresh}
            </Button>
          </div>
        </header>

        <section>
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <TrendingUp className="h-5 w-5" />
                {t.whyStillEarly}
              </CardTitle>
              <p className="text-sm text-muted-foreground">{t.whyStillEarlySubtitle}</p>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                {/* Left column - Population Pyramid */}
                <div className="space-y-4">
                  <div className="text-center mb-6">
                    <h3 className="text-lg font-semibold mb-2">{t.populationPyramidTitle}</h3>
                    <p className="text-sm text-muted-foreground">{t.populationPyramidSubtitle}</p>
                  </div>
                  <PopulationPyramid />
                </div>

                {/* Right column - Pension system explanation */}
                <div className="flex flex-col justify-center space-y-4">
                  <h3 className="text-lg font-semibold text-primary mb-4">{t.pensionSystemTitle}</h3>
                  <div className="space-y-3 text-sm text-muted-foreground">
                    <p>{t.pensionSystemText1}</p>
                    <p>{t.pensionSystemText2}</p>
                    <p className="font-medium text-foreground">{t.pensionSystemText3}</p>
                    <p>{t.pensionSystemText4}</p>
                    <p>{t.pensionSystemText5}</p>
                    <div className="bg-primary/10 p-4 rounded-lg border border-primary/20 mt-4">
                      <p className="font-medium text-primary">{t.pensionSystemText6}</p>
                    </div>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </section>

        {/* Price Tracking Section */}
        <section className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <TrendingUp className="h-5 w-5" />
                {t.priceTracking}
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="max-w-7xl mx-auto">
                <div className="grid grid-cols-3 gap-4">
                  {/* Left column - Price cards stacked */}
                  <div className="col-span-1 space-y-4">
                    {/* BTC/USD Card */}
                    <div className="bg-[#0D0D0D] rounded-2xl p-4 shadow-lg">
                      <h3 className="text-sm font-medium text-white mb-2">BTC/USD</h3>
                      <div className="text-2xl font-bold text-[#FFA500] mb-1">
                        {loading ? "..." : `$${prices.btcUsd.toLocaleString()}`}
                      </div>
                      <p className="text-xs text-gray-400 mb-2">{t.currentBitcoinPrice}</p>
                      {!loading && prices.btcChange24h !== undefined && (
                        <div
                          className={`flex items-center gap-1 text-xs ${
                            prices.btcChange24h >= 0 ? "text-green-500" : "text-red-500"
                          }`}
                        >
                          {prices.btcChange24h >= 0 ? (
                            <TrendingUp className="h-3 w-3" />
                          ) : (
                            <TrendingDown className="h-3 w-3" />
                          )}
                          {Math.abs(prices.btcChange24h).toFixed(2)}%
                        </div>
                      )}
                    </div>

                    {/* USD/ARS Card */}
                    <div className="bg-[#0D0D0D] rounded-2xl p-4 shadow-lg">
                      <h3 className="text-sm font-medium text-white mb-2">USD/ARS</h3>
                      <div className="text-2xl font-bold text-white mb-1">
                        {loading ? "..." : `$${prices.usdArs.toFixed(2)}`}
                      </div>
                      <p className="text-xs text-gray-400 mb-1">{t.usdToArs}</p>
                      <p className="text-xs text-gray-500">{t.blueDollarRate}</p>
                    </div>

                    {/* BTC/ARS Card */}
                    <div className="bg-[#0D0D0D] rounded-2xl p-4 shadow-lg">
                      <h3 className="text-sm font-medium text-white mb-2">BTC/ARS</h3>
                      <div className="text-2xl font-bold text-white mb-1">
                        {loading ? "..." : `$${(prices.btcUsd * prices.usdArs).toLocaleString()}`}
                      </div>
                      <p className="text-xs text-gray-400 mb-1">{t.bitcoinInArs}</p>
                      <p className="text-xs text-gray-500">
                        {loading ? "..." : `≈ ₿1 = ARS$${(prices.btcUsd * prices.usdArs).toFixed(0)}`}
                      </p>
                    </div>
                  </div>

                  {/* Right side - Bitcoin Chart */}
                  <div className="col-span-2">
                    <div className="bg-black rounded-2xl p-6 shadow-lg h-full">
                      <h3 className="text-lg font-semibold text-white mb-4">Bitcoin Price Chart (180 Days)</h3>
                      {chartLoading ? (
                        <div className="flex items-center justify-center h-64">
                          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-[#FFA500]"></div>
                        </div>
                      ) : (
                        <div className="h-64">
                          <ResponsiveContainer width="100%" height="100%">
                            <LineChart data={chartData}>
                              <CartesianGrid strokeDasharray="3 3" stroke="#333" />
                              <XAxis dataKey="date" stroke="#666" fontSize={12} interval="preserveStartEnd" />
                              <YAxis
                                stroke="#666"
                                fontSize={12}
                                tickFormatter={(value) => `$${(value / 1000).toFixed(0)}k`}
                              />
                              <Tooltip
                                contentStyle={{
                                  backgroundColor: "#1a1a1a",
                                  border: "1px solid #333",
                                  borderRadius: "8px",
                                  color: "#fff",
                                }}
                                formatter={(value: number) => [`$${value.toLocaleString()}`, "Price"]}
                                labelStyle={{ color: "#FFA500" }}
                              />
                              <Line
                                type="monotone"
                                dataKey="price"
                                stroke="#FFA500"
                                strokeWidth={2}
                                dot={false}
                                activeDot={{ r: 4, fill: "#FFA500" }}
                              />
                            </LineChart>
                          </ResponsiveContainer>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </section>

        {/* Influencer Predictions */}
        <section>
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle className="flex items-center gap-2">
                  <TrendingUp className="h-5 w-5" />
                  {t.influencerPredictions}
                </CardTitle>
                <Dialog open={isAddingPrediction} onOpenChange={setIsAddingPrediction}>
                  <DialogTrigger asChild>
                    <Button size="sm" className="flex items-center gap-2">
                      <Plus className="h-4 w-4" />
                      {t.addPrediction}
                    </Button>
                  </DialogTrigger>
                  <DialogContent>
                    <DialogHeader>
                      <DialogTitle>{t.addPrediction}</DialogTitle>
                    </DialogHeader>
                    <div className="space-y-4">
                      <div>
                        <Label htmlFor="pred-name">Influencer Name</Label>
                        <Input
                          id="pred-name"
                          value={newPrediction.name}
                          onChange={(e) => setNewPrediction({ ...newPrediction, name: e.target.value })}
                          placeholder="e.g., Michael Saylor"
                        />
                      </div>
                      <div>
                        <Label htmlFor="pred-price">Price Prediction (USD)</Label>
                        <Input
                          id="pred-price"
                          type="number"
                          value={newPrediction.prediction || ""}
                          onChange={(e) => setNewPrediction({ ...newPrediction, prediction: Number(e.target.value) })}
                          placeholder="e.g., 250000"
                        />
                      </div>
                      <div>
                        <Label htmlFor="pred-timeframe">Target Year</Label>
                        <Input
                          id="pred-timeframe"
                          value={newPrediction.timeframe}
                          onChange={(e) => setNewPrediction({ ...newPrediction, timeframe: e.target.value })}
                          placeholder="e.g., 2030"
                        />
                      </div>
                      <div>
                        <Label htmlFor="pred-source">Source Link</Label>
                        <Input
                          id="pred-source"
                          value={newPrediction.source}
                          onChange={(e) => setNewPrediction({ ...newPrediction, source: e.target.value })}
                          placeholder="https://example.com/article"
                        />
                      </div>
                      <div>
                        <Label htmlFor="pred-confidence">Confidence Level</Label>
                        <Select
                          value={newPrediction.confidence}
                          onValueChange={(value: any) => setNewPrediction({ ...newPrediction, confidence: value })}
                        >
                          <SelectTrigger>
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="High">High</SelectItem>
                            <SelectItem value="Medium">Medium</SelectItem>
                            <SelectItem value="Low">Low</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                      <div className="flex gap-2">
                        <Button onClick={handleAddPrediction} className="flex-1">
                          {t.addPrediction}
                        </Button>
                        <Button variant="outline" onClick={resetPredictionForm} className="flex-1 bg-transparent">
                          {t.cancel}
                        </Button>
                      </div>
                    </div>
                  </DialogContent>
                </Dialog>
              </div>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {predictions.map((prediction) => (
                  <div key={prediction.id} className="p-6 border border-border rounded-lg relative group bg-card">
                    {/* Edit/Delete buttons */}
                    <div className="absolute top-3 right-3 opacity-0 group-hover:opacity-100 transition-opacity flex gap-1">
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => handleEditPrediction(prediction)}
                        className="h-7 w-7 p-0 hover:bg-primary/20 hover:text-primary"
                      >
                        <Edit className="h-3 w-3" />
                      </Button>
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => handleDeletePrediction(prediction.id)}
                        className="h-7 w-7 p-0 text-destructive hover:text-destructive hover:bg-destructive/20"
                      >
                        <Trash2 className="h-3 w-3" />
                      </Button>
                    </div>

                    {/* Influencer name */}
                    <h3 className="text-lg font-semibold mb-3 pr-16">{prediction.name}</h3>

                    {/* Target price */}
                    <div className="text-2xl font-bold text-primary mb-2">
                      ${prediction.prediction.toLocaleString()}
                    </div>

                    {/* Target year */}
                    <div className="text-sm text-muted-foreground mb-4">Target Year: {prediction.timeframe}</div>

                    {/* Source button */}
                    {prediction.source && (
                      <Button
                        asChild
                        variant="outline"
                        size="sm"
                        className="w-full hover:bg-primary/20 hover:text-primary hover:border-primary bg-transparent"
                      >
                        <a
                          href={prediction.source}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="flex items-center justify-center gap-2"
                        >
                          <ExternalLink className="h-4 w-4" />
                          Ver Fuente
                        </a>
                      </Button>
                    )}
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </section>

        {/* Edit Prediction Dialog */}
        <Dialog open={!!editingPrediction} onOpenChange={() => setEditingPrediction(null)}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>{t.edit} Prediction</DialogTitle>
            </DialogHeader>
            {editingPrediction && (
              <div className="space-y-4">
                <div>
                  <Label htmlFor="edit-name">Influencer Name</Label>
                  <Input
                    id="edit-name"
                    value={editingPrediction.name}
                    onChange={(e) => setEditingPrediction({ ...editingPrediction, name: e.target.value })}
                  />
                </div>
                <div>
                  <Label htmlFor="edit-price">Price Prediction (USD)</Label>
                  <Input
                    id="edit-price"
                    type="number"
                    value={editingPrediction.prediction}
                    onChange={(e) => setEditingPrediction({ ...editingPrediction, prediction: Number(e.target.value) })}
                  />
                </div>
                <div>
                  <Label htmlFor="edit-timeframe">Target Year</Label>
                  <Input
                    id="edit-timeframe"
                    value={editingPrediction.timeframe}
                    onChange={(e) => setEditingPrediction({ ...editingPrediction, timeframe: e.target.value })}
                  />
                </div>
                <div>
                  <Label htmlFor="edit-source">Source Link</Label>
                  <Input
                    id="edit-source"
                    value={editingPrediction.source || ""}
                    onChange={(e) => setEditingPrediction({ ...editingPrediction, source: e.target.value })}
                    placeholder="https://example.com/article"
                  />
                </div>
                <div>
                  <Label htmlFor="edit-confidence">Confidence Level</Label>
                  <Select
                    value={editingPrediction.confidence}
                    onChange={(value: any) => setEditingPrediction({ ...editingPrediction, confidence: value })}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="High">High</SelectItem>
                      <SelectItem value="Medium">Medium</SelectItem>
                      <SelectItem value="Low">Low</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="flex gap-2">
                  <Button onClick={handleUpdatePrediction} className="flex-1">
                    {t.apply}
                  </Button>
                  <Button variant="outline" onClick={() => setEditingPrediction(null)} className="flex-1">
                    {t.cancel}
                  </Button>
                </div>
              </div>
            )}
          </DialogContent>
        </Dialog>

        <section>
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Calculator className="h-5 w-5" />
                {t.investmentCalculator}
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="salary-type">{t.selectCurrency}</Label>
                    <Select value={salaryType} onValueChange={(value: "USD" | "ARS") => setSalaryType(value)}>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="USD">USD</SelectItem>
                        <SelectItem value="ARS">ARS</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="salary">{t.monthlyIncome}</Label>
                    <Input
                      id="salary"
                      type="number"
                      value={salaryAmount}
                      onChange={(e) => setSalaryAmount(Number(e.target.value))}
                      placeholder="1000"
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="percentage">
                      {t.investmentPercentage}: {investmentPercentage}%
                    </Label>
                    <Slider
                      id="percentage"
                      min={0}
                      max={25}
                      step={1}
                      value={[investmentPercentage]}
                      onValueChange={(value) => setInvestmentPercentage(value[0])}
                      className="w-full"
                    />
                  </div>
                </div>

                <div className="space-y-4">
                  <div className="p-4 bg-muted/50 rounded-lg">
                    <h3 className="font-semibold mb-2">{t.monthlyInvestment}</h3>
                    <div className="text-2xl font-bold text-primary">
                      {salaryType === "USD" ? "$" : "ARS$"}
                      {((salaryAmount * investmentPercentage) / 100).toLocaleString()}
                    </div>
              
                  </div>

                  <div className="p-4 bg-muted/50 rounded-lg">
                    <h3 className="font-semibold mb-2">{t.yearlyInvestment}</h3>
                    <div className="text-2xl font-bold text-chart-2">
                      {salaryType === "USD" ? "$" : "ARS$"}
                      {(((salaryAmount * investmentPercentage) / 100) * 12).toLocaleString()}
                    </div>
                    <p className="text-sm text-muted-foreground mt-1">
                      {salaryType === "USD" ? "$" : "ARS$"}
                      {((salaryAmount * investmentPercentage) / 100).toLocaleString()} × 12 {t.months}
                    </p>
                  </div>

                  <div className="p-4 bg-muted/50 rounded-lg">
                    <h3 className="font-semibold mb-2">BTC {t.equivalent}</h3>
                    <div className="text-2xl font-bold text-orange-500">
                      ₿
                      {(
                        (salaryAmount * investmentPercentage) /
                        100 /
                        (salaryType === "USD" ? prices.btcUsd : prices.btcUsd * prices.usdArs)
                      ).toFixed(8)}
                    </div>
                    <p className="text-sm text-muted-foreground mt-1">{t.monthlyBtcAccumulation}</p>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </section>

        {/* Profit Projections */}
        <section>
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <TrendingUp className="h-5 w-5" />
                {t.profitProjections} ({salaryType})
              </CardTitle>
              <p className="text-sm text-muted-foreground">{t.projectionDescription}</p>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {projectionData.map((data, index) => {
                  const currentYear = new Date().getFullYear()
                  const targetYear = Number.parseInt(predictions[index]?.timeframe) || currentYear + 1
                  const yearsToTarget = Math.max(1, targetYear - currentYear)

                  return (
                    <div key={index} className="p-6 border border-border rounded-lg bg-muted/50">
                      <div className="flex items-center justify-between mb-4">
                        <h3 className="font-semibold text-lg">{data.name}</h3>
                        <Badge variant="outline" className="text-primary border-primary">
                          ${data.prediction.toLocaleString()}
                        </Badge>
                      </div>

                      <div className="space-y-3">
                        <div className="text-center">
                          <p className="text-sm text-muted-foreground mb-1">
                            In {yearsToTarget} year{yearsToTarget > 1 ? "s" : ""} ({predictions[index]?.timeframe})
                          </p>
                          <div className="text-2xl font-bold text-primary">
                            {salaryType === "USD" ? "$" : "ARS$"}
                            {data.totalValue.toLocaleString()}
                          </div>
                        </div>
                      </div>
                    </div>
                  )
                })}
              </div>
            </CardContent>
          </Card>
        </section>

        <section>
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Wallet className="h-5 w-5" />
                {t.recommendedWallets}
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              {/* CEX Wallets */}
              <div>
                <h3 className="text-lg font-semibold mb-3 text-primary">{t.cexWallets}</h3>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  {wallets
                    .filter((w) => w.category === "CEX")
                    .map((wallet) => (
                      <div
                        key={wallet.id}
                        className="p-4 border border-border rounded-lg hover:border-primary/50 transition-colors"
                      >
                        <div className="flex items-center gap-3 mb-2">
                          <a href={wallet.url} target="_blank" rel="noopener noreferrer" className="block">
                            <img
                              src={wallet.icon || "/placeholder.svg"}
                              alt={wallet.name}
                              className="w-8 h-8 object-contain rounded-lg border border-border hover:border-primary transition-all duration-200 hover:scale-105 p-1"
                            />
                          </a>
                          <h4 className="font-semibold">{wallet.name}</h4>
                        </div>
                        <p className="text-sm text-muted-foreground mb-3">{wallet.description}</p>
                        <Button
                          asChild
                          variant="outline"
                          size="sm"
                          className="w-full hover:bg-primary/20 hover:text-primary hover:border-primary bg-transparent"
                        >
                          <a
                            href={wallet.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="flex items-center justify-center gap-1"
                          >
                            <ExternalLink className="h-3 w-3" />
                            {t.visitWallet || "Visit Wallet"}
                          </a>
                        </Button>
                      </div>
                    ))}
                </div>
              </div>

              {/* DEX Wallets */}
              <div>
                <h3 className="text-lg font-semibold mb-3 text-primary">{t.dexWallets}</h3>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  {wallets
                    .filter((w) => w.category === "DEX")
                    .map((wallet) => (
                      <div
                        key={wallet.id}
                        className="p-4 border border-border rounded-lg hover:border-primary/50 transition-colors"
                      >
                        <div className="flex items-center gap-3 mb-2">
                          <a href={wallet.url} target="_blank" rel="noopener noreferrer" className="block">
                            <img
                              src={wallet.icon || "/placeholder.svg"}
                              alt={wallet.name}
                              className="w-8 h-8 object-contain rounded-lg border border-border hover:border-primary transition-all duration-200 hover:scale-105 p-1"
                            />
                          </a>
                          <h4 className="font-semibold">{wallet.name}</h4>
                        </div>
                        <p className="text-sm text-muted-foreground mb-3">{wallet.description}</p>
                        <Button
                          asChild
                          variant="outline"
                          size="sm"
                          className="w-full hover:bg-primary/20 hover:text-primary hover:border-primary bg-transparent"
                        >
                          <a
                            href={wallet.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="flex items-center justify-center gap-1"
                          >
                            <ExternalLink className="h-3 w-3" />
                            {t.visitWallet || "Visit Wallet"}
                          </a>
                        </Button>
                      </div>
                    ))}
                </div>
              </div>

              {/* Hardware Wallets */}
              <div>
                <h3 className="text-lg font-semibold mb-3 text-primary">{t.hardwareWallets}</h3>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  {wallets
                    .filter((w) => w.category === "Hardware")
                    .map((wallet) => (
                      <div
                        key={wallet.id}
                        className="p-4 border border-border rounded-lg hover:border-primary/50 transition-colors"
                      >
                        <div className="flex items-center gap-3 mb-2">
                          <a href={wallet.url} target="_blank" rel="noopener noreferrer" className="block">
                            <img
                              src={wallet.icon || "/placeholder.svg"}
                              alt={wallet.name}
                              className="w-8 h-8 object-contain rounded-lg border border-border hover:border-primary transition-all duration-200 hover:scale-105 p-1"
                            />
                          </a>
                          <h4 className="font-semibold">{wallet.name}</h4>
                        </div>
                        <p className="text-sm text-muted-foreground mb-3">{wallet.description}</p>
                        <Button
                          asChild
                          variant="outline"
                          size="sm"
                          className="w-full hover:bg-primary/20 hover:text-primary hover:border-primary bg-transparent"
                        >
                          <a
                            href={wallet.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="flex items-center justify-center gap-1"
                          >
                            <ExternalLink className="h-3 w-3" />
                            {t.visitWallet || "Visit Wallet"}
                          </a>
                        </Button>
                      </div>
                    ))}
                </div>
              </div>
            </CardContent>
          </Card>
        </section>

        <section className="space-y-6">
          <Card className="border-destructive/50">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-destructive">
                <AlertTriangle className="h-5 w-5" />
                {language === "en" ? "Investment Risks & Education" : "Riesgos de Inversión y Educación"}
              </CardTitle>
              <p className="text-sm text-muted-foreground mt-2">
                {language === "en"
                  ? "Click to expand each section and learn about the risks involved"
                  : "Haz clic para expandir cada sección y aprender sobre los riesgos involucrados"}
              </p>
            </CardHeader>
            <CardContent>
              <Accordion type="multiple" className="w-full space-y-2">
                {/* Prediction Risks */}
                <AccordionItem value="predictions" className="border border-border rounded-lg px-4">
                  <AccordionTrigger className="hover:no-underline">
                    <div className="flex items-center gap-2">
                      <TrendingUp className="h-4 w-4 text-primary" />
                      <span className="font-semibold">
                        {language === "en" ? "Prediction Risks" : "Riesgos de Predicciones"}
                      </span>
                    </div>
                  </AccordionTrigger>
                  <AccordionContent className="space-y-3 pt-4">
                    <p className="text-sm text-muted-foreground">
                      {language === "en"
                        ? "An influencer's prediction does not guarantee that Bitcoin's price will actually rise."
                        : "Una predicción de un influencer no asegura que realmente el precio de Bitcoin vaya a subir."}
                    </p>
                    <p className="text-sm text-muted-foreground">
                      {language === "en"
                        ? "BTC's value depends on global, regulatory and adoption factors that no one can control."
                        : "El valor de BTC depende de factores globales, regulatorios y de adopción que nadie puede controlar."}
                    </p>
                    <div className="bg-primary/10 p-3 rounded-lg">
                      <p className="text-sm">
                        {language === "en"
                          ? "We recommend studying the asset fundamentals and reading 'The Bitcoin Standard' by Saifedean Ammous"
                          : "Recomendamos estudiar los fundamentales del activo y leer El Patrón Bitcoin de Saifedean Ammous"}{" "}
                        <a
                          href="https://saifedean.com/thebitcoinstandard/"
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-primary hover:underline font-medium"
                        >
                          👉 {language === "en" ? "Download here" : "Descargar aquí"}
                        </a>
                      </p>
                    </div>
                  </AccordionContent>
                </AccordionItem>

                <AccordionItem value="custody" className="border border-border rounded-lg px-4">
                  <AccordionTrigger className="hover:no-underline">
                    <div className="flex items-center gap-2">
                      <Key className="h-4 w-4 text-green-500" />
                      <span className="font-semibold">
                        {language === "en" ? "Self-Custody Risks" : "Riesgos de Autocustodia"}
                      </span>
                    </div>
                  </AccordionTrigger>
                  <AccordionContent className="space-y-3 pt-4">
                    <ul className="space-y-2 text-sm text-muted-foreground">
                      <li className="flex items-start gap-2">
                        <span className="text-destructive mt-1">•</span>
                        {language === "en"
                          ? "You are 100% responsible for your private keys."
                          : "Eres 100% responsable de tus llaves privadas."}
                      </li>
                      <li className="flex items-start gap-2">
                        <span className="text-destructive mt-1">•</span>
                        {language === "en"
                          ? "Loss of seed phrase = irreversible loss of funds."
                          : "Pérdida de la seed phrase = pérdida irreversible de fondos."}
                      </li>
                    </ul>
                    <div className="bg-green-500/10 p-3 rounded-lg border border-green-500/20">
                      <p className="text-sm font-medium text-green-700 dark:text-green-400">
                        {language === "en"
                          ? "Remember: your bitcoins are only truly yours when you have them in self-custody."
                          : "Recuerda: tus bitcoins solamente son tuyos cuando los tienes en autocustodia."}
                      </p>
                      <p className="text-sm text-muted-foreground mt-1">
                        {language === "en"
                          ? "If you leave them on an exchange or third party, in practice you're lending them to be kept for you."
                          : "Si los dejas en un exchange o tercero, en la práctica se los estás prestando para que los guarden por vos."}
                      </p>
                    </div>
                  </AccordionContent>
                </AccordionItem>

                {/* CEX Risks */}
                <AccordionItem value="cex" className="border border-border rounded-lg px-4">
                  <AccordionTrigger className="hover:no-underline">
                    <div className="flex items-center gap-2">
                      <Building className="h-4 w-4 text-red-500" />
                      <span className="font-semibold">
                        {language === "en" ? "CEX (Custodial) Risks" : "Riesgos de CEX (Custodial)"}
                      </span>
                    </div>
                  </AccordionTrigger>
                  <AccordionContent className="space-y-3 pt-4">
                    <p className="text-sm text-muted-foreground">
                      {language === "en"
                        ? "When using exchange or fintech wallets, you trust their security, solvency and regulations."
                        : "Al usar wallets de exchanges o fintechs confías en su seguridad, solvencia y regulaciones."}
                    </p>
                    <p className="text-sm text-muted-foreground">
                      {language === "en"
                        ? "Risk of regulatory blocks, withdrawal restrictions or even bankruptcies."
                        : "Riesgo de bloqueos regulatorios, restricciones de retiros o incluso quiebras."}
                    </p>
                    <div className="bg-red-500/10 p-3 rounded-lg border border-red-500/20">
                      <p className="text-sm font-medium text-red-700 dark:text-red-400 mb-2">
                        {language === "en"
                          ? "Before investing in a CEX always check their compliance licenses:"
                          : "Antes de invertir en un CEX revisa siempre su cumplimiento con las licencias de compliance:"}
                      </p>
                      <ul className="text-sm space-y-1">
                        <li>
                          <strong>PSV</strong> - Payment Services Provider
                        </li>
                        <li>
                          <strong>MSB</strong> - Money Services Business
                        </li>
                        <li>
                          <strong>VASP</strong> - Virtual Asset Service Provider
                        </li>
                      </ul>
                      <p className="text-sm text-muted-foreground mt-2">
                        {language === "en"
                          ? "This is fundamental to reduce the risk of losing your funds."
                          : "Esto es fundamental para reducir el riesgo de perder tus fondos."}
                      </p>
                    </div>
                  </AccordionContent>
                </AccordionItem>

                {/* Quantum Computing Threat */}
                <AccordionItem value="quantum" className="border border-border rounded-lg px-4">
                  <AccordionTrigger className="hover:no-underline">
                    <div className="flex items-center gap-2">
                      <Zap className="h-4 w-4 text-purple-500" />
                      <span className="font-semibold">
                        {language === "en" ? "Quantum Computing Threat" : "Amenaza de la Computación Cuántica"}
                      </span>
                    </div>
                  </AccordionTrigger>
                  <AccordionContent className="space-y-3 pt-4">
                    <p className="text-sm text-muted-foreground">
                      {language === "en"
                        ? "Quantum computing could in the future compromise cryptographic systems (like ECC) that currently secure Bitcoin."
                        : "La computación cuántica podría en el futuro comprometer los sistemas criptográficos (como ECC) que hoy aseguran Bitcoin."}
                    </p>
                    <p className="text-sm text-muted-foreground">
                      {language === "en"
                        ? "Although still theoretical, it represents a long-term risk."
                        : "Aunque aún es teórico, representa un riesgo a largo plazo."}
                    </p>
                    <div className="bg-purple-500/10 p-3 rounded-lg">
                      <p className="text-sm">
                        {language === "en" ? "More info here" : "Más info aquí"}{" "}
                        <a
                          href="https://cointelegraph.com/explained/quantum-computing-vs-blockchain-the-truth-behind-the-hype"
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-primary hover:underline font-medium"
                        >
                          👉{" "}
                          {language === "en"
                            ? "Is quantum computing a threat to cryptocurrencies?"
                            : "¿Es la computación cuántica una amenaza para las criptomonedas?"}
                        </a>
                      </p>
                    </div>
                  </AccordionContent>
                </AccordionItem>

                {/* Market Psychology */}
                <AccordionItem value="psychology" className="border border-border rounded-lg px-4">
                  <AccordionTrigger className="hover:no-underline">
                    <div className="flex items-center gap-2">
                      <Brain className="h-4 w-4 text-indigo-500" />
                      <span className="font-semibold">
                        {language === "en" ? "Market Psychology" : "Psicología del Mercado"}
                      </span>
                    </div>
                  </AccordionTrigger>
                  <AccordionContent className="space-y-4 pt-4">
                    <p className="text-sm text-muted-foreground">
                      {language === "en"
                        ? "Learning to manage emotions during volatile market cycles is crucial for long-term success."
                        : "Aprender a manejar las emociones durante los ciclos volátiles es crucial para el éxito a largo plazo."}
                    </p>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div className="space-y-3">
                        <h4 className="font-semibold text-foreground flex items-center gap-2">
                          <Hash className="h-3 w-3" />
                          {language === "en" ? "Key Terms:" : "Términos clave:"}
                        </h4>
                        <div className="space-y-2 text-sm">
                          <div className="bg-red-500/10 p-2 rounded border border-red-500/20">
                            <strong className="text-red-600 dark:text-red-400">FUD</strong> (Fear, Uncertainty, Doubt):{" "}
                            <span className="text-muted-foreground">
                              {language === "en"
                                ? "negative sentiment, panic selling"
                                : "sentimiento negativo, ventas por miedo"}
                            </span>
                          </div>
                          <div className="bg-green-500/10 p-2 rounded border border-green-500/20">
                            <strong className="text-green-600 dark:text-green-400">FOMO</strong> (Fear of Missing Out):{" "}
                            <span className="text-muted-foreground">
                              {language === "en" ? "impulsive buying due to hype" : "compras impulsivas por hype"}
                            </span>
                          </div>
                        </div>
                      </div>

                      <div className="space-y-3">
                        <h4 className="font-semibold text-foreground flex items-center gap-2">
                          <TrendingUp className="h-3 w-3" />
                          {language === "en" ? "Market Cycles:" : "Ciclos del mercado:"}
                        </h4>
                        <div className="space-y-2 text-sm">
                          <div className="bg-green-500/10 p-2 rounded border border-green-500/20">
                            <strong className="text-green-600 dark:text-green-400">
                              {language === "en" ? "Bull Market:" : "Mercado Alcista:"}
                            </strong>{" "}
                            <span className="text-muted-foreground">
                              {language === "en"
                                ? "rising prices, general optimism"
                                : "precios en alza, optimismo general"}
                            </span>
                          </div>
                          <div className="bg-red-500/10 p-2 rounded border border-red-500/20">
                            <strong className="text-red-600 dark:text-red-400">
                              {language === "en" ? "Bear Market:" : "Mercado Bajista:"}
                            </strong>{" "}
                            <span className="text-muted-foreground">
                              {language === "en"
                                ? "falling prices, pessimism and fear"
                                : "precios a la baja, pesimismo y miedo"}
                            </span>
                          </div>
                        </div>
                      </div>
                    </div>
                  </AccordionContent>
                </AccordionItem>

                {/* Legal Disclaimer */}
                <AccordionItem value="legal" className="border border-border rounded-lg px-4">
                  <AccordionTrigger className="hover:no-underline">
                    <div className="flex items-center gap-2">
                      <FileText className="h-4 w-4 text-gray-500" />
                      <span className="font-semibold">{language === "en" ? "Legal Disclaimer" : "Descargo Legal"}</span>
                    </div>
                  </AccordionTrigger>
                  <AccordionContent className="space-y-3 pt-4">
                    <div className="bg-yellow-500/10 p-4 rounded-lg border border-yellow-500/20">
                      <ul className="space-y-2 text-sm text-muted-foreground">
                        <li className="flex items-start gap-2">
                          <span className="text-yellow-600 mt-1">•</span>
                          {language === "en"
                            ? "This calculator is educational and does not constitute investment advice."
                            : "Esta calculadora es educativa y no constituye consejo de inversión."}
                        </li>
                        <li className="flex items-start gap-2">
                          <span className="text-yellow-600 mt-1">•</span>
                          {language === "en" ? "Do Your Own Research (DYOR)." : "Haz tu propia investigación (DYOR)."}
                        </li>
                        <li className="flex items-start gap-2">
                          <span className="text-yellow-600 mt-1">•</span>
                          {language === "en"
                            ? "Past performance does not guarantee future results."
                            : "El rendimiento pasado no garantiza resultados futuros."}
                        </li>
                        <li className="flex items-start gap-2">
                          <span className="text-yellow-600 mt-1">•</span>
                          {language === "en"
                            ? "Only invest what you can afford to lose."
                            : "Invierte solo lo que puedas permitirte perder."}
                        </li>
                      </ul>
                    </div>
                  </AccordionContent>
                </AccordionItem>
              </Accordion>
            </CardContent>
          </Card>
        </section>

        <footer className="border-t border-border bg-card mt-16">
          <div className="container mx-auto px-4 py-6">
            <p className="text-center text-sm text-muted-foreground">
              Hecho por{" "}
              <a
                href="https://x.com/ArtuGrande"
                target="_blank"
                rel="noopener noreferrer"
                className="text-primary hover:underline"
              >
                @artugrande
              </a>{" "}
              con v0 desde Salta 🇦🇷
            </p>
          </div>
        </footer>
      </div>
    </LanguageContext.Provider>
  )
}
