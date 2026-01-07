'use client'

import { useState, useEffect } from 'react'
import { X, Loader2, Mail, Share2, Globe, Store, Hash, Users, MessageSquare, Target, Sparkles } from 'lucide-react'
import { generateCampaignContent, CampaignContent } from '@/lib/campaign-generator'

interface CampaignContentModalProps {
  isOpen: boolean
  onClose: () => void
  campaignTitle: string
  channel: string
  description: string
}

export default function CampaignContentModal({
  isOpen,
  onClose,
  campaignTitle,
  channel,
  description
}: CampaignContentModalProps) {
  const [content, setContent] = useState<CampaignContent | null>(null)
  const [isGenerating, setIsGenerating] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const handleGenerate = async () => {
    setIsGenerating(true)
    setError(null)
    try {
      const generatedContent = await generateCampaignContent(campaignTitle, channel, description)
      setContent(generatedContent)
    } catch (err) {
      console.error('Error generating content:', err)
      setError('Failed to generate campaign content. Please try again.')
    } finally {
      setIsGenerating(false)
    }
  }

  // Reset state and generate content when modal opens
  useEffect(() => {
    if (isOpen) {
      setContent(null)
      setError(null)
      handleGenerate()
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOpen, campaignTitle, channel, description])

  if (!isOpen) return null

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-4xl max-h-[90vh] flex flex-col">
        {/* Header */}
        <div className="bg-gradient-to-r from-blue-600 to-indigo-700 text-white p-4 rounded-t-2xl flex items-center justify-between">
          <div>
            <h2 className="text-xl font-bold">Campaign Content Generator</h2>
            <p className="text-sm text-blue-100">{campaignTitle}</p>
          </div>
          <button
            onClick={onClose}
            className="text-white hover:text-gray-200 transition-colors"
            aria-label="Close"
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-6">
          {isGenerating ? (
            <div className="flex flex-col items-center justify-center py-12">
              <Loader2 className="w-12 h-12 animate-spin text-blue-600 mb-4" />
              <p className="text-gray-600">Generating campaign content...</p>
            </div>
          ) : error ? (
            <div className="text-center py-12">
              <p className="text-red-600 mb-4">{error}</p>
              <button
                onClick={handleGenerate}
                className="px-6 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition-colors flex items-center gap-2 mx-auto"
              >
                <Sparkles className="w-4 h-4" />
                Try Again
              </button>
            </div>
          ) : content ? (
            <div className="space-y-6">
              {/* Campaign Title */}
              <div className="bg-blue-50 rounded-lg p-4 border border-blue-200">
                <h3 className="text-lg font-bold text-gray-900 mb-2">{content.title}</h3>
                <p className="text-gray-700">{content.description}</p>
              </div>

              {/* Target Audience */}
              <div className="bg-white border border-gray-200 rounded-lg p-4">
                <div className="flex items-center gap-2 mb-3">
                  <Users className="w-5 h-5 text-blue-600" />
                  <h3 className="text-lg font-semibold text-gray-900">Target Audience</h3>
                </div>
                <p className="text-gray-700">{content.targetAudience}</p>
              </div>

              {/* Channels */}
              <div className="bg-white border border-gray-200 rounded-lg p-4">
                <div className="flex items-center gap-2 mb-3">
                  <Globe className="w-5 h-5 text-blue-600" />
                  <h3 className="text-lg font-semibold text-gray-900">Recommended Channels</h3>
                </div>
                <div className="flex flex-wrap gap-2">
                  {content.channels.map((ch, index) => (
                    <span
                      key={index}
                      className="px-3 py-1 bg-blue-100 text-blue-700 rounded-full text-sm font-medium"
                    >
                      {ch}
                    </span>
                  ))}
                </div>
              </div>

              {/* Hashtags */}
              {content.hashtags && content.hashtags.length > 0 && (
                <div className="bg-white border border-gray-200 rounded-lg p-4">
                  <div className="flex items-center gap-2 mb-3">
                    <Hash className="w-5 h-5 text-blue-600" />
                    <h3 className="text-lg font-semibold text-gray-900">Hashtags</h3>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {content.hashtags.map((tag, index) => (
                      <span
                        key={index}
                        className="px-3 py-1 bg-gray-100 text-gray-700 rounded-full text-sm font-medium"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {/* Key Messages */}
              <div className="bg-white border border-gray-200 rounded-lg p-4">
                <div className="flex items-center gap-2 mb-3">
                  <MessageSquare className="w-5 h-5 text-blue-600" />
                  <h3 className="text-lg font-semibold text-gray-900">Key Messages</h3>
                </div>
                <ul className="space-y-2">
                  {content.keyMessages.map((message, index) => (
                    <li key={index} className="flex items-start gap-2">
                      <span className="text-blue-600 mt-1">•</span>
                      <span className="text-gray-700">{message}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Channel-Specific Content */}
              <div className="bg-white border border-gray-200 rounded-lg p-4">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">Channel-Specific Content</h3>
                <div className="space-y-4">
                  {content.content.email && (
                    <div className="border-l-4 border-blue-500 pl-4">
                      <div className="flex items-center gap-2 mb-2">
                        <Mail className="w-4 h-4 text-blue-600" />
                        <h4 className="font-semibold text-gray-900">Email</h4>
                      </div>
                      <p className="text-gray-700 whitespace-pre-wrap">{content.content.email}</p>
                    </div>
                  )}
                  {content.content.socialMedia && (
                    <div className="border-l-4 border-green-500 pl-4">
                      <div className="flex items-center gap-2 mb-2">
                        <Share2 className="w-4 h-4 text-green-600" />
                        <h4 className="font-semibold text-gray-900">Social Media</h4>
                      </div>
                      <p className="text-gray-700 whitespace-pre-wrap">{content.content.socialMedia}</p>
                    </div>
                  )}
                  {content.content.website && (
                    <div className="border-l-4 border-purple-500 pl-4">
                      <div className="flex items-center gap-2 mb-2">
                        <Globe className="w-4 h-4 text-purple-600" />
                        <h4 className="font-semibold text-gray-900">Website</h4>
                      </div>
                      <p className="text-gray-700 whitespace-pre-wrap">{content.content.website}</p>
                    </div>
                  )}
                  {content.content.inStore && (
                    <div className="border-l-4 border-orange-500 pl-4">
                      <div className="flex items-center gap-2 mb-2">
                        <Store className="w-4 h-4 text-orange-600" />
                        <h4 className="font-semibold text-gray-900">In-Store</h4>
                      </div>
                      <p className="text-gray-700 whitespace-pre-wrap">{content.content.inStore}</p>
                    </div>
                  )}
                </div>
              </div>

              {/* Call to Action */}
              <div className="bg-gradient-to-r from-blue-50 to-indigo-50 border border-blue-200 rounded-lg p-4">
                <div className="flex items-center gap-2 mb-2">
                  <Target className="w-5 h-5 text-blue-600" />
                  <h3 className="text-lg font-semibold text-gray-900">Call to Action</h3>
                </div>
                <p className="text-gray-800 font-medium">{content.callToAction}</p>
              </div>
            </div>
          ) : null}
        </div>

        {/* Footer */}
        <div className="border-t p-4 flex justify-end">
          <button
            onClick={onClose}
            className="px-6 py-2 bg-gray-600 hover:bg-gray-700 text-white rounded-lg transition-colors"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  )
}


