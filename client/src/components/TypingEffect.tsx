// src/components/TypingEffect.tsx
import React, { useState, useEffect, useRef } from 'react';

interface TypingEffectProps {
  text: string | string[]; // Text or array of texts to type
  typingSpeed?: number; // Milliseconds per character
  deleteSpeed?: number; // Milliseconds per character (if deleting)
  pauseDuration?: number; // Milliseconds to pause after typing/deleting
}

function TypingEffect({
  text,
  typingSpeed = 100, // Default typing speed
  deleteSpeed = 50,   // Default deleting speed
  pauseDuration = 1500, // Default pause duration
}: TypingEffectProps) {

  const [displayedText, setDisplayedText] = useState('');
  const [isDeleting, setIsDeleting] = useState(false);
  const [loopIndex, setLoopIndex] = useState(0);
  const [charIndex, setCharIndex] = useState(0);
  // Use ref to hold timeouts to clear them on unmount
  const timeoutRef = useRef<NodeJS.Timeout | null>(null);

  // Ensure text is always an array
  const textsToType = Array.isArray(text) ? text : [text];

  useEffect(() => {
    const currentText = textsToType[loopIndex % textsToType.length];
    let typingTimeout: NodeJS.Timeout;

    const handleTyping = () => {
      if (!isDeleting) {
        // Typing forward
        if (charIndex < currentText.length) {
          setDisplayedText((prev) => prev + currentText.charAt(charIndex));
          setCharIndex((prev) => prev + 1);
          typingTimeout = setTimeout(handleTyping, typingSpeed);
        } else {
          // Finished typing this string, pause then start deleting (if multiple texts)
          if (textsToType.length > 1) {
              typingTimeout = setTimeout(() => setIsDeleting(true), pauseDuration);
          }
          // If only one text, just stop here (cursor keeps blinking)
        }
      } else {
        // Deleting backward
        if (charIndex > 0) {
          setDisplayedText((prev) => prev.substring(0, prev.length - 1));
          setCharIndex((prev) => prev - 1);
          typingTimeout = setTimeout(handleTyping, deleteSpeed);
        } else {
          // Finished deleting, move to next string and start typing
          setIsDeleting(false);
          setLoopIndex((prev) => prev + 1);
          // No timeout here, next render cycle will start typing the new string
        }
      }
      timeoutRef.current = typingTimeout;
    };

    // Start the effect after a short delay on initial load or text change
    // Use charIndex === 0 && !isDeleting as a condition to only apply initial delay
    const initialDelay = (charIndex === 0 && !isDeleting) ? 100 : (isDeleting ? deleteSpeed : typingSpeed);
    timeoutRef.current = setTimeout(handleTyping, initialDelay);


    // Cleanup function: clear timeout when component unmounts or dependencies change
    return () => {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }
    };
  // Re-run effect if indices, deleting status, or text content changes
  // Note: textsToType is derived from text prop, include text in dependencies if it can change externally
  }, [charIndex, isDeleting, loopIndex, textsToType, typingSpeed, deleteSpeed, pauseDuration, text]);

  return (
    // Render the currently displayed text
    <span>
      {displayedText}
      {/* Blinking Cursor - uses CSS class defined in index.css */}
      <span className="typing-cursor">&nbsp;</span> {/* Non-breaking space ensures height */}
    </span>
  );
}

export default TypingEffect;
