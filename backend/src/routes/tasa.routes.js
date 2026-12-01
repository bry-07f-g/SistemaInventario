// (Versión 3) GET /api/tasa -> la tasa de cambio del día (pesos por 1 dólar)
const { Router } = require('express')
const { autenticar } = require('../middlewares/auth')
const { tasaActual } = require('../utils/tasa')
const { ErrorHttp } = require('../utils/errores')

const router = Router()

router.get('/', autenticar, async (req, res) => {
  const tasa = await tasaActual()
  // 503 = "el servicio no está disponible por ahora"
  if (!tasa) throw new ErrorHttp(503, 'Todavía no se pudo consultar la tasa de cambio. Intenta más tarde.')
  res.json(tasa)
})

module.exports = router