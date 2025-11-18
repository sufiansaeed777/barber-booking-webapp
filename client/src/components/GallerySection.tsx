// src/components/GallerySection.tsx
import React, { useState, useRef, useEffect, useCallback } from 'react';
import { PlayIcon, PauseIcon, XMarkIcon, ArrowsPointingOutIcon, PhotoIcon, VideoCameraIcon, Squares2X2Icon, ViewColumnsIcon } from '@heroicons/react/24/solid';
import { motion, AnimatePresence } from 'framer-motion';

interface GalleryItem {
  id: string;
  type: 'image' | 'video';
  src: string;
  altText: string;
  thumbnailSrc?: string;
  category?: 'afro' | 'classic' | 'beard' | 'design' | 'all';
}

const galleryItemsData: GalleryItem[] = [
  // Sneakbo Images
  { id: 'simg1', type: 'image', src: '/images/sneakbo1.jpeg', altText: 'Sneakbo Style 1', category: 'afro' },
  { id: 'simg2', type: 'image', src: '/images/sneakbo2.jpeg', altText: 'Sneakbo Style 2', category: 'afro' },
  { id: 'simg3', type: 'image', src: '/images/sneakbo3.jpeg', altText: 'Sneakbo Style 3', category: 'afro' },
  { id: 'simg4', type: 'image', src: '/images/sneakbo4.jpeg', altText: 'Sneakbo Style 4', category: 'afro' },
  // Uzzi Images
  { id: 'uimg1', type: 'image', src: '/images/uzzi1.jpeg', altText: 'Uzzi Cut 1', category: 'classic' },
  { id: 'uimg2', type: 'image', src: '/images/uzzi2.jpeg', altText: 'Uzzi Cut 2', category: 'classic' },
  { id: 'uimg3', type: 'image', src: '/images/uzzi3.jpeg', altText: 'Uzzi Cut 3', category: 'design' },
  { id: 'uimg4', type: 'image', src: '/images/uzzi4.jpeg', altText: 'Uzzi Cut 4', category: 'beard' },
  { id: 'uimg5', type: 'image', src: '/images/uzzi5.jpeg', altText: 'Uzzi Cut 5', category: 'classic' },
  { id: 'uimg6', type: 'image', src: '/images/uzzi6.jpeg', altText: 'Uzzi Cut 6', category: 'afro' },
  { id: 'uimg7', type: 'image', src: '/images/uzzi7.jpeg', altText: 'Uzzi Cut 7', category: 'design' },
  { id: 'uimg8', type: 'image', src: '/images/uzzi8.jpeg', altText: 'Uzzi Cut 8', category: 'beard' },
  { id: 'uimg9', type: 'image', src: '/images/uzzi9.jpeg', altText: 'Uzzi Cut 9', category: 'classic' },
  { id: 'ulogo', type: 'image', src: '/images/Uzzilogo.jpeg', altText: 'Uzzi Clips Logo', category: 'all' },
  // Videos
  { id: 'v_lilbaby', type: 'video', src: '/videos/lilbaby.mp4', altText: 'Lil Baby at Uzzi Clips', category: 'afro' },
  { id: 'v_sneakbo', type: 'video', src: '/videos/sneakbo.mp4', altText: 'Sneakbo at Uzzi Clips', category: 'afro' },
  { id: 'v_uzzi1', type: 'video', src: '/videos/uzzivid1.mp4', altText: 'Uzzi Clips Video 1', category: 'classic' },
  { id: 'v_uzzi2', type: 'video', src: '/videos/uzzivid2.mp4', altText: 'Uzzi Clips Video 2', category: 'design' },
  { id: 'v_uzzi3', type: 'video', src: '/videos/uzzivid3.mp4', altText: 'Uzzi Clips Video 3', category: 'beard' },
  { id: 'v_uzzi4', type: 'video', src: '/videos/uzzivid4.mp4', altText: 'Uzzi Clips Video 4', category: 'afro' },
  { id: 'v_uzzi5', type: 'video', src: '/videos/uzzivid5.mp4', altText: 'Uzzi Clips Video 5', category: 'classic' },
  { id: 'v_uzzi6', type: 'video', src: '/videos/uzzivid6.mp4', altText: 'Uzzi Clips Video 6', category: 'design' },
];

