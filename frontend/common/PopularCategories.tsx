'use client';
import React, { useRef, useState, useEffect, useCallback } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { ChevronLeftOutlined as ChevronLeftOutlinedIcon } from '@/common/icons/materialIcons';
import { ChevronRightOutlined as ChevronRightOutlinedIcon } from '@/common/icons/materialIcons';
import { ArrowForwardOutlined as ArrowForwardOutlinedIcon } from '@/common/icons/materialIcons';
import { WorkOutlineOutlined as WorkOutlineOutlinedIcon } from '@/common/icons/materialIcons';
import { CampaignOutlined as CampaignOutlinedIcon } from '@/common/icons/materialIcons';
import { EngineeringOutlined as EngineeringOutlinedIcon } from '@/common/icons/materialIcons';
import { HomeWorkOutlined as HomeWorkOutlinedIcon } from '@/common/icons/materialIcons';
import { CalculateOutlined as CalculateOutlinedIcon } from '@/common/icons/materialIcons';
import { LaptopMacOutlined as LaptopMacOutlinedIcon } from '@/common/icons/materialIcons';
import { GroupsOutlined as GroupsOutlinedIcon } from '@/common/icons/materialIcons';
import { BalanceOutlined as BalanceOutlinedIcon } from '@/common/icons/materialIcons';

interface PopularCategoriesProps {
  categories?: Array<{ id?: string; name: string; jobCount?: number; iconColor?: string }>;
  onSelectCategory?: (name: string) => void;
  isLoading?: boolean;
}

const getCategoryIcon = (name: string) => {
  const n = (name || '').toLowerCase();
  if (n.includes('market') || n.includes('digital')) return CampaignOutlinedIcon;
  if (n.includes('construct') || n.includes('project') || n.includes('civil')) return EngineeringOutlinedIcon;
  if (n.includes('property') || n.includes('estate') || n.includes('leasing')) return HomeWorkOutlinedIcon;
  if (n.includes('finance') || n.includes('account')) return CalculateOutlinedIcon;
  if (n.includes('human') || n.includes('hr') || n.includes('recruit')) return GroupsOutlinedIcon;
  if (n.includes('it') || n.includes('tech') || n.includes('information')) return LaptopMacOutlinedIcon;
  if (n.includes('legal') || n.includes('complian') || n.includes('law')) return BalanceOutlinedIcon;
  return WorkOutlineOutlinedIcon;
};

const getCategoryColor = (name: string, fallbackColor?: string) => {
  if (fallbackColor && fallbackColor !== '#b2c359') return fallbackColor;
  const n = (name || '').toLowerCase();
  if (n.includes('sales')) return '#10B981';
  if (n.includes('market')) return '#F97316';
  if (n.includes('construct') || n.includes('project')) return '#0D9488';
  if (n.includes('property')) return '#EA580C';
  if (n.includes('finance') || n.includes('account')) return '#2563EB';
  if (n.includes('human') || n.includes('hr')) return '#EC4899';
  if (n.includes('it') || n.includes('tech') || n.includes('information')) return '#6366F1';
  if (n.includes('legal')) return '#8B5CF6';
  return '#10B981';
};

