import type { Metadata } from 'next'
import Image from 'next/image'
import { getSettings, getStatistics, getSocialLinks } from '@/lib/actions/settings'
import { getSkills, getTestimonials } from '@/lib/actions/index'
import { TestimonialsSection } from '@/components/public/TestimonialsSection'

export const metadata: Metadata = { title: 'About', description: 'Learn more about my background, skills and experience.' }

export default async function AboutPage() {
  const [settings, statistics, socialLinks, skills, testimonials] = await Promise.all([
    getSettings(), getStatistics(), getSocialLinks(), getSkills(), getTestimonials(true)
  ])

  const name = settings.hero_name || 'Emerson Ndizeye'
  const title = settings.hero_title || 'Technology Solutions & Creative Services'
  const bio = settings.hero_description || ''
  const heroImage = settings.hero_image

  const skillsByCategory = skills.reduce((acc: Record<string, typeof skills>, skill) => {
    if (!acc[skill.category]) acc[skill.category] = []
    acc[skill.category].push(skill)
    return acc
  }, {})

  return (
    <div className="pt-24 pb-16">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Hero */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-14 items-center mb-20">
          <div>
            <p className="text-blue-600 font-semibold text-sm tracking-wider uppercase mb-4">About Me</p>
            <h1 className="font-display text-4xl md:text-5xl font-bold text-gray-900 mb-4">{name}</h1>
            <p className="text-xl text-gray-600 font-medium mb-5">{title}</p>
            <p className="text-gray-500 leading-relaxed mb-8">{bio}</p>

            {/* Stats */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
              {statistics.map(stat => (
                <div key={stat.id} className="bg-white rounded-2xl border border-gray-100 p-4 text-center shadow-sm">
                  <p className="text-2xl font-bold text-gray-900">{stat.value}</p>
                  <p className="text-xs text-gray-500 mt-1">{stat.label}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="flex justify-center">
            <div className="relative w-72 h-80 md:w-80 md:h-96">
              <div className="absolute inset-0 rounded-3xl bg-gradient-to-br from-blue-100 to-purple-100 rotate-3" />
              <div className="absolute inset-0 rounded-3xl overflow-hidden">
                {heroImage ? (
                  <Image src={heroImage} alt={name} fill className="object-cover" />
                ) : (
                  <div className="w-full h-full bg-gradient-to-br from-blue-100 to-purple-100 flex items-center justify-center">
                    <div className="w-24 h-24 rounded-full bg-gradient-to-br from-blue-400 to-purple-500 flex items-center justify-center text-white text-4xl font-bold">
                      {name.split(' ').map((n: string) => n[0]).join('')}
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Skills */}
        {Object.keys(skillsByCategory).length > 0 && (
          <div className="mb-20">
            <div className="text-center mb-10">
              <h2 className="font-display text-3xl font-bold text-gray-900 mb-2">Skills & Expertise</h2>
              <p className="text-gray-500">What I bring to every project</p>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {Object.entries(skillsByCategory).map(([category, categorySkills]) => (
                <div key={category} className="bg-white rounded-2xl border border-gray-100 p-6 shadow-sm">
                  <h3 className="font-semibold text-gray-900 mb-5">{category}</h3>
                  <div className="space-y-4">
                    {categorySkills.map(skill => (
                      <div key={skill.id}>
                        <div className="flex justify-between text-sm mb-1.5">
                          <span className="font-medium text-gray-700">{skill.name}</span>
                          <span className="text-gray-400">{skill.proficiency}%</span>
                        </div>
                        <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
                          <div
                            className="h-full rounded-full bg-gradient-to-r from-blue-500 to-purple-500 transition-all duration-1000"
                            style={{ width: `${skill.proficiency}%` }}
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Testimonials */}
        {testimonials.length > 0 && <TestimonialsSection testimonials={testimonials} />}
      </div>
    </div>
  )
}
