import React from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  ChatBubbleLeftRightIcon,
  UserGroupIcon,
  AcademicCapIcon,
  HeartIcon,
  ShieldCheckIcon,
  ClockIcon,
  ArrowRightIcon,
  SparklesIcon,
  BookOpenIcon,
  LifebuoyIcon,
  VideoCameraIcon,
  CheckCircleIcon,
} from '@heroicons/react/24/outline';

const Services = () => {
  const navigate = useNavigate();

  const mainServices = [
    {
      icon: ChatBubbleLeftRightIcon,
      title: 'AI Emotional Companion',
      description: '24/7 empathetic, non-judgmental support powered by advanced AI. Available anytime you need to process your thoughts or need a safe space to vent.',
      features: ['Instant responses', 'Personalized guidance', 'Zero judgment'],
      highlight: true, // This will make the card stand out
    },
    {
      icon: UserGroupIcon,
      title: 'Community Support Groups',
      description: 'Connect with people who truly understand. Join moderated, safe group sessions focused on shared experiences and mutual healing.',
      features: ['Moderated safely', 'Topic-based groups', 'Anonymous participation'],
    },
    {
      icon: HeartIcon,
      title: 'Professional Therapy Access',
      description: 'Find trusted, licensed mental health professionals. Browse profiles, check availability, and book virtual sessions seamlessly.',
      features: ['Licensed experts', 'Virtual sessions', 'Secure platform'],
    },
    {
      icon: AcademicCapIcon,
      title: 'Expert-Led Courses',
      description: 'Learn proven strategies for anxiety, stress management, and emotional resilience with structured courses created by wellness experts.',
      features: ['Self-paced learning', 'Video & worksheets', 'Expert curated'],
    },
  ];

  const tools = [
    { icon: BookOpenIcon, title: 'Private Journaling', desc: 'A secure space to express your thoughts and track your reflections.' },
    { icon: SparklesIcon, title: 'Mindfulness & Meditation', desc: 'Guided breathing exercises and meditation sessions for daily calm.' },
    { icon: ClockIcon, title: 'Mood Tracking', desc: 'Understand your emotional patterns over time with beautiful visual charts.' },
    { icon: LifebuoyIcon, title: 'Crisis Resources', desc: 'Quick access to immediate, professional emergency support lines.' },
  ];

  return (
    <div className="min-h-screen bg-gray-50 pt-16">
    
            {/* Hero Section */}
      <section className="relative bg-gray-900 py-32 px-4 overflow-hidden">
        {/* Background Image with Overlay */}
        <div className="absolute inset-0">
          <img 
            src="https://images.unsplash.com/photo-1499209974431-9dddcece7f88?w=1920&q=80" 
            alt="Peaceful wellness background" 
            className="w-full h-full object-cover opacity-40"
          />
          <div className="absolute inset-0 bg-gradient-to-br from-indigo-950/90 via-purple-900/80 to-gray-900/90"></div>
        </div>

        <div className="max-w-4xl mx-auto text-center relative z-10">
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
          >
            <span className="inline-block bg-white/10 backdrop-blur-sm border border-white/20 text-white px-4 py-1.5 rounded-full text-sm font-semibold mb-6 tracking-wide">
              Our Services
            </span>
            <h1 className="text-4xl md:text-6xl font-bold text-white mb-6 tracking-tight">
              Holistic Support for Your Mind
            </h1>
            <p className="text-lg md:text-xl text-gray-200 leading-relaxed max-w-2xl mx-auto font-light">
              We combine human connection and artificial intelligence to provide a complete ecosystem of mental wellness support.
            </p>
          </motion.div>
        </div>
      </section>

      {/* Main Services Grid */}
      <section className="py-20 px-4">
        <div className="max-w-7xl mx-auto">
          <div className="grid md:grid-cols-2 gap-6">
            {mainServices.map((service, index) => {
              const Icon = service.icon;
              return (
                <motion.div
                  key={index}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.5, delay: index * 0.1 }}
                  className={`rounded-3xl p-8 border transition-all duration-300 ${
                    service.highlight 
                      ? 'bg-gradient-to-br from-indigo-600 to-purple-700 text-white border-transparent shadow-xl shadow-indigo-200' 
                      : 'bg-white border-gray-200 shadow-sm hover:shadow-md'
                  }`}
                >
                  <div className={`w-14 h-14 rounded-2xl flex items-center justify-center mb-6 ${
                    service.highlight ? 'bg-white/20' : 'bg-indigo-50'
                  }`}>
                    <Icon className={`w-8 h-8 ${service.highlight ? 'text-white' : 'text-indigo-600'}`} />
                  </div>
                  <h3 className={`text-2xl font-bold mb-3 ${service.highlight ? 'text-white' : 'text-gray-900'}`}>
                    {service.title}
                  </h3>
                  <p className={`leading-relaxed mb-6 ${service.highlight ? 'text-indigo-100' : 'text-gray-600'}`}>
                    {service.description}
                  </p>
                  
                  {/* Feature Checkmarks */}
                  <ul className="space-y-3">
                    {service.features.map((feature, i) => (
                      <li key={i} className="flex items-center gap-3">
                        <CheckCircleIcon className={`w-5 h-5 flex-shrink-0 ${service.highlight ? 'text-indigo-200' : 'text-indigo-600'}`} />
                        <span className={`text-sm font-medium ${service.highlight ? 'text-indigo-50' : 'text-gray-700'}`}>
                          {feature}
                        </span>
                      </li>
                    ))}
                  </ul>
                </motion.div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Tools & Features Section */}
      <section className="py-20 px-4 bg-white border-y border-gray-100">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-3xl font-bold text-gray-900 mb-4">Daily Wellness Tools</h2>
            <p className="text-gray-600 text-lg">Included in every plan to help you build healthy habits.</p>
          </div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {tools.map((tool, index) => {
              const Icon = tool.icon;
              return (
                <motion.div
                  key={index}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.5, delay: index * 0.1 }}
                  className="bg-gray-50 rounded-2xl p-6 border border-gray-100 hover:bg-white hover:shadow-md transition-all group"
                >
                  <div className="w-12 h-12 rounded-xl bg-white flex items-center justify-center mb-4 shadow-sm group-hover:bg-indigo-600 transition-colors">
                    <Icon className="w-6 h-6 text-indigo-600 group-hover:text-white transition-colors" />
                  </div>
                  <h3 className="font-bold text-gray-900 mb-2">{tool.title}</h3>
                  <p className="text-sm text-gray-600 leading-relaxed">{tool.desc}</p>
                </motion.div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Safety & Trust Banner */}
      <section className="py-16 px-4 bg-indigo-50">
        <div className="max-w-4xl mx-auto flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 bg-white rounded-full flex items-center justify-center shadow-sm">
              <ShieldCheckIcon className="w-6 h-6 text-indigo-600" />
            </div>
            <div>
              <h4 className="font-bold text-gray-900">Your Privacy is Our Priority</h4>
              <p className="text-sm text-gray-600">All sessions and data are fully encrypted and confidential.</p>
            </div>
          </div>
          <button
            onClick={() => navigate('/about')}
            className="text-indigo-700 font-semibold hover:text-indigo-800 flex items-center gap-2"
          >
            Learn about our safety protocols
            <ArrowRightIcon className="w-4 h-4" />
          </button>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 px-4 bg-gray-900 text-center">
        <div className="max-w-3xl mx-auto">
          <h2 className="text-3xl md:text-4xl font-bold text-white mb-6">
            Not sure where to start?
          </h2>
          <p className="text-gray-400 text-lg mb-10">
            Take our free 2-minute wellness assessment and we will recommend the best services for your current needs.
          </p>
          <div className="flex flex-wrap justify-center gap-4">
            <button
              onClick={() => navigate('/register')}
              className="px-8 py-3 bg-indigo-600 text-white rounded-xl font-bold hover:bg-indigo-500 transition-all shadow-lg"
            >
              Take the Assessment
            </button>
            <button
              onClick={() => navigate('/pricing')}
              className="px-8 py-3 bg-white/10 text-white border border-white/20 rounded-xl font-bold hover:bg-white/20 transition-all backdrop-blur-sm"
            >
              View Pricing
            </button>
          </div>
        </div>
      </section>
    </div>
  );
};

export default Services;
