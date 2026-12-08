import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  SparklesIcon,
  ChatBubbleLeftIcon,
  BookOpenIcon,
  ChartBarIcon,
  UsersIcon,
  AcademicCapIcon,
  HeartIcon,
  LifebuoyIcon,
  CheckCircleIcon,
  ArrowRightIcon,
  StarIcon,
  ShieldCheckIcon,
  ClockIcon,
  RocketLaunchIcon,
  GlobeAltIcon,
  LightBulbIcon,
  UserGroupIcon,
  DocumentTextIcon,
  VideoCameraIcon,
  MusicalNoteIcon,
  UserPlusIcon,
  MagnifyingGlassIcon,
  ArrowTrendingUpIcon,
} from '@heroicons/react/24/outline';

const Home = () => {
  const navigate = useNavigate();
  const [showFullAbout, setShowFullAbout] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  const handleSearch = (e) => {
    e.preventDefault();
    console.log('Searching for:', searchQuery);
  };

  const features = [
    {
      icon: ChatBubbleLeftIcon,
      title: 'AI Companion',
      description: '24/7 emotional wellness support powered by AI. Chat safely and get personalized guidance.',
    },
    {
      icon: BookOpenIcon,
      title: 'Journal & Memories',
      description: 'Capture your thoughts, feelings, and experiences in a private, secure journal.',
    },
    {
      icon: ChartBarIcon,
      title: 'Mood Tracking',
      description: 'Track, analyze, and understand your emotional patterns over time.',
    },
    {
      icon: SparklesIcon,
      title: 'Mindfulness Activities',
      description: 'Guided meditation, breathing exercises, and relaxation techniques.',
    },
    {
      icon: HeartIcon,
      title: 'Mental Health Resources',
      description: 'Curated articles, videos, books, and healing content.',
    },
    {
      icon: AcademicCapIcon,
      title: 'Online Courses',
      description: 'Learn and grow with expert-led wellness courses.',
    },
    {
      icon: UsersIcon,
      title: 'Community Support',
      description: 'Connect with others, share experiences, and find support circles.',
    },
    {
      icon: LifebuoyIcon,
      title: 'Get Help',
      description: 'Find trusted organizations and professional support services.',
    },
  ];

  const testimonials = [
    {
      name: 'Sarah M.',
      role: 'Premium Member',
      content: 'Auravive has been a game-changer for my mental health. The AI companion is incredibly supportive, and the community is so welcoming.',
      avatar: 'https://ui-avatars.com/api/?name=Sarah+M&background=EEF2FF&color=4F46E5&bold=true',
      rating: 5,
    },
    {
      name: 'James K.',
      role: 'Free Member',
      content: 'The mood tracking feature has helped me understand my emotional patterns better. I feel more in control of my mental health.',
      avatar: 'https://ui-avatars.com/api/?name=James+K&background=EEF2FF&color=4F46E5&bold=true',
      rating: 5,
    },
    {
      name: 'Emily R.',
      role: 'Premium Member',
      content: 'The mindfulness activities and courses have transformed my daily routine. I\'m more present and less anxious.',
      avatar: 'https://ui-avatars.com/api/?name=Emily+R&background=EEF2FF&color=4F46E5&bold=true',
      rating: 5,
    },
  ];

  const coreFeatures = [
    { icon: SparklesIcon, title: 'AI Emotional Support', description: '24/7 AI-powered conversations for emotional wellness' },
    { icon: ChartBarIcon, title: 'Mood Tracking', description: 'Monitor and understand your emotional patterns' },
    { icon: MusicalNoteIcon, title: 'Mindfulness Activities', description: 'Guided meditation and relaxation exercises' },
    { icon: DocumentTextIcon, title: 'Personal Journaling', description: 'Private space to express your thoughts and feelings' },
    { icon: BookOpenIcon, title: 'Mental Health Resources', description: 'Curated articles, videos, and healing content' },
    { icon: AcademicCapIcon, title: 'Online Courses', description: 'Expert-led courses for personal growth' },
    { icon: UserGroupIcon, title: 'Community Support Groups', description: 'Connect with others on similar journeys' },
    { icon: LifebuoyIcon, title: 'Professional Help', description: 'Connections to trusted mental health professionals' },
  ];

  const howItWorks = [
    {
      step: '1',
      title: 'Create Your Account',
      description: 'Sign up for free and set up your wellness profile.',
      icon: UserPlusIcon,
    },
    {
      step: '2',
      title: 'Explore & Connect',
      description: 'Use tools, join communities, and track your progress.',
      icon: MagnifyingGlassIcon,
    },
    {
      step: '3',
      title: 'Grow & Thrive',
      description: 'Develop healthy habits and improve your mental wellbeing.',
      icon: ArrowTrendingUpIcon,
    },
  ];

  return (
    <div className="min-h-screen bg-white">
      {/* Hero/Introduction Section */}
      <section className="relative min-h-[90vh] flex items-center justify-center overflow-hidden px-4">
        {/* Background Image with Gradient Overlay */}
        <div className="absolute inset-0">
          <img 
            src="https://images.unsplash.com/photo-1545205597-3d9d02c29597?w=1920&q=80" 
            alt="Mental Health Wellness Background" 
            className="w-full h-full object-cover"
            onError={(e) => {
              e.target.style.display = 'none';
            }}
          />
          {/* Lighter, softer gradient overlay so the image is visible */}
          <div className="absolute inset-0 bg-gradient-to-br from-indigo-900/80 via-purple-800/70 to-pink-800/60"></div>
          <div className="absolute inset-0 bg-gradient-to-t from-black/40 to-transparent"></div>
          
          {/* Decorative floating elements */}
          <div className="absolute bottom-20 left-10 w-24 h-24 bg-white/10 rounded-full blur-3xl animate-pulse"></div>
          <div className="absolute top-20 right-20 w-40 h-40 bg-purple-400/20 rounded-full blur-3xl animate-pulse delay-1000"></div>
          <div className="absolute bottom-40 right-40 w-32 h-32 bg-indigo-300/20 rounded-full blur-3xl animate-pulse delay-700"></div>
        </div>

        {/* Content */}
        <div className="relative z-10 max-w-4xl mx-auto text-center text-white">
          <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold mb-6 tracking-tight">
            Your Trusted Mental Wellness Platform
          </h1>
          <div className="w-24 h-1 bg-white/40 mx-auto mb-8 rounded-full"></div>
          
          <div className="space-y-4">
            <p className="text-lg md:text-xl text-white/95 leading-relaxed max-w-3xl mx-auto font-light">
              <span className="font-semibold">Auravive</span> is a comprehensive, 
              evidence-based mental wellness platform dedicated to making emotional health support 
              accessible to everyone, everywhere.
            </p>
            <p className="text-base md:text-lg text-white/85 leading-relaxed max-w-3xl mx-auto font-light">
              We combine the power of artificial intelligence with human-centered design to create 
              a safe, private, and supportive environment for individuals on their mental health journey.
            </p>
          </div>

          {/* CTA Buttons */}
          <div className="mt-10 flex flex-wrap justify-center gap-4">
            <button
              onClick={() => navigate('/register')}
              className="px-8 py-3 bg-white text-indigo-700 rounded-xl font-semibold hover:bg-gray-50 transition-all shadow-lg hover:shadow-xl"
            >
              Get Started Free
            </button>
            <button
              onClick={() => document.getElementById('features')?.scrollIntoView({ behavior: 'smooth' })}
              className="px-8 py-3 bg-white/10 backdrop-blur-sm border border-white/30 text-white rounded-xl font-semibold hover:bg-white/20 transition-all"
            >
              Learn More
            </button>
          </div>

          {/* Trust Indicators */}
          <div className="mt-10 flex flex-wrap justify-center items-center gap-8 text-sm text-white/80 font-medium">
            <div className="flex items-center space-x-2">
              <ShieldCheckIcon className="w-5 h-5" />
              <span>100% Private</span>
            </div>
            <div className="flex items-center space-x-2">
              <ClockIcon className="w-5 h-5" />
              <span>24/7 Support</span>
            </div>
            <div className="flex items-center space-x-2">
              <StarIcon className="w-5 h-5" />
              <span>Expert Curated</span>
            </div>
          </div>
        </div>
      </section>

      {/* About / Learn More Section */}
      <section id="about" className="py-24 px-4 bg-gray-50">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <span className="inline-block bg-indigo-100 text-indigo-700 px-4 py-1.5 rounded-full text-sm font-semibold mb-4 tracking-wide">
              About Auravive
            </span>
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900">Learn More About Our Platform</h2>
            <div className="w-20 h-1.5 bg-indigo-600 mx-auto mt-6 rounded-full"></div>
          </div>

          <div className="grid lg:grid-cols-2 gap-12 items-start">
            <div>
              <div className="bg-white rounded-2xl p-8 border border-gray-200 shadow-sm">
                <h3 className="text-xl font-bold text-gray-900 mb-4">What is Auravive?</h3>
                <p className="text-gray-600 leading-relaxed">
                  Auravive is a mental wellness platform designed to help people improve their emotional well-being 
                  through self-reflection, mindfulness, community support, learning, and access to professional resources. 
                  The platform creates a safe space where people can manage stress, understand their emotions, track 
                  their mental wellness journey, and find support when they need it.
                </p>
              </div>

              <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="bg-white rounded-xl p-6 border border-gray-200 shadow-sm">
                  <div className="mb-3">
                    <ArrowRightIcon className="w-8 h-8 text-indigo-600" />
                  </div>
                  <h4 className="font-bold text-gray-900 mb-2">Our Mission</h4>
                  <p className="text-sm text-gray-600 leading-relaxed">
                    To make emotional wellness support more accessible by helping people heal, grow, and build 
                    healthier minds through technology, resources, and supportive communities.
                  </p>
                </div>
                <div className="bg-white rounded-xl p-6 border border-gray-200 shadow-sm">
                  <div className="mb-3">
                    <GlobeAltIcon className="w-8 h-8 text-purple-600" />
                  </div>
                  <h4 className="font-bold text-gray-900 mb-2">Our Vision</h4>
                  <p className="text-sm text-gray-600 leading-relaxed">
                    To become a trusted global platform where every person can access tools, guidance, and a 
                    supportive environment to improve their mental health and live a more balanced and fulfilling life.
                  </p>
                </div>
              </div>
            </div>

            <div>
              <h3 className="text-xl font-bold text-gray-900 mb-6">Core Features</h3>
              <div className="grid grid-cols-2 gap-4">
                {coreFeatures.map((feature, index) => {
                  const Icon = feature.icon;
                  return (
                    <div key={index} className="bg-white rounded-xl p-5 border border-gray-200 shadow-sm hover:shadow-md transition-all">
                      <div className="mb-2">
                        <Icon className="w-6 h-6 text-indigo-600" />
                      </div>
                      <h4 className="font-semibold text-gray-900 text-sm">{feature.title}</h4>
                      <p className="text-xs text-gray-500 mt-1 leading-relaxed">{feature.description}</p>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section id="features" className="py-24 px-4 bg-white">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <span className="inline-block bg-indigo-100 text-indigo-700 px-4 py-1.5 rounded-full text-sm font-semibold mb-4 tracking-wide">
              Features
            </span>
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900">
              Everything You Need for Mental Wellness
            </h2>
            <p className="mt-4 text-gray-600 max-w-2xl mx-auto text-lg">
              A comprehensive platform designed to support your mental health journey
              with tools, resources, and community.
            </p>
          </div>
          
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            {features.map((feature, index) => {
              const Icon = feature.icon;
              return (
                <motion.div
                  key={index}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.5, delay: index * 0.1 }}
                  className="group bg-white rounded-2xl p-6 hover:shadow-xl transition-all duration-300 border border-gray-200 hover:border-indigo-100 hover:-translate-y-1"
                >
                  <div className="w-12 h-12 rounded-xl bg-indigo-50 flex items-center justify-center mb-5 group-hover:bg-indigo-600 transition-colors duration-300">
                    <Icon className="w-6 h-6 text-indigo-600 group-hover:text-white transition-colors duration-300" />
                  </div>
                  <h3 className="font-semibold text-gray-900 mb-2">{feature.title}</h3>
                  <p className="text-sm text-gray-600 leading-relaxed">{feature.description}</p>
                </motion.div>
              );
            })}
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section className="py-24 px-4 bg-gray-50">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <span className="inline-block bg-indigo-100 text-indigo-700 px-4 py-1.5 rounded-full text-sm font-semibold mb-4 tracking-wide">
              Getting Started
            </span>
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900">How It Works</h2>
            <p className="mt-4 text-gray-600 text-lg">Start your wellness journey in three simple steps</p>
          </div>
          
          <div className="grid md:grid-cols-3 gap-12 relative">
            {/* Connecting Line (Desktop only) */}
            <div className="hidden md:block absolute top-12 left-[16%] right-[16%] h-0.5 bg-indigo-100 -z-0"></div>

            {howItWorks.map((item, index) => {
              const Icon = item.icon;
              return (
                <motion.div 
                  key={item.step} 
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.5, delay: index * 0.2 }}
                  className="text-center relative z-10"
                >
                  <div className="relative inline-block mb-6">
                    <div className="w-24 h-24 bg-white border border-indigo-100 rounded-2xl flex items-center justify-center mx-auto shadow-sm">
                      <Icon className="w-10 h-10 text-indigo-600" />
                    </div>
                    <div className="absolute -top-3 -right-3 w-8 h-8 bg-indigo-600 text-white rounded-full flex items-center justify-center text-sm font-bold shadow-md ring-4 ring-gray-50">
                      {item.step}
                    </div>
                  </div>
                  <h3 className="text-xl font-bold text-gray-900 mb-3">{item.title}</h3>
                  <p className="text-gray-600 leading-relaxed max-w-xs mx-auto">{item.description}</p>
                </motion.div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="py-24 px-4 bg-white">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <span className="inline-block bg-indigo-100 text-indigo-700 px-4 py-1.5 rounded-full text-sm font-semibold mb-4 tracking-wide">
              Testimonials
            </span>
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900">What Our Users Say</h2>
            <p className="mt-4 text-gray-600 text-lg">Real stories from real people on their wellness journey</p>
          </div>
          
          <div className="grid md:grid-cols-3 gap-8">
            {testimonials.map((testimonial, index) => (
              <motion.div 
                key={index}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: index * 0.15 }}
                className="bg-white rounded-2xl p-8 border border-gray-200 shadow-sm hover:shadow-lg transition-shadow"
              >
                <div className="flex items-center space-x-4 mb-5">
                  <img 
                    src={testimonial.avatar} 
                    alt={testimonial.name} 
                    className="w-12 h-12 rounded-full object-cover border border-indigo-100"
                  />
                  <div>
                    <p className="font-bold text-gray-900">{testimonial.name}</p>
                    <p className="text-sm text-indigo-600 font-medium">{testimonial.role}</p>
                  </div>
                </div>
                <div className="flex text-yellow-400 mb-4">
                  {[...Array(5)].map((_, i) => (
                    <StarIcon key={i} className="w-4 h-4 fill-current" />
                  ))}
                </div>
                <p className="text-gray-600 text-sm leading-relaxed">"{testimonial.content}"</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-24 px-4 bg-indigo-600 relative overflow-hidden">
        {/* Decorative background elements */}
        <div className="absolute top-0 right-0 -mr-20 -mt-20 w-96 h-96 rounded-full bg-indigo-500 opacity-50 blur-3xl"></div>
        <div className="absolute bottom-0 left-0 -ml-20 -mb-20 w-80 h-80 rounded-full bg-purple-500 opacity-50 blur-3xl"></div>

        <div className="max-w-4xl mx-auto text-center text-white relative z-10">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-white/10 rounded-2xl mb-8 backdrop-blur-sm border border-white/20">
            <RocketLaunchIcon className="w-8 h-8 text-white" />
          </div>
          <h2 className="text-3xl md:text-4xl font-bold mb-4">Ready to Start Your Journey?</h2>
          <p className="text-indigo-100 text-lg mb-10 max-w-2xl mx-auto leading-relaxed">
            Join thousands of users who are taking control of their mental health.
            Start for free today.
          </p>
          <div className="flex flex-wrap justify-center gap-4">
            <button
              onClick={() => navigate('/register')}
              className="px-8 py-3 bg-white text-indigo-700 rounded-xl font-bold hover:bg-gray-50 transition-colors shadow-lg hover:shadow-xl"
            >
              Start Free Trial
            </button>
            <button
              onClick={() => navigate('/pricing')}
              className="px-8 py-3 bg-indigo-700/50 text-white rounded-xl font-bold hover:bg-indigo-700/70 transition-colors border border-indigo-400/30 backdrop-blur-sm"
            >
              View Pricing
            </button>
          </div>
          <p className="mt-8 text-indigo-200 text-sm font-medium">No credit card required • Free plan available</p>
        </div>
      </section>
    </div>
  );
};

export default Home;
