// src/components/FeaturedWorkSection.tsx
import React, { useState, useRef, useEffect, useCallback } from 'react';
import { PlayIcon, PauseIcon, XMarkIcon, ArrowsPointingOutIcon, CheckBadgeIcon } from '@heroicons/react/24/solid';
import { motion } from 'framer-motion';
import { fadeUp } from '@/utils/motionVariants';

interface Artist {
  name: string;
  mediaType: 'video' | 'mixed';
  mediaSrc?: string;
  videoSrc?: string;
  images?: string[];
  description: string;
  testimonial?: string;
  verified?: boolean;
}

const featuredArtistsData: Artist[] = [
  {
    name: 'Lil Baby',
    mediaType: 'video',
    mediaSrc: '/videos/lilbaby.mp4',
    description: 'Had the pleasure of getting Lil Baby ready for his UK tour.',
    testimonial: "Best barber in the UK! Always leaves me looking fresh.",
    verified: true
  },
  {
    name: 'Sneakbo',
    mediaType: 'mixed',
    videoSrc: '/videos/sneakbo.mp4',
    images: [
      '/images/sneakbo1.jpeg',
      '/images/sneakbo2.jpeg',
      '/images/sneakbo3.jpeg',
      '/images/sneakbo4.jpeg',
    ],
    description: 'Regular sessions with UK rap star Sneakbo.',
    testimonial: "Uzzi's been my go-to barber for years. The attention to detail is unmatched!",
    verified: true
  },
];

