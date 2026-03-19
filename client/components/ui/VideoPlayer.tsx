import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Badge } from '@/components/ui/badge';

interface VideoPlayerProps {
  videoId: string;
  title: string;
  className?: string;
}

export default function VideoPlayer({ videoId, title, className = '' }: VideoPlayerProps) {
  const [isPlaying, setIsPlaying] = useState(false);

  // Function to play the video
  const playVideo = () => {
    // Ensure we have a videoId before playing
    if (!videoId) {
      console.error("No videoId provided");
      return;
    }
    console.log("Playing video with ID:", videoId);
    setIsPlaying(true);
  };

  // Function to pause the video
  const pauseVideo = () => {
    console.log("Pausing video");
    setIsPlaying(false);
  };

  // Handle play/pause toggle
  const togglePlayPause = () => {
    console.log("Toggle play/pause clicked");
    if (isPlaying) {
      pauseVideo();
    } else {
      playVideo();
    }
  };

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (isPlaying) {
        pauseVideo();
      }
    };
  }, [isPlaying]);

  return (
    <div className={`relative bg-black rounded-xl overflow-hidden border-2 border-transparent bg-gradient-to-r from-primary/30 via-secondary/30 to-primary/30 bg-clip-border ${className}`}>
      <div className="aspect-video w-full">
        {isPlaying ? (
          <iframe
            src={`https://www.youtube.com/embed/${videoId}?autoplay=1`}
            title={title}
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            allowFullScreen
            className="w-full h-full"
          />
        ) : (
          <div 
            className="relative w-full h-full bg-gradient-to-br from-black via-gray-900 to-black flex items-center justify-center cursor-pointer"
            onClick={() => {
              console.log("Background clicked");
              playVideo();
            }}
          >
            <div className="absolute inset-0 bg-black/60" />
            <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(59,130,246,0.1)_0%,rgba(0,0,0,0)_70%)]" />
          </div>
        )}
      </div>
      
      {!isPlaying && (
        <>
          {/* Video Info Overlay */}
          <motion.div 
            className="absolute top-4 left-4 right-4 flex justify-between items-start z-30"
            initial={{ y: -20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.3 }}
          >
            <div className="bg-black/70 backdrop-blur-sm rounded-lg p-3 max-w-xs">
              <h3 className="text-white font-semibold text-sm truncate">{title}</h3>
              <div className="flex items-center gap-2 mt-1">
                <div className="h-1.5 w-20 bg-primary/30 rounded-full overflow-hidden">
                  <motion.div 
                    className="h-full bg-primary rounded-full"
                    initial={{ width: "0%" }}
                    animate={{ width: "30%" }}
                    transition={{ duration: 1, delay: 0.5 }}
                  />
                </div>
                <span className="text-white/70 text-xs">30%</span>
              </div>
            </div>
            <Badge variant="secondary" className="bg-black/50 text-white">
              HD
            </Badge>
          </motion.div>
            
          {/* Main Play Button */}
          <motion.button
            className="absolute inset-0 w-full h-full flex items-center justify-center z-40"
            onClick={togglePlayPause}
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.2 }}
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            aria-label="Play video"
          >
            <div className="bg-primary/90 hover:bg-primary rounded-full p-5 transition-all duration-300 shadow-[0_0_25px_rgba(59,130,246,0.5)] hover:shadow-[0_0_35px_rgba(59,130,246,0.8)]">
              <svg 
                xmlns="http://www.w3.org/2000/svg" 
                viewBox="0 0 24 24" 
                fill="currentColor" 
                className="w-14 h-14 text-white"
              >
                <path d="M8 5v14l11-7z" />
              </svg>
            </div>
          </motion.button>
            
          {/* Animated Background Elements */}
          <div className="absolute inset-0 overflow-hidden z-10">
            <motion.div
              className="absolute top-1/4 left-1/4 w-64 h-64 bg-primary/10 rounded-full blur-3xl"
              animate={{
                x: [0, 100, 0],
                y: [0, -100, 0],
              }}
              transition={{
                duration: 10,
                repeat: Infinity,
                repeatType: "reverse",
              }}
            />
            <motion.div
              className="absolute bottom-1/4 right-1/4 w-48 h-48 bg-secondary/10 rounded-full blur-3xl"
              animate={{
                x: [0, -100, 0],
                y: [0, 100, 0],
              }}
              transition={{
                duration: 12,
                repeat: Infinity,
                repeatType: "reverse",
              }}
            />
          </div>
        </>
      )}
    </div>
  );
}
