import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ChevronDownIcon,
  QuestionMarkCircleIcon,
  ChatBubbleLeftRightIcon,
  ArrowRightIcon,
} from '@heroicons/react/24/outline';

const FAQ = () => {
  const navigate = useNavigate();
  const [openIndex, setOpenIndex] = useState(null);

  const faqs = [
    {
      question: 'Is Auravive a replacement for therapy?',
      answer: 'No. Auravive is a wellness platform designed to support your mental health journey, but it is not a substitute for professional medical advice, diagnosis, or treatment. If you are experiencing a crisis, please contact local emergency services or a crisis hotline immediately.',
    },
    {
      question: 'How does the AI Companion work?',
      answer: 'Our AI Companion uses advanced natural language processing to provide empathetic, non-judgmental support 24/7. It is trained to help you process your thoughts and guide you through mindfulness exercises, but it does not diagnose conditions or prescribe medication.',
    },
    {
      question: 'Is my data really private?',
      answer: 'Absolutely. Privacy is our top priority. All your journal entries, mood tracking data, and AI conversations are encrypted both in transit and at rest. We do not sell your data to third parties, and you can delete your data at any time.',
    },
    {
      question: 'Can I use Auravive for free?',
      answer: 'Yes! We offer a robust free plan that includes access to our community forums, basic mood tracking, and a limited number of AI Companion messages per day. For unlimited access to courses, journaling tools, and unlimited AI chat, you can upgrade to our Premium plan.',
    },
    {
      question: 'How do I connect with a professional?',
      answer: 'If you are on our Premium plan, you have access to our directory of trusted, licensed mental health professionals. You can browse profiles, check availability, and book virtual sessions directly through the platform.',
    },
    {
      question: 'Is Auravive available worldwide?',
      answer: 'Yes, our digital tools (AI Companion, Journaling, Mood Tracking, Courses) are available globally. However, the availability of professional therapy connections in our directory depends on your geographic location and local licensing laws.',
    },
  ];

  const toggleFAQ = (index) => {
    setOpenIndex(openIndex === index ? null : index);
  };

  return (
    <div className="min-h-screen bg-gray-50 pt-16">
      {/* Hero Section */}
      <section className="bg-white py-20 px-4 border-b border-gray-100">
        <div className="max-w-4xl mx-auto text-center">
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
          >
            <div className="inline-flex items-center justify-center w-16 h-16 bg-indigo-50 rounded-2xl mb-6">
              <QuestionMarkCircleIcon className="w-10 h-10 text-indigo-600" />
            </div>
            <h1 className="text-4xl md:text-5xl font-bold text-gray-900 mb-6 tracking-tight">
              Frequently Asked Questions
            </h1>
            <p className="text-lg md:text-xl text-gray-600 leading-relaxed max-w-2xl mx-auto">
              Find answers to common questions about Auravive, our privacy practices, and how to get the most out of your wellness journey.
            </p>
          </motion.div>
        </div>
      </section>

      {/* FAQ Accordion Section */}
      <section className="py-20 px-4">
        <div className="max-w-3xl mx-auto space-y-4">
          {faqs.map((faq, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, y: 10 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.4, delay: index * 0.05 }}
              className="bg-white rounded-2xl border border-gray-200 overflow-hidden shadow-sm hover:shadow-md transition-shadow"
            >
              <button
                onClick={() => toggleFAQ(index)}
                className="w-full flex items-center justify-between p-6 text-left focus:outline-none"
              >
                <span className="font-semibold text-gray-900 pr-4">{faq.question}</span>
                <ChevronDownIcon
                  className={`w-5 h-5 text-indigo-600 flex-shrink-0 transition-transform duration-300 ${
                    openIndex === index ? 'rotate-180' : ''
                  }`}
                />
              </button>
              
              <AnimatePresence>
                {openIndex === index && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: 'auto', opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ duration: 0.3 }}
                  >
                    <div className="px-6 pb-6 text-gray-600 leading-relaxed border-t border-gray-100 pt-4">
                      {faq.answer}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.div>
          ))}
        </div>
      </section>

      {/* Still Have Questions CTA */}
      <section className="py-20 px-4 bg-white border-t border-gray-100">
        <div className="max-w-4xl mx-auto text-center">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-indigo-50 rounded-2xl mb-6">
            <ChatBubbleLeftRightIcon className="w-8 h-8 text-indigo-600" />
          </div>
          <h2 className="text-2xl md:text-3xl font-bold text-gray-900 mb-4">
            Still have questions?
          </h2>
          <p className="text-gray-600 mb-8 max-w-xl mx-auto">
            Can't find the answer you're looking for? Our support team is here to help you navigate your wellness journey.
          </p>
          <div className="flex flex-wrap justify-center gap-4">
            <button
              onClick={() => navigate('/contact')}
              className="inline-flex items-center gap-2 px-6 py-3 bg-indigo-600 text-white rounded-xl font-semibold hover:bg-indigo-700 transition-all shadow-md hover:shadow-lg"
            >
              Contact Support
              <ArrowRightIcon className="w-5 h-5" />
            </button>
          </div>
        </div>
      </section>
    </div>
  );
};

export default FAQ;