const categories = [
  { id: 'all', label: 'All Styles', icon: Squares2X2Icon },
  { id: 'afro', label: 'Afro Hair', icon: null },
  { id: 'classic', label: 'Classic Cuts', icon: null },
  { id: 'beard', label: 'Beard Work', icon: null },
  { id: 'design', label: 'Hair Designs', icon: null },
];

function GallerySection() {
  const [playingVideoInGrid, setPlayingVideoInGrid] = useState<string | null>(null);
  const [zoomedMedia, setZoomedMedia] = useState<GalleryItem | null>(null);
  const [videoProgress, setVideoProgress] = useState<Record<string, number>>({});
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [viewMode, setViewMode] = useState<'grid' | 'masonry'>('grid');
  const videoRefs = useRef<Map<string, HTMLVideoElement | null>>(new Map());

  // Filter items based on selected category
  const filteredItems = selectedCategory === 'all' 
    ? galleryItemsData 
    : galleryItemsData.filter(item => item.category === selectedCategory || item.category === 'all');

  const handleGridItemClick = (item: GalleryItem) => {
    setZoomedMedia(item);
    if (item.type === 'video' && playingVideoInGrid === item.src) {
      videoRefs.current.get(item.src)?.pause();
      setPlayingVideoInGrid(null);
    }
  };

  const handleGridVideoPlayPause = (event: React.MouseEvent, videoSrc: string) => {
    event.stopPropagation();
    const videoElement = videoRefs.current.get(videoSrc);
    if (!videoElement) return;

    if (playingVideoInGrid === videoSrc) {
      videoElement.pause();
      setPlayingVideoInGrid(null);
    } else {
      if (playingVideoInGrid) {
        videoRefs.current.get(playingVideoInGrid)?.pause();
      }
      videoElement.play().catch(error => console.error("Video play failed:", error));
      setPlayingVideoInGrid(videoSrc);
    }
  };

  const handleFullscreenClick = (event: React.MouseEvent, videoSrc: string | undefined) => {
    event.stopPropagation();
    if (!videoSrc) return;
    const modalVideoKey = `modal-${videoSrc}`;
    const videoElement = videoRefs.current.get(modalVideoKey);

    if (videoElement?.requestFullscreen) {
      videoElement.requestFullscreen().catch(err => console.error(`Error fullscreen: ${err.message}`));
    }
  };

  const handleTimeUpdate = (videoSrcWithPrefix: string | undefined) => {
    if (!videoSrcWithPrefix) return;
    const videoElement = videoRefs.current.get(videoSrcWithPrefix);
    if (videoElement && videoElement.duration) {
      const progress = (videoElement.currentTime / videoElement.duration) * 100;
      setVideoProgress(prev => ({ ...prev, [videoSrcWithPrefix]: progress }));
    }
  };

  const handleMetadataLoaded = (videoSrcWithPrefix: string | undefined) => {
    if (!videoSrcWithPrefix) return;
    setVideoProgress(prev => ({ ...prev, [videoSrcWithPrefix]: prev[videoSrcWithPrefix] ?? 0 }));
  };

  const closeZoomModal = useCallback(() => {
    if (zoomedMedia?.type === 'video' && zoomedMedia.src) {
      const modalVideoKey = `modal-${zoomedMedia.src}`;
      videoRefs.current.get(modalVideoKey)?.pause();
    }
    setZoomedMedia(null);
    if (zoomedMedia?.type === 'video' && playingVideoInGrid === zoomedMedia.src) {
      setPlayingVideoInGrid(null);
    }
  }, [zoomedMedia, playingVideoInGrid]);

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && !document.fullscreenElement) {
        closeZoomModal();
      }
    };
    if (zoomedMedia) {
      window.addEventListener('keydown', handleKeyDown);
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = '';
    };
  }, [zoomedMedia, closeZoomModal]);

  return (
    <>
      <section id="gallery" className="py-20 md:py-28 scroll-mt-16 bg-gray-50 relative overflow-hidden">
        {/* Background decoration */}
        <div className="absolute top-0 left-0 w-full h-full opacity-5">
          <div className="absolute top-20 left-20 w-96 h-96 bg-yellow-400 rounded-full filter blur-3xl"></div>
          <div className="absolute bottom-20 right-20 w-96 h-96 bg-gray-400 rounded-full filter blur-3xl"></div>
        </div>

        <div className="container mx-auto px-4 relative z-10">
          {/* Section header */}
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            className="text-center mb-12"
          >
            <span className="inline-block px-4 py-2 bg-yellow-100 text-yellow-800 rounded-full text-sm font-medium mb-4">
              Portfolio
            </span>
            <h2 className="text-4xl md:text-5xl font-bold mb-4 text-black">
              Our Gallery
            </h2>
            <p className="text-lg text-gray-600 max-w-2xl mx-auto">
              Browse through our collection of cuts, styles, and transformations
            </p>
          </motion.div>

          {/* Filter controls */}
          <div className="mb-12">
            <div className="flex flex-col sm:flex-row items-center justify-between gap-4 mb-8">
              {/* Category filters */}
              <div className="flex flex-wrap justify-center gap-2">
                {categories.map((category) => (
                  <button
                    key={category.id}
                    onClick={() => setSelectedCategory(category.id)}
                    className={`
                      px-4 py-2 rounded-full font-medium transition-all duration-200
                      ${selectedCategory === category.id 
                        ? 'bg-yellow-400 text-black shadow-lg transform scale-105' 
                        : 'bg-white text-gray-700 hover:bg-gray-100'
                      }
                    `}
                  >
                    <span className="flex items-center gap-2">
                      {category.icon && <category.icon className="w-4 h-4" />}
                      {category.label}
                    </span>
                  </button>
                ))}
              </div>

              {/* View mode toggle */}
              <div className="flex items-center gap-2 bg-white rounded-lg p-1 shadow-sm">
                <button
                  onClick={() => setViewMode('grid')}
                  className={`p-2 rounded ${viewMode === 'grid' ? 'bg-gray-200' : 'hover:bg-gray-100'}`}
                  aria-label="Grid view"
                >
                  <Squares2X2Icon className="w-5 h-5" />
                </button>
                <button
                  onClick={() => setViewMode('masonry')}
                  className={`p-2 rounded ${viewMode === 'masonry' ? 'bg-gray-200' : 'hover:bg-gray-100'}`}
                  aria-label="Masonry view"
                >
                  <ViewColumnsIcon className="w-5 h-5" />
                </button>
              </div>
            </div>

            {/* Results count */}
            <p className="text-center text-gray-600 text-sm">
              Showing {filteredItems.length} {filteredItems.length === 1 ? 'item' : 'items'}
            </p>
          </div>

          {/* Gallery grid */}
          <AnimatePresence mode="wait">
            <motion.div
              key={selectedCategory}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ duration: 0.3 }}
              className={`
                grid gap-4 md:gap-6
                ${viewMode === 'grid' 
                  ? 'grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5' 
                  : 'columns-2 sm:columns-3 md:columns-4 lg:columns-5 space-y-4'
                }
              `}
            >
              {filteredItems.map((item, index) => {
                const isGridVideoPlaying = item.type === 'video' && item.src === playingVideoInGrid;

                return (
                  <motion.div
                    key={item.id}
                    layout
                    initial={{ opacity: 0, scale: 0.8 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.8 }}
                    transition={{ duration: 0.3, delay: index * 0.05 }}
                    className={`
                      group relative bg-gray-200 rounded-2xl overflow-hidden shadow-lg cursor-pointer 
                      transition-all duration-300 hover:shadow-2xl hover:scale-[1.02]
                      ${viewMode === 'grid' ? 'aspect-square' : 'break-inside-avoid'}
                    `}
                    onClick={() => handleGridItemClick(item)}
                  >
                    {item.type === 'image' ? (
                      <img
                        src={item.src}
                        alt={item.altText}
                        className={`w-full h-full object-cover ${viewMode === 'masonry' ? 'h-auto' : ''}`}
                        loading="lazy"
                      />
                    ) : (
                      <>
                        <video
                          ref={(el) => { if (item.src) videoRefs.current.set(item.src, el); }}
                          src={item.src}
                          className={`w-full h-full object-cover ${viewMode === 'masonry' ? 'h-auto' : ''}`}
                          preload="metadata"
                          loop
                          playsInline
                          muted
                          onPlay={() => setPlayingVideoInGrid(item.src)}
                          onPause={() => { if(playingVideoInGrid === item.src) setPlayingVideoInGrid(null); }}
                          onEnded={() => setPlayingVideoInGrid(null)}
                        />
                        <div
                          className={`absolute inset-0 flex items-center justify-center bg-black transition-all duration-300
                            ${isGridVideoPlaying ? 'bg-opacity-0' : 'bg-opacity-40'} 
                            group-hover:bg-opacity-60`}
                          onClick={(e) => handleGridVideoPlayPause(e, item.src)}
                        >
                          {isGridVideoPlaying ? (
                            <PauseIcon className="w-12 h-12 text-white opacity-0 group-hover:opacity-100 transition-opacity" />
                          ) : (
                            <PlayIcon className="w-12 h-12 text-white" />
                          )}
                        </div>
                      </>
                    )}
                    
                    {/* Media type badge */}
                    <div className="absolute top-3 right-3 p-2 bg-black/60 backdrop-blur-sm rounded-lg opacity-0 group-hover:opacity-100 transition-opacity">
                      {item.type === 'image' ? 
                        <PhotoIcon className="w-4 h-4 text-white" /> : 
                        <VideoCameraIcon className="w-4 h-4 text-white" />
                      }
                    </div>

                    {/* Hover overlay */}
                    <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                      <div className="absolute bottom-4 left-4 right-4">
                        <p className="text-white text-sm font-medium line-clamp-1">{item.altText}</p>
                      </div>
                    </div>
                  </motion.div>
                );
              })}
            </motion.div>
          </AnimatePresence>

          {/* CTA */}
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            className="text-center mt-16"
          >
            <p className="text-gray-600 mb-6">Ready to get your fresh new look?</p>
            <a
              href="#services"
              className="inline-flex items-center px-8 py-4 bg-yellow-500 hover:bg-yellow-600 text-black font-bold rounded-lg text-lg transition-all duration-200 transform hover:scale-105 shadow-lg"
            >
              Book Your Appointment
              <svg className="w-5 h-5 ml-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
              </svg>
            </a>
          </motion.div>
        </div>
      </section>

      {/* Media zoom modal */}
      {zoomedMedia && (
        <div
          className="fixed inset-0 z-[999] flex items-center justify-center bg-black/95 backdrop-blur-xl p-4"
          onClick={closeZoomModal}
        >
          <button
            className="absolute top-4 right-4 text-white hover:text-gray-300 z-[1001] p-3 rounded-full bg-black/50 backdrop-blur-sm hover:bg-black/70 transition-all"
            onClick={closeZoomModal}
            aria-label="Close media view"
          >
            <XMarkIcon className="w-7 h-7" />
          </button>

          <div className="relative max-w-full max-h-full w-auto h-auto" onClick={(e) => e.stopPropagation()}>
            {zoomedMedia.type === 'image' ? (
              <img
                src={zoomedMedia.src}
                alt={`Zoomed view: ${zoomedMedia.altText}`}
                className="block max-w-[90vw] max-h-[90vh] object-contain rounded-2xl shadow-2xl"
              />
            ) : (
              <div className="max-w-[90vw] max-h-[90vh] w-auto flex flex-col items-center relative group">
                <video
                  ref={(el) => { if (zoomedMedia.src) videoRefs.current.set(`modal-${zoomedMedia.src}`, el); }}
                  src={zoomedMedia.src}
                  className="block w-full h-auto max-h-[calc(90vh-3rem)] object-contain rounded-t-2xl"
                  controls
                  autoPlay
                  loop={false}
                  muted={false}
                  playsInline
                  onTimeUpdate={() => handleTimeUpdate(`modal-${zoomedMedia.src}`)}
                  onLoadedMetadata={() => handleMetadataLoaded(`modal-${zoomedMedia.src}`)}
                  onEnded={() => {
                    if (zoomedMedia.src) setVideoProgress(prev => ({ ...prev, [`modal-${zoomedMedia.src!}`]: 0 }));
                  }}
                />
                <button
                  onClick={(e) => handleFullscreenClick(e, zoomedMedia.src)}
                  className="absolute top-4 right-4 p-2 bg-black/60 backdrop-blur-sm text-white rounded-lg hover:bg-black/80 transition-all opacity-0 group-hover:opacity-100"
                  aria-label="View fullscreen"
                >
                  <ArrowsPointingOutIcon className="w-5 h-5" />
                </button>
                {zoomedMedia.src && (
                  <div className="w-full bg-gray-800 rounded-b-2xl h-3 overflow-hidden">
                    <div
                      className="bg-yellow-400 h-full transition-all duration-100 ease-linear"
                      style={{ width: `${zoomedMedia.src ? (videoProgress[`modal-${zoomedMedia.src}`] ?? 0) : 0}%` }}
                    ></div>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      )}
    </>
  );
}

export default GallerySection;