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
      image: 'https://images.unsplash.com/photo-1499209974431-9dddcece7f88?w=600&q=80',
    },
    {
      icon: BookOpenIcon,
      title: 'Journal & Memories',
      description: 'Capture your thoughts, feelings, and experiences in a private, secure journal.',
      image: 'https://images.unsplash.com/photo-1517842645767-c639042777db?w=600&q=80',
    },
    {
      icon: ChartBarIcon,
      title: 'Mood Tracking',
      description: 'Track, analyze, and understand your emotional patterns over time.',
      image: 'https://images.unsplash.com/photo-1551288049-bebda4e38f71?w=600&q=80',
    },
    {
      icon: SparklesIcon,
      title: 'Mindfulness Activities',
      description: 'Guided meditation, breathing exercises, and relaxation techniques.',
      image: 'https://images.unsplash.com/photo-1506126613408-eca07ce68773?w=600&q=80',
    },
    {
      icon: HeartIcon,
      title: 'Mental Health Resources',
      description: 'Curated articles, videos, books, and healing content.',
      image: 'https://images.unsplash.com/photo-1499750310107-5fef28a66643?w=600&q=80',
    },
    {
      icon: AcademicCapIcon,
      title: 'Online Courses',
      description: 'Learn and grow with expert-led wellness courses.',
      image: 'https://images.unsplash.com/photo-1503676260728-1c00da094a0b?w=600&q=80',
    },
    {
      icon: UsersIcon,
      title: 'Community Support',
      description: 'Connect with others, share experiences, and find support circles.',
      image: 'https://images.unsplash.com/photo-1529156069898-49953e39b3ac?w=600&q=80',
    },
    {
      icon: LifebuoyIcon,
      title: 'Get Help',
      description: 'Find trusted organizations and professional support services.',
      image: 'https://images.unsplash.com/photo-1544027993-37dbfe43562a?w=600&q=80',
    },
  ];

  const testimonials = [
    {
      name: 'Sarah M.',
      role: 'Premium Member',
      content: 'Auravive has been a game-changer for my mental health. The AI companion is incredibly supportive, and the community is so welcoming.',
      avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150&h=150&fit=crop&crop=face',
      rating: 5,
    },
    {
      name: 'James K.',
      role: 'Free Member',
      content: 'The mood tracking feature has helped me understand my emotional patterns better. I feel more in control of my mental health.',
      avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&h=150&fit=crop&crop=face',
      rating: 5,
    },
    {
      name: 'Emily R.',
      role: 'Premium Member',
      content: 'The mindfulness activities and courses have transformed my daily routine. I\'m more present and less anxious.',
      avatar: 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=150&h=150&fit=crop&crop=face',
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
      <section className="relative min-h-screen flex items-center justify-center overflow-hidden px-4 pt-16">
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
          {/* Deeper overlay for better text readability */}
          <div className="absolute inset-0 bg-gradient-to-br from-indigo-950/90 via-purple-900/80 to-pink-900/70"></div>
          <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent"></div>
          
          {/* Decorative floating elements */}
          <div className="absolute bottom-20 left-10 w-32 h-32 bg-white/10 rounded-full blur-3xl animate-pulse"></div>
          <div className="absolute top-20 right-20 w-48 h-48 bg-purple-400/20 rounded-full blur-3xl animate-pulse delay-1000"></div>
          <div className="absolute bottom-40 right-40 w-40 h-40 bg-indigo-300/20 rounded-full blur-3xl animate-pulse delay-700"></div>
        </div>

        {/* Content */}
        <div className="relative z-10 max-w-5xl mx-auto text-center text-white py-20">
          <motion.h1 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            className="text-4xl md:text-6xl lg:text-7xl font-bold mb-6 tracking-tight leading-tight"
          >
            Your Trusted Mental Wellness Platform
          </motion.h1>
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.8, delay: 0.2 }}
            className="w-24 h-1 bg-white/50 mx-auto mb-8 rounded-full"
          ></motion.div>
          
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.3 }}
            className="space-y-4"
          >
            <p className="text-lg md:text-2xl text-white/95 leading-relaxed max-w-3xl mx-auto font-light">
              <span className="font-semibold">Auravive</span> is a comprehensive, 
              evidence-based mental wellness platform dedicated to making emotional health support 
              accessible to everyone, everywhere.
            </p>
            <p className="text-base md:text-xl text-white/80 leading-relaxed max-w-2xl mx-auto font-light">
              We combine the power of artificial intelligence with human-centered design to create 
              a safe, private, and supportive environment.
            </p>
          </motion.div>

          {/* CTA Buttons */}
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.4 }}
            className="mt-12 flex flex-wrap justify-center gap-4"
          >
            <button
              onClick={() => navigate('/register')}
              className="px-10 py-4 bg-white text-indigo-700 rounded-2xl font-bold text-lg hover:bg-gray-50 transition-all shadow-xl hover:shadow-2xl hover:-translate-y-0.5"
            >
              Get Started Free
            </button>
            <button
              onClick={() => document.getElementById('features')?.scrollIntoView({ behavior: 'smooth' })}
              className="px-10 py-4 bg-white/10 backdrop-blur-md border border-white/30 text-white rounded-2xl font-bold text-lg hover:bg-white/20 transition-all"
            >
              Learn More
            </button>
          </motion.div>

          {/* Trust Indicators */}
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.8, delay: 0.6 }}
            className="mt-12 flex flex-wrap justify-center items-center gap-8 text-sm md:text-base text-white/90 font-medium"
          >
            <div className="flex items-center space-x-2 bg-white/10 backdrop-blur-sm px-4 py-2 rounded-full border border-white/10">
              <ShieldCheckIcon className="w-5 h-5" />
              <span>100% Private</span>
            </div>
            <div className="flex items-center space-x-2 bg-white/10 backdrop-blur-sm px-4 py-2 rounded-full border border-white/10">
              <ClockIcon className="w-5 h-5" />
              <span>24/7 Support</span>
            </div>
            <div className="flex items-center space-x-2 bg-white/10 backdrop-blur-sm px-4 py-2 rounded-full border border-white/10">
              <StarIcon className="w-5 h-5" />
              <span>Expert Curated</span>
            </div>
          </motion.div>
        </div>
      </section>

      {/* About / Learn More Section - Now with an image */}
      <section id="about" className="py-32 px-4 bg-gray-50 relative overflow-hidden">
        {/* Subtle background blur */}
        <div className="absolute top-0 right-0 w-96 h-96 bg-indigo-100 rounded-full blur-3xl opacity-50 -mr-40 -mt-40 pointer-events-none"></div>
        
        <div className="max-w-7xl mx-auto relative z-10">
          <div className="text-center mb-20">
            <span className="inline-block bg-indigo-100 text-indigo-700 px-4 py-1.5 rounded-full text-sm font-semibold mb-4 tracking-wide">
              About Auravive
            </span>
            <h2 className="text-3xl md:text-5xl font-bold text-gray-900 tracking-tight">Learn More About Our Platform</h2>
            <div className="w-20 h-1.5 bg-indigo-600 mx-auto mt-6 rounded-full"></div>
          </div>

          <div className="grid lg:grid-cols-2 gap-16 items-center">
            {/* Text side */}
            <div>
              <div className="bg-white rounded-3xl p-8 border border-gray-100 shadow-sm mb-8">
                <h3 className="text-2xl font-bold text-gray-900 mb-4">What is Auravive?</h3>
                <p className="text-gray-600 leading-relaxed text-lg">
                  Auravive is a mental wellness platform designed to help people improve their emotional well-being 
                  through self-reflection, mindfulness, community support, learning, and access to professional resources. 
                  The platform creates a safe space where people can manage stress, understand their emotions, track 
                  their mental wellness journey, and find support when they need it.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="bg-white rounded-2xl p-6 border border-gray-100 shadow-sm hover:shadow-md transition-shadow">
                  <div className="w-12 h-12 bg-indigo-50 rounded-xl flex items-center justify-center mb-4">
                    <LightBulbIcon className="w-6 h-6 text-indigo-600" />
                  </div>
                  <h4 className="font-bold text-gray-900 mb-2">Our Mission</h4>
                  <p className="text-sm text-gray-600 leading-relaxed">
                    To make emotional wellness support more accessible by helping people heal, grow, and build 
                    healthier minds.
                  </p>
                </div>
                <div className="bg-white rounded-2xl p-6 border border-gray-100 shadow-sm hover:shadow-md transition-shadow">
                  <div className="w-12 h-12 bg-purple-50 rounded-xl flex items-center justify-center mb-4">
                    <GlobeAltIcon className="w-6 h-6 text-purple-600" />
                  </div>
                  <h4 className="font-bold text-gray-900 mb-2">Our Vision</h4>
                  <p className="text-sm text-gray-600 leading-relaxed">
                    A world where every person can access tools and guidance to live a more balanced and fulfilling life.
                  </p>
                </div>
              </div>
            </div>

            {/* Image side */}
            <motion.div 
              initial={{ opacity: 0, x: 20 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6 }}
              className="relative rounded-3xl overflow-hidden shadow-2xl h-[500px]"
            >
              <img 
                src="https://images.unsplash.com/photo-1506126613408-eca07ce68773?w=800&q=80" 
                alt="Person meditating in nature" 
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/40 to-transparent"></div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Core Features Grid (was in the old About section, now its own mini-section) */}
      <section className="py-24 px-4 bg-white">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900">Core Features</h2>
            <p className="mt-4 text-gray-600 text-lg">Everything you need, all in one place.</p>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            {coreFeatures.map((feature, index) => {
              const Icon = feature.icon;
              return (
                <div key={index} className="bg-gray-50 rounded-2xl p-6 border border-gray-100 hover:bg-white hover:shadow-md transition-all">
                  <div className="w-10 h-10 rounded-lg bg-white flex items-center justify-center mb-4 shadow-sm">
                    <Icon className="w-5 h-5 text-indigo-600" />
                  </div>
                  <h4 className="font-semibold text-gray-900 text-sm mb-1">{feature.title}</h4>
                  <p className="text-xs text-gray-500 leading-relaxed">{feature.description}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Main Features Section - Now with images inside each card */}
      <section id="features" className="py-32 px-4 bg-gray-50">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-20">
            <span className="inline-block bg-indigo-100 text-indigo-700 px-4 py-1.5 rounded-full text-sm font-semibold mb-4 tracking-wide">
              Features
            </span>
            <h2 className="text-3xl md:text-5xl font-bold text-gray-900 tracking-tight">
              Everything You Need for Mental Wellness
            </h2>
            <p className="mt-6 text-gray-600 max-w-2xl mx-auto text-lg">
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
                  transition={{ duration: 0.5, delay: index * 0.05 }}
                  className="group bg-white rounded-3xl overflow-hidden hover:shadow-2xl transition-all duration-300 border border-gray-100 hover:-translate-y-1"
                >
                  {/* Image top of card */}
                  <div className="h-40 overflow-hidden">
                    <img 
                      src={feature.image} 
                      alt={feature.title} 
                      className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                    />
                  </div>
                  
                  {/* Card content */}
                  <div className="p-6">
                    <div className="w-10 h-10 rounded-lg bg-indigo-50 flex items-center justify-center mb-4 -mt-10 relative z-10 shadow-sm border border-white">
                      <Icon className="w-5 h-5 text-indigo-600" />
                    </div>
                    <h3 className="font-bold text-gray-900 mb-2 text-lg">{feature.title}</h3>
                    <p className="text-sm text-gray-600 leading-relaxed">{feature.description}</p>
                  </div>
                </motion.div>
              );
            })}
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section className="py-32 px-4 bg-white">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-20">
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
                    <div className="w-24 h-24 bg-white border border-indigo-100 rounded-3xl flex items-center justify-center mx-auto shadow-sm">
                      <Icon className="w-10 h-10 text-indigo-600" />
                    </div>
                    <div className="absolute -top-3 -right-3 w-8 h-8 bg-indigo-600 text-white rounded-full flex items-center justify-center text-sm font-bold shadow-md ring-4 ring-white">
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
      <section className="py-32 px-4 bg-gray-50">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-20">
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
                className="bg-white rounded-3xl p-8 border border-gray-100 shadow-sm hover:shadow-xl transition-shadow"
              >
                <div className="flex items-center space-x-4 mb-5">
                  <img 
                    src={testimonial.avatar} 
                    alt={testimonial.name} 
                    className="w-14 h-14 rounded-full object-cover border-2 border-indigo-100"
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
                <p className="text-gray-600 text-base leading-relaxed">"{testimonial.content}"</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-32 px-4 bg-indigo-600 relative overflow-hidden">
        {/* Background image with overlay */}
        <div className="absolute inset-0">
          <img 
            src="https://images.unsplash.com/photo-1519834785169-98be25ec3f84?w=1920&q=80" 
            alt="Calming nature background" 
            className="w-full h-full object-cover opacity-20"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-indigo-700 via-purple-700 to-indigo-700 opacity-90"></div>
        </div>

        <div className="max-w-4xl mx-auto text-center text-white relative z-10">
          <div className="inline-flex items-center justify-center w-20 h-20 bg-white/10 rounded-3xl mb-8 backdrop-blur-sm border border-white/20 shadow-inner">
            <RocketLaunchIcon className="w-10 h-10 text-white" />
          </div>
          <h2 className="text-4xl md:text-5xl font-bold mb-6 tracking-tight">Ready to Start Your Journey?</h2>
          <p className="text-indigo-100 text-xl mb-12 max-w-2xl mx-auto leading-relaxed font-light">
            Join thousands of users who are taking control of their mental health.
            Start for free today.
          </p>
          <div className="flex flex-wrap justify-center gap-4">
            <button
              onClick={() => navigate('/register')}
              className="px-10 py-4 bg-white text-indigo-700 rounded-2xl font-bold text-lg hover:bg-gray-50 transition-colors shadow-xl hover:shadow-2xl hover:-translate-y-0.5"
            >
              Start Free Trial
            </button>
            <button
              onClick={() => navigate('/pricing')}
              className="px-10 py-4 bg-white/10 text-white rounded-2xl font-bold text-lg hover:bg-white/20 transition-colors border border-white/20 backdrop-blur-md"
            >
              View Pricing
            </button>
          </div>
          <p className="mt-8 text-indigo-200 text-sm font-medium tracking-wide">No credit card required • Free plan available</p>
        </div>
      </section>
    </div>
  );
};

export default Home;