export default function PopularCategories({ categories, onSelectCategory, isLoading }: PopularCategoriesProps) {
  const router = useRouter();
  const trackRef = useRef<HTMLDivElement>(null);
  const [items, setItems] = useState<any[]>([]);
  const [shiftDistance, setShiftDistance] = useState(0);
  const [isAnimating, setIsAnimating] = useState(false);
  const [direction, setDirection] = useState<'left' | 'right'>('left');
  const [isPaused, setIsPaused] = useState(false);

  // Sync items when categories prop loads
  useEffect(() => {
    if (categories && categories.length > 0) {
      setItems(categories);
    }
  }, [categories]);

  const hasCategories = items.length > 0;

  // Move 1 item to the left smoothly
  const handleShiftNext = useCallback(() => {
    if (isAnimating || items.length <= 1) return;

    let step = 140;
    if (trackRef.current && trackRef.current.children.length > 0) {
      const firstChild = trackRef.current.children[0] as HTMLElement;
      if (firstChild) {
        step = firstChild.offsetWidth + 10;
      }
    }

    setShiftDistance(step);
    setDirection('left');
    setIsAnimating(true);

    setTimeout(() => {
      setItems((prev) => {
        if (prev.length <= 1) return prev;
        const [first, ...rest] = prev;
        return [...rest, first];
      });
      setIsAnimating(false);
      setShiftDistance(0);
    }, 450);
  }, [isAnimating, items.length]);

  // Move 1 item to the right (previous) smoothly
  const handleShiftPrev = useCallback(() => {
    if (isAnimating || items.length <= 1) return;

    let step = 140;
    if (trackRef.current && trackRef.current.children.length > 0) {
      const firstChild = trackRef.current.children[0] as HTMLElement;
      if (firstChild) {
        step = firstChild.offsetWidth + 10;
      }
    }

    // Pre-insert last item at the front
    setItems((prev) => {
      if (prev.length <= 1) return prev;
      const last = prev[prev.length - 1];
      return [last, ...prev.slice(0, prev.length - 1)];
    });

    setShiftDistance(-step);
    setDirection('right');
    setIsAnimating(false);

    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        setIsAnimating(true);
        setShiftDistance(0);
        setTimeout(() => {
          setIsAnimating(false);
        }, 450);
      });
    });
  }, [isAnimating, items.length]);

  // 🔄 Automatic Right-to-Left Shift (1-1 left shift) every 3 seconds
  useEffect(() => {
    if (!hasCategories || isPaused) return;

    const interval = setInterval(() => {
      handleShiftNext();
    }, 3000);

    return () => clearInterval(interval);
  }, [hasCategories, isPaused, handleShiftNext]);

  const handleCategoryCardClick = (categoryName: string) => {
    if (onSelectCategory) {
      onSelectCategory(categoryName);
    }
    router.push(`/jobs?category=${encodeURIComponent(categoryName)}`);
  };

  if (isLoading || !hasCategories) {
    return (
      <section id="popular-categories" className="py-2 font-['Helvetica',Arial,sans-serif]">
        <div className="flex items-center justify-between gap-2 mb-3">
          <div className="min-w-0 flex-1">
            <h3 className="text-base sm:text-lg font-['Helvetica',Arial,sans-serif] font-bold text-[#111827] truncate">
              Popular Categories
            </h3>
            <p className="text-[11px] sm:text-xs text-gray-500 font-['Helvetica',Arial,sans-serif] truncate">
              Explore highest-demand career streams
            </p>
          </div>
        </div>
        <div className="bg-white rounded-2xl border border-gray-100 p-8 text-center shadow-xs flex flex-col items-center justify-center min-h-[120px]">
          <div className="w-8 h-8 border-[3px] border-gray-200 border-t-[#b2c359] rounded-full animate-spin mb-2"></div>
          <p className="text-[11px] font-semibold text-gray-500">Loading career categories...</p>
        </div>
      </section>
    );
  }

  return (
    <section id="popular-categories" className="py-2 font-['Helvetica',Arial,sans-serif]">
      <div className="flex items-center justify-between gap-2 mb-3">
        <div className="min-w-0 flex-1">
          <h3 className="text-base sm:text-lg font-['Helvetica',Arial,sans-serif] font-bold text-[#111827] truncate">
            Popular Categories
          </h3>
          <p className="text-[11px] sm:text-xs text-gray-500 font-['Helvetica',Arial,sans-serif] truncate">
            Explore highest-demand career streams
          </p>
        </div>

        <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
          {/* Prev / Next Slider Controls (visible on tablet/desktop) */}
          <div className="hidden sm:flex items-center gap-1">
            <button
              type="button"
              onClick={handleShiftPrev}
              aria-label="Previous categories"
              className="w-7 h-7 rounded-full bg-white hover:bg-lime-50 border border-gray-200 hover:border-[#b2c359] flex items-center justify-center text-gray-600 hover:text-[#b2c359] transition shadow-xs cursor-pointer"
            >
              <ChevronLeftOutlinedIcon sx={{ fontSize: 18 }} />
            </button>
            <button
              type="button"
              onClick={handleShiftNext}
              aria-label="Next categories"
              className="w-7 h-7 rounded-full bg-white hover:bg-lime-50 border border-gray-200 hover:border-[#b2c359] flex items-center justify-center text-gray-600 hover:text-[#b2c359] transition shadow-xs cursor-pointer"
            >
              <ChevronRightOutlinedIcon sx={{ fontSize: 18 }} />
            </button>
          </div>

          <Link 
            href="/categories"
            className="font-['Helvetica',Arial,sans-serif] font-bold text-xs sm:text-[14px] leading-tight uppercase text-[#b2c359] hover:text-[#9eb047] flex items-center gap-0.5 sm:gap-1 transition"
          >
            <span>VIEW ALL</span>
            <ArrowForwardOutlinedIcon sx={{ fontSize: 15 }} />
          </Link>
        </div>
      </div>

      {/* 1 Single Horizontal Row with smooth 1-by-1 left shift animation */}
      <div 
        className="overflow-hidden pb-2 px-0.5"
        onMouseEnter={() => setIsPaused(true)}
        onMouseLeave={() => setIsPaused(false)}
        onTouchStart={() => setIsPaused(true)}
        onTouchEnd={() => setIsPaused(false)}
      >
        <div
          ref={trackRef}
          className="flex gap-2.5 will-change-transform"
          style={{
            transform: isAnimating && direction === 'left' ? `translateX(-${shiftDistance}px)` : (shiftDistance < 0 ? `translateX(${shiftDistance}px)` : 'translateX(0px)'),
            transition: isAnimating ? 'transform 450ms cubic-bezier(0.25, 1, 0.5, 1)' : 'none'
          }}
        >
          {items.map((cat, idx) => {
            const IconComponent = getCategoryIcon(cat.name);
            const color = getCategoryColor(cat.name, cat.iconColor);

            return (
              <button
                key={`${cat.id || cat.name}-${idx}`}
                type="button"
                onClick={() => handleCategoryCardClick(cat.name)}
                className="snap-start flex-shrink-0 w-[122px] sm:w-[130px] lg:flex-1 bg-white hover:bg-lime-50/50 p-3 rounded-2xl border border-gray-100 hover:border-[#b2c359] shadow-2xs hover:shadow-xs transition group text-left flex flex-col justify-between min-h-[120px] active:scale-[0.98] cursor-pointer"
              >
                {/* Top Icon Box */}
                <div 
                  className="w-9 h-9 rounded-xl flex items-center justify-center transition group-hover:scale-105 flex-shrink-0"
                  style={{ backgroundColor: `${color}18`, color: color }}
                >
                  <IconComponent sx={{ fontSize: 20 }} />
                </div>

                {/* Bottom Text Block with Uniform 32px Title Height */}
                <div className="w-full mt-2.5">
                  <div className="h-[32px] flex items-start overflow-hidden">
                    <h4 className="font-bold text-[11px] sm:text-xs text-gray-900 group-hover:text-[#b2c359] line-clamp-2 leading-[15px] transition">
                      {cat.name}
                    </h4>
                  </div>
                  <p className="text-[10px] text-slate-600 mt-1 font-semibold whitespace-nowrap">
                    ({cat.jobCount || 0} Jobs)
                  </p>
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
}