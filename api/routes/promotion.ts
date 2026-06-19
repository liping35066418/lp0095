import { Router, type Request, type Response } from 'express'

const router = Router()

interface CalculationParams {
  discountRate: number
  estimatedFootTraffic: number
  averagePrice: number
  activityDays: number
}

interface ModelParams {
  normalFootTrafficRatio: number
  normalConversionRate: number
  promotionConversionRate: number
  costRatio: number
}

interface CalculationResult {
  normal: {
    footTraffic: number
    salesVolume: number
    totalRevenue: number
    profit: number
  }
  promotion: {
    footTraffic: number
    discountRate: number
    salesVolume: number
    totalRevenue: number
    profit: number
    discountCost: number
    originalPriceRevenue: number
    discountRatio: number
  }
  comparison: {
    revenueDiff: number
    revenueDiffPercent: number
    profitDiff: number
    profitDiffPercent: number
    trafficGrowth: number
    trafficGrowthPercent: number
  }
  modelParams: ModelParams
  breakEvenDiscountRate: number
}

const MODEL_PARAMS: ModelParams = {
  normalFootTrafficRatio: 0.6,
  normalConversionRate: 0.35,
  promotionConversionRate: 0.55,
  costRatio: 0.55,
}

function calculatePromotion(params: CalculationParams): CalculationResult {
  const { discountRate, estimatedFootTraffic, averagePrice, activityDays } = params

  const days = Math.max(1, Math.min(30, activityDays))

  const normalFootTraffic = Math.round(estimatedFootTraffic * MODEL_PARAMS.normalFootTrafficRatio)
  const normalSalesVolume = Math.round(normalFootTraffic * MODEL_PARAMS.normalConversionRate)
  const normalTotalRevenue = normalSalesVolume * averagePrice * days
  const normalProfit = normalTotalRevenue * (1 - MODEL_PARAMS.costRatio)

  const promotionSalesVolume = Math.round(estimatedFootTraffic * MODEL_PARAMS.promotionConversionRate)
  const promotionUnitPrice = averagePrice * (discountRate / 100)
  const promotionTotalRevenue = promotionSalesVolume * promotionUnitPrice * days
  const originalPriceRevenue = promotionSalesVolume * averagePrice * days
  const discountCost = promotionSalesVolume * (averagePrice - promotionUnitPrice) * days
  const promotionProfit = promotionTotalRevenue - promotionSalesVolume * averagePrice * MODEL_PARAMS.costRatio * days
  const discountRatio = originalPriceRevenue > 0 ? (discountCost / originalPriceRevenue) * 100 : 0

  const breakEvenDiscountRate = MODEL_PARAMS.costRatio * 100

  const revenueDiff = promotionTotalRevenue - normalTotalRevenue
  const revenueDiffPercent = normalTotalRevenue > 0 ? (revenueDiff / normalTotalRevenue) * 100 : 0
  const profitDiff = promotionProfit - normalProfit
  const profitDiffPercent = normalProfit > 0 ? (profitDiff / normalProfit) * 100 : 0
  const trafficGrowth = (estimatedFootTraffic - normalFootTraffic) * days
  const trafficGrowthPercent = normalFootTraffic > 0 ? (trafficGrowth / (normalFootTraffic * days)) * 100 : 0

  return {
    normal: {
      footTraffic: normalFootTraffic * days,
      salesVolume: normalSalesVolume * days,
      totalRevenue: Math.round(normalTotalRevenue * 100) / 100,
      profit: Math.round(normalProfit * 100) / 100,
    },
    promotion: {
      footTraffic: estimatedFootTraffic * days,
      discountRate: discountRate,
      salesVolume: promotionSalesVolume * days,
      totalRevenue: Math.round(promotionTotalRevenue * 100) / 100,
      profit: Math.round(promotionProfit * 100) / 100,
      discountCost: Math.round(discountCost * 100) / 100,
      originalPriceRevenue: Math.round(originalPriceRevenue * 100) / 100,
      discountRatio: Math.round(discountRatio * 100) / 100,
    },
    comparison: {
      revenueDiff: Math.round(revenueDiff * 100) / 100,
      revenueDiffPercent: Math.round(revenueDiffPercent * 100) / 100,
      profitDiff: Math.round(profitDiff * 100) / 100,
      profitDiffPercent: Math.round(profitDiffPercent * 100) / 100,
      trafficGrowth: trafficGrowth,
      trafficGrowthPercent: Math.round(trafficGrowthPercent * 100) / 100,
    },
    modelParams: MODEL_PARAMS,
    breakEvenDiscountRate: Math.round(breakEvenDiscountRate * 100) / 100,
  }
}

router.post('/calculate', (req: Request, res: Response): void => {
  try {
    const { discountRate, estimatedFootTraffic, averagePrice, activityDays = 1 } = req.body

    if (
      typeof discountRate !== 'number' ||
      typeof estimatedFootTraffic !== 'number' ||
      typeof averagePrice !== 'number' ||
      typeof activityDays !== 'number'
    ) {
      res.status(400).json({
        success: false,
        error: '参数格式错误，请确保所有参数均为数字',
      })
      return
    }

    if (discountRate <= 0 || discountRate > 100) {
      res.status(400).json({
        success: false,
        error: '折扣比例应在 0-100 之间',
      })
      return
    }

    if (estimatedFootTraffic <= 0) {
      res.status(400).json({
        success: false,
        error: '预估到店客流必须大于 0',
      })
      return
    }

    if (averagePrice <= 0) {
      res.status(400).json({
        success: false,
        error: '商品平均售价必须大于 0',
      })
      return
    }

    if (activityDays < 1 || activityDays > 30) {
      res.status(400).json({
        success: false,
        error: '活动天数应在 1-30 之间',
      })
      return
    }

    const result = calculatePromotion({
      discountRate,
      estimatedFootTraffic,
      averagePrice,
      activityDays,
    })

    res.status(200).json({
      success: true,
      data: result,
    })
  } catch (error) {
    res.status(500).json({
      success: false,
      error: '测算失败，请稍后重试',
    })
  }
})

export default router
