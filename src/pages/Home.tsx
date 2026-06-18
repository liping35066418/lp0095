import { useState, useEffect, useCallback } from 'react'
import {
  Calculator,
  Users,
  Tag,
  DollarSign,
  TrendingUp,
  TrendingDown,
  Minus,
  ShoppingBag,
  Percent,
  ArrowRight,
  Sparkles,
} from 'lucide-react'

interface NormalData {
  footTraffic: number
  salesVolume: number
  totalRevenue: number
  profit: number
}

interface PromotionData {
  footTraffic: number
  discountRate: number
  salesVolume: number
  totalRevenue: number
  profit: number
  discountCost: number
}

interface ComparisonData {
  revenueDiff: number
  revenueDiffPercent: number
  profitDiff: number
  profitDiffPercent: number
  trafficGrowth: number
  trafficGrowthPercent: number
}

interface CalculationResult {
  normal: NormalData
  promotion: PromotionData
  comparison: ComparisonData
}

export default function Home() {
  const [discountRate, setDiscountRate] = useState<number>(80)
  const [estimatedFootTraffic, setEstimatedFootTraffic] = useState<number>(500)
  const [averagePrice, setAveragePrice] = useState<number>(128)
  const [result, setResult] = useState<CalculationResult | null>(null)
  const [loading, setLoading] = useState<boolean>(false)
  const [error, setError] = useState<string>('')

  const fetchCalculation = useCallback(async () => {
    setLoading(true)
    setError('')
    try {
      const response = await fetch('/api/promotion/calculate', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          discountRate,
          estimatedFootTraffic,
          averagePrice,
        }),
      })
      const data = await response.json()
      if (data.success) {
        setResult(data.data)
      } else {
        setError(data.error || '测算失败')
      }
    } catch (err) {
      setError('网络错误，请稍后重试')
    } finally {
      setLoading(false)
    }
  }, [discountRate, estimatedFootTraffic, averagePrice])

  useEffect(() => {
    fetchCalculation()
  }, [fetchCalculation])

  const formatCurrency = (value: number): string => {
    return new Intl.NumberFormat('zh-CN', {
      style: 'currency',
      currency: 'CNY',
      minimumFractionDigits: 2,
    }).format(value)
  }

  const formatNumber = (value: number): string => {
    return new Intl.NumberFormat('zh-CN').format(value)
  }

  const formatPercent = (value: number): string => {
    const sign = value > 0 ? '+' : ''
    return `${sign}${value.toFixed(2)}%`
  }

  const getDiffIcon = (value: number) => {
    if (value > 0) return <TrendingUp className="w-4 h-4 text-emerald-500" />
    if (value < 0) return <TrendingDown className="w-4 h-4 text-red-500" />
    return <Minus className="w-4 h-4 text-gray-400" />
  }

  const getDiffColor = (value: number): string => {
    if (value > 0) return 'text-emerald-600'
    if (value < 0) return 'text-red-600'
    return 'text-gray-500'
  }

  const getDiffBg = (value: number): string => {
    if (value > 0) return 'bg-emerald-50 text-emerald-700'
    if (value < 0) return 'bg-red-50 text-red-700'
    return 'bg-gray-50 text-gray-700'
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-amber-50 via-orange-50 to-rose-50">
      <div className="container mx-auto px-4 py-8 max-w-7xl">
        <div className="text-center mb-10">
          <div className="inline-flex items-center gap-3 mb-4">
            <div className="w-14 h-14 bg-gradient-to-br from-amber-500 to-orange-600 rounded-2xl flex items-center justify-center shadow-lg">
              <Sparkles className="w-8 h-8 text-white" />
            </div>
            <h1 className="text-3xl font-bold bg-gradient-to-r from-amber-600 to-orange-600 bg-clip-text text-transparent">
              节日促销活动成本预估工具
            </h1>
          </div>
          <p className="text-gray-600 text-lg">
            线下文创门店 · 智能测算活动收益与成本
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
          <div className="bg-white rounded-2xl shadow-lg p-6 border border-amber-100">
            <div className="flex items-center gap-3 mb-6">
              <div className="w-12 h-12 bg-gradient-to-br from-amber-400 to-orange-500 rounded-xl flex items-center justify-center">
                <Percent className="w-6 h-6 text-white" />
              </div>
              <div>
                <h3 className="text-lg font-semibold text-gray-800">节日折扣比例</h3>
                <p className="text-sm text-gray-500">活动期间商品折扣</p>
              </div>
            </div>
            <div className="space-y-4">
              <div className="flex items-baseline justify-between">
                <span className="text-4xl font-bold text-amber-600">{discountRate}</span>
                <span className="text-gray-500">%</span>
              </div>
              <input
                type="range"
                min="10"
                max="100"
                value={discountRate}
                onChange={(e) => setDiscountRate(Number(e.target.value))}
                className="w-full h-2 bg-amber-100 rounded-lg appearance-none cursor-pointer accent-amber-500"
              />
              <div className="flex justify-between text-xs text-gray-400">
                <span>10%</span>
                <span>50%</span>
                <span>100%</span>
              </div>
              <div className="flex gap-2">
                {[70, 80, 85, 90].map((val) => (
                  <button
                    key={val}
                    onClick={() => setDiscountRate(val)}
                    className={`flex-1 py-2 rounded-lg text-sm font-medium transition-all ${
                      discountRate === val
                        ? 'bg-amber-500 text-white shadow-md'
                        : 'bg-amber-50 text-amber-700 hover:bg-amber-100'
                    }`}
                  >
                    {val}折
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="bg-white rounded-2xl shadow-lg p-6 border border-rose-100">
            <div className="flex items-center gap-3 mb-6">
              <div className="w-12 h-12 bg-gradient-to-br from-rose-400 to-pink-500 rounded-xl flex items-center justify-center">
                <Users className="w-6 h-6 text-white" />
              </div>
              <div>
                <h3 className="text-lg font-semibold text-gray-800">预估到店客流</h3>
                <p className="text-sm text-gray-500">活动期间预计到访人数</p>
              </div>
            </div>
            <div className="space-y-4">
              <div className="flex items-baseline justify-between">
                <span className="text-4xl font-bold text-rose-600">
                  {formatNumber(estimatedFootTraffic)}
                </span>
                <span className="text-gray-500">人</span>
              </div>
              <input
                type="range"
                min="50"
                max="2000"
                step="10"
                value={estimatedFootTraffic}
                onChange={(e) => setEstimatedFootTraffic(Number(e.target.value))}
                className="w-full h-2 bg-rose-100 rounded-lg appearance-none cursor-pointer accent-rose-500"
              />
              <div className="flex justify-between text-xs text-gray-400">
                <span>50人</span>
                <span>1000人</span>
                <span>2000人</span>
              </div>
              <div className="flex gap-2">
                {[200, 500, 800, 1000].map((val) => (
                  <button
                    key={val}
                    onClick={() => setEstimatedFootTraffic(val)}
                    className={`flex-1 py-2 rounded-lg text-sm font-medium transition-all ${
                      estimatedFootTraffic === val
                        ? 'bg-rose-500 text-white shadow-md'
                        : 'bg-rose-50 text-rose-700 hover:bg-rose-100'
                    }`}
                  >
                    {val}人
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="bg-white rounded-2xl shadow-lg p-6 border border-emerald-100">
            <div className="flex items-center gap-3 mb-6">
              <div className="w-12 h-12 bg-gradient-to-br from-emerald-400 to-teal-500 rounded-xl flex items-center justify-center">
                <Tag className="w-6 h-6 text-white" />
              </div>
              <div>
                <h3 className="text-lg font-semibold text-gray-800">商品平均售价</h3>
                <p className="text-sm text-gray-500">店内文创商品均价</p>
              </div>
            </div>
            <div className="space-y-4">
              <div className="flex items-baseline justify-between">
                <span className="text-2xl font-bold text-emerald-600">
                  ¥{formatNumber(averagePrice)}
                </span>
                <span className="text-gray-500">元/件</span>
              </div>
              <input
                type="range"
                min="20"
                max="500"
                step="5"
                value={averagePrice}
                onChange={(e) => setAveragePrice(Number(e.target.value))}
                className="w-full h-2 bg-emerald-100 rounded-lg appearance-none cursor-pointer accent-emerald-500"
              />
              <div className="flex justify-between text-xs text-gray-400">
                <span>¥20</span>
                <span>¥250</span>
                <span>¥500</span>
              </div>
              <div className="flex gap-2">
                {[68, 128, 198, 298].map((val) => (
                  <button
                    key={val}
                    onClick={() => setAveragePrice(val)}
                    className={`flex-1 py-2 rounded-lg text-sm font-medium transition-all ${
                      averagePrice === val
                        ? 'bg-emerald-500 text-white shadow-md'
                        : 'bg-emerald-50 text-emerald-700 hover:bg-emerald-100'
                    }`}
                  >
                    ¥{val}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>

        {error && (
          <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-xl text-red-600 text-center">
            {error}
          </div>
        )}

        {loading && !result && (
          <div className="text-center py-20">
            <div className="inline-block w-12 h-12 border-4 border-amber-200 border-t-amber-500 rounded-full animate-spin"></div>
            <p className="mt-4 text-gray-500">正在测算中...</p>
          </div>
        )}

        {result && !loading && (
          <div className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="bg-white rounded-xl shadow-md p-5 border-l-4 border-amber-500">
                <div className="flex items-center gap-2 text-gray-500 text-sm mb-2">
                  <ShoppingBag className="w-4 h-4" />
                  <span>活动让利成本</span>
                </div>
                <div className="text-2xl font-bold text-amber-600">
                  {formatCurrency(result.promotion.discountCost)}
                </div>
                <p className="text-xs text-gray-400 mt-1">
                  折扣优惠总金额
                </p>
              </div>

              <div className="bg-white rounded-xl shadow-md p-5 border-l-4 border-emerald-500">
                <div className="flex items-center gap-2 text-gray-500 text-sm mb-2">
                  <DollarSign className="w-4 h-4" />
                  <span>活动预估销售额</span>
                </div>
                <div className="text-2xl font-bold text-emerald-600">
                  {formatCurrency(result.promotion.totalRevenue)}
                </div>
                <p className="text-xs text-gray-400 mt-1">
                  活动期间总营收
                </p>
              </div>

              <div className="bg-white rounded-xl shadow-md p-5 border-l-4 border-rose-500">
                <div className="flex items-center gap-2 text-gray-500 text-sm mb-2">
                  <Calculator className="w-4 h-4" />
                  <span>活动预估利润</span>
                </div>
                <div className="text-2xl font-bold text-rose-600">
                  {formatCurrency(result.promotion.profit)}
                </div>
                <div className={`inline-flex items-center gap-1 text-xs px-2 py-0.5 rounded-full mt-1 ${getDiffBg(result.comparison.profitDiff)}`}>
                  {getDiffIcon(result.comparison.profitDiff)}
                  <span>{formatPercent(result.comparison.profitDiffPercent)}</span>
                </div>
              </div>

              <div className="bg-white rounded-xl shadow-md p-5 border-l-4 border-blue-500">
                <div className="flex items-center gap-2 text-gray-500 text-sm mb-2">
                  <Users className="w-4 h-4" />
                  <span>客流增长</span>
                </div>
                <div className="text-2xl font-bold text-blue-600">
                  +{formatNumber(result.comparison.trafficGrowth)}
                </div>
                <div className="inline-flex items-center gap-1 text-xs px-2 py-0.5 rounded-full bg-blue-50 text-blue-700 mt-1">
                  <TrendingUp className="w-4 h-4" />
                  <span>{formatPercent(result.comparison.trafficGrowthPercent)}</span>
                </div>
              </div>
            </div>

            <div className="bg-white rounded-2xl shadow-lg overflow-hidden">
              <div className="bg-gradient-to-r from-amber-500 to-orange-500 px-6 py-4">
                <h2 className="text-xl font-bold text-white flex items-center gap-2">
                  <Calculator className="w-6 h-6" />
                  日常营业 vs 活动期间 收益对比
                </h2>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="bg-gray-50 border-b border-gray-200">
                      <th className="px-6 py-4 text-left text-sm font-semibold text-gray-700">指标</th>
                      <th className="px-6 py-4 text-right text-sm font-semibold text-gray-500">
                        <span className="inline-flex items-center gap-2">
                          <span className="w-3 h-3 rounded-full bg-gray-400"></span>
                          日常营业
                        </span>
                      </th>
                      <th className="px-6 py-4 text-right text-sm font-semibold text-amber-600">
                        <span className="inline-flex items-center gap-2">
                          <span className="w-3 h-3 rounded-full bg-amber-500"></span>
                          节日活动
                        </span>
                      </th>
                      <th className="px-6 py-4 text-right text-sm font-semibold text-gray-700">差值</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100">
                    <tr className="hover:bg-gray-50 transition-colors">
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          <div className="w-9 h-9 bg-blue-50 rounded-lg flex items-center justify-center">
                            <Users className="w-5 h-5 text-blue-500" />
                          </div>
                          <div>
                            <p className="font-medium text-gray-800">到店客流</p>
                            <p className="text-xs text-gray-400">到访人数</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4 text-right">
                        <span className="text-lg font-semibold text-gray-600">
                          {formatNumber(result.normal.footTraffic)}
                        </span>
                        <span className="text-sm text-gray-400 ml-1">人</span>
                      </td>
                      <td className="px-6 py-4 text-right">
                        <span className="text-lg font-semibold text-amber-600">
                          {formatNumber(result.promotion.footTraffic)}
                        </span>
                        <span className="text-sm text-amber-400 ml-1">人</span>
                      </td>
                      <td className="px-6 py-4 text-right">
                        <span className={`inline-flex items-center gap-1 font-medium ${getDiffColor(result.comparison.trafficGrowth)}`}>
                          {getDiffIcon(result.comparison.trafficGrowth)}
                          +{formatNumber(result.comparison.trafficGrowth)}人
                          <span className="text-sm">({formatPercent(result.comparison.trafficGrowthPercent)})</span>
                        </span>
                      </td>
                    </tr>

                    <tr className="hover:bg-gray-50 transition-colors">
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          <div className="w-9 h-9 bg-purple-50 rounded-lg flex items-center justify-center">
                            <ShoppingBag className="w-5 h-5 text-purple-500" />
                          </div>
                          <div>
                            <p className="font-medium text-gray-800">预计销量</p>
                            <p className="text-xs text-gray-400">成交商品件数</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4 text-right">
                        <span className="text-lg font-semibold text-gray-600">
                          {formatNumber(result.normal.salesVolume)}
                        </span>
                        <span className="text-sm text-gray-400 ml-1">件</span>
                      </td>
                      <td className="px-6 py-4 text-right">
                        <span className="text-lg font-semibold text-amber-600">
                          {formatNumber(result.promotion.salesVolume)}
                        </span>
                        <span className="text-sm text-amber-400 ml-1">件</span>
                      </td>
                      <td className="px-6 py-4 text-right">
                        <span className={`inline-flex items-center gap-1 font-medium ${getDiffColor(result.promotion.salesVolume - result.normal.salesVolume)}`}>
                          {getDiffIcon(result.promotion.salesVolume - result.normal.salesVolume)}
                          +{formatNumber(result.promotion.salesVolume - result.normal.salesVolume)}件
                        </span>
                      </td>
                    </tr>

                    <tr className="hover:bg-gray-50 transition-colors">
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          <div className="w-9 h-9 bg-emerald-50 rounded-lg flex items-center justify-center">
                            <DollarSign className="w-5 h-5 text-emerald-500" />
                          </div>
                          <div>
                            <p className="font-medium text-gray-800">总销售额</p>
                            <p className="text-xs text-gray-400">营收总额</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4 text-right">
                        <span className="text-lg font-semibold text-gray-600">
                          {formatCurrency(result.normal.totalRevenue)}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-right">
                        <span className="text-lg font-semibold text-amber-600">
                          {formatCurrency(result.promotion.totalRevenue)}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-right">
                        <span className={`inline-flex items-center gap-1 font-medium ${getDiffColor(result.comparison.revenueDiff)}`}>
                          {getDiffIcon(result.comparison.revenueDiff)}
                          {formatCurrency(result.comparison.revenueDiff)}
                          <span className="text-sm">({formatPercent(result.comparison.revenueDiffPercent)})</span>
                        </span>
                      </td>
                    </tr>

                    <tr className="hover:bg-amber-50/50 transition-colors bg-amber-50/30">
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          <div className="w-9 h-9 bg-amber-100 rounded-lg flex items-center justify-center">
                            <Tag className="w-5 h-5 text-amber-600" />
                          </div>
                          <div>
                            <p className="font-medium text-gray-800">让利成本</p>
                            <p className="text-xs text-gray-400">折扣优惠总金额</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4 text-right">
                        <span className="text-gray-400">-</span>
                      </td>
                      <td className="px-6 py-4 text-right">
                        <span className="text-lg font-semibold text-amber-600">
                          {formatCurrency(result.promotion.discountCost)}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-right">
                        <span className="text-sm text-amber-600 bg-amber-100 px-2 py-1 rounded">
                          活动新增
                        </span>
                      </td>
                    </tr>

                    <tr className="hover:bg-rose-50/50 transition-colors">
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          <div className="w-9 h-9 bg-rose-50 rounded-lg flex items-center justify-center">
                            <TrendingUp className="w-5 h-5 text-rose-500" />
                          </div>
                          <div>
                            <p className="font-medium text-gray-800">预估利润</p>
                            <p className="text-xs text-gray-400">扣除成本后收益</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4 text-right">
                        <span className="text-lg font-semibold text-gray-600">
                          {formatCurrency(result.normal.profit)}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-right">
                        <span className="text-lg font-semibold text-rose-600">
                          {formatCurrency(result.promotion.profit)}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-right">
                        <span className={`inline-flex items-center gap-1 font-medium ${getDiffColor(result.comparison.profitDiff)}`}>
                          {getDiffIcon(result.comparison.profitDiff)}
                          {formatCurrency(result.comparison.profitDiff)}
                          <span className="text-sm">({formatPercent(result.comparison.profitDiffPercent)})</span>
                        </span>
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>

            <div className="bg-gradient-to-r from-amber-50 to-orange-50 rounded-2xl p-6 border border-amber-200">
              <h3 className="text-lg font-semibold text-amber-800 flex items-center gap-2 mb-4">
                <Sparkles className="w-5 h-5" />
                测算说明
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm text-amber-700">
                <div className="flex items-start gap-2">
                  <ArrowRight className="w-4 h-4 mt-0.5 flex-shrink-0" />
                  <p>日常客流按活动预估客流的 60% 计算，转化率 35%</p>
                </div>
                <div className="flex items-start gap-2">
                  <ArrowRight className="w-4 h-4 mt-0.5 flex-shrink-0" />
                  <p>活动期间转化率提升至 55%，商品按折扣比例销售</p>
                </div>
                <div className="flex items-start gap-2">
                  <ArrowRight className="w-4 h-4 mt-0.5 flex-shrink-0" />
                  <p>商品成本占售价的 55%，利润 = 营收 - 商品成本</p>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
