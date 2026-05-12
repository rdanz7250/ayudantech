import { NextRequest, NextResponse } from "next/server"

type OnrampProvider = "stripe" | "moonpay"

type OnrampRequest = {
  provider: OnrampProvider
  amountUsd: number
  serviceType: string
}

export async function POST(request: NextRequest) {
  try {
    const payload = (await request.json()) as Partial<OnrampRequest>
    const provider = payload.provider
    const amountUsd = Number(payload.amountUsd)
    const serviceType = payload.serviceType

    if ((provider !== "stripe" && provider !== "moonpay") || !Number.isFinite(amountUsd) || amountUsd <= 0) {
      return NextResponse.json(
        { error: "Solicitud de onramp invalida. Revisa provider y amountUsd." },
        { status: 400 }
      )
    }

    const sessionId = `demo_${provider}_${Date.now()}`
    const baseUrl =
      provider === "stripe"
        ? process.env.STRIPE_CRYPTO_CHECKOUT_URL ?? "https://example.com/demo/stripe-crypto-checkout"
        : process.env.MOONPAY_CHECKOUT_URL ?? "https://example.com/demo/moonpay-checkout"

    const checkoutUrl = `${baseUrl}?session_id=${encodeURIComponent(sessionId)}&amount_usd=${encodeURIComponent(
      amountUsd.toFixed(2)
    )}&service=${encodeURIComponent(serviceType ?? "Servicio Ayudantech")}&asset=USDC&network=solana`

    return NextResponse.json({
      provider,
      sessionId,
      checkoutUrl,
      mode: "demo",
      message: "Sesion de checkout creada. Completa el pago Web2 para continuar con escrow USDC.",
    })
  } catch {
    return NextResponse.json(
      { error: "No se pudo crear la sesion de checkout. Intenta de nuevo en unos segundos." },
      { status: 500 }
    )
  }
}
