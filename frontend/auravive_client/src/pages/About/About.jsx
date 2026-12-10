import React from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  HeartIcon,
  ShieldCheckIcon,
  GlobeAltIcon,
  UserGroupIcon,
  LightBulbIcon,
  ArrowRightIcon,
  SparklesIcon,
  CheckBadgeIcon,
} from '@heroicons/react/24/outline';

const About = () => {
  const navigate = useNavigate();

  const values = [
    {
      icon: HeartIcon,
      title: 'Compassion and Empathy',
      description: 'We approach every interaction with deep care, understanding, and a non-judgmental attitude.',
    },
    {
      icon: ShieldCheckIcon,
      title: 'Privacy and Security',
      description: 'Your data is yours. We use top-tier encryption to ensure a completely safe, private space.',
    },
    {
      icon: GlobeAltIcon,
      title: 'Inclusivity and Accessibility',
      description: 'Mental wellness is for everyone. We design our tools to be accessible across all backgrounds.',
    },
    {
      icon: CheckBadgeIcon,
      title: 'Evidence-Based Practices',
      description: 'We rely on clinically proven methods and expert-curated content to guide our platform.',
    },
    {
      icon: UserGroupIcon,
      title: 'Community Support',
      description: 'Healing happens together. We foster safe, supportive communities where people can connect.',
    },
  ];

  return (
    <div className="min-h-screen bg-gray-50 pt-16">
           {/* Hero Section */}
      <section className="relative bg-gray-900 py-32 px-4 overflow-hidden">
        {/* Background Image with Overlay */}
        <div className="absolute inset-0">
          <img 
            src="https://images.unsplash.com/photo-1518241353330-0f7941c2d9b5?w=1920&q=80" 
            alt="Serene mountain landscape" 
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
              Our Story
            </span>
            <h1 className="text-4xl md:text-6xl font-bold text-white mb-6 tracking-tight">
              About Auravive
            </h1>
            <p className="text-lg md:text-xl text-gray-200 leading-relaxed max-w-3xl mx-auto font-light">
              Auravive is a modern mental wellness platform designed to help people improve their emotional well-being 
              through self-reflection, mindfulness, community support, and access to professional resources.
            </p>
          </motion.div>
        </div>
      </section>

      {/* Mission & Vision Section */}
      <section className="py-24 px-4">
        <div className="max-w-7xl mx-auto">
          <div className="grid md:grid-cols-2 gap-8">
            {/* Mission Card */}
            <motion.div 
              initial={{ opacity: 0, x: -20 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5 }}
              className="bg-white rounded-3xl p-10 border border-gray-100 shadow-sm hover:shadow-xl transition-all duration-300 relative overflow-hidden group"
            >
              <div className="absolute top-0 right-0 -mr-10 -mt-10 w-40 h-40 bg-indigo-50 rounded-full blur-2xl group-hover:scale-150 transition-transform duration-700"></div>
              <div className="w-14 h-14 bg-indigo-50 rounded-2xl flex items-center justify-center mb-6 relative z-10">
                <LightBulbIcon className="w-8 h-8 text-indigo-600" />
              </div>
              <h2 className="text-2xl font-bold text-gray-900 mb-4 relative z-10">Our Mission</h2>
              <p className="text-gray-600 leading-relaxed text-lg relative z-10">
                To make mental wellness accessible, affordable, and stigma-free for everyone.
              </p>
            </motion.div>

            {/* Vision Card */}
            <motion.div 
              initial={{ opacity: 0, x: 20 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: 0.2 }}
              className="bg-white rounded-3xl p-10 border border-gray-100 shadow-sm hover:shadow-xl transition-all duration-300 relative overflow-hidden group"
            >
              <div className="absolute top-0 right-0 -mr-10 -mt-10 w-40 h-40 bg-purple-50 rounded-full blur-2xl group-hover:scale-150 transition-transform duration-700"></div>
              <div className="w-14 h-14 bg-purple-50 rounded-2xl flex items-center justify-center mb-6 relative z-10">
                <SparklesIcon className="w-8 h-8 text-purple-600" />
              </div>
              <h2 className="text-2xl font-bold text-gray-900 mb-4 relative z-10">Our Vision</h2>
              <p className="text-gray-600 leading-relaxed text-lg relative z-10">
                A world where everyone has the tools and support they need to thrive mentally and emotionally.
              </p>
            </motion.div>
          </div>
        </div>
      </section>

      {/* NEW: Image + Story Section */}
      <section className="py-24 px-4 bg-white">
        <div className="max-w-7xl mx-auto">
          <div className="grid lg:grid-cols-2 gap-16 items-center">
            {/* Image */}
            <motion.div 
              initial={{ opacity: 0, x: -20 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6 }}
              className="relative rounded-3xl overflow-hidden shadow-2xl h-[500px]"
            >
              <img 
                src="https://images.unsplash.com/photo-1529156069898-49953e39b3ac?w=800&q=80" 
                alt="People supporting each other" 
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/40 to-transparent"></div>
            </motion.div>

            {/* Text */}
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6, delay: 0.2 }}
            >
              <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-6 tracking-tight">
                Why we built Auravive
              </h2>
              <p className="text-gray-600 leading-relaxed text-lg mb-6">
                We saw that mental health support was often expensive, inaccessible, or carried a stigma. People needed a safe space to process their emotions, but the barriers to entry were too high.
              </p>
              <p className="text-gray-600 leading-relaxed text-lg mb-8">
                Auravive was born out of a simple belief: everyone deserves access to tools that help them heal. We combined evidence-based practices with modern technology to create a platform that meets you where you are.
              </p>
              
              <div className="flex items-center space-x-4">
                <div className="w-12 h-12 rounded-full overflow-hidden border-2 border-indigo-100">
                  <img src="https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=100&h=100&fit=crop&crop=face" alt="Founder" className="w-full h-full object-cover" />
                </div>
                <div>
                  <p className="font-bold text-gray-900">Young Trader</p>
                  <p className="text-sm text-gray-500">Founder & CEO</p>
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Core Values Section */}
      <section className="py-24 px-4 bg-gray-50 border-y border-gray-100">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">Our Values</h2>
            <p className="text-gray-600 text-lg max-w-2xl mx-auto">
              The principles that guide every feature we build and every conversation we have.
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {values.map((value, index) => {
              const Icon = value.icon;
              return (
                <motion.div
                  key={index}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.5, delay: index * 0.1 }}
                  className="bg-white rounded-2xl p-8 hover:shadow-xl transition-all duration-300 border border-gray-100 group"
                >
                  <div className="w-12 h-12 rounded-xl bg-indigo-50 flex items-center justify-center mb-5 group-hover:bg-indigo-600 transition-colors duration-300">
                    <Icon className="w-6 h-6 text-indigo-600 group-hover:text-white transition-colors duration-300" />
                  </div>
                  <h3 className="font-bold text-gray-900 text-lg mb-2">{value.title}</h3>
                  <p className="text-gray-600 text-sm leading-relaxed">{value.description}</p>
                </motion.div>
              );
            })}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-24 px-4 bg-indigo-600 relative overflow-hidden">
        {/* Subtle background element */}
        <div className="absolute top-0 right-0 w-96 h-96 bg-indigo-500 rounded-full blur-3xl opacity-50 -mr-40 -mt-40"></div>
        <div className="absolute bottom-0 left-0 w-80 h-80 bg-purple-500 rounded-full blur-3xl opacity-50 -ml-20 -mb-20"></div>
        
        <div className="max-w-4xl mx-auto text-center relative z-10">
          <h2 className="text-3xl md:text-5xl font-bold text-white mb-6 tracking-tight">
            Ready to start your wellness journey?
          </h2>
          <p className="text-indigo-100 text-xl mb-10 max-w-2xl mx-auto font-light">
            Join thousands of users who are taking control of their mental health with Auravive.
          </p>
          <button
            onClick={() => navigate('/register')}
            className="inline-flex items-center gap-2 px-10 py-4 bg-white text-indigo-700 rounded-2xl font-bold text-lg hover:bg-gray-50 transition-all shadow-xl hover:shadow-2xl hover:-translate-y-0.5"
          >
            Get Started Free
            <ArrowRightIcon className="w-5 h-5" />
          </button>
        </div>
      </section>
    </div>
  );
};

export default About;
