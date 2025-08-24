import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Bot, Video, Volume2, Loader2, Play } from 'lucide-react';
import { tavus } from '../../lib/integrations/tavus';
import { elevenLabs } from '../../lib/integrations/elevenlabs';
import toast from 'react-hot-toast';

interface AITutorGeneratorProps {
  lessonContent: string;
  onVideoGenerated: (videoUrl: string) => void;
  onAudioGenerated: (audioUrl: string) => void;
}

export const AITutorGenerator: React.FC<AITutorGeneratorProps> = ({
  lessonContent,
  onVideoGenerated,
  onAudioGenerated
}) => {
  const [isGeneratingVideo, setIsGeneratingVideo] = useState(false);
  const [isGeneratingAudio, setIsGeneratingAudio] = useState(false);
  const [videoUrl, setVideoUrl] = useState('');
  const [audioUrl, setAudioUrl] = useState('');
  const [selectedAvatar, setSelectedAvatar] = useState('sarah');
  const [selectedVoice, setSelectedVoice] = useState('sarah');

  const generateVideoTutor = async () => {
    if (!lessonContent.trim()) {
      toast.error('Please add lesson content first');
      return;
    }

    setIsGeneratingVideo(true);
    try {
      // Extract text content from HTML
      const textContent = lessonContent.replace(/<[^>]*>/g, '').trim();
      
      const result = await tavus.generatePersonalizedVideo(
        textContent,
        selectedAvatar,
        'current-user-id'
      );

      if (result.success) {
        setVideoUrl(result.videoUrl);
        onVideoGenerated(result.videoUrl);
        toast.success('AI video tutor generated successfully!');
      } else {
        toast.error(result.error || 'Failed to generate video');
      }
    } catch (error) {
      toast.error('Error generating AI video tutor');
    } finally {
      setIsGeneratingVideo(false);
    }
  };

  const generateAudioTutor = async () => {
    if (!lessonContent.trim()) {
      toast.error('Please add lesson content first');
      return;
    }

    setIsGeneratingAudio(true);
    try {
      // Extract text content from HTML
      const textContent = lessonContent.replace(/<[^>]*>/g, '').trim();
      
      const result = await elevenLabs.generateSpeech(textContent, selectedVoice);

      if (result.success) {
        setAudioUrl(result.audioUrl);
        onAudioGenerated(result.audioUrl);
        toast.success('AI voice tutor generated successfully!');
      } else {
        toast.error(result.error || 'Failed to generate audio');
      }
    } catch (error) {
      toast.error('Error generating AI voice tutor');
    } finally {
      setIsGeneratingAudio(false);
    }
  };

  return (
    <div className="bg-white rounded-lg border border-gray-200 p-6">
      <div className="flex items-center space-x-2 mb-6">
        <Bot className="w-6 h-6 text-purple-600" />
        <h3 className="text-lg font-semibold">AI Tutor Generator</h3>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Video Tutor Generation */}
        <div className="space-y-4">
          <div className="flex items-center space-x-2">
            <Video className="w-5 h-5 text-blue-600" />
            <h4 className="font-medium">Video Tutor (Tavus)</h4>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Select Avatar
            </label>
            <select
              value={selectedAvatar}
              onChange={(e) => setSelectedAvatar(e.target.value)}
              className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-purple-500 focus:border-transparent"
            >
              <option value="sarah">Sarah - Professional</option>
              <option value="john">John - Casual</option>
              <option value="maria">Maria - Warm</option>
              <option value="alex">Alex - Technical</option>
            </select>
          </div>

          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={generateVideoTutor}
            disabled={isGeneratingVideo || !lessonContent.trim()}
            className="w-full bg-blue-600 text-white py-3 rounded-lg font-medium hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center space-x-2"
          >
            {isGeneratingVideo ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Generating Video...</span>
              </>
            ) : (
              <>
                <Video className="w-4 h-4" />
                <span>Generate Video Tutor</span>
              </>
            )}
          </motion.button>

          {videoUrl && (
            <div className="mt-4 p-4 bg-blue-50 rounded-lg">
              <div className="flex items-center justify-between">
                <span className="text-sm text-blue-700">Video generated successfully!</span>
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  className="text-blue-600 hover:text-blue-800"
                >
                  <Play className="w-4 h-4" />
                </motion.button>
              </div>
            </div>
          )}
        </div>

        {/* Audio Tutor Generation */}
        <div className="space-y-4">
          <div className="flex items-center space-x-2">
            <Volume2 className="w-5 h-5 text-green-600" />
            <h4 className="font-medium">Voice Tutor (ElevenLabs)</h4>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Select Voice
            </label>
            <select
              value={selectedVoice}
              onChange={(e) => setSelectedVoice(e.target.value)}
              className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-purple-500 focus:border-transparent"
            >
              <option value="sarah">Sarah - Professional</option>
              <option value="john">John - Casual</option>
              <option value="maria">Maria - Warm</option>
              <option value="alex">Alex - Technical</option>
            </select>
          </div>

          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={generateAudioTutor}
            disabled={isGeneratingAudio || !lessonContent.trim()}
            className="w-full bg-green-600 text-white py-3 rounded-lg font-medium hover:bg-green-700 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center space-x-2"
          >
            {isGeneratingAudio ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Generating Audio...</span>
              </>
            ) : (
              <>
                <Volume2 className="w-4 h-4" />
                <span>Generate Voice Tutor</span>
              </>
            )}
          </motion.button>

          {audioUrl && (
            <div className="mt-4 p-4 bg-green-50 rounded-lg">
              <span className="text-sm text-green-700">Audio generated successfully!</span>
              <audio controls className="w-full mt-2">
                <source src={audioUrl} type="audio/mpeg" />
                Your browser does not support the audio element.
              </audio>
            </div>
          )}
        </div>
      </div>

      <div className="mt-6 p-4 bg-purple-50 rounded-lg">
        <p className="text-sm text-purple-700">
          <strong>AI Tutor Features:</strong> Generated tutors will explain your lesson content 
          in an engaging, personalized way. Video tutors use Tavus AI avatars, while voice 
          tutors use ElevenLabs' natural-sounding voices.
        </p>
      </div>
    </div>
  );
};