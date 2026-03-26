"use client"

import { useMemo, useState } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Spinner } from '@/components/ui/spinner'
import { Heart, Shield, Gift, Repeat } from 'lucide-react'

const donationAmounts = [25, 50, 100, 250, 500, 1000]

export default function DonatePage() {
  const [selectedAmount, setSelectedAmount] = useState<number>(donationAmounts[1])
  const [customAmount, setCustomAmount] = useState<string>(String(donationAmounts[1]))
  const [donationType, setDonationType] = useState<'one-time' | 'monthly'>('one-time')
  const [loading, setLoading] = useState(false)
  const [success, setSuccess] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const finalAmount = useMemo(() => {
    const parsed = Number(customAmount)
    return Number.isFinite(parsed) && parsed > 0 ? parsed : selectedAmount
  }, [customAmount, selectedAmount])

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setLoading(true)
    setError(null)

    const formData = new FormData(e.currentTarget)

    try {
      const res = await fetch('/api/donations', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: formData.get('name'),
          email: formData.get('email'),
          phone: formData.get('phone') || null,
          message: formData.get('message') || null,
          amount: finalAmount,
          donation_type: donationType,
        }),
      })

      if (!res.ok) {
        const data = await res.json().catch(() => ({}))
        throw new Error(data?.error || 'Unable to process donation')
      }

      setSuccess(true)
      e.currentTarget.reset()
      setSelectedAmount(donationAmounts[1])
      setCustomAmount(String(donationAmounts[1]))
      setDonationType('one-time')
    } catch (submitError) {
      setError(submitError instanceof Error ? submitError.message : 'Unable to process donation')
    } finally {
      setLoading(false)
    }
  }

  if (success) {
    return (
      <div className="py-24">
        <div className="container mx-auto px-4 max-w-2xl text-center">
          <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center mx-auto mb-4">
            <svg className="w-8 h-8 text-primary" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
            </svg>
          </div>
          <h1 className="text-3xl font-bold mb-3">Thank You for Your Donation</h1>
          <p className="text-muted-foreground mb-8">
            We received your {donationType === 'monthly' ? 'monthly' : 'one-time'} donation of ${finalAmount.toFixed(2)}.
          </p>
          <Button onClick={() => setSuccess(false)}>Make Another Donation</Button>
        </div>
      </div>
    )
  }

  return (
    <div>
      <section className="bg-gradient-to-br from-primary/10 via-background to-accent/10 py-16 md:py-24">
        <div className="container mx-auto px-4">
          <div className="max-w-3xl">
            <h1 className="text-4xl md:text-5xl font-bold text-foreground mb-6">Support Our Mission</h1>
            <p className="text-lg text-muted-foreground">
              Your donation helps us continue our work in communities around the world. 
              Every contribution, no matter the size, makes a real difference.
            </p>
          </div>
        </div>
      </section>

      <section className="py-16">
        <div className="container mx-auto px-4">
          <form onSubmit={handleSubmit} className="grid grid-cols-1 lg:grid-cols-2 gap-12">
            <div>
              <h2 className="text-2xl font-bold mb-6">Choose Your Donation</h2>
              
              <div className="grid grid-cols-3 gap-4 mb-8">
                {donationAmounts.map((amount) => (
                  <Button 
                    key={amount} 
                    type="button"
                    variant={selectedAmount === amount ? 'default' : 'outline'}
                    className="h-16 text-lg font-semibold"
                    onClick={() => {
                      setSelectedAmount(amount)
                      setCustomAmount(String(amount))
                    }}
                  >
                    ${amount}
                  </Button>
                ))}
              </div>

              <Card className="mb-8">
                <CardHeader>
                  <CardTitle className="text-lg">Custom Amount</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="flex items-center gap-4">
                    <span className="text-2xl font-bold text-muted-foreground">$</span>
                    <Input
                      name="amount"
                      type="number" 
                      placeholder="Enter amount"
                      min={1}
                      step="0.01"
                      value={customAmount}
                      onChange={(e) => {
                        const nextAmount = e.target.value
                        setCustomAmount(nextAmount)
                        const parsed = Number(nextAmount)
                        if (donationAmounts.includes(parsed)) {
                          setSelectedAmount(parsed)
                        }
                      }}
                      className="h-14 text-2xl font-bold"
                      required
                    />
                  </div>
                </CardContent>
              </Card>

              <div className="flex items-center gap-4 mb-8">
                <Button
                  type="button"
                  variant={donationType === 'one-time' ? 'default' : 'outline'}
                  className="flex-1"
                  onClick={() => setDonationType('one-time')}
                >
                  One-Time
                </Button>
                <Button
                  type="button"
                  variant={donationType === 'monthly' ? 'default' : 'outline'}
                  className="flex-1"
                  onClick={() => setDonationType('monthly')}
                >
                  <Repeat className="mr-2 h-4 w-4" />
                  Monthly
                </Button>
              </div>

              <div className="space-y-4 mb-8">
                <Input name="name" placeholder="Full name" required />
                <Input name="email" type="email" placeholder="Email address" required />
                <Input name="phone" type="tel" placeholder="Phone (optional)" />
                <Textarea name="message" placeholder="Message (optional)" rows={4} />
              </div>

              {error && (
                <p className="text-sm text-destructive mb-4">{error}</p>
              )}

              <Button size="lg" className="w-full text-lg" disabled={loading}>
                {loading && <Spinner className="mr-2" />}
                <Heart className="mr-2 h-5 w-5" />
                Donate ${finalAmount.toFixed(2)} {donationType === 'monthly' ? 'Monthly' : 'Now'}
              </Button>

              <p className="text-sm text-muted-foreground text-center mt-4">
                Secure payment powered by Stripe
              </p>
            </div>

            <div className="space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Heart className="h-5 w-5 text-primary" />
                    Your Impact
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex items-start gap-3">
                    <div className="w-2 h-2 rounded-full bg-primary mt-2"></div>
                    <p className="text-muted-foreground">
                      <strong className="text-foreground">$25</strong> provides school supplies for one child for a year
                    </p>
                  </div>
                  <div className="flex items-start gap-3">
                    <div className="w-2 h-2 rounded-full bg-primary mt-2"></div>
                    <p className="text-muted-foreground">
                      <strong className="text-foreground">$50</strong> feeds a family for one month
                    </p>
                  </div>
                  <div className="flex items-start gap-3">
                    <div className="w-2 h-2 rounded-full bg-primary mt-2"></div>
                    <p className="text-muted-foreground">
                      <strong className="text-foreground">$100</strong> provides medical checkups for 10 children
                    </p>
                  </div>
                  <div className="flex items-start gap-3">
                    <div className="w-2 h-2 rounded-full bg-primary mt-2"></div>
                    <p className="text-muted-foreground">
                      <strong className="text-foreground">$250</strong> sponsors vocational training for one adult
                    </p>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Shield className="h-5 w-5 text-primary" />
                    Our Commitment
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-3 text-muted-foreground">
                  <p>We are committed to using your donations responsibly:</p>
                  <ul className="space-y-2 text-sm">
                    <li className="flex items-center gap-2">
                      <svg className="h-4 w-4 text-primary" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                      </svg>
                      85% goes directly to programs
                    </li>
                    <li className="flex items-center gap-2">
                      <svg className="h-4 w-4 text-primary" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                      </svg>
                      Annual financial reports available
                    </li>
                    <li className="flex items-center gap-2">
                      <svg className="h-4 w-4 text-primary" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                      </svg>
                      Tax-deductible donations
                    </li>
                  </ul>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Gift className="h-5 w-5 text-primary" />
                    Other Ways to Give
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-3 text-sm text-muted-foreground">
                  <p><strong className="text-foreground">Corporate Matching:</strong> Double your impact through employer matching programs.</p>
                  <p><strong className="text-foreground">Legacy Giving:</strong> Include us in your estate planning.</p>
                  <p><strong className="text-foreground">In-Kind Donations:</strong> Contribute goods and services.</p>
                </CardContent>
              </Card>
            </div>
          </form>
        </div>
      </section>
    </div>
  )
}
