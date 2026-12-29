import React, { useState, useRef, useEffect, useCallback, useMemo } from 'react';
import MessageItem from './MessageItem';
import MediaViewer from './MediaViewer';

const DEFAULT_ESTIMATED_HEIGHT = 120;
// Browsers cap the height of a scrollable element. Keep very large virtual lists
// below that cap so their final messages remain reachable.
const VIRTUAL_HEIGHT_BUDGET = 10000000;
const BUFFER_SIZE = 8;
const BOTTOM_SPACER = 120;
const MAX_FENWICK_INDEX = 2147483647;

const updateSparseFenwick = (tree, index, delta) => {
  for (let cursor = index; cursor <= MAX_FENWICK_INDEX; cursor += cursor & -cursor) {
    const next = (tree.get(cursor) || 0) + delta;
    if (Math.abs(next) < 0.0001) tree.delete(cursor);
    else tree.set(cursor, next);
  }
};

const querySparseFenwick = (tree, count) => {
  let total = 0;
  for (let cursor = count; cursor > 0; cursor -= cursor & -cursor) total += tree.get(cursor) || 0;
  return total;
};

const findIndexAtOffset = (count, target, estimate, heightTree, countTree) => {
  let index = 0;
  let prefix = 0;
  let bit = 1;
  while (bit * 2 <= count) bit *= 2;
  for (; bit > 0; bit >>= 1) {
    const next = index + bit;
    if (next > count) continue;
    const measuredCount = countTree.get(next) || 0;
    const nodeCount = next & -next;
    const nodeHeight = estimate * (nodeCount - measuredCount) + (heightTree.get(next) || 0);
    if (prefix + nodeHeight <= target) {
      index = next;
      prefix += nodeHeight;
    }
  }
  return index;
};