function FeaturedWorkSection() {
  const [playingVideo, setPlayingVideo] = useState<string | null>(null);
  const [zoomedImage, setZoomedImage] = useState<string | null>(null);
  const [videoProgress, setVideoProgress] = useState<Record<string, number>>({});
  const videoRefs = useRef<Map<string, HTMLVideoElement | null>>(new Map());

  const handleVideoClick = (videoSrc: string | undefined) => {
    if (!videoSrc) return;
    const videoElement = videoRefs.current.get(videoSrc);
    if (!videoElement) return;

    if (playingVideo === videoSrc) {
      videoElement.pause();
      setPlayingVideo(null);
    } else {
      if (playingVideo) {
        videoRefs.current.get(playingVideo)?.pause();
      }
      videoElement.play().catch(error => console.error("Video play failed:", error));
      setPlayingVideo(videoSrc);
    }
  };

  const handleFullscreenClick = (event: React.MouseEvent, videoSrc: string | undefined) => {
    event.stopPropagation();
    if (!videoSrc) return;
    const videoElement = videoRefs.current.get(videoSrc);
    if (videoElement?.requestFullscreen) {
      videoElement.requestFullscreen().catch(err => {
        console.error(`Error attempting to enable full-screen mode: ${err.message}`);
      });
    }
  };

  const handleTimeUpdate = (videoSrc: string | undefined) => {
    if (!videoSrc) return;
    const videoElement = videoRefs.current.get(videoSrc);
    if (videoElement && videoElement.duration) {
      const progress = (videoElement.currentTime / videoElement.duration) * 100;
      setVideoProgress(prev => ({ ...prev, [videoSrc]: progress }));
    }
  };

  const handleMetadataLoaded = (videoSrc: string | undefined) => {
    if (!videoSrc) return;
    setVideoProgress(prev => ({ ...prev, [videoSrc]: prev[videoSrc] ?? 0 }));
  };

  const handleImageClick = (imgSrc: string) => {
    setZoomedImage(imgSrc);
  };

  const closeZoomModal = useCallback(() => {
    setZoomedImage(null);
  }, []);

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && !document.fullscreenElement) {
        closeZoomModal();
      }
    };
    if (zoomedImage) {
      window.addEventListener('keydown', handleKeyDown);
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = '';
    };
  }, [zoomedImage, closeZoomModal]);

  return (
    <>
      <section id="featured-work" className="py-20 md:py-28 scroll-mt-16 bg-gray-900 text-white relative overflow-hidden">
        {/* Background decoration */}
        <div className="absolute inset-0 opacity-10">
          <div className="absolute top-0 left-0 w-96 h-96 bg-yellow-400 rounded-full filter blur-3xl"></div>
          <div className="absolute bottom-0 right-0 w-96 h-96 bg-yellow-400 rounded-full filter blur-3xl"></div>
        </div>

        <div className="container mx-auto px-4 relative z-10">
          {/* Section header */}
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            className="text-center mb-16"
          >
            <span className="inline-block px-4 py-2 bg-yellow-400/20 border border-yellow-400/50 rounded-full text-yellow-400 text-sm font-medium mb-6">
              Celebrity Clients
            </span>
            <h2 className="text-4xl md:text-5xl font-bold mb-4">
              Featured Work & Clients
            </h2>
            <p className="text-lg text-gray-400 max-w-2xl mx-auto">
              Trusted by the biggest names in music and entertainment
            </p>
          </motion.div>

          {/* Artists grid */}
          <div className="space-y-16">
            {featuredArtistsData.map((artist, index) => {
              const currentVideoSrc = artist.mediaType === 'video' ? artist.mediaSrc : artist.videoSrc;
              const isPlaying = currentVideoSrc === playingVideo;
              const progress = currentVideoSrc ? (videoProgress[currentVideoSrc] ?? 0) : 0;

              return (
                <motion.div
                  key={artist.name}
                  variants={fadeUp}
                  initial="hidden"
                  whileInView="visible"
                  viewport={{ once: true }}
                  custom={index}
                  className="bg-gray-800/50 backdrop-blur-sm rounded-3xl p-8 md:p-12 border border-gray-700 hover:border-yellow-400/50 transition-colors duration-300"
                >
                  {/* Artist header */}
                  <div className="flex flex-col md:flex-row md:items-center md:justify-between mb-8">
                    <div>
                      <div className="flex items-center gap-3 mb-2">
                        <h3 className="text-3xl md:text-4xl font-bold">{artist.name}</h3>
                        {artist.verified && (
                          <CheckBadgeIcon className="w-8 h-8 text-yellow-400" title="Verified client" />
                        )}
                      </div>
                      <p className="text-gray-400 text-lg">{artist.description}</p>
                    </div>
                    {artist.testimonial && (
                      <div className="mt-4 md:mt-0 md:ml-8 max-w-sm">
                        <blockquote className="text-gray-300 italic">
                          "{artist.testimonial}"
                        </blockquote>
                      </div>
                    )}
                  </div>

                  {/* Video display */}
                  {currentVideoSrc && (
                    <div className="mb-8">
                      <div className="max-w-3xl mx-auto">
                        <div
                          className="relative group rounded-2xl overflow-hidden shadow-2xl cursor-pointer"
                          onClick={() => handleVideoClick(currentVideoSrc)}
                        >
                          <video
                            ref={(el) => {
                              if (currentVideoSrc) videoRefs.current.set(currentVideoSrc, el);
                            }}
                            src={currentVideoSrc}
                            className="w-full h-auto max-h-[500px] object-cover"
                            preload="metadata"
                            loop
                            playsInline
                            muted={!isPlaying}
                            onTimeUpdate={() => handleTimeUpdate(currentVideoSrc)}
                            onLoadedMetadata={() => handleMetadataLoaded(currentVideoSrc)}
                            onEnded={() => {
                              setPlayingVideo(null);
                              setVideoProgress(prev => ({ ...prev, [currentVideoSrc]: 0 }));
                            }}
                          />
                          
                          {/* Play/Pause overlay */}
                          <div className={`absolute inset-0 flex items-center justify-center bg-black/40 transition-opacity duration-300 
                            ${isPlaying ? 'opacity-0 group-hover:opacity-100' : 'opacity-100'}`}>
                            {isPlaying ? (
                              <PauseIcon className="w-20 h-20 text-white drop-shadow-lg" />
                            ) : (
                              <PlayIcon className="w-20 h-20 text-white drop-shadow-lg" />
                            )}
                          </div>

                          {/* Fullscreen button */}
                          <button
                            onClick={(e) => handleFullscreenClick(e, currentVideoSrc)}
                            className="absolute bottom-4 right-4 p-2 bg-black/60 text-white rounded-lg hover:bg-black/80 transition-all opacity-0 group-hover:opacity-100"
                            aria-label="View fullscreen"
                          >
                            <ArrowsPointingOutIcon className="w-5 h-5" />
                          </button>
                        </div>

                        {/* Progress bar */}
                        <div className="mt-2 bg-gray-700 rounded-full h-2 overflow-hidden">
                          <div
                            className="bg-yellow-400 h-full rounded-full transition-all duration-100 ease-linear"
                            style={{ width: `${progress}%` }}
                          ></div>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Image gallery */}
                  {artist.mediaType === 'mixed' && artist.images && artist.images.length > 0 && (
                    <div>
                      <h4 className="text-xl font-semibold mb-6 text-gray-300">Gallery Highlights</h4>
                      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                        {artist.images.map((imgSrc, imgIndex) => (
                          <motion.div
                            key={imgIndex}
                            whileHover={{ scale: 1.05 }}
                            whileTap={{ scale: 0.95 }}
                            className="relative group cursor-pointer rounded-xl overflow-hidden shadow-lg"
                            onClick={() => handleImageClick(imgSrc)}
                          >
                            <img
                              src={imgSrc}
                              alt={`${artist.name} - Image ${imgIndex + 1}`}
                              className="w-full h-48 object-cover"
                              loading="lazy"
                            />
                            <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center justify-center">
                              <ArrowsPointingOutIcon className="w-8 h-8 text-white" />
                            </div>
                          </motion.div>
                        ))}
                      </div>
                    </div>
                  )}
                </motion.div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Image zoom modal */}
      {zoomedImage && (
        <div 
          className="fixed inset-0 z-[999] flex items-center justify-center bg-black/90 backdrop-blur-md p-4" 
          onClick={closeZoomModal}
        >
          <button 
            className="absolute top-4 right-4 text-white hover:text-gray-300 z-[1001] p-2 bg-black/50 rounded-full" 
            onClick={closeZoomModal} 
            aria-label="Close zoomed image"
          >
            <XMarkIcon className="w-8 h-8" />
          </button>
          <div className="relative max-w-full max-h-full" onClick={(e) => e.stopPropagation()}>
            <img 
              src={zoomedImage} 
              alt="Zoomed view" 
              className="block max-w-full max-h-[90vh] object-contain rounded-lg shadow-2xl" 
            />
          </div>
        </div>
      )}
    </>
  );
}

export default FeaturedWorkSection;