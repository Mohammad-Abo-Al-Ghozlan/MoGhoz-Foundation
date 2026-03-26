import { sql } from '@/lib/db'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import Link from 'next/link'
import { 
  GraduationCap, 
  Stethoscope, 
  Home, 
  Utensils, 
  Briefcase, 
  Users,
  ArrowRight
} from 'lucide-react'

const iconMap: Record<string, React.ReactNode> = {
  education: <GraduationCap className="h-8 w-8" />,
  healthcare: <Stethoscope className="h-8 w-8" />,
  housing: <Home className="h-8 w-8" />,
  food: <Utensils className="h-8 w-8" />,
  employment: <Briefcase className="h-8 w-8" />,
  community: <Users className="h-8 w-8" />,
}

async function getServices() {
  return sql`SELECT * FROM services ORDER BY id`
}

export default async function ServicesPage() {
  const services = await getServices()

  const defaultServices = [
    {
      id: 1,
      title: 'Education Programs',
      description: 'Providing quality education and learning resources to underserved communities. Our programs include school supplies, tutoring, scholarships, and adult literacy courses.',
      icon: 'education',
    },
    {
      id: 2,
      title: 'Healthcare Access',
      description: 'Ensuring communities have access to essential healthcare services including medical camps, health education, and support for medical expenses.',
      icon: 'healthcare',
    },
    {
      id: 3,
      title: 'Housing Support',
      description: 'Helping families secure safe and stable housing through emergency shelter, housing assistance programs, and home improvement initiatives.',
      icon: 'housing',
    },
    {
      id: 4,
      title: 'Food Security',
      description: 'Combating hunger through food banks, community kitchens, nutrition education, and sustainable agriculture programs.',
      icon: 'food',
    },
    {
      id: 5,
      title: 'Employment Training',
      description: 'Equipping individuals with skills for the job market through vocational training, job placement assistance, and entrepreneurship support.',
      icon: 'employment',
    },
    {
      id: 6,
      title: 'Community Development',
      description: 'Building stronger communities through infrastructure projects, leadership development, and civic engagement initiatives.',
      icon: 'community',
    },
  ]

  const displayServices = services.length > 0 ? services : defaultServices

  return (
    <div>
      <section className="bg-gradient-to-br from-primary/10 via-background to-accent/10 py-16 md:py-24">
        <div className="container mx-auto px-4">
          <div className="max-w-3xl">
            <h1 className="text-4xl md:text-5xl font-bold text-foreground mb-6">Our Services</h1>
            <p className="text-lg text-muted-foreground">
              We offer comprehensive programs designed to address the most pressing needs in our communities. 
              Each service is developed with input from community members and delivered with care.
            </p>
          </div>
        </div>
      </section>

      <section className="py-16">
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {displayServices.map((service: { id: number; title: string; description: string; icon: string | null }) => (
              <Card key={service.id} className="group hover:shadow-lg transition-all hover:-translate-y-1">
                <CardHeader>
                  <div className="w-14 h-14 rounded-lg bg-primary/10 flex items-center justify-center mb-4 text-primary group-hover:bg-primary group-hover:text-primary-foreground transition-colors">
                    {service.icon && iconMap[service.icon] ? iconMap[service.icon] : <Users className="h-8 w-8" />}
                  </div>
                  <CardTitle>{service.title}</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-muted-foreground">{service.description}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      <section className="py-16 bg-secondary/30">
        <div className="container mx-auto px-4">
          <div className="max-w-4xl mx-auto text-center">
            <h2 className="text-3xl font-bold mb-6">How We Work</h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mt-12">
              <div className="text-center">
                <div className="w-12 h-12 rounded-full bg-primary text-primary-foreground flex items-center justify-center mx-auto mb-4 text-xl font-bold">1</div>
                <h3 className="font-semibold mb-2">Assess Needs</h3>
                <p className="text-sm text-muted-foreground">We work directly with communities to understand their specific challenges and priorities.</p>
              </div>
              <div className="text-center">
                <div className="w-12 h-12 rounded-full bg-primary text-primary-foreground flex items-center justify-center mx-auto mb-4 text-xl font-bold">2</div>
                <h3 className="font-semibold mb-2">Design Solutions</h3>
                <p className="text-sm text-muted-foreground">Programs are tailored to local contexts with input from community members.</p>
              </div>
              <div className="text-center">
                <div className="w-12 h-12 rounded-full bg-primary text-primary-foreground flex items-center justify-center mx-auto mb-4 text-xl font-bold">3</div>
                <h3 className="font-semibold mb-2">Deliver & Evaluate</h3>
                <p className="text-sm text-muted-foreground">We implement programs and continuously measure impact for improvement.</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="py-16 bg-primary text-primary-foreground">
        <div className="container mx-auto px-4 text-center">
          <h2 className="text-3xl font-bold mb-4">Need Our Services?</h2>
          <p className="text-primary-foreground/80 max-w-2xl mx-auto mb-8">
            If you or someone you know could benefit from our programs, we&apos;re here to help. 
            Reach out to discuss how we can support you.
          </p>
          <Button size="lg" variant="secondary" asChild>
            <Link href="/contact">Contact Us <ArrowRight className="ml-2 h-4 w-4" /></Link>
          </Button>
        </div>
      </section>
    </div>
  )
}