const MessageList = ({ messages }) => {
  const estimatedItemHeight = Math.min(DEFAULT_ESTIMATED_HEIGHT, VIRTUAL_HEIGHT_BUDGET / Math.max(messages.length, 1));
  const containerRef = useRef(null);
  const [scrollTop, setScrollTop] = useState(0);
  const [containerHeight, setContainerHeight] = useState(0);
  const heightsRef = useRef(new Map());
  const measuredHeightTreeRef = useRef(new Map());
  const measuredCountTreeRef = useRef(new Map());
  const [heightRevision, setHeightRevision] = useState(0);
  const didInitialScrollRef = useRef(false);
  // Global media viewer state
  const [globalViewerOpen, setGlobalViewerOpen] = useState(false);
  const [globalIndex, setGlobalIndex] = useState(0);

  // Build a flat list of all media (photos/videos/gifs/animations/round_video) across messages
  const globalMedia = useMemo(() => {
    const list = [];
    messages.forEach((msg, msgIdx) => {
      const media = (msg.media || []).filter(m => m && typeof m === 'object' && m.type);
      media.forEach((m, mediaIdx) => {
        // Only include types we want to browse globally (exclude round_video - play inline only)
        if (["photo", "video", "gif", "animation"].includes(m.type)) {
          list.push({ item: m, messageIndex: msgIdx, mediaIndex: mediaIdx });
        }
      });
    });
    return list;
  }, [messages]);

  const openGlobalMedia = useCallback((messageIdx, mediaIdx) => {
    // find global index
    const idx = globalMedia.findIndex(g => g.messageIndex === messageIdx && g.mediaIndex === mediaIdx);
    if (idx !== -1) {
      setGlobalIndex(idx);
      setGlobalViewerOpen(true);
    }
  }, [globalMedia]);

  const closeGlobalViewer = useCallback(() => setGlobalViewerOpen(false), []);

  const handleGlobalNext = useCallback(() => {
    setGlobalIndex(i => Math.min(i + 1, globalMedia.length - 1));
  }, [globalMedia.length]);

  const handleGlobalPrev = useCallback(() => {
    setGlobalIndex(i => Math.max(i - 1, 0));
  }, []);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const handleResize = () => {
      setContainerHeight(container.clientHeight);
    };

    handleResize();
    window.addEventListener('resize', handleResize);
    
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  const handleScroll = useCallback(() => {
    const container = containerRef.current;
    if (!container) return;

    const maxScrollTop = Math.max(0, container.scrollHeight - container.clientHeight);
    const nextScrollTop = Math.min(container.scrollTop, maxScrollTop);
    setScrollTop(nextScrollTop);
  }, []);

  useEffect(() => {
    const container = containerRef.current;
    if (!container || !containerHeight || !messages.length || didInitialScrollRef.current) return;
    didInitialScrollRef.current = true;
    const frame = window.requestAnimationFrame(() => {
      container.scrollTop = container.scrollHeight;
      handleScroll();
    });
    return () => window.cancelAnimationFrame(frame);
  }, [containerHeight, messages.length, handleScroll]);

  const setItemHeight = useCallback((index, height) => {
    const previous = heightsRef.current.get(index);
    if (height > 0 && previous !== height) {
      updateSparseFenwick(measuredHeightTreeRef.current, index + 1, height - (previous || 0));
      if (previous == null) updateSparseFenwick(measuredCountTreeRef.current, index + 1, 1);
      heightsRef.current.set(index, height);
      setHeightRevision(revision => revision + 1);
    }
  }, []);

  const getPrefixHeight = useCallback((count) => {
    const measuredCount = querySparseFenwick(measuredCountTreeRef.current, count);
    const measuredHeight = querySparseFenwick(measuredHeightTreeRef.current, count);
    return estimatedItemHeight * (count - measuredCount) + measuredHeight;
  }, [estimatedItemHeight, heightRevision]);

  // Calculate visible range
  const getVisibleRange = useCallback(() => {
    if (!messages.length || !containerHeight) {
      return { startIndex: 0, endIndex: Math.min(20, messages.length), offsetY: 0 };
    }

    const firstAtOffset = findIndexAtOffset(messages.length, scrollTop, estimatedItemHeight, measuredHeightTreeRef.current, measuredCountTreeRef.current);
    const startIndex = Math.max(0, Math.min(messages.length - 1, firstAtOffset) - BUFFER_SIZE);
    const lastAtOffset = findIndexAtOffset(messages.length, scrollTop + containerHeight + BUFFER_SIZE * estimatedItemHeight, estimatedItemHeight, measuredHeightTreeRef.current, measuredCountTreeRef.current);
    const endIndex = Math.min(messages.length, lastAtOffset + 1);
    return { startIndex, endIndex, offsetY: getPrefixHeight(startIndex) };
  }, [messages.length, scrollTop, containerHeight, getPrefixHeight, estimatedItemHeight, heightRevision]);

  const { startIndex, endIndex, offsetY } = getVisibleRange();

  // Calculate total height
  const totalHeight = getPrefixHeight(messages.length) + BOTTOM_SPACER;

  // Make sure we don't slice beyond array bounds
  const safeStartIndex = Math.max(0, Math.min(startIndex, messages.length - 1));
  const safeEndIndex = Math.max(0, Math.min(endIndex, messages.length));
  
  const visibleMessages = messages.slice(safeStartIndex, safeEndIndex);

  return (
    <div 
      ref={containerRef}
      className="flex-1 overflow-y-auto overscroll-y-contain bg-white pb-20"
      onScroll={handleScroll}
    >
      {globalViewerOpen && globalMedia[globalIndex] && (
        <MediaViewer
          item={globalMedia[globalIndex].item}
          onClose={closeGlobalViewer}
          onNext={handleGlobalNext}
          onPrev={handleGlobalPrev}
          hasNext={globalIndex < globalMedia.length - 1}
          hasPrev={globalIndex > 0}
          currentIndex={globalIndex + 1}
          totalIndex={globalMedia.length}
        />
      )}
      <div className="max-w-5xl mx-auto px-4 py-6 pb-32">
        <div style={{ height: `${totalHeight}px`, position: 'relative' }}>
          <div 
            style={{ 
              position: 'absolute',
              top: 0,
              left: 0,
              right: 0,
              transform: `translateY(${offsetY}px)`,
            }}
          >
            {visibleMessages.map((msg, idx) => {
              const actualIndex = safeStartIndex + idx;
              if (!msg || actualIndex >= messages.length) return null;
              
              return (
                <MessageItem 
                  key={msg.id} 
                  message={msg}
                  index={actualIndex}
                  onHeightChange={setItemHeight}
                  onOpenGlobalMedia={(localIndex) => openGlobalMedia(actualIndex, localIndex)}
                />
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};

export default MessageList;
